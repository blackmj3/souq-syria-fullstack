const { body } = require('express-validator');
const createReviewValidation = [
  body('postId').isMongoId().withMessage('معرف الإعلان غير صحيح'),
  body('reviewedUserId').isMongoId().withMessage('معرف المستخدم غير صحيح'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('التقييم يجب أن يكون من 1 إلى 5'),
  body('comment').optional().isString().isLength({ max: 500 }).withMessage('التعليق لا يمكن أن يتجاوز 500 حرف'),
  body('dealType').isIn(['استلام مباشر', 'شحن', 'لم تتم الصفقة']).withMessage('نوع الصفقة غير صحيح')
];
module.exports = { createReviewValidation };
