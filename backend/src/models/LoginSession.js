const mongoose = require('mongoose');

// جلسة دخول عبر تيليغرام: بتعيش 10 دقائق وبتنحذف لحالها
const loginSessionSchema = new mongoose.Schema({
  token: { type: String, unique: true, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'used'], default: 'pending' },
  telegramId: String,
  telegramName: String,
  ip: String,
  ua: String,
  createdAt: { type: Date, default: Date.now, expires: 600 }
});

module.exports = mongoose.model('LoginSession', loginSessionSchema);