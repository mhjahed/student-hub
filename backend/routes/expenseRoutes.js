const express = require('express');
const router = express.Router();

const {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  getCategories,
  getWeeklyExpenses,
  getMonthlyExpenses,
  getAnalytics,
  getCountryAverages,
  exportExpenses
} = require('../controllers/expenseController');

const { protect } = require('../middlewares/authMiddleware');

// Public routes
router.get('/country-averages', getCountryAverages);

// Protected routes
router.use(protect);

// Categories
router.get('/categories', getCategories);

// Analytics & Reports
router.get('/analytics', getAnalytics);
router.get('/weekly', getWeeklyExpenses);
router.get('/monthly', getMonthlyExpenses);
router.get('/export', exportExpenses);

// CRUD
router.route('/')
  .get(getExpenses)
  .post(createExpense);

router.route('/:id')
  .get(getExpense)
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;