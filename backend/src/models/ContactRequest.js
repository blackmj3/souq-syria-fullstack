const mongoose = require('mongoose');
const { CONTACT_STATUS } = require('../config/constants');

const contactRequestSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, maxlength: [200, 'الرسالة لا يمكن أن تتجاوز 200 حرف'] },
  status: { type: String, enum: Object.keys(CONTACT_STATUS), default: 'pending', index: true },
  contactRevealedAt: Date,

  // "تمت الصفقة؟"
  dealAskedAt: { type: Date, default: null },
  buyerDeal: { type: String, enum: ['yes', 'no'], default: undefined },
  sellerDeal: { type: String, enum: ['yes', 'no'], default: undefined },

  createdAt: { type: Date, default: Date.now }
}, { toJSON: { virtuals: true }, toObject: { virtuals: true } });

contactRequestSchema.virtual('statusName').get(function () { return CONTACT_STATUS[this.status]; });
contactRequestSchema.index({ postId: 1, buyerId: 1 }, { unique: true });
// حذف تلقائي بعد 7 أيام للطلبات المعلّقة فقط (المقبولة تبقى كسجل)
contactRequestSchema.index({ createdAt: 1 },
  { expireAfterSeconds: 7 * 24 * 3600, partialFilterExpression: { status: 'pending' } });

module.exports = mongoose.model('ContactRequest', contactRequestSchema);