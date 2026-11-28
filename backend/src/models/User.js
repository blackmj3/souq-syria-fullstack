const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { CITIES } = require('../config/constants');

const userSchema = new mongoose.Schema({
  phone: { type: String, unique: true, sparse: true, index: true,
    match: [/^[0-9+\s-]{8,15}$/, 'رقم الهاتف غير صحيح'] },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'البريد الإلكتروني غير صحيح'] },
  telegramId: { type: String, unique: true, sparse: true },

  password: { type: String, select: false },
  passwordChangedAt: { type: Date },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },

  // تم تنبيهه لربط الإيميل (مرة وحدة)
  linkEmailPrompted: { type: Boolean, default: false },

  name: { type: String, required: [true, 'الاسم مطلوب'], trim: true,
    maxlength: [50, 'الاسم لا يمكن أن يتجاوز 50 حرف'] },
  city: { type: String, required: [true, 'المدينة مطلوبة'],
    enum: { values: Object.keys(CITIES), message: 'المدينة غير صحيحة' } },
  district: { type: String, trim: true, maxlength: [50, 'الحي لا يمكن أن يتجاوز 50 حرف'] },
  avatar: { type: String, default: null },
  avatarPublicId: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isPhoneVerified: { type: Boolean, default: false },
  isEmailVerified: { type: Boolean, default: false },
  isIdVerified: { type: Boolean, default: false },
  isBanned: { type: Boolean, default: false, index: true },
  bannedReason: { type: String, maxlength: 200 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  totalDeals: { type: Number, default: 0 },
  reportsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// تشفير كلمة السر دائماً قبل الحفظ
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
  // عند التغيير (مو عند الإنشاء) منلغي الجلسات القديمة؛ نطرح ثانية حتى يبقى توكن الجلسة الجديدة صالح
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.index({ city: 1, isPhoneVerified: 1 });
userSchema.index({ rating: -1 });
userSchema.virtual('cityName').get(function () { return CITIES[this.city]; });

// ما بنرجّع بيانات حساسة بأي رد
const strip = (doc, ret) => {
  delete ret.password;
  delete ret.passwordChangedAt;
  delete ret.loginAttempts;
  delete ret.lockUntil;
  delete ret.linkEmailPrompted;
  delete ret.avatarPublicId;
  return ret;
};
userSchema.set('toJSON', { virtuals: true, transform: strip });
userSchema.set('toObject', { virtuals: true, transform: strip });

module.exports = mongoose.model('User', userSchema);