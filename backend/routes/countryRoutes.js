const express = require('express');
const router = express.Router();

// Import controller
const {
  getCountries,
  getCountry,
  getCountryByCode,
  getActiveCountries,
  createCountry,
  updateCountry,
  deleteCountry,
  toggleCountryStatus,
  getCountryStats,
  compareCountries
} = require('../controllers/countryController');

// Import middlewares
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Public routes
router.get('/', getCountries);
router.get('/list/active', getActiveCountries);
router.get('/compare', compareCountries);
router.get('/code/:code', getCountryByCode);
router.get('/:id', getCountry);
router.get('/:id/stats', getCountryStats);

// Protected routes (Super Admin only)
router.use(protect);
router.use(authorize('superadmin'));

router.post('/', createCountry);
router.put('/:id', updateCountry);
router.delete('/:id', deleteCountry);
router.put('/:id/toggle-status', toggleCountryStatus);

module.exports = router;