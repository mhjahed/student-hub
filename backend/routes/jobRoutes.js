const express = require('express');
const router = express.Router();

const {
  getJobs,
  getJob,
  getFeaturedJobs,
  getStudentFriendlyJobs,
  createJob,
  updateJob,
  deleteJob
} = require('../controllers/jobController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Public routes
router.get('/', getJobs);
router.get('/featured', getFeaturedJobs);
router.get('/student-friendly', getStudentFriendlyJobs);
router.get('/:slug', getJob);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.post('/', createJob);
router.put('/:id', updateJob);
router.delete('/:id', deleteJob);

module.exports = router;