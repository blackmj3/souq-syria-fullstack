const mongoose = require('mongoose');

const REPORT_REASONS = {
  'scam': 'احتيال',
  'harassment': 'إزعاج',
  'wrong_info': 'معلومات خاطئة',
  'prohibited_item': 'سلعة محظورة',
  'other': 'أخرى'
};

const reportSchema = new mongoose.Schema({
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reportedUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  },
  reason: {
    type: String,
    enum: {
      values: Object.keys(REPORT_REASONS),
      message: 'سبب البلاغ غير صحيح'
    },
    required: [true, 'سبب البلاغ مطلوب']
  },
  details: {
    type: String,
    maxlength: [500, 'التفاصيل لا يمكن أن تتجاوز 500 حرف']
  },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'dismissed'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

reportSchema.virtual('reasonName').get(function() {
  return REPORT_REASONS[this.reason];
});

module.exports = mongoose.model('Report', reportSchema);