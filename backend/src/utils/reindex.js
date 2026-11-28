require('dotenv').config();
const mongoose = require('mongoose');
const Post = require('../models/Post');
const { buildSearchText } = require('./search');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const posts = await Post.find({});
    if (posts.length) {
      await Post.bulkWrite(posts.map((p) => ({
        updateOne: { filter: { _id: p._id }, update: { $set: { searchText: buildSearchText(p) } } }
      })));
    }
    console.log(`✅ تمت فهرسة ${posts.length} إعلان`);
    process.exit(0);
  } catch (e) { console.error(e); process.exit(1); }
})();