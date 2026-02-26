const express = require('express');
const router = express.Router();

const {
  getBlogs,
  getBlog,
  getFeaturedBlogs,
  getBlogsByCategory,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike,
  getAdminBlogs
} = require('../controllers/blogController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Public routes
router.get('/', getBlogs);
router.get('/featured', getFeaturedBlogs);
router.get('/category/:category', getBlogsByCategory);
router.get('/:slug', getBlog);

// Protected routes
router.post('/:id/like', protect, toggleLike);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.get('/admin/list', getAdminBlogs);
router.post('/', createBlog);
router.put('/:id', updateBlog);
router.delete('/:id', deleteBlog);

module.exports = router;