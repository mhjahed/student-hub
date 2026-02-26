const express = require('express');
const router = express.Router();

const {
  getDashboardStats,
  getStudents,
  getStudent,
  toggleBanStudent,
  getMessages,
  getAnalytics,
  getAdminBlogs
} = require('../controllers/adminController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// All routes require admin access
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Students
router.get('/students', getStudents);
router.get('/students/:id', getStudent);
router.put('/students/:id/ban', toggleBanStudent);

// Messages
router.get('/messages', getMessages);

// Analytics
router.get('/analytics', getAnalytics);

// Blogs
router.get('/blogs', getAdminBlogs);

module.exports = router;