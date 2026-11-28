const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['request', 'accepted', 'rejected', 'info'], default: 'info' },
  title: { type: String, required: true, maxlength: 100 },
  body: { type: String, maxlength: 300 },
  link: { type: String, default: '/requests' },
  read: { type: Boolean, default: false, index: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 } // حذف تلقائي بعد 30 يوم
});

module.exports = mongoose.model('Notification', notificationSchema);