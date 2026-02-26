const User = require('../models/User');
const Country = require('../models/Country');
const SystemLog = require('../models/SystemLog'); // We'll create this model
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get super admin dashboard stats
// @route   GET /api/v1/superadmin/dashboard
// @access  Private/SuperAdmin
const getDashboardStats = asyncHandler(async (req, res, next) => {
  const [
    totalUsers,
    totalAdmins,
    totalCountries,
    activeCountries
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'admin' }),
    Country.countDocuments(),
    Country.countDocuments({ isActive: true })
  ]);

  // Get user growth (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const userGrowth = await User.aggregate([
    {
      $match: {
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
  ]);

  // Get country distribution
  const countryDistribution = await User.aggregate([
    { $match: { role: 'student' } },
    {
      $group: {
        _id: '$country',
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'countries',
        localField: '_id',
        foreignField: '_id',
        as: 'countryInfo'
      }
    },
    { $unwind: '$countryInfo' },
    {
      $project: {
        name: '$countryInfo.name',
        code: '$countryInfo.code',
        count: 1
      }
    },
    { $sort: { count: -1 } }
  ]);

  ApiResponse.success(res, 'Dashboard stats retrieved', {
    overview: {
      totalUsers,
      totalAdmins,
      totalCountries,
      activeCountries
    },
    userGrowth: userGrowth.map(item => ({
      month: new Date(item._id.year, item._id.month - 1).toLocaleString('default', { month: 'short' }),
      count: item.count
    })),
    countryDistribution
  });
});

// @desc    Get all admins
// @route   GET /api/v1/superadmin/admins
// @access  Private/SuperAdmin
const getAdmins = asyncHandler(async (req, res, next) => {
  const admins = await User.find({ role: 'admin' })
    .populate('assignedCountry', 'name code flag')
    .select('-password')
    .sort('-createdAt');

  ApiResponse.success(res, 'Admins retrieved', { admins });
});

// @desc    Create new admin
// @route   POST /api/v1/superadmin/admins
// @access  Private/SuperAdmin
const createAdmin = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, email, password, countryId } = req.body;

  // Check if email exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ApiError('Email already in use', 400));
  }

  // Check if country already has admin
  const existingAdmin = await User.findOne({ 
    role: 'admin', 
    assignedCountry: countryId 
  });
  
  if (existingAdmin) {
    return next(new ApiError('This country already has an admin', 400));
  }

  const admin = await User.create({
    firstName,
    lastName,
    email,
    password,
    role: 'admin',
    assignedCountry: countryId,
    isEmailVerified: true
  });

  // Update country with admin reference
  await Country.findByIdAndUpdate(countryId, { admin: admin._id });

  ApiResponse.created(res, 'Admin created successfully', { admin });
});

// @desc    Delete admin
// @route   DELETE /api/v1/superadmin/admins/:id
// @access  Private/SuperAdmin
const deleteAdmin = asyncHandler(async (req, res, next) => {
  const admin = await User.findById(req.params.id);

  if (!admin || admin.role !== 'admin') {
    return next(new ApiError('Admin not found', 404));
  }

  // Remove admin reference from country
  if (admin.assignedCountry) {
    await Country.findByIdAndUpdate(admin.assignedCountry, { 
      $unset: { admin: 1 } 
    });
  }

  await admin.deleteOne();

  ApiResponse.success(res, 'Admin deleted successfully');
});

// @desc    Get system logs
// @route   GET /api/v1/superadmin/logs
// @access  Private/SuperAdmin
const getSystemLogs = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20, type } = req.query;
  const { skip } = getPagination(page, limit);

  const query = {};
  if (type) query.type = type;

  const [logs, total] = await Promise.all([
    SystemLog.find(query)
      .populate('user', 'firstName lastName email role')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit)),
    SystemLog.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, logs, pagination, 'System logs retrieved');
});

module.exports = {
  getDashboardStats,
  getAdmins,
  createAdmin,
  deleteAdmin,
  getSystemLogs
};