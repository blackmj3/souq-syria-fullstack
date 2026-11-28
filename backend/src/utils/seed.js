require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin2026dev';
const USER_PASSWORD = 'Test2026dev';

(async () => {
  try {
    if (process.env.NODE_ENV === 'production') throw new Error('ممنوع تشغيل seed بوضع production');
    await mongoose.connect(process.env.MONGODB_URI);
    await User.deleteMany({});
    await Post.deleteMany({});

    const users = await User.create([
      { phone: '0900000000', email: 'admin@souq.local', name: 'مدير النظام', city: 'damascus',
        role: 'admin', isPhoneVerified: true, isEmailVerified: true, password: ADMIN_PASSWORD },
      { phone: '0991234567', name: 'أحمد محمد', city: 'damascus', district: 'المزة',
        isPhoneVerified: true, rating: 4.5, password: USER_PASSWORD },
      { phone: '0987654321', name: 'فاطمة علي', city: 'aleppo', district: 'الفرافرة',
        isPhoneVerified: true, rating: 4.8, password: USER_PASSWORD }
    ]);

    await Post.create([
      { sellerId: users[1]._id, title: 'آيفون 13 برو ماكس', description: 'جهاز نظيف', price: 3500000,
        category: 'electronics', subcategory: 'phones', city: 'damascus', district: 'المزة' },
      { sellerId: users[2]._id, title: 'كنب زاوية 7 مقاعد', description: 'لون رمادي', price: 1500000,
        category: 'furniture', subcategory: 'sofas', city: 'aleppo' }
    ]);

    console.log('✅ Seed done');
    console.log(`   أدمن:  0900000000  /  ${ADMIN_PASSWORD}`);
    console.log(`   مستخدمين: 0991234567 و 0987654321  /  ${USER_PASSWORD}`);
    process.exit(0);
  } catch (e) { console.error(e.message); process.exit(1); }
})();