const bcrypt = require('bcryptjs');
const cloudinary = require('cloudinary').v2;
const User = require('../models/User');
const { generateOTP, verifyOTP, resendWait, discardOTP, waitMsg } = require('../services/otpService');
const { sendOtpEmail, emailConfigured } = require('../services/emailService');
const { enabled: telegramEnabled } = require('../services/telegramBot');
const { signToken } = require('../utils/token');
const { normalizePhone, phoneVariants } = require('../utils/phone');
const { checkPassword } = require('../utils/password');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const isProd = () => process.env.NODE_ENV === 'production';
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const BAD_LOGIN = 'بيانات الدخول غير صحيحة';
// نقارن مع هاش وهمي لما الحساب غير موجود، حتى ما يبين الفرق بالوقت
const DUMMY_HASH = bcrypt.hashSync('dummy-Password-123', 12);

const otpKey = (purpose, value) => `${purpose}:${value}`;
const phoneTaken = (phone) => User.exists({ phone: { $in: phoneVariants(phone) } });

// التسجيل: الإيميل هو الأساس. الهاتف بوضع التطوير فقط (لاختبارات Postman)
const pickIdentifier = ({ phone, email }) => {
  if (typeof email === 'string' && email.trim()) return { field: 'email', value: email.trim().toLowerCase() };
  if (!isProd() && typeof phone === 'string' && phone.trim()) return { field: 'phone', value: normalizePhone(phone) };
  return null;
};

// GET /api/auth/methods
const getMethods = (req, res) =>
  res.status(200).json(new ApiResponse(200,
    { email: !isProd() || emailConfigured(), telegram: telegramEnabled() }, 'طرق الدخول'));

// POST /api/auth/send-otp   (للتسجيل فقط)
const sendOTP = asyncHandler(async (req, res) => {
  const id = pickIdentifier(req.body);
  if (!id) throw new ApiError(400, isProd() ? 'البريد الإلكتروني مطلوب' : 'البريد الإلكتروني أو رقم الهاتف مطلوب');

  const taken = id.field === 'email' ? await User.exists({ email: id.value }) : await phoneTaken(id.value);
  if (taken) throw new ApiError(409, 'هذا الحساب مسجّل مسبقاً، سجّل دخولك بكلمة السر');

  const key = otpKey('register', id.value);
  const wait = resendWait(key);
  if (wait > 0) throw new ApiError(429, waitMsg(wait));

  const otp = generateOTP(key);
  if (id.field === 'email') {
    try { await sendOtpEmail(id.value, otp); }
    catch (e) {
      discardOTP(key);
      console.error('email error:', e.message);
      throw new ApiError(502, 'تعذّر إرسال الإيميل، حاول بعد قليل');
    }
  }

  res.status(200).json(new ApiResponse(200,
    { identifier: id.value, ...(process.env.NODE_ENV === 'development' && { otp }) },
    'تم إرسال رمز التحقق بنجاح'));
});

// POST /api/auth/verify-otp   (إنشاء الحساب: رمز + بيانات + كلمة سر)
const verifyOTPAndAuth = asyncHandler(async (req, res) => {
  const { otp, name, city, district, contactPhone, password } = req.body;
  const id = pickIdentifier(req.body);
  if (!id) throw new ApiError(400, 'البريد الإلكتروني مطلوب');

  const phone = id.field === 'phone' ? id.value : normalizePhone(contactPhone);
  if (!/^\d{8,15}$/.test(phone)) throw new ApiError(400, 'رقم الهاتف مطلوب وغير صحيح');

  // كل التحققات قبل استهلاك الرمز حتى ما يضيع على المستخدم
  if (id.field === 'email' && await User.exists({ email: id.value }))
    throw new ApiError(409, 'هذا الحساب مسجّل مسبقاً، سجّل دخولك بكلمة السر');
  if (await phoneTaken(phone))
    throw new ApiError(409, id.field === 'phone' ? 'هذا الحساب مسجّل مسبقاً' : 'رقم الهاتف مستخدم لحساب آخر');
  const pwErr = checkPassword(password, [id.value, phone]);
  if (pwErr) throw new ApiError(400, pwErr);

  const v = verifyOTP(otpKey('register', id.value), otp);
  if (!v.valid) throw new ApiError(400, v.message);

  const data = { name: String(name).trim(), city, district, phone, password };
  if (id.field === 'email') { data.email = id.value; data.isEmailVerified = true; }
  else data.isPhoneVerified = true;

  const user = await User.create(data);
  res.status(201).json(new ApiResponse(201, { user, token: signToken(user._id) }, 'تم التسجيل بنجاح'));
});

const findForLogin = async (raw) => {
  if (!raw) return null;
  if (raw.includes('@')) return User.findOne({ email: raw.toLowerCase() }).select('+password');
  const variants = phoneVariants(raw);
  return variants.length ? User.findOne({ phone: { $in: variants } }).select('+password') : null;
};

// POST /api/auth/login   body: { identifier: إيميل أو رقم, password }
const login = asyncHandler(async (req, res) => {
  const raw = String(req.body.identifier || '').trim();
  const user = await findForLogin(raw);

  if (user?.lockUntil && user.lockUntil > Date.now()) {
    const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw new ApiError(429, `تم تعليق الدخول مؤقتاً بسبب محاولات خاطئة كثيرة. حاول بعد ${mins} دقيقة`);
  }

  const ok = await bcrypt.compare(String(req.body.password || ''), user?.password || DUMMY_HASH);

  if (!user || !user.password || !ok) {
    if (user?.password) {
      const upd = await User.findByIdAndUpdate(user._id, { $inc: { loginAttempts: 1 } }, { new: true }).select('loginAttempts');
      if (upd.loginAttempts >= MAX_ATTEMPTS) {
        await User.updateOne({ _id: user._id }, { $set: { lockUntil: new Date(Date.now() + LOCK_MS), loginAttempts: 0 } });
      }
    }
    if (user && !user.password) {
      throw new ApiError(401, 'هذا الحساب بدون كلمة سر بعد. ادخل عبر تيليغرام، أو استخدم «نسيت كلمة السر».');
    }
    throw new ApiError(401, BAD_LOGIN);
  }

  if (user.isBanned) throw new ApiError(403, 'تم إيقاف هذا الحساب بسبب مخالفة الشروط');

  if (user.loginAttempts || user.lockUntil) {
    await User.updateOne({ _id: user._id }, { $set: { loginAttempts: 0 }, $unset: { lockUntil: 1 } });
  }

  res.status(200).json(new ApiResponse(200, { user, token: signToken(user._id) }, 'تم تسجيل الدخول بنجاح'));
});

// POST /api/auth/forgot-password   body: { email }
const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const key = otpKey('reset', email);

  const wait = resendWait(key);
  if (wait > 0) throw new ApiError(429, waitMsg(wait));

  // رد موحّد سواء الإيميل مسجّل أو لا (حتى ما نكشف مين عنده حساب)
  const user = await User.findOne({ email }).select('_id');
  let devOtp;
  if (user) {
    const otp = generateOTP(key);
    try { await sendOtpEmail(email, otp); }
    catch (e) {
      discardOTP(key);
      console.error('email error:', e.message);
      throw new ApiError(502, 'تعذّر إرسال الإيميل، حاول بعد قليل');
    }
    if (process.env.NODE_ENV === 'development') devOtp = otp;
  }

  res.status(200).json(new ApiResponse(200, devOtp ? { otp: devOtp } : {},
    'إذا كان الإيميل مسجّلاً، فقد أرسلنا إليه رمز التحقق'));
});

// POST /api/auth/reset-password   body: { email, otp, password }
const resetPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { otp, password } = req.body;

  const user = await User.findOne({ email });
  const pwErr = checkPassword(password, [email, user?.phone]);
  if (pwErr) throw new ApiError(400, pwErr);

  const v = verifyOTP(otpKey('reset', email), otp);
  if (!v.valid || !user) throw new ApiError(400, v.message || 'الرمز غير صحيح');
  if (user.isBanned) throw new ApiError(403, 'تم إيقاف هذا الحساب بسبب مخالفة الشروط');

  user.password = password;
  user.loginAttempts = 0;
  user.lockUntil = undefined;
  user.isEmailVerified = true;
  await user.save();

  res.status(200).json(new ApiResponse(200, { user, token: signToken(user._id) }, 'تم تغيير كلمة السر'));
});

// PUT /api/auth/change-password   body: { currentPassword?, newPassword }
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  // الحساب اللي ما عندو كلمة سر (قديم/تيليغرام) بيقدر يعيّن وحدة بدون الحالية
  if (user.password) {
    const ok = await bcrypt.compare(String(currentPassword || ''), user.password);
    if (!ok) throw new ApiError(400, 'كلمة السر الحالية غير صحيحة');
  }
  const pwErr = checkPassword(newPassword, [user.email, user.phone]);
  if (pwErr) throw new ApiError(400, pwErr);

  user.password = newPassword;
  await user.save();

  // توكن جديد للجلسة الحالية، والقديمة كلها بتنلغي
  res.status(200).json(new ApiResponse(200, { user, token: signToken(user._id) }, 'تم تغيير كلمة السر'));
});

// POST /api/auth/link-email/send   body: { email }   (ربط إيميل بحساب ما عندو إيميل)
const sendLinkEmailOTP = asyncHandler(async (req, res) => {
  if (req.user.email) throw new ApiError(400, 'حسابك مرتبط بإيميل مسبقاً');
  const email = String(req.body.email || '').trim().toLowerCase();
  if (await User.exists({ email })) throw new ApiError(409, 'هذا الإيميل مرتبط بحساب آخر');

  // المفتاح بيحتوي معرّف الحساب والإيميل، فالرمز ما بيصلح لحساب تاني ولا لإيميل تاني
  const key = otpKey('link', `${req.user._id}:${email}`);
  const wait = resendWait(key);
  if (wait > 0) throw new ApiError(429,waitMsg(wait));

  const otp = generateOTP(key);
  try { await sendOtpEmail(email, otp); }
  catch (e) {
    discardOTP(key);
    console.error('email error:', e.message);
    throw new ApiError(502, 'تعذّر إرسال الإيميل، حاول بعد قليل');
  }

  res.status(200).json(new ApiResponse(200,
    { email, ...(process.env.NODE_ENV === 'development' && { otp }) },
    'أرسلنا رمز التحقق إلى إيميلك'));
});

// POST /api/auth/link-email/verify   body: { email, otp }
const verifyLinkEmail = asyncHandler(async (req, res) => {
  if (req.user.email) throw new ApiError(400, 'حسابك مرتبط بإيميل مسبقاً');
  const email = String(req.body.email || '').trim().toLowerCase();
  if (await User.exists({ email })) throw new ApiError(409, 'هذا الإيميل مرتبط بحساب آخر');

  const v = verifyOTP(otpKey('link', `${req.user._id}:${email}`), req.body.otp);
  if (!v.valid) throw new ApiError(400, v.message);

  req.user.email = email;
  req.user.isEmailVerified = true;
  await req.user.save(); // لو انسبق حدا على نفس الإيميل، الفهرس الفريد بيرجّع 409

  res.status(200).json(new ApiResponse(200, req.user, 'تم ربط الإيميل بحسابك ✅'));
});

const getMe = asyncHandler(async (req, res) =>
  res.status(200).json(new ApiResponse(200, req.user, 'تم جلب بيانات المستخدم بنجاح')));

// PUT /api/auth/update-profile  (حقول مسموحة فقط)
const updateProfile = asyncHandler(async (req, res) => {
  const update = {};
  ['name', 'city', 'district'].forEach((f) => {
    if (typeof req.body[f] === 'string') update[f] = req.body[f];
  });
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
  res.status(200).json(new ApiResponse(200, user, 'تم تحديث الملف الشخصي بنجاح'));
});

const logout = asyncHandler(async (req, res) =>
  res.status(200).json(new ApiResponse(200, null, 'تم تسجيل الخروج بنجاح')));

// PUT /api/auth/avatar  (multipart: avatar)
const setAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'اختر صورة أولاً');
  const user = await User.findById(req.user._id);
  const oldId = user.avatarPublicId;
  user.avatar = req.file.path;
  user.avatarPublicId = req.file.filename;
  await user.save();
  // نحذف الصورة القديمة من Cloudinary حتى ما تتراكم
  if (oldId) cloudinary.uploader.destroy(oldId).catch(() => {});
  res.status(200).json(new ApiResponse(200, user, 'تم تحديث صورتك'));
});

// DELETE /api/auth/avatar
const removeAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const oldId = user.avatarPublicId;
  user.avatar = null;
  user.avatarPublicId = undefined;
  await user.save();
  if (oldId) cloudinary.uploader.destroy(oldId).catch(() => {});
  res.status(200).json(new ApiResponse(200, user, 'تم حذف الصورة'));
});

module.exports = {
  sendOTP, verifyOTPAndAuth, login, forgotPassword, resetPassword, changePassword,
  sendLinkEmailOTP, verifyLinkEmail, setAvatar, removeAvatar, getMe, updateProfile, logout, getMethods
};