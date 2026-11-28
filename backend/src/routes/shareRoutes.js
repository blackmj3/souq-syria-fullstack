const router = require('express').Router();
const { sharePost } = require('../controllers/shareController');

router.get('/:id', sharePost);

module.exports = router;