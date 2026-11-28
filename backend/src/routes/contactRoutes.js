const express = require('express');
const router = express.Router();
const {
  requestContact, getReceivedRequests, getSentRequests, acceptRequest, rejectRequest, answerDeal
} = require('../controllers/contactController');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { requestContactValidation } = require('../validations/contactValidation');
const { contactLimiter, actionLimiter } = require('../middlewares/rateLimiters');

router.post('/posts/:id/contact', protect, contactLimiter, requestContactValidation, validate, requestContact);
router.get('/received', protect, getReceivedRequests);
router.get('/sent', protect, getSentRequests);
router.put('/:id/accept', protect, actionLimiter, acceptRequest);
router.put('/:id/reject', protect, actionLimiter, rejectRequest);
router.put('/:id/deal', protect, actionLimiter, answerDeal);

module.exports = router;