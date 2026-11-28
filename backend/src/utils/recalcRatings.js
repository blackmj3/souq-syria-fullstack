require('dotenv').config();
const mongoose = require('mongoose');
const Review = require('../models/Review');
require('../models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const ids = await Review.distinct('reviewedUserId');
    for (const id of ids) await Review.updateUserRating(id);
    console.log(`✅ تم إعادة حساب التقييمات لـ ${ids.length} مستخدم`);
    process.exit(0);
  } catch (e) { console.error(e); process.exit(1); }
})();