const Review = require('../models/Review');
const Post = require('../models/Post');
const ContactRequest = require('../models/ContactRequest');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const createReview = asyncHandler(async (req, res) => {
  const { postId, reviewedUserId, rating, comment, dealType } = req.body;
  const me = req.user._id.toString();

  if (reviewedUserId === me) throw new ApiError(400, 'لا يمكنك تقييم نفسك');
  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, 'الإعلان غير موجود');

  // لازم يكون في طلب تواصل مقبول بين الطرفين على هذا الإعلان
  const deal = await ContactRequest.findOne({
    postId, status: 'accepted',
    $or: [{ buyerId: me, sellerId: reviewedUserId }, { sellerId: me, buyerId: reviewedUserId }]
  });
  if (!deal) throw new ApiError(403, 'لا يمكنك التقييم إلا بعد تواصل مقبول بينكما على هذا الإعلان');

  if (await Review.findOne({ postId, reviewerId: me, reviewedUserId }))
    throw new ApiError(409, 'لقد قمت بتقييم هذا المستخدم مسبقاً');

  const review = await Review.create({ postId, reviewerId: me, reviewedUserId, rating, comment, dealType });
  res.status(201).json(new ApiResponse(201, review, 'تم إضافة التقييم بنجاح'));
});

const getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewedUserId: req.params.userId })
    .populate('reviewerId', 'name city').sort('-createdAt');
  res.status(200).json(new ApiResponse(200, reviews, 'تم جلب التقييمات بنجاح'));
});

module.exports = { createReview, getUserReviews };
