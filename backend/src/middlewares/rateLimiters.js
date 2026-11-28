const erl = require('express-rate-limit');
const rateLimit = erl.rateLimit || erl;                      // يشتغل مع الإصدارات القديمة والجديدة
const ipKeyGenerator = erl.ipKeyGenerator || ((ip) => ip);
const prod = process.env.NODE_ENV === 'production';

// المستخدم المسجّل بيتحدد بحسابو (مو بالـ IP)، لأنو شبكات الجوال بتشارك IP واحد بين ناس كتير
const byUser = (req) => (req.user ? `u:${req.user._id}` : ipKeyGenerator(req.ip));

const make = ({ windowMs, max, message, perUser = false }) => {
  const opts = {
    windowMs,
    max: prod ? max : max * 20, // بالتطوير الحدود أوسع بكتير
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ success: false, message })
  };
  if (perUser) opts.keyGenerator = byUser;
  return rateLimit(opts);
};

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

module.exports = {
  // أي طلب API (سقف واسع حتى ما يأثر على الناس العاديين)
  globalLimiter: make({ windowMs: 15 * MIN, max: 1500, message: 'طلبات كثيرة، حاول بعد قليل' }),
  // قراءة الإعلانات والبحث
  readLimiter: make({ windowMs: MIN, max: 150, message: 'طلبات كثيرة، حاول بعد قليل' }),
  shareLimiter: make({ windowMs: MIN, max: 60, message: 'طلبات كثيرة، حاول بعد قليل' }),
  // كتابة (بعد protect، فالمفتاح هو الحساب)
  postLimiter: make({ windowMs: HOUR, max: 15, perUser: true, message: 'وصلت للحد الأقصى من الإعلانات بالساعة، جرّب لاحقاً' }),
  contactLimiter: make({ windowMs: HOUR, max: 40, perUser: true, message: 'أرسلت طلبات تواصل كثيرة، جرّب لاحقاً' }),
  reviewLimiter: make({ windowMs: HOUR, max: 30, perUser: true, message: 'تقييمات كثيرة بوقت قصير، جرّب لاحقاً' }),
  reportLimiter: make({ windowMs: HOUR, max: 15, perUser: true, message: 'بلاغات كثيرة بوقت قصير، جرّب لاحقاً' }),
  avatarLimiter: make({ windowMs: HOUR, max: 10, perUser: true, message: 'غيّرت صورتك مرات كثيرة، جرّب لاحقاً' }),
  actionLimiter: make({ windowMs: HOUR, max: 200, perUser: true, message: 'عمليات كثيرة بوقت قصير، جرّب لاحقاً' })
};