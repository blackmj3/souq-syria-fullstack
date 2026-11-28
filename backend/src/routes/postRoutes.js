const express = require('express');
const router = express.Router();
const {
  getPosts, getPost, createPost, updatePost, deletePost, getMyPosts, getCategories
} = require('../controllers/postController');
const { protect, optionalAuth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createPostValidation, updatePostValidation } = require('../validations/postValidation');
const upload = require('../middlewares/upload');
const { readLimiter, postLimiter, actionLimiter } = require('../middlewares/rateLimiters');

router.get('/categories', getCategories);
router.get('/my-posts', protect, getMyPosts);

// الترتيب مهم: الحد قبل الرفع حتى ما ينرفع شي لو وصل المستخدم للسقف
router.route('/')
  .get(readLimiter, optionalAuth, getPosts)
  .post(protect, postLimiter, upload.array('images', 5), createPostValidation, validate, createPost);

router.route('/:id')
  .get(readLimiter, optionalAuth, getPost)
  .put(protect, actionLimiter, upload.array('images', 5), updatePostValidation, validate, updatePost)
  .delete(protect, actionLimiter, deletePost);

module.exports = router;