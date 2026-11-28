const mongoose = require('mongoose');

const postViewSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  viewer: { type: String, required: true }, // معرّف المستخدم أو بصمة الزائر
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 } // حذف تلقائي بعد 24 ساعة
});

// نفس الشخص + نفس الإعلان = سجل واحد فقط خلال 24 ساعة
postViewSchema.index({ postId: 1, viewer: 1 }, { unique: true });

module.exports = mongoose.model('PostView', postViewSchema);