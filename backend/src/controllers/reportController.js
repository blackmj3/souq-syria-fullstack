const Report = require('../models/Report');
const User = require('../models/User');
const Post = require('../models/Post');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const STATUSES = ['pending', 'resolved', 'dismissed'];
const REASONS = ['scam', 'harassment', 'wrong_info', 'prohibited_item', 'other'];

const createReport = asyncHandler(async (req, res) => {
  const { reportedUserId, postId, reason, details } = req.body;
  if (reportedUserId === req.user._id.toString()) throw new ApiError(400, 'لا يمكنك الإبلاغ عن نفسك');
  if (!(await User.findById(reportedUserId))) throw new ApiError(404, 'المستخدم المُبلَّغ عنه غير موجود');
  if (postId && !(await Post.findById(postId))) throw new ApiError(404, 'الإعلان غير موجود');

  const dupQuery = { reporterId: req.user._id, reportedUserId };
  if (postId) dupQuery.postId = postId;
  if (await Report.findOne(dupQuery)) throw new ApiError(409, 'لقد قمت بالإبلاغ مسبقاً');

  const report = await Report.create({ reporterId: req.user._id, reportedUserId, postId, reason, details });
  await User.findByIdAndUpdate(reportedUserId, { $inc: { reportsCount: 1 } });
  res.status(201).json(new ApiResponse(201, report, 'تم إرسال البلاغ بنجاح'));
});

// GET /api/reports?status=&reason=&page=&limit=   (أدمن)
const getReports = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 50);
  const query = {};
  if (STATUSES.includes(req.query.status)) query.status = req.query.status;
  if (REASONS.includes(req.query.reason)) query.reason = req.query.reason;

  const [reports, total, grouped] = await Promise.all([
    Report.find(query)
      .populate('reporterId', 'name phone city')
      .populate('reportedUserId', 'name phone city reportsCount isBanned role createdAt')
      .populate('postId', 'title price images status')
      .sort('-createdAt').limit(limit).skip((page - 1) * limit),
    Report.countDocuments(query),
    Report.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }])
  ]);

  const counts = { pending: 0, resolved: 0, dismissed: 0 };
  grouped.forEach((g) => { counts[g._id] = g.n; });

  res.status(200).json(new ApiResponse(200,
    { reports, counts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
    'تم جلب البلاغات بنجاح'));
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!report) throw new ApiError(404, 'البلاغ غير موجود');
  res.status(200).json(new ApiResponse(200, report, 'تم تحديث حالة البلاغ بنجاح'));
});

module.exports = { createReport, getReports, updateReportStatus };