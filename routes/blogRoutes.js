const express = require('express');
const router = express.Router();
const {
  getBlogs,
  getBlogPost,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} = require('../controllers/blogController');
const { protect, adminOnly } = require('../middleware/auth');

router.route('/')
  .get(getBlogs)
  .post(protect, adminOnly, createBlogPost);

router.get('/:slug', getBlogPost);

router.route('/:id')
  .put(protect, adminOnly, updateBlogPost)
  .delete(protect, adminOnly, deleteBlogPost);

module.exports = router;
