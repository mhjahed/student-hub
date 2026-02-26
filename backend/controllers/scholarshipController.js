const Scholarship = require('../models/Scholarship');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get all scholarships
// @route   GET /api/v1/scholarships
// @access  Public
const getScholarships = asyncHandler(async (req, res, next) => {
  const {
    page = 1,
    limit = 12,
    country,
    status = 'open',
    type,
    level,
    search,
    sort = 'deadline'
  } = req.query;

  const query = { isActive: true };

  if (status !== 'all') query.status = status;
  if (country) query.country = country;
  if (type) query['amount.type'] = type;
  if (level) query['eligibility.academicLevel'] = level;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { provider: { $regex: search, $options: 'i' } }
    ];
  }

  const { skip } = getPagination(page, limit);

  const [scholarships, total] = await Promise.all([
    Scholarship.find(query)
      .populate('country', 'name code flag currency')
      .populate('university', 'name slug')
      .select('-applicationProcess.steps -eligibility.otherRequirements')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Scholarship.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, scholarships, pagination, 'Scholarships retrieved successfully');
});

// @desc    Get single scholarship
// @route   GET /api/v1/scholarships/:slug
// @access  Public
const getScholarship = asyncHandler(async (req, res, next) => {
  const scholarship = await Scholarship.findOne({ slug: req.params.slug, isActive: true })
    .populate('country', 'name code flag currency currencySymbol')
    .populate('university', 'name slug logo city');

  if (!scholarship) {
    return next(new ApiError('Scholarship not found', 404));
  }

  // Increment views
  scholarship.views += 1;
  await scholarship.save({ validateBeforeSave: false });

  // Get similar scholarships
  const similar = await Scholarship.find({
    _id: { $ne: scholarship._id },
    status: 'open',
    isActive: true,
    $or: [
      { country: scholarship.country },
      { 'amount.type': scholarship.amount.type }
    ]
  })
    .select('title slug amount deadline provider')
    .limit(4);

  ApiResponse.success(res, 'Scholarship retrieved successfully', { scholarship, similar });
});

// @desc    Get featured scholarships
// @route   GET /api/v1/scholarships/featured
// @access  Public
const getFeaturedScholarships = asyncHandler(async (req, res, next) => {
  const scholarships = await Scholarship.find({
    status: 'open',
    isActive: true,
    isFeatured: true
  })
    .populate('country', 'name code flag')
    .select('title slug amount deadline provider')
    .sort('deadline')
    .limit(6);

  ApiResponse.success(res, 'Featured scholarships retrieved', { scholarships });
});

// @desc    Get scholarships closing soon
// @route   GET /api/v1/scholarships/closing-soon
// @access  Public
const getClosingSoon = asyncHandler(async (req, res, next) => {
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

  const scholarships = await Scholarship.find({
    status: 'open',
    isActive: true,
    deadline: { $gte: new Date(), $lte: thirtyDaysFromNow }
  })
    .populate('country', 'name code flag')
    .select('title slug amount deadline provider')
    .sort('deadline')
    .limit(10);

  ApiResponse.success(res, 'Closing soon scholarships retrieved', { scholarships });
});

// @desc    Create scholarship (Admin)
// @route   POST /api/v1/scholarships
// @access  Private/Admin
const createScholarship = asyncHandler(async (req, res, next) => {
  const country = req.user.role === 'superadmin' ? req.body.country : req.user.assignedCountry;

  if (!country) {
    return next(new ApiError('Country is required', 400));
  }

  const scholarship = await Scholarship.create({
    ...req.body,
    country,
    addedBy: req.user.id
  });

  // Update country stats
  const Country = require('../models/Country');
  await Country.findByIdAndUpdate(country, {
    $inc: { 'statistics.totalScholarships': 1 }
  });

  ApiResponse.created(res, 'Scholarship created successfully', { scholarship });
});

// @desc    Update scholarship (Admin)
// @route   PUT /api/v1/scholarships/:id
// @access  Private/Admin
const updateScholarship = asyncHandler(async (req, res, next) => {
  let scholarship = await Scholarship.findById(req.params.id);

  if (!scholarship) {
    return next(new ApiError('Scholarship not found', 404));
  }

  if (req.user.role === 'admin' && scholarship.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  scholarship = await Scholarship.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('country', 'name code flag');

  ApiResponse.success(res, 'Scholarship updated successfully', { scholarship });
});

// @desc    Delete scholarship (Admin)
// @route   DELETE /api/v1/scholarships/:id
// @access  Private/Admin
const deleteScholarship = asyncHandler(async (req, res, next) => {
  const scholarship = await Scholarship.findById(req.params.id);

  if (!scholarship) {
    return next(new ApiError('Scholarship not found', 404));
  }

  if (req.user.role === 'admin' && scholarship.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  await scholarship.deleteOne();

  ApiResponse.success(res, 'Scholarship deleted successfully');
});

module.exports = {
  getScholarships,
  getScholarship,
  getFeaturedScholarships,
  getClosingSoon,
  createScholarship,
  updateScholarship,
  deleteScholarship
};