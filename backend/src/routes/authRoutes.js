const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const {
  sendOTP, verifyOTPAndAuth, login, forgotPassword, resetPassword, changePassword,
  sendLinkEmailOTP, verifyLinkEmail, setAvatar, removeAvatar, getMe, updateProfile, logout, getMethods
} = require('../controllers/authController');
const { startLogin, checkStatus, completeSignup } = require('../controllers/telegramAuthController');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/upload');
const { avatarLimiter } = require('../middlewares/rateLimiters');
const {
  sendOTPValidation, verifyOTPValidation, loginValidation, forgotValidation, resetValidation,
  linkEmailSendValidation, linkEmailVerifyValidation,
  changePasswordValidation, telegramCompleteValidation, updateProfileValidation
} = require('../validations/authValidation');

const prod = process.env.NODE_ENV === 'production';
const msg = { success: false, message: 'محاولات كثيرة، حاول لاحقاً' };

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: prod ? 10 : 500, standardHeaders: true, legacyHeaders: false, message: msg
});
// أوسع من الرموز لأنو كذا مستخدم ممكن يشاركوا نفس الـ IP (شبكات الجوال)؛ والحماية الأساسية هي تعليق الحساب
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: prod ? 30 : 500, standardHeaders: true, legacyHeaders: false, message: msg
});
// الواجهة بتسأل عن حالة تيليغرام كل ثانيتين
const statusLimiter = rateLimit({
  windowMs: 60 * 1000, max: 90, standardHeaders: true, legacyHeaders: false, message: msg
});

router.get('/methods', getMethods);

router.post('/send-otp', otpLimiter, sendOTPValidation, validate, sendOTP);
router.post('/verify-otp', otpLimiter, verifyOTPValidation, validate, verifyOTPAndAuth);
router.post('/login', loginLimiter, loginValidation, validate, login);
router.post('/forgot-password', otpLimiter, forgotValidation, validate, forgotPassword);
router.post('/reset-password', otpLimiter, resetValidation, validate, resetPassword);

router.post('/telegram/start', otpLimiter, startLogin);
router.get('/telegram/status/:token', statusLimiter, checkStatus);
router.post('/telegram/complete', otpLimiter, telegramCompleteValidation, validate, completeSignup);

router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfileValidation, validate, updateProfile);
router.put('/change-password', protect, loginLimiter, changePasswordValidation, validate, changePassword);
router.post('/link-email/send', protect, otpLimiter, linkEmailSendValidation, validate, sendLinkEmailOTP);
router.post('/link-email/verify', protect, otpLimiter, linkEmailVerifyValidation, validate, verifyLinkEmail);

// الصورة الشخصية: الحد قبل الرفع حتى ما ينرفع شي لو وصل المستخدم للسقف
router.put('/avatar', protect, avatarLimiter, upload.avatar.single('avatar'), setAvatar);
router.delete('/avatar', protect, avatarLimiter, removeAvatar);

router.post('/logout', protect, logout);

module.exports = router;