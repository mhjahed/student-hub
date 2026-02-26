const express = require('express');
const router = express.Router();

const {
  getScholarships,
  getScholarship,
  getFeaturedScholarships,
  getClosingSoon,
  createScholarship,
  updateScholarship,
  deleteScholarship
} = require('../controllers/scholarshipController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Public routes
router.get('/', getScholarships);
router.get('/featured', getFeaturedScholarships);
router.get('/closing-soon', getClosingSoon);
router.get('/:slug', getScholarship);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.post('/', createScholarship);
router.put('/:id', updateScholarship);
router.delete('/:id', deleteScholarship);

module.exports = router;