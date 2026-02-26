const University = require('../models/University');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { getPagination, getPaginationResult } = require('../utils/helpers');

// @desc    Get all universities
// @route   GET /api/v1/universities
// @access  Public
const getUniversities = asyncHandler(async (req, res, next) => {
  const { 
    page = 1, 
    limit = 12, 
    country, 
    type, 
    search,
    minTuition,
    maxTuition,
    sort = 'ranking.world'
  } = req.query;

  const query = { isActive: true };

  if (country) query.country = country;
  if (type) query.type = type;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } }
    ];
  }

  if (minTuition || maxTuition) {
    query['tuitionFees.undergraduate.min'] = {};
    if (minTuition) query['tuitionFees.undergraduate.min'].$gte = parseInt(minTuition);
    if (maxTuition) query['tuitionFees.undergraduate.max'].$lte = parseInt(maxTuition);
  }

  const { skip } = getPagination(page, limit);

  const [universities, total] = await Promise.all([
    University.find(query)
      .populate('country', 'name code flag currency')
      .select('-programs -socialLinks')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    University.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, universities, pagination, 'Universities retrieved successfully');
});

// @desc    Get single university
// @route   GET /api/v1/universities/:slug
// @access  Public
const getUniversity = asyncHandler(async (req, res, next) => {
  const university = await University.findOne({ slug: req.params.slug, isActive: true })
    .populate('country', 'name code flag currency currencySymbol');

  if (!university) {
    return next(new ApiError('University not found', 404));
  }

  // Get related scholarships
  const Scholarship = require('../models/Scholarship');
  const scholarships = await Scholarship.find({
    university: university._id,
    status: 'open',
    isActive: true
  })
    .select('title amount deadline')
    .limit(5);

  ApiResponse.success(res, 'University retrieved successfully', { university, scholarships });
});

// @desc    Get featured universities
// @route   GET /api/v1/universities/featured
// @access  Public
const getFeaturedUniversities = asyncHandler(async (req, res, next) => {
  const universities = await University.find({ isActive: true, isFeatured: true })
    .populate('country', 'name code flag')
    .select('name slug logo city ranking type')
    .sort('ranking.world')
    .limit(8);

  ApiResponse.success(res, 'Featured universities retrieved', { universities });
});

// @desc    Get universities by country
// @route   GET /api/v1/universities/country/:countryId
// @access  Public
const getUniversitiesByCountry = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 12 } = req.query;
  const { skip } = getPagination(page, limit);

  const query = { country: req.params.countryId, isActive: true };

  const [universities, total] = await Promise.all([
    University.find(query)
      .populate('country', 'name code flag')
      .select('-programs -socialLinks')
      .sort('ranking.world')
      .skip(skip)
      .limit(parseInt(limit)),
    University.countDocuments(query)
  ]);

  const pagination = getPaginationResult(total, parseInt(page), parseInt(limit));

  ApiResponse.paginated(res, universities, pagination, 'Universities retrieved successfully');
});

// @desc    Create university (Admin)
// @route   POST /api/v1/universities
// @access  Private/Admin
const createUniversity = asyncHandler(async (req, res, next) => {
  const country = req.user.role === 'superadmin' ? req.body.country : req.user.assignedCountry;

  if (!country) {
    return next(new ApiError('Country is required', 400));
  }

  const university = await University.create({
    ...req.body,
    country,
    addedBy: req.user.id
  });

  const populatedUniversity = await University.findById(university._id)
    .populate('country', 'name code flag');

  // Update country stats
  const Country = require('../models/Country');
  await Country.findByIdAndUpdate(country, {
    $inc: { 'statistics.totalUniversities': 1 }
  });

  ApiResponse.created(res, 'University created successfully', { university: populatedUniversity });
});

// @desc    Update university (Admin)
// @route   PUT /api/v1/universities/:id
// @access  Private/Admin
const updateUniversity = asyncHandler(async (req, res, next) => {
  let university = await University.findById(req.params.id);

  if (!university) {
    return next(new ApiError('University not found', 404));
  }

  if (req.user.role === 'admin' && university.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  university = await University.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('country', 'name code flag');

  ApiResponse.success(res, 'University updated successfully', { university });
});

// @desc    Delete university (Admin)
// @route   DELETE /api/v1/universities/:id
// @access  Private/Admin
const deleteUniversity = asyncHandler(async (req, res, next) => {
  const university = await University.findById(req.params.id);

  if (!university) {
    return next(new ApiError('University not found', 404));
  }

  if (req.user.role === 'admin' && university.country.toString() !== req.user.assignedCountry?.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  await university.deleteOne();

  // Update country stats
  const Country = require('../models/Country');
  await Country.findByIdAndUpdate(university.country, {
    $inc: { 'statistics.totalUniversities': -1 }
  });

  ApiResponse.success(res, 'University deleted successfully');
});

// @desc    Compare universities
// @route   POST /api/v1/universities/compare
// @access  Public
const compareUniversities = asyncHandler(async (req, res, next) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length < 2 || ids.length > 4) {
    return next(new ApiError('Please provide 2-4 university IDs to compare', 400));
  }

  const universities = await University.find({ _id: { $in: ids }, isActive: true })
    .populate('country', 'name code flag currency currencySymbol');

  ApiResponse.success(res, 'Universities comparison data', { universities });
});

module.exports = {
  getUniversities,
  getUniversity,
  getFeaturedUniversities,
  getUniversitiesByCountry,
  createUniversity,
  updateUniversity,
  deleteUniversity,
  compareUniversities
};