const router = require('express').Router();
const { createReport, getReports, updateReportStatus } = require('../controllers/reportController');
const { protect, restrictTo } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createReportValidation, updateReportValidation } = require('../validations/reportValidation');
const { reportLimiter } = require('../middlewares/rateLimiters');

router.post('/', protect, reportLimiter, createReportValidation, validate, createReport);
router.get('/', protect, restrictTo('admin'), getReports);
router.put('/:id', protect, restrictTo('admin'), updateReportValidation, validate, updateReportStatus);
module.exports = router;