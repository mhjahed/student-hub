const express = require('express');
const router = express.Router();

const {
  getUniversities,
  getUniversity,
  getFeaturedUniversities,
  getUniversitiesByCountry,
  createUniversity,
  updateUniversity,
  deleteUniversity,
  compareUniversities
} = require('../controllers/universityController');

const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Public routes
router.get('/', getUniversities);
router.get('/featured', getFeaturedUniversities);
router.post('/compare', compareUniversities);
router.get('/country/:countryId', getUniversitiesByCountry);
router.get('/:slug', getUniversity);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.post('/', createUniversity);
router.put('/:id', updateUniversity);
router.delete('/:id', deleteUniversity);

module.exports = router;