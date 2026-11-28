const Notification = require('../models/Notification');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const [items, unread] = await Promise.all([
    Notification.find({ userId: req.user._id }).sort('-createdAt').limit(30),
    Notification.countDocuments({ userId: req.user._id, read: false })
  ]);
  res.status(200).json(new ApiResponse(200, { items, unread }, 'تم جلب الإشعارات'));
});

const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });
  res.status(200).json(new ApiResponse(200, null, 'تم'));
});

const markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, userId: req.user._id }, { read: true });
  res.status(200).json(new ApiResponse(200, null, 'تم'));
});

module.exports = { list, markAllRead, markRead };