const { body } = require('express-validator');
const createReportValidation = [
  body('reportedUserId').isMongoId().withMessage('معرف المستخدم غير صحيح'),
  body('postId').optional().isMongoId().withMessage('معرف الإعلان غير صحيح'),
  body('reason').isIn(['scam', 'harassment', 'wrong_info', 'prohibited_item', 'other']).withMessage('سبب البلاغ غير صحيح'),
  body('details').optional().isString().isLength({ max: 500 }).withMessage('التفاصيل لا يمكن أن تتجاوز 500 حرف')
];
const updateReportValidation = [
  body('status').isIn(['pending', 'resolved', 'dismissed']).withMessage('الحالة غير صحيحة')
];
module.exports = { createReportValidation, updateReportValidation };
