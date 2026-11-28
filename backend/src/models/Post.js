const mongoose = require('mongoose');
const { CITIES, CATEGORIES, SUBCATEGORIES, POST_STATUS } = require('../config/constants');
const { buildSearchText } = require('../utils/search');

const postSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'البائع مطلوب'], index: true },
  title: { type: String, required: [true, 'العنوان مطلوب'], trim: true, maxlength: [100, 'العنوان لا يمكن أن يتجاوز 100 حرف'] },
  description: { type: String, maxlength: [1000, 'الوصف لا يمكن أن يتجاوز 1000 حرف'], default: '' },
  price: { type: Number, required: [true, 'السعر مطلوب'], min: [0, 'السعر لا يمكن أن يكون سالب'] },
  currency: { type: String, default: 'ل.س', enum: ['ل.س', '$', '€'] },
  images: [{ url: String, publicId: String }],
  category: { type: String, required: [true, 'التصنيف مطلوب'],
    enum: { values: Object.keys(CATEGORIES), message: 'التصنيف غير صحيح' } },
  subcategory: {
    type: String,
    validate: {
      validator: function (v) {
        if (!v) return true;
        return !!(SUBCATEGORIES[this.category] && SUBCATEGORIES[this.category][v]);
      },
      message: 'التصنيف الفرعي غير صحيح'
    }
  },
  city: { type: String, required: [true, 'المدينة مطلوبة'],
    enum: { values: Object.keys(CITIES), message: 'المدينة غير صحيحة' }, index: true },
  district: { type: String, trim: true, maxlength: [50, 'الحي لا يمكن أن يتجاوز 50 حرف'] },
  status: { type: String, enum: { values: Object.keys(POST_STATUS), message: 'الحالة غير صحيحة' }, default: 'active', index: true },
  viewsCount: { type: Number, default: 0 },
  contactsCount: { type: Number, default: 0 },
expiresAt: { type: Date, default: () => new Date(+new Date() + 365 * 24 * 60 * 60 * 1000), index: true },  // نص مطبّع للبحث (يُحدَّث تلقائياً عند الحفظ)
  searchText: { type: String, select: false }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

postSchema.virtual('cityName').get(function () { return CITIES[this.city]; });
postSchema.virtual('categoryName').get(function () { return CATEGORIES[this.category]; });
postSchema.virtual('subcategoryName').get(function () {
  return this.subcategory && SUBCATEGORIES[this.category] ? SUBCATEGORIES[this.category][this.subcategory] : null;
});
postSchema.virtual('statusName').get(function () { return POST_STATUS[this.status]; });

postSchema.pre('save', function () {
  this.searchText = buildSearchText(this);
});

postSchema.index({ city: 1, category: 1, status: 1, createdAt: -1 });
postSchema.index({ price: 1 });

module.exports = mongoose.model('Post', postSchema);