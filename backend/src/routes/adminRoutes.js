const router = require('express').Router();
const { body } = require('express-validator');
const { stats, setBan } = require('../controllers/adminController');
const { protect, restrictTo } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

router.use(protect, restrictTo('admin'));

router.get('/stats', stats);
router.put('/users/:id/ban',
  body('banned').isBoolean().withMessage('القيمة غير صحيحة'),
  body('reason').optional().isString().isLength({ max: 200 }).withMessage('السبب طويل'),
  validate, setBan);

module.exports = router;