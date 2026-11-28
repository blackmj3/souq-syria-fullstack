const mongoose = require('mongoose');

const NOT_COMPLETED = 'لم تتم الصفقة';

const reviewSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: [true, 'التقييم مطلوب'], min: 1, max: 5 },
  comment: { type: String, maxlength: [500, 'التعليق لا يمكن أن يتجاوز 500 حرف'] },
  dealType: { type: String, enum: ['استلام مباشر', 'شحن', NOT_COMPLETED], required: true },
  createdAt: { type: Date, default: Date.now }
});

// إعادة حساب تقييم المستخدم: نستثني "لم تتم الصفقة" لأنها ما بتعبّر عن جودة التعامل
reviewSchema.statics.updateUserRating = async function (userId) {
  const stats = await this.aggregate([
    { $match: { reviewedUserId: new mongoose.Types.ObjectId(userId), dealType: { $ne: NOT_COMPLETED } } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } }
  ]);

  const update = stats.length
    ? { rating: Math.round(stats[0].avg * 10) / 10, ratingCount: stats[0].n, totalDeals: stats[0].n }
    : { rating: 0, ratingCount: 0, totalDeals: 0 };

  await this.model('User').findByIdAndUpdate(userId, update);
};

reviewSchema.post('save', async function () {
  try { await this.constructor.updateUserRating(this.reviewedUserId); }
  catch (e) { console.error('updateUserRating:', e.message); }
});

module.exports = mongoose.model('Review', reviewSchema);