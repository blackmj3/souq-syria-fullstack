const router = require('express').Router();
const { createReview, getUserReviews } = require('../controllers/reviewController');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createReviewValidation } = require('../validations/reviewValidation');
const { reviewLimiter } = require('../middlewares/rateLimiters');

router.post('/', protect, reviewLimiter, createReviewValidation, validate, createReview);
router.get('/user/:userId', getUserReviews);
module.exports = router;