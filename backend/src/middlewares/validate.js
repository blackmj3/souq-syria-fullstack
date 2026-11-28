const { validationResult } = require('express-validator');
const cloudinary = require('cloudinary').v2;
const ApiError = require('../utils/ApiError');

// إذا فشل التحقق بعد ما انرفعت الصور، منحذفها من Cloudinary حتى ما تضل يتيمة
const dropUploads = (req) => {
  (req.files || []).forEach((f) => {
    try { if (f?.filename) cloudinary.uploader.destroy(f.filename).catch(() => {}); } catch (e) {}
  });
};

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    dropUploads(req);
    return next(new ApiError(400, errors.array().map((e) => e.msg).join('، ')));
  }
  next();
};

module.exports = validate;