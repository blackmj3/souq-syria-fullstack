const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getToken = (req) =>
  req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null;

// التوكن اللي انصدر قبل آخر تغيير لكلمة السر ما بيصير صالح
const issuedBeforePasswordChange = (decoded, user) =>
  !!user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime();

const protect = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw new ApiError(401, 'غير مصرح لك، يرجى تسجيل الدخول');
  let decoded;
  try { decoded = jwt.verify(token, process.env.JWT_SECRET); }
  catch (e) { throw new ApiError(401, 'غير مصرح لك، رمز التحقق غير صالح'); }

  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'المستخدم غير موجود');
  if (issuedBeforePasswordChange(decoded, user)) throw new ApiError(401, 'تغيّرت كلمة السر، سجّل دخولك من جديد');
  if (user.isBanned) throw new ApiError(403, 'تم إيقاف حسابك بسبب مخالفة الشروط');
  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const u = await User.findById(decoded.id);
      if (u && !u.isBanned && !issuedBeforePasswordChange(decoded, u)) req.user = u;
    } catch (e) {}
  }
  next();
});

const restrictTo = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : next(new ApiError(403, 'ليس لديك صلاحية لهذا الإجراء'));

module.exports = { protect, optionalAuth, restrictTo };