const crypto = require('crypto');
const LoginSession = require('../models/LoginSession');
const User = require('../models/User');
const { enabled } = require('../services/telegramBot');
const { sendPushNotification } = require('../services/notificationService');
const { signToken } = require('../utils/token');
const { normalizePhone, phoneVariants } = require('../utils/phone');
const { checkPassword } = require('../utils/password');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const TTL_MS = 10 * 60 * 1000;
const alive = (s) => !!s && Date.now() - new Date(s.createdAt).getTime() < TTL_MS;
const EXPIRED = 'انتهت صلاحية طلب الدخول، ابدأ من جديد';

// إشعار «اربط إيميلك»: مرة وحدة فقط لكل حساب بدون إيميل (التحديث ذري، فما بيتكرر حتى لو انطلب مرتين)
const promptLinkEmail = async (userId) => {
  try {
    const claimed = await User.findOneAndUpdate(
      { _id: userId, email: null, linkEmailPrompted: { $ne: true } },
      { $set: { linkEmailPrompted: true } }
    );
    if (!claimed) return;
    await sendPushNotification(
      userId,
      'اربط إيميلك لتحمي حسابك 🔐',
      'لو فقدت حسابك بتيليغرام، بدون إيميل ما بتقدر ترجّعو. اربطو بدقيقة.',
      { type: 'info', link: '/profile' }
    );
  } catch (e) {
    console.error('promptLinkEmail:', e.message);
  }
};

// POST /api/auth/telegram/start
const startLogin = asyncHandler(async (req, res) => {
  if (!enabled()) throw new ApiError(503, 'الدخول عبر تيليغرام غير مفعّل حالياً');
  const token = crypto.randomBytes(24).toString('hex');
await LoginSession.create({ token, ip: req.ip, ua: String(req.get('user-agent') || '').slice(0, 300) });
  const link = `https://t.me/${process.env.TELEGRAM_BOT_USERNAME}?start=${token}`;
  res.status(201).json(new ApiResponse(201, { token, link }, 'تم إنشاء طلب الدخول'));
});

// GET /api/auth/telegram/status/:token   (الواجهة بتسأل كل ثانيتين)
const checkStatus = asyncHandler(async (req, res) => {
  const s = await LoginSession.findOne({ token: String(req.params.token) });
  if (!alive(s) || s.status === 'used') throw new ApiError(410, EXPIRED);

  if (s.status === 'pending') {
    return res.status(200).json(new ApiResponse(200, { status: 'pending' }, 'بانتظار التأكيد'));
  }

  const user = await User.findOne({ telegramId: s.telegramId });
  if (!user) {
    // مستخدم جديد: لازم يكمّل بياناتو ويعيّن كلمة سر
    return res.status(200).json(new ApiResponse(200,
      { status: 'new', telegramName: s.telegramName || '' }, 'مستخدم جديد'));
  }
  if (user.isBanned) throw new ApiError(403, 'تم إيقاف هذا الحساب بسبب مخالفة الشروط');

  // نستهلك الجلسة بشكل ذري حتى ما تنستخدم مرتين
  const claimed = await LoginSession.findOneAndUpdate({ _id: s._id, status: 'confirmed' }, { status: 'used' });
  if (!claimed) throw new ApiError(410, EXPIRED);

  // حساب تيليغرام موجود وبدون إيميل: ينبّه مرة وحدة
  if (!user.email) await promptLinkEmail(user._id);

  res.status(200).json(new ApiResponse(200,
    { status: 'ok', token: signToken(user._id), user }, 'تم تسجيل الدخول بنجاح'));
});

// POST /api/auth/telegram/complete   (تسجيل مستخدم جديد بعد تأكيد تيليغرام)
const completeSignup = asyncHandler(async (req, res) => {
  const { token, name, city, district, contactPhone, password } = req.body;
  const s = await LoginSession.findOne({ token, status: 'confirmed' });
  if (!alive(s)) throw new ApiError(410, EXPIRED);

  let user = await User.findOne({ telegramId: s.telegramId });
  if (!user) {
    const phone = normalizePhone(contactPhone);
    if (await User.exists({ phone: { $in: phoneVariants(phone) } }))
      throw new ApiError(409, 'رقم الهاتف مستخدم لحساب آخر');
    const pwErr = checkPassword(password, [phone]);
    if (pwErr) throw new ApiError(400, pwErr);

    user = await User.create({
      telegramId: s.telegramId, name: String(name).trim(), city, district, phone, password
    });
  }
  if (user.isBanned) throw new ApiError(403, 'تم إيقاف هذا الحساب بسبب مخالفة الشروط');

  await LoginSession.updateOne({ _id: s._id }, { status: 'used' });

  // أول دخول للحساب الجديد: إشعار ربط الإيميل
  if (!user.email) await promptLinkEmail(user._id);

  res.status(201).json(new ApiResponse(201, { token: signToken(user._id), user }, 'تم التسجيل بنجاح'));
});

module.exports = { startLogin, checkStatus, completeSignup };