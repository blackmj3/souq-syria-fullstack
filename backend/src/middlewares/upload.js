const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const ApiError = require('../utils/ApiError');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const fileFilter = (req, file, cb) => {
  const okExt = /\.(jpe?g|png|webp)$/i.test(file.originalname);
  const okMime = /^image\/(jpe?g|png|webp)$/i.test(file.mimetype);
  if (okExt && okMime) return cb(null, true);
  cb(new ApiError(400, 'صيغة الصورة غير مدعومة. يُسمح فقط بـ JPG, PNG, WEBP'));
};

// صور الإعلانات
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'souq-syria',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, height: 600, crop: 'limit', quality: 'auto' }]
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5, fields: 20, fieldSize: 20 * 1024, parts: 30 },
  fileFilter
});

// الصورة الشخصية: مربعة 256px
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'souq-syria/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 256, height: 256, crop: 'fill', gravity: 'auto', quality: 'auto' }]
  }
});

const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1, fields: 5, fieldSize: 2 * 1024, parts: 6 },
  fileFilter
});

module.exports = upload;
module.exports.avatar = avatarUpload;