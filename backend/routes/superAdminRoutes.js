const express = require('express');
const router = express.Router();

const {
  getDashboardStats,
  getAdmins,
  createAdmin,
  deleteAdmin,
  getSystemLogs
} = require('../controllers/superAdminController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// All routes require super admin access
router.use(protect);
router.use(authorize('superadmin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Admin Management
router.route('/admins')
  .get(getAdmins)
  .post(createAdmin);

router.delete('/admins/:id', deleteAdmin);

// System Logs
router.get('/logs', getSystemLogs);

module.exports = router;