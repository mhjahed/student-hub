const User = require('../models/User');
const Blog = require('../models/Blog');
const University = require('../models/University');
const Scholarship = require('../models/Scholarship');
const Job = require('../models/Job');
const Expense = require('../models/Expense');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get admin dashboard stats
// @route   GET /api/v1/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res, next) => {
  const countryId = req.user.assignedCountry;

  if (!countryId && req.user.role !== 'superadmin') {
    return next(new ApiError('No country assigned', 400));
  }

  const countryFilter = req.user.role === 'superadmin' ? {} : { country: countryId };

  // Get all stats in parallel
  const [
    totalStudents,
    totalBlogs,
    publishedBlogs,
    totalUniversities,
    totalScholarships,
    openScholarships,
    totalJobs,
    activeJobs,
    unreadMessages,
    recentStudents,
    recentBlogs,
    monthlyExpenseAvg
  ] = await Promise.all([
    // Students count
    User.countDocuments({ ...countryFilter, role: 'student', isActive: true }),
    
    // Blogs count
    Blog.countDocuments(countryFilter),
    Blog.countDocuments({ ...countryFilter, status: 'published' }),
    
    // Universities count
    University.countDocuments({ ...countryFilter, isActive: true }),
    
    // Scholarships count
    Scholarship.countDocuments({ ...countryFilter, isActive: true }),
    Scholarship.countDocuments({ ...countryFilter, status: 'open', isActive: true }),
    
    // Jobs count
    Job.countDocuments({ ...countryFilter, isActive: true }),
    Job.countDocuments({ ...countryFilter, status: 'active', isActive: true }),
    
    // Unread messages
    Conversation.aggregate([
      { $match: req.user.role === 'superadmin' ? {} : { country: countryId } },
      { $group: { _id: null, total: { $sum: '$unreadCount.admin' } } }
    ]),
    
    // Recent students
    User.find({ ...countryFilter, role: 'student' })
      .select('firstName lastName email avatar createdAt')
      .sort('-createdAt')
      .limit(5),
    
    // Recent blogs
    Blog.find(countryFilter)
      .select('title status views createdAt')
      .sort('-createdAt')
      .limit(5),
    
    // Average monthly expense for country
    Expense.aggregate([
      { $match: countryFilter },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $group: { _id: null, average: { $avg: '$total' } } }
    ])
  ]);

  // Get growth stats (compare with last month)
  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  const [studentsLastMonth, studentsThisMonth] = await Promise.all([
    User.countDocuments({
      ...countryFilter,
      role: 'student',
      createdAt: {
        $gte: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1),
        $lt: new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 1)
      }
    }),
    User.countDocuments({
      ...countryFilter,
      role: 'student',
      createdAt: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      }
    })
  ]);

  const studentGrowth = studentsLastMonth > 0
    ? ((studentsThisMonth - studentsLastMonth) / studentsLastMonth) * 100
    : studentsThisMonth > 0 ? 100 : 0;

  ApiResponse.success(res, 'Dashboard stats retrieved', {
    overview: {
      totalStudents,
      studentGrowth: Math.round(studentGrowth),
      totalBlogs,
      publishedBlogs,
      totalUniversities,
      totalScholarships,
      openScholarships,
      totalJobs,
      activeJobs,
      unreadMessages: unreadMessages[0]?.total || 0,
      avgMonthlyExpense: Math.round(monthlyExpenseAvg[0]?.average || 0)
    },
    recentStudents,
    recentBlogs
  });
});

// @desc    Get students for admin's country
// @route   GET /api/v1/admin/students
// @access  Private/Admin
const getStudents = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, search, status } = req.query;
  const countryId = req.user.assignedCountry;

  const query = { role: 'student' };

  if (req.user.role !== 'superadmin') {
    query.country = countryId;
  }

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  if (status === 'active') query.isActive = true;
  if (status === 'inactive') query.isActive = false;
  if (status === 'banned') query.isBanned = true;

  const { skip } = getPagination(page, limit);

  const [students, total] = await Promise.all([
    User.find(query)
      .select('firstName lastName email avatar isActive isBanned lastLogin createdAt')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit)),
    User.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, students, pagination, 'Students retrieved');
});

// @desc    Get single student details
// @route   GET /api/v1/admin/students/:id
// @access  Private/Admin
const getStudent = asyncHandler(async (req, res, next) => {
  const student = await User.findById(req.params.id)
    .select('-password')
    .populate('country', 'name code flag');

  if (!student) {
    return next(new ApiError('Student not found', 404));
  }

  // Verify admin has access to this student
  if (req.user.role === 'admin' && 
      student.country?._id.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized to view this student', 403));
  }

  // Get student's expense summary
  const expenseSummary = await Expense.aggregate([
    { $match: { user: student._id } },
    {
      $group: {
        _id: null,
        totalExpenses: { $sum: '$amount' },
        count: { $sum: 1 },
        avgExpense: { $avg: '$amount' }
      }
    }
  ]);

  ApiResponse.success(res, 'Student details retrieved', {
    student,
    expenseSummary: expenseSummary[0] || { totalExpenses: 0, count: 0, avgExpense: 0 }
  });
});

// @desc    Ban/Unban student
// @route   PUT /api/v1/admin/students/:id/ban
// @access  Private/Admin
const toggleBanStudent = asyncHandler(async (req, res, next) => {
  const { reason } = req.body;

  const student = await User.findById(req.params.id);

  if (!student) {
    return next(new ApiError('Student not found', 404));
  }

  if (student.role !== 'student') {
    return next(new ApiError('Can only ban students', 400));
  }

  // Verify admin has access
  if (req.user.role === 'admin' && 
      student.country?.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  if (student.isBanned) {
    // Unban
    student.isBanned = false;
    student.banReason = null;
    student.bannedAt = null;
    student.bannedBy = null;
  } else {
    // Ban
    student.isBanned = true;
    student.banReason = reason || 'Violation of terms';
    student.bannedAt = new Date();
    student.bannedBy = req.user.id;
  }

  await student.save();

  ApiResponse.success(res, `Student ${student.isBanned ? 'banned' : 'unbanned'} successfully`, {
    student: {
      id: student._id,
      isBanned: student.isBanned,
      banReason: student.banReason
    }
  });
});

// @desc    Get admin messages/conversations
// @route   GET /api/v1/admin/messages
// @access  Private/Admin
const getMessages = asyncHandler(async (req, res, next) => {
  const { status, page = 1, limit = 20 } = req.query;
  const countryId = req.user.assignedCountry;
  const { skip } = getPagination(page, limit);

  const query = {};

  if (req.user.role === 'admin') {
    query.admin = req.user.id;
  }

  if (status) {
    query.status = status;
  }

  const [conversations, total] = await Promise.all([
    Conversation.find(query)
      .populate('student', 'firstName lastName email avatar')
      .populate('country', 'name flag')
      .sort('-updatedAt')
      .skip(skip)
      .limit(parseInt(limit)),
    Conversation.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, conversations, pagination, 'Messages retrieved');
});

// @desc    Get country analytics
// @route   GET /api/v1/admin/analytics
// @access  Private/Admin
const getAnalytics = asyncHandler(async (req, res, next) => {
  const countryId = req.user.assignedCountry;
  const countryFilter = req.user.role === 'superadmin' ? {} : { country: countryId };

  // Get monthly registrations for last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [
    monthlyRegistrations,
    expensesByCategory,
    topExpenseStudents,
    activityTimeline
  ] = await Promise.all([
    // Monthly student registrations
    User.aggregate([
      {
        $match: {
          ...countryFilter,
          role: 'student',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]),

    // Expenses by category for country
    Expense.aggregate([
      { $match: countryFilter },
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
      { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: { $ifNull: ['$categoryInfo.name', 'Other'] },
          color: { $ifNull: ['$categoryInfo.color', '#9E9E9E'] },
          total: 1,
          count: 1
        }
      },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]),

    // Top spending students
    Expense.aggregate([
      { $match: countryFilter },
      {
        $group: {
          _id: '$user',
          totalSpent: { $sum: '$amount' },
          expenseCount: { $sum: 1 }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          firstName: '$userInfo.firstName',
          lastName: '$userInfo.lastName',
          avatar: '$userInfo.avatar',
          totalSpent: 1,
          expenseCount: 1
        }
      }
    ]),

    // Recent activity
    Blog.find(countryFilter)
      .select('title status createdAt')
      .sort('-createdAt')
      .limit(10)
  ]);

  ApiResponse.success(res, 'Analytics retrieved', {
    monthlyRegistrations: monthlyRegistrations.map(item => ({
      month: item._id.month,
      year: item._id.year,
      count: item.count,
      monthName: new Date(item._id.year, item._id.month - 1).toLocaleDateString('en-US', { month: 'short' })
    })),
    expensesByCategory,
    topExpenseStudents,
    activityTimeline
  });
});

// @desc    Get admin's blogs
// @route   GET /api/v1/admin/blogs
// @access  Private/Admin
const getAdminBlogs = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, status, search } = req.query;
  const countryId = req.user.assignedCountry;
  const { skip } = getPagination(page, limit);

  const query = {};

  if (req.user.role === 'admin') {
    query.country = countryId;
  }

  if (status) query.status = status;
  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  const [blogs, total] = await Promise.all([
    Blog.find(query)
      .populate('author', 'firstName lastName')
      .select('title slug status views likeCount publishedAt createdAt')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit)),
    Blog.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, blogs, pagination, 'Blogs retrieved');
});

module.exports = {
  getDashboardStats,
  getStudents,
  getStudent,
  toggleBanStudent,
  getMessages,
  getAnalytics,
  getAdminBlogs
};