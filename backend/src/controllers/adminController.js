const User = require('../models/User');
const Post = require('../models/Post');
const Report = require('../models/Report');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats
const stats = asyncHandler(async (req, res) => {
  const [users, activePosts, banned, pendingReports] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments({ status: 'active' }),
    User.countDocuments({ isBanned: true }),
    Report.countDocuments({ status: 'pending' })
  ]);
  res.status(200).json(new ApiResponse(200, { users, activePosts, banned, pendingReports }, 'إحصائيات'));
});

// PUT /api/admin/users/:id/ban   body: { banned: true|false, reason? }
const setBan = asyncHandler(async (req, res) => {
  const banned = req.body.banned === true || req.body.banned === 'true';
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'المستخدم غير موجود');
  if (user.role === 'admin') throw new ApiError(400, 'لا يمكن حظر حساب أدمن');

  user.isBanned = banned;
  user.bannedReason = banned ? String(req.body.reason || '').slice(0, 200) : undefined;
  await user.save();

  // عند الحظر: نخفي إعلاناتو (ما منرجعها تلقائياً عند رفع الحظر)
  if (banned) {
    await Post.updateMany({ sellerId: user._id, status: { $in: ['active', 'reserved'] } }, { status: 'expired' });
  }
  res.status(200).json(new ApiResponse(200, { _id: user._id, isBanned: user.isBanned },
    banned ? 'تم حظر المستخدم' : 'تم رفع الحظر'));
});

module.exports = { stats, setBan };