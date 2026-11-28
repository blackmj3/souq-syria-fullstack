const { body } = require('express-validator');
const { CITIES } = require('../config/constants');
const { isValidPhone } = require('../utils/phone');
const { checkPassword } = require('../utils/password');

const phone = body('phone').optional().custom((v) => isValidPhone(v)).withMessage('رقم الهاتف غير صحيح');
const email = body('email').optional().isEmail().withMessage('البريد الإلكتروني غير صحيح');
const requiredEmail = body('email').isEmail().withMessage('البريد الإلكتروني غير صحيح');
const otp = body('otp').notEmpty().withMessage('رمز التحقق مطلوب')
  .isNumeric().isLength({ min: 6, max: 6 }).withMessage('رمز التحقق يجب أن يكون 6 أرقام');
const contactPhone = body('contactPhone').optional().custom((v) => isValidPhone(v)).withMessage('رقم الهاتف غير صحيح');
const district = body('district').optional().trim().isLength({ max: 50 }).withMessage('الحي لا يمكن أن يتجاوز 50 حرف');
const name = body('name').trim().isLength({ min: 2, max: 50 }).withMessage('الاسم يجب أن يكون بين 2 و 50 حرف');
const city = body('city').isIn(Object.keys(CITIES)).withMessage('المدينة غير صحيحة');

const strong = (field) => body(field).custom((v) => {
  const err = checkPassword(v);
  if (err) throw new Error(err);
  return true;
});

const sendOTPValidation = [phone, email];

const verifyOTPValidation = [phone, email, otp, name, city, district, contactPhone, strong('password')];

const loginValidation = [
  body('identifier').isString().trim().isLength({ min: 3, max: 100 }).withMessage('اكتب إيميلك أو رقم هاتفك'),
  body('password').isString().isLength({ min: 1, max: 200 }).withMessage('اكتب كلمة السر')
];

const forgotValidation = [requiredEmail];
const resetValidation = [requiredEmail, otp, strong('password')];

const linkEmailSendValidation = [requiredEmail];
const linkEmailVerifyValidation = [requiredEmail, otp];

const changePasswordValidation = [
  body('currentPassword').optional().isString().isLength({ max: 200 }).withMessage('كلمة السر الحالية غير صحيحة'),
  strong('newPassword')
];

const telegramCompleteValidation = [
  body('token').isString().isLength({ min: 20, max: 100 }).withMessage('طلب الدخول غير صالح'),
  name, city, district,
  body('contactPhone').custom((v) => isValidPhone(v)).withMessage('رقم الهاتف غير صحيح'),
  strong('password')
];

const updateProfileValidation = [
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('الاسم يجب أن يكون بين 2 و 50 حرف'),
  body('city').optional().isIn(Object.keys(CITIES)).withMessage('المدينة غير صحيحة'),
  district
];

module.exports = {
  sendOTPValidation, verifyOTPValidation, loginValidation, forgotValidation, resetValidation,
  linkEmailSendValidation, linkEmailVerifyValidation,
  changePasswordValidation, telegramCompleteValidation, updateProfileValidation
};