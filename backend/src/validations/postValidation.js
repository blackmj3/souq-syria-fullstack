const { body } = require('express-validator');
const { CITIES, CATEGORIES, SUBCATEGORIES } = require('../config/constants');

const sub = body('subcategory').optional().custom((value, { req }) => {
  const cat = req.body.category;
  if (value && cat && (!SUBCATEGORIES[cat] || !SUBCATEGORIES[cat][value])) throw new Error('التصنيف الفرعي غير صحيح');
  return true;
});

const createPostValidation = [
  body('title').trim().notEmpty().withMessage('العنوان مطلوب').isLength({ max: 100 }).withMessage('العنوان لا يمكن أن يتجاوز 100 حرف'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('الوصف لا يمكن أن يتجاوز 1000 حرف'),
  body('price').notEmpty().withMessage('السعر مطلوب').isFloat({ min: 0 }).withMessage('السعر يجب أن يكون رقماً غير سالب'),
  body('category').notEmpty().withMessage('التصنيف مطلوب').isIn(Object.keys(CATEGORIES)).withMessage('التصنيف غير صحيح'),
  sub,
  body('city').notEmpty().withMessage('المدينة مطلوبة').isIn(Object.keys(CITIES)).withMessage('المدينة غير صحيحة'),
  body('district').optional().trim().isLength({ max: 50 }).withMessage('الحي لا يمكن أن يتجاوز 50 حرف')
];

const updatePostValidation = [
  body('title').optional().trim().notEmpty().isLength({ max: 100 }).withMessage('العنوان غير صحيح'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('الوصف لا يمكن أن يتجاوز 1000 حرف'),
  body('price').optional().isFloat({ min: 0 }).withMessage('السعر يجب أن يكون رقماً غير سالب'),
  body('category').optional().isIn(Object.keys(CATEGORIES)).withMessage('التصنيف غير صحيح'),
  sub,
  body('city').optional().isIn(Object.keys(CITIES)).withMessage('المدينة غير صحيحة'),
  body('status').optional().isIn(['active', 'reserved', 'sold']).withMessage('الحالة غير صحيحة')
];

module.exports = { createPostValidation, updatePostValidation };
