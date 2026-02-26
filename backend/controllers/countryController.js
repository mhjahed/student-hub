const Country = require('../models/Country');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const ApiFeatures = require('../utils/apiFeatures');

// @desc    Get all countries
// @route   GET /api/v1/countries
// @access  Public
const getCountries = asyncHandler(async (req, res, next) => {
  // Build query
  const features = new ApiFeatures(Country.find({ isActive: true }), req.query)
    .filter()
    .sort()
    .limitFields();

  const countries = await features.query.sort('sortOrder name');

  ApiResponse.success(res, 'Countries retrieved successfully', {
    count: countries.length,
    countries
  });
});

// @desc    Get single country
// @route   GET /api/v1/countries/:id
// @access  Public
const getCountry = asyncHandler(async (req, res, next) => {
  const country = await Country.findById(req.params.id)
    .populate('admin', 'firstName lastName email avatar');

  if (!country) {
    return next(new ApiError('Country not found', 404));
  }

  // Get student count
  const studentCount = await User.countDocuments({ 
    country: country._id, 
    role: 'student',
    isActive: true 
  });

  ApiResponse.success(res, 'Country retrieved successfully', {
    country: {
      ...country.toObject(),
      statistics: {
        ...country.statistics,
        totalStudents: studentCount
      }
    }
  });
});

// @desc    Get country by code
// @route   GET /api/v1/countries/code/:code
// @access  Public
const getCountryByCode = asyncHandler(async (req, res, next) => {
  const country = await Country.findOne({ 
    code: req.params.code.toUpperCase(),
    isActive: true 
  });

  if (!country) {
    return next(new ApiError('Country not found', 404));
  }

  ApiResponse.success(res, 'Country retrieved successfully', { country });
});

// @desc    Get countries for registration dropdown
// @route   GET /api/v1/countries/list/active
// @access  Public
const getActiveCountries = asyncHandler(async (req, res, next) => {
  const countries = await Country.find({ isActive: true })
    .select('name code flag currency currencySymbol')
    .sort('sortOrder name');

  ApiResponse.success(res, 'Active countries retrieved', {
    count: countries.length,
    countries
  });
});

// @desc    Create country (Super Admin only)
// @route   POST /api/v1/countries
// @access  Private/SuperAdmin
const createCountry = asyncHandler(async (req, res, next) => {
  // Check if country with same code exists
  const existingCountry = await Country.findOne({ code: req.body.code?.toUpperCase() });
  if (existingCountry) {
    return next(new ApiError('Country with this code already exists', 400));
  }

  const country = await Country.create(req.body);

  ApiResponse.created(res, 'Country created successfully', { country });
});

// @desc    Update country (Super Admin only)
// @route   PUT /api/v1/countries/:id
// @access  Private/SuperAdmin
const updateCountry = asyncHandler(async (req, res, next) => {
  let country = await Country.findById(req.params.id);

  if (!country) {
    return next(new ApiError('Country not found', 404));
  }

  // Check for duplicate code if updating
  if (req.body.code && req.body.code !== country.code) {
    const existingCountry = await Country.findOne({ code: req.body.code.toUpperCase() });
    if (existingCountry) {
      return next(new ApiError('Country with this code already exists', 400));
    }
  }

  country = await Country.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  ApiResponse.success(res, 'Country updated successfully', { country });
});

// @desc    Delete country (Super Admin only)
// @route   DELETE /api/v1/countries/:id
// @access  Private/SuperAdmin
const deleteCountry = asyncHandler(async (req, res, next) => {
  const country = await Country.findById(req.params.id);

  if (!country) {
    return next(new ApiError('Country not found', 404));
  }

  // Check if there are students in this country
  const studentCount = await User.countDocuments({ country: country._id });
  if (studentCount > 0) {
    return next(new ApiError(`Cannot delete country with ${studentCount} registered students. Deactivate instead.`, 400));
  }

  await country.deleteOne();

  ApiResponse.success(res, 'Country deleted successfully');
});

// @desc    Toggle country status (Super Admin only)
// @route   PUT /api/v1/countries/:id/toggle-status
// @access  Private/SuperAdmin
const toggleCountryStatus = asyncHandler(async (req, res, next) => {
  const country = await Country.findById(req.params.id);

  if (!country) {
    return next(new ApiError('Country not found', 404));
  }

  country.isActive = !country.isActive;
  await country.save();

  ApiResponse.success(res, `Country ${country.isActive ? 'activated' : 'deactivated'} successfully`, { 
    country 
  });
});

// @desc    Get country statistics
// @route   GET /api/v1/countries/:id/stats
// @access  Public
const getCountryStats = asyncHandler(async (req, res, next) => {
  const country = await Country.findById(req.params.id);

  if (!country) {
    return next(new ApiError('Country not found', 404));
  }

  // Get statistics
  const [studentCount, recentStudents] = await Promise.all([
    User.countDocuments({ country: country._id, role: 'student', isActive: true }),
    User.find({ country: country._id, role: 'student', isActive: true })
      .select('firstName lastName avatar createdAt')
      .sort('-createdAt')
      .limit(5)
  ]);

  ApiResponse.success(res, 'Country statistics retrieved', {
    country: {
      id: country._id,
      name: country.name,
      code: country.code,
      flag: country.flag
    },
    statistics: {
      totalStudents: studentCount,
      totalUniversities: country.statistics.totalUniversities,
      totalScholarships: country.statistics.totalScholarships,
      totalJobs: country.statistics.totalJobs,
      averageLivingCost: country.averageLivingCost
    },
    recentStudents
  });
});

// @desc    Compare countries
// @route   GET /api/v1/countries/compare
// @access  Public
const compareCountries = asyncHandler(async (req, res, next) => {
  const countries = await Country.find({ isActive: true })
    .select('name code flag currency currencySymbol averageLivingCost statistics')
    .sort('averageLivingCost.monthly');

  // Get student counts for each country
  const countriesWithStats = await Promise.all(
    countries.map(async (country) => {
      const studentCount = await User.countDocuments({ 
        country: country._id, 
        role: 'student',
        isActive: true 
      });

      return {
        ...country.toObject(),
        statistics: {
          ...country.statistics,
          totalStudents: studentCount
        }
      };
    })
  );

  // Sort by living cost
  countriesWithStats.sort((a, b) => 
    (a.averageLivingCost?.monthly || 0) - (b.averageLivingCost?.monthly || 0)
  );

  ApiResponse.success(res, 'Country comparison data retrieved', {
    count: countriesWithStats.length,
    countries: countriesWithStats
  });
});

module.exports = {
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
};