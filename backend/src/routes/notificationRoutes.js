const router = require('express').Router();
const { list, markAllRead, markRead } = require('../controllers/notificationController');
const { protect } = require('../middlewares/auth');

router.get('/', protect, list);
router.put('/read-all', protect, markAllRead);
router.put('/:id/read', protect, markRead);

module.exports = router;