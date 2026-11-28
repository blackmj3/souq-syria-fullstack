const crypto = require('crypto');
const Post = require('../models/Post');
const PostView = require('../models/PostView');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { buildSearchFilter } = require('../utils/search');
const { CATEGORIES, SUBCATEGORIES, CITIES } = require('../config/constants');

const SORTS = ['-createdAt', 'createdAt', 'price', '-price', '-viewsCount'];
const str = (v) => (typeof v === 'string' && v ? v : undefined);
const SELLER_FIELDS = 'name avatar rating ratingCount isPhoneVerified city district createdAt';
const getPosts = asyncHandler(async (req, res) => {
  const city = str(req.query.city), category = str(req.query.category),
    subcategory = str(req.query.subcategory),
    search = str(req.query.search)?.slice(0, 60);
  const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), 500);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50);
  const sort = SORTS.includes(req.query.sort) ? req.query.sort : '-createdAt';

  const base = { status: 'active', expiresAt: { $gt: new Date() } };
  if (city) base.city = city;
  if (category) base.category = category;
  if (subcategory) base.subcategory = subcategory;
  const min = parseFloat(req.query.minPrice), max = parseFloat(req.query.maxPrice);
  if (!isNaN(min) || !isNaN(max)) {
    base.price = {};
    if (!isNaN(min)) base.price.$gte = min;
    if (!isNaN(max)) base.price.$lte = max;
  }

  // البحث: أولاً تطابق جزئي لكل الكلمات، وإذا ما في نتائج نوسّع لأي كلمة مع تسامح بالأخطاء
  let filter = { ...base };
  let relaxed = false;
  if (search) {
    const strict = buildSearchFilter(search, 'strict');
    if (strict) {
      filter = { ...base, ...strict };
      if ((await Post.countDocuments(filter)) === 0) {
        const loose = buildSearchFilter(search, 'any');
        if (loose) { filter = { ...base, ...loose }; relaxed = true; }
      }
    }
  }

  const [posts, total] = await Promise.all([
    Post.find(filter).populate('sellerId', SELLER_FIELDS).sort(sort).limit(limit).skip((page - 1) * limit),
    Post.countDocuments(filter)
  ]);

  res.status(200).json(new ApiResponse(200, {
    posts, relaxed,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  }, 'تم جلب الإعلانات بنجاح'));
});

// هوية المشاهِد: المستخدم المسجّل، أو بصمة (IP + متصفح) للزائر
const viewerKey = (req) =>
  req.user
    ? `u:${req.user._id}`
    : 'g:' + crypto.createHash('sha1').update(`${req.ip}|${req.get('user-agent') || ''}`).digest('hex');

const getPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, status: { $ne: 'deleted' } })
    .populate('sellerId', SELLER_FIELDS);
  if (!post) throw new ApiError(404, 'الإعلان غير موجود');

  const isOwner = req.user && post.sellerId?._id?.toString() === req.user._id.toString();
  if (!isOwner) {
    try {
      // الفهرس الفريد بيمنع تسجيل نفس المشاهِد مرتين خلال 24 ساعة
      await PostView.create({ postId: post._id, viewer: viewerKey(req) });
      await Post.updateOne({ _id: post._id }, { $inc: { viewsCount: 1 } });
      post.viewsCount += 1;
    } catch (e) {
      if (e.code !== 11000) console.error('view error:', e.message); // 11000 = مشاهدة مكررة، طبيعي
    }
  }

  res.status(200).json(new ApiResponse(200, post, 'تم جلب الإعلان بنجاح'));
});

const createPost = asyncHandler(async (req, res) => {
  const { title, description, price, currency, category, subcategory, city, district } = req.body;
  const images = (req.files || []).map((f) => ({ url: f.path, publicId: f.filename }));
  const post = await Post.create({
    sellerId: req.user._id, title, description, price,
    currency: currency || 'ل.س', category, subcategory, city, district, images
  });
  const populated = await Post.findById(post._id).populate('sellerId', SELLER_FIELDS);
  res.status(201).json(new ApiResponse(201, populated, 'تم إنشاء الإعلان بنجاح'));
});

const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post || post.status === 'deleted') throw new ApiError(404, 'الإعلان غير موجود');
  if (post.sellerId.toString() !== req.user._id.toString())
    throw new ApiError(403, 'غير مصرح لك بتعديل هذا الإعلان');
  if (post.status === 'expired' && req.body.status === 'active')
    throw new ApiError(400, 'لا يمكن تفعيل إعلان منتهي الصلاحية');

  ['title', 'description', 'price', 'currency', 'category', 'subcategory', 'city', 'district', 'status']
    .forEach((f) => { if (req.body[f] !== undefined) post.set(f, req.body[f]); });
  if (req.files?.length) {
    post.images.push(...req.files.map((f) => ({ url: f.path, publicId: f.filename })));
    if (post.images.length > 5) throw new ApiError(400, 'الحد الأقصى 5 صور');
  }
  await post.save();
  await post.populate('sellerId', SELLER_FIELDS);
  res.status(200).json(new ApiResponse(200, post, 'تم تحديث الإعلان بنجاح'));
});

const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post || post.status === 'deleted') throw new ApiError(404, 'الإعلان غير موجود');
  if (post.sellerId.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    throw new ApiError(403, 'غير مصرح لك بحذف هذا الإعلان');
  post.status = 'deleted';
  await post.save();
  res.status(200).json(new ApiResponse(200, null, 'تم حذف الإعلان بنجاح'));
});

const getMyPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({ sellerId: req.user._id, status: { $ne: 'deleted' } }).sort('-createdAt');
  res.status(200).json(new ApiResponse(200, posts, 'تم جلب إعلاناتك بنجاح'));
});

const getCategories = asyncHandler(async (req, res) =>
  res.status(200).json(new ApiResponse(200,
    { categories: CATEGORIES, subcategories: SUBCATEGORIES, cities: CITIES }, 'تم جلب التصنيفات بنجاح')));

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, getMyPosts, getCategories };