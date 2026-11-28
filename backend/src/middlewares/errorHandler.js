const ApiError = require('../utils/ApiError');

const EXPECTED = ['CastError', 'ValidationError', 'JsonWebTokenError', 'TokenExpiredError', 'MulterError'];

const errorHandler = (err, req, res, next) => {
  const prod = process.env.NODE_ENV === 'production';
  let message = err.message || 'حدث خطأ في الخادم';
  let statusCode = err.statusCode || err.status || 500;

  if (err.name === 'CastError') { message = 'المعرف غير صحيح'; statusCode = 400; }
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors).map((v) => v.message).join('، '); statusCode = 400;
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    message = `${{ phone: 'رقم الهاتف', email: 'البريد الإلكتروني' }[field] || 'القيمة'} مستخدم مسبقاً`;
    statusCode = 409;
  }
  if (err.name === 'JsonWebTokenError') { message = 'رمز التحقق غير صحيح'; statusCode = 401; }
  if (err.name === 'TokenExpiredError') { message = 'انتهت صلاحية رمز التحقق'; statusCode = 401; }
  if (err.name === 'MulterError') { message = 'خطأ في رفع الصور (الحجم الأقصى 5MB وحتى 5 صور)'; statusCode = 400; }
  if (err.type === 'entity.parse.failed') { message = 'صيغة JSON غير صحيحة'; statusCode = 400; }
  if (err.type === 'entity.too.large') { message = 'حجم الطلب كبير جداً'; statusCode = 413; }
  if (err.http_code) { // أخطاء Cloudinary
    message = 'تعذّر رفع الصورة، تأكد إنها صورة صالحة وحاول مرة ثانية';
    statusCode = err.http_code < 500 ? 400 : 502;
  }

  // أخطاء غير متوقعة: ما منكشف تفاصيلها بالإنتاج (بتنسجّل بالسيرفر فقط)
  const expected = err instanceof ApiError || EXPECTED.includes(err.name) || err.code === 11000
    || err.type === 'entity.parse.failed' || err.type === 'entity.too.large' || err.http_code;
  if (statusCode >= 500) console.error(`[${req.method} ${req.originalUrl}]`, err);
  if (statusCode >= 500 && !expected && prod) message = 'حدث خطأ في الخادم';

  res.status(statusCode).json({
    success: false, message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
module.exports = errorHandler;