const Expense = require('../models/Expense');
const ExpenseCategory = require('../models/ExpenseCategory');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getWeekRange, getMonthRange, getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get all expenses for logged in user
// @route   GET /api/v1/expenses
// @access  Private
const getExpenses = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, category, startDate, endDate, sort = '-date' } = req.query;

  const query = { user: req.user.id };

  // Filter by category
  if (category) {
    query.category = category;
  }

  // Filter by date range
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const { skip } = getPagination(page, limit);

  const [expenses, total] = await Promise.all([
    Expense.find(query)
      .populate('category', 'name icon color')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Expense.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, expenses, pagination, 'Expenses retrieved successfully');
});

// @desc    Get single expense
// @route   GET /api/v1/expenses/:id
// @access  Private
const getExpense = asyncHandler(async (req, res, next) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    user: req.user.id
  }).populate('category', 'name icon color subcategories');

  if (!expense) {
    return next(new ApiError('Expense not found', 404));
  }

  ApiResponse.success(res, 'Expense retrieved successfully', { expense });
});

// @desc    Create new expense
// @route   POST /api/v1/expenses
// @access  Private
const createExpense = asyncHandler(async (req, res, next) => {
  const { category, subcategory, amount, currency, title, description, date, paymentMethod, tags } = req.body;

  // Verify category exists
  const categoryExists = await ExpenseCategory.findById(category);
  if (!categoryExists) {
    return next(new ApiError('Invalid category', 400));
  }

  const expense = await Expense.create({
    user: req.user.id,
    country: req.user.country,
    category,
    subcategory,
    amount,
    currency: currency || req.user.preferences?.currency || 'USD',
    title,
    description,
    date: date || new Date(),
    paymentMethod,
    tags
  });

  const populatedExpense = await Expense.findById(expense._id)
    .populate('category', 'name icon color');

  ApiResponse.created(res, 'Expense created successfully', { expense: populatedExpense });
});

// @desc    Update expense
// @route   PUT /api/v1/expenses/:id
// @access  Private
const updateExpense = asyncHandler(async (req, res, next) => {
  let expense = await Expense.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!expense) {
    return next(new ApiError('Expense not found', 404));
  }

  // If updating category, verify it exists
  if (req.body.category) {
    const categoryExists = await ExpenseCategory.findById(req.body.category);
    if (!categoryExists) {
      return next(new ApiError('Invalid category', 400));
    }
  }

  expense = await Expense.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  ).populate('category', 'name icon color');

  ApiResponse.success(res, 'Expense updated successfully', { expense });
});

// @desc    Delete expense
// @route   DELETE /api/v1/expenses/:id
// @access  Private
const deleteExpense = asyncHandler(async (req, res, next) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!expense) {
    return next(new ApiError('Expense not found', 404));
  }

  await expense.deleteOne();

  ApiResponse.success(res, 'Expense deleted successfully');
});

// @desc    Get expense categories
// @route   GET /api/v1/expenses/categories
// @access  Private
const getCategories = asyncHandler(async (req, res, next) => {
  const categories = await ExpenseCategory.find({ isActive: true })
    .sort('sortOrder name');

  ApiResponse.success(res, 'Categories retrieved successfully', { categories });
});

// @desc    Get weekly expenses
// @route   GET /api/v1/expenses/weekly
// @access  Private
const getWeeklyExpenses = asyncHandler(async (req, res, next) => {
  const { weekOffset = 0 } = req.query;
  
  const today = new Date();
  today.setDate(today.getDate() - (weekOffset * 7));
  
  const { startOfWeek, endOfWeek } = getWeekRange(today);

  const expenses = await Expense.find({
    user: req.user.id,
    date: { $gte: startOfWeek, $lte: endOfWeek }
  })
    .populate('category', 'name icon color')
    .sort('-date');

  // Calculate totals
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  // Group by day
  const dailyTotals = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(startOfWeek);
    dayDate.setDate(startOfWeek.getDate() + i);
    const dayStart = new Date(dayDate.setHours(0, 0, 0, 0));
    const dayEnd = new Date(dayDate.setHours(23, 59, 59, 999));
    
    const dayExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate >= dayStart && expDate <= dayEnd;
    });
    
    dailyTotals.push({
      date: dayStart.toISOString().split('T')[0],
      dayName: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
      total: dayExpenses.reduce((sum, exp) => sum + exp.amount, 0),
      count: dayExpenses.length
    });
  }

  // Group by category
  const categoryTotals = await Expense.aggregate([
    {
      $match: {
        user: req.user._id,
        date: { $gte: startOfWeek, $lte: endOfWeek }
      }
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'expensecategories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryInfo'
      }
    },
    { $unwind: '$categoryInfo' },
    {
      $project: {
        category: '$categoryInfo.name',
        icon: '$categoryInfo.icon',
        color: '$categoryInfo.color',
        total: 1,
        count: 1
      }
    },
    { $sort: { total: -1 } }
  ]);

  ApiResponse.success(res, 'Weekly expenses retrieved successfully', {
    period: {
      start: startOfWeek,
      end: endOfWeek,
      weekOffset: parseInt(weekOffset)
    },
    summary: {
      total,
      count: expenses.length,
      average: expenses.length > 0 ? total / expenses.length : 0
    },
    dailyTotals,
    categoryTotals,
    expenses
  });
});

// @desc    Get monthly expenses
// @route   GET /api/v1/expenses/monthly
// @access  Private
const getMonthlyExpenses = asyncHandler(async (req, res, next) => {
  const { month, year } = req.query;
  
  const targetDate = new Date();
  if (year) targetDate.setFullYear(parseInt(year));
  if (month) targetDate.setMonth(parseInt(month) - 1);
  
  const { startOfMonth, endOfMonth } = getMonthRange(targetDate);

  const expenses = await Expense.find({
    user: req.user.id,
    date: { $gte: startOfMonth, $lte: endOfMonth }
  })
    .populate('category', 'name icon color')
    .sort('-date');

  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Group by week
  const weeklyTotals = [];
  let weekStart = new Date(startOfMonth);
  let weekNum = 1;
  
  while (weekStart <= endOfMonth) {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    if (weekEnd > endOfMonth) weekEnd.setTime(endOfMonth.getTime());
    
    const weekExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate >= weekStart && expDate <= weekEnd;
    });
    
    weeklyTotals.push({
      week: weekNum,
      start: weekStart.toISOString().split('T')[0],
      end: weekEnd.toISOString().split('T')[0],
      total: weekExpenses.reduce((sum, exp) => sum + exp.amount, 0),
      count: weekExpenses.length
    });
    
    weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() + 1);
    weekNum++;
  }

  // Group by category
  const categoryTotals = await Expense.aggregate([
    {
      $match: {
        user: req.user._id,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      }
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'expensecategories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryInfo'
      }
    },
    { $unwind: '$categoryInfo' },
    {
      $project: {
        category: '$categoryInfo.name',
        icon: '$categoryInfo.icon',
        color: '$categoryInfo.color',
        total: 1,
        count: 1
      }
    },
    { $sort: { total: -1 } }
  ]);

  // Daily breakdown
  const dailyTotals = [];
  const daysInMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dayDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), day);
    const dayExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getDate() === day;
    });
    
    dailyTotals.push({
      day,
      date: dayDate.toISOString().split('T')[0],
      total: dayExpenses.reduce((sum, exp) => sum + exp.amount, 0),
      count: dayExpenses.length
    });
  }

  ApiResponse.success(res, 'Monthly expenses retrieved successfully', {
    period: {
      month: targetDate.getMonth() + 1,
      year: targetDate.getFullYear(),
      monthName: targetDate.toLocaleDateString('en-US', { month: 'long' }),
      start: startOfMonth,
      end: endOfMonth
    },
    summary: {
      total,
      count: expenses.length,
      average: expenses.length > 0 ? total / expenses.length : 0,
      dailyAverage: total / daysInMonth
    },
    weeklyTotals,
    dailyTotals,
    categoryTotals,
    expenses
  });
});

// @desc    Get expense analytics/dashboard
// @route   GET /api/v1/expenses/analytics
// @access  Private
const getAnalytics = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const currentDate = new Date();
  
  // Current month range
  const { startOfMonth: currentMonthStart, endOfMonth: currentMonthEnd } = getMonthRange(currentDate);
  
  // Last month range
  const lastMonthDate = new Date(currentDate);
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
  const { startOfMonth: lastMonthStart, endOfMonth: lastMonthEnd } = getMonthRange(lastMonthDate);
  
  // Current week range
  const { startOfWeek, endOfWeek } = getWeekRange(currentDate);

  // Get all time stats
  const [
    totalAllTime,
    currentMonthTotal,
    lastMonthTotal,
    currentWeekTotal,
    categoryBreakdown,
    monthlyTrend,
    recentExpenses
  ] = await Promise.all([
    // All time total
    Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]),
    
    // Current month
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: currentMonthStart, $lte: currentMonthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]),
    
    // Last month
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]),
    
    // Current week
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: startOfWeek, $lte: endOfWeek } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]),
    
    // Category breakdown (current month)
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: currentMonthStart, $lte: currentMonthEnd } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'expensecategories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      {
        $project: {
          name: '$categoryInfo.name',
          icon: '$categoryInfo.icon',
          color: '$categoryInfo.color',
          total: 1,
          count: 1
        }
      },
      { $sort: { total: -1 } }
    ]),
    
    // Last 6 months trend
    Expense.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(currentDate.getFullYear(), currentDate.getMonth() - 5, 1)
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          total: 1,
          count: 1
        }
      }
    ]),
    
    // Recent expenses
    Expense.find({ user: userId })
      .populate('category', 'name icon color')
      .sort('-date')
      .limit(5)
  ]);

  // Calculate month-over-month change
  const currentMonthValue = currentMonthTotal[0]?.total || 0;
  const lastMonthValue = lastMonthTotal[0]?.total || 0;
  const monthChange = lastMonthValue > 0 
    ? ((currentMonthValue - lastMonthValue) / lastMonthValue) * 100 
    : 0;

  ApiResponse.success(res, 'Analytics retrieved successfully', {
    overview: {
      totalAllTime: totalAllTime[0]?.total || 0,
      totalTransactions: totalAllTime[0]?.count || 0,
      currentMonth: {
        total: currentMonthValue,
        count: currentMonthTotal[0]?.count || 0
      },
      lastMonth: {
        total: lastMonthValue,
        count: lastMonthTotal[0]?.count || 0
      },
      currentWeek: {
        total: currentWeekTotal[0]?.total || 0,
        count: currentWeekTotal[0]?.count || 0
      },
      monthChange: Math.round(monthChange * 100) / 100
    },
    categoryBreakdown,
    monthlyTrend: monthlyTrend.map(item => ({
      ...item,
      monthName: new Date(item.year, item.month - 1).toLocaleDateString('en-US', { month: 'short' })
    })),
    recentExpenses
  });
});

// @desc    Get country expense averages
// @route   GET /api/v1/expenses/country-averages
// @access  Public
const getCountryAverages = asyncHandler(async (req, res, next) => {
  const Country = require('../models/Country');
  
  const countries = await Country.find({ isActive: true });
  
  const countryStats = await Promise.all(
    countries.map(async (country) => {
      const stats = await Expense.getCountryAverage(country._id);
      return {
        country: {
          id: country._id,
          name: country.name,
          code: country.code,
          flag: country.flag,
          currency: country.currency,
          currencySymbol: country.currencySymbol
        },
        averageMonthly: Math.round(stats.averagePerUser || 0),
        totalStudents: stats.totalUsers || 0
      };
    })
  );

  // Sort by average cost
  countryStats.sort((a, b) => b.averageMonthly - a.averageMonthly);

  ApiResponse.success(res, 'Country averages retrieved successfully', {
    countries: countryStats
  });
});

// @desc    Export expenses to CSV
// @route   GET /api/v1/expenses/export
// @access  Private
const exportExpenses = asyncHandler(async (req, res, next) => {
  const { startDate, endDate, format = 'json' } = req.query;

  const query = { user: req.user.id };
  
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const expenses = await Expense.find(query)
    .populate('category', 'name')
    .sort('-date')
    .lean();

  if (format === 'csv') {
    const csvData = expenses.map(exp => ({
      Date: new Date(exp.date).toLocaleDateString(),
      Title: exp.title,
      Category: exp.category?.name || 'Unknown',
      Amount: exp.amount,
      Currency: exp.currency,
      PaymentMethod: exp.paymentMethod,
      Description: exp.description || ''
    }));

    // Convert to CSV string
    const headers = Object.keys(csvData[0] || {}).join(',');
    const rows = csvData.map(row => Object.values(row).join(','));
    const csv = [headers, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    return res.send(csv);
  }

  ApiResponse.success(res, 'Expenses exported successfully', { expenses });
});

module.exports = {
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
};