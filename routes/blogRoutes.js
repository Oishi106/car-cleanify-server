const express = require('express');
const router = express.Router();
const {
  getBlogs,
  getAdminBlogs,
  getBlogPost,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} = require('../controllers/blogController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin/all', protect, adminOnly, getAdminBlogs);

router.route('/')
  .get(getBlogs)
  .post(protect, adminOnly, createBlogPost);

router.get('/:slug', getBlogPost);

router.route('/:id')
  .put(protect, adminOnly, updateBlogPost)
  .delete(protect, adminOnly, deleteBlogPost);

module.exports = router;
