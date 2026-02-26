const Job = require('../models/Job');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get all jobs
// @route   GET /api/v1/jobs
// @access  Public
const getJobs = asyncHandler(async (req, res, next) => {
  const {
    page = 1,
    limit = 12,
    country,
    type,
    category,
    city,
    search,
    sort = '-createdAt'
  } = req.query;

  const query = { isActive: true, status: 'active' };

  if (country) query.country = country;
  if (type) query.type = type;
  if (category) query.category = category;
  if (city) query.city = { $regex: city, $options: 'i' };
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { 'company.name': { $regex: search, $options: 'i' } }
    ];
  }

  const { skip } = getPagination(page, limit);

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('country', 'name code flag currency')
      .select('-responsibilities -applicationMethod.instructions')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Job.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, jobs, pagination, 'Jobs retrieved successfully');
});

// @desc    Get single job
// @route   GET /api/v1/jobs/:slug
// @access  Public
const getJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findOne({ slug: req.params.slug, isActive: true })
    .populate('country', 'name code flag currency currencySymbol');

  if (!job) {
    return next(new ApiError('Job not found', 404));
  }

  // Increment views
  job.views += 1;
  await job.save({ validateBeforeSave: false });

  // Get similar jobs
  const similar = await Job.find({
    _id: { $ne: job._id },
    isActive: true,
    status: 'active',
    $or: [
      { category: job.category },
      { type: job.type },
      { city: job.city }
    ]
  })
    .populate('country', 'name code flag')
    .select('title slug company.name city type salary')
    .limit(4);

  ApiResponse.success(res, 'Job retrieved successfully', { job, similar });
});

// @desc    Get featured jobs
// @route   GET /api/v1/jobs/featured
// @access  Public
const getFeaturedJobs = asyncHandler(async (req, res, next) => {
  const jobs = await Job.find({
    isActive: true,
    status: 'active',
    isFeatured: true
  })
    .populate('country', 'name code flag')
    .select('title slug company.name company.logo city type salary')
    .sort('-createdAt')
    .limit(6);

  ApiResponse.success(res, 'Featured jobs retrieved', { jobs });
});

// @desc    Get student-friendly jobs
// @route   GET /api/v1/jobs/student-friendly
// @access  Public
const getStudentFriendlyJobs = asyncHandler(async (req, res, next) => {
  const { country, page = 1, limit = 10 } = req.query;
  const { skip } = getPagination(page, limit);

  const query = {
    isActive: true,
    status: 'active',
    isStudentFriendly: true,
    type: { $in: ['part-time', 'internship', 'freelance'] }
  };

  if (country) query.country = country;

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('country', 'name code flag')
      .select('title slug company.name city type salary workHours')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit)),
    Job.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, jobs, pagination, 'Student-friendly jobs retrieved');
});

// @desc    Create job (Admin)
// @route   POST /api/v1/jobs
// @access  Private/Admin
const createJob = asyncHandler(async (req, res, next) => {
  const country = req.user.role === 'superadmin' ? req.body.country : req.user.assignedCountry;

  if (!country) {
    return next(new ApiError('Country is required', 400));
  }

  const job = await Job.create({
    ...req.body,
    country,
    addedBy: req.user.id
  });

  // Update country stats
  const Country = require('../models/Country');
  await Country.findByIdAndUpdate(country, {
    $inc: { 'statistics.totalJobs': 1 }
  });

  ApiResponse.created(res, 'Job created successfully', { job });
});

// @desc    Update job (Admin)
// @route   PUT /api/v1/jobs/:id
// @access  Private/Admin
const updateJob = asyncHandler(async (req, res, next) => {
  let job = await Job.findById(req.params.id);

  if (!job) {
    return next(new ApiError('Job not found', 404));
  }

  if (req.user.role === 'admin' && job.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  job = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  ApiResponse.success(res, 'Job updated successfully', { job });
});

// @desc    Delete job (Admin)
// @route   DELETE /api/v1/jobs/:id
// @access  Private/Admin
const deleteJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return next(new ApiError('Job not found', 404));
  }

  if (req.user.role === 'admin' && job.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  await job.deleteOne();

  ApiResponse.success(res, 'Job deleted successfully');
});

module.exports = {
  getJobs,
  getJob,
  getFeaturedJobs,
  getStudentFriendlyJobs,
  createJob,
  updateJob,
  deleteJob
};