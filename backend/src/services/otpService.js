const crypto = require('crypto');

const store = new Map();  // استخدم Redis بالإنتاج
const fails = new Map();  // محاولات خاطئة تراكمية لكل هوية
const sends = new Map();  // أوقات الإرسال لكل هوية

const MAX_ATTEMPTS = 5;            // محاولات لكل رمز
const MAX_FAILS = 10;              // محاولات خاطئة إجمالاً قبل التعليق
const FAIL_WINDOW = 60 * 60 * 1000;
const BLOCK_MS = 60 * 60 * 1000;
const RESEND_SECONDS = 30;
const MAX_SENDS_PER_HOUR = 6;      // يمنع إغراق إيميل شخص برسائل
const HOUR = 60 * 60 * 1000;
const ttl = () => (parseInt(process.env.OTP_EXPIRE_MINUTES) || 10) * 60 * 1000;

const blockedFor = (key) => {
  const f = fails.get(key);
  return f && f.blockedUntil > Date.now() ? Math.ceil((f.blockedUntil - Date.now()) / 1000) : 0;
};

const registerFail = (key) => {
  const now = Date.now();
  let f = fails.get(key);
  if (!f || now - f.windowStart > FAIL_WINDOW) f = { count: 0, windowStart: now, blockedUntil: 0 };
  f.count += 1;
  if (f.count >= MAX_FAILS) { f.blockedUntil = now + BLOCK_MS; store.delete(key); }
  fails.set(key, f);
};

const generateOTP = (key) => {
  const now = Date.now();
  const list = (sends.get(key) || []).filter((t) => now - t < HOUR);
  list.push(now);
  sends.set(key, list);

  const otp = crypto.randomInt(100000, 1000000).toString();
  store.set(key, { otp, expiresAt: now + ttl(), attempts: 0, sentAt: now });
  if (process.env.NODE_ENV === 'development') console.log(`📱 OTP for ${key}: ${otp}`);
  return otp;
};

// كم ثانية لازم ينتظر قبل ما يطلب رمز جديد
const resendWait = (key) => {
  const blocked = blockedFor(key);
  if (blocked) return blocked;

  const now = Date.now();
  const list = (sends.get(key) || []).filter((t) => now - t < HOUR);
  if (list.length >= MAX_SENDS_PER_HOUR) return Math.ceil((list[0] + HOUR - now) / 1000);

  const s = store.get(key);
  if (!s) return 0;
  return Math.max(0, Math.ceil((s.sentAt + RESEND_SECONDS * 1000 - now) / 1000));
};

const waitMsg = (s) => (s <= 60
  ? `انتظر ${s} ثانية قبل طلب رمز جديد`
  : `تم تعليق الطلبات مؤقتاً بسبب كثرة المحاولات، حاول بعد ${Math.ceil(s / 60)} دقيقة`);

const discardOTP = (key) => store.delete(key);

const verifyOTP = (key, otp) => {
  if (blockedFor(key)) return { valid: false, message: 'تم تعليق المحاولات مؤقتاً بسبب محاولات خاطئة كثيرة، حاول لاحقاً' };

  const s = store.get(key);
  if (!s) return { valid: false, message: 'الرمز غير موجود أو منتهي الصلاحية' };
  if (Date.now() > s.expiresAt) { store.delete(key); return { valid: false, message: 'انتهت صلاحية الرمز' }; }

  const given = Buffer.from(String(otp));
  const real = Buffer.from(s.otp);
  const same = given.length === real.length && crypto.timingSafeEqual(given, real);

  if (!same) {
    registerFail(key);
    s.attempts += 1;
    if (s.attempts >= MAX_ATTEMPTS) { store.delete(key); return { valid: false, message: 'تجاوزت عدد المحاولات، اطلب رمزاً جديداً' }; }
    return { valid: false, message: 'الرمز غير صحيح' };
  }

  store.delete(key);
  fails.delete(key);
  return { valid: true };
};

// تنظيف دوري
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of store) if (now > v.expiresAt) store.delete(k);
  for (const [k, f] of fails) if (now - f.windowStart > FAIL_WINDOW && f.blockedUntil < now) fails.delete(k);
  for (const [k, list] of sends) if (!list.some((t) => now - t < HOUR)) sends.delete(k);
}, 10 * 60 * 1000).unref();

module.exports = { generateOTP, verifyOTP, resendWait, discardOTP, waitMsg };