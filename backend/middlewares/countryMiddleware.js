const Country = require('../models/Country');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('./errorMiddleware');

// Verify admin has access to country
const verifyCountryAccess = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    return next(new ApiError('Not authorized', 401));
  }

  // Super admin has access to all countries
  if (req.user.role === 'superadmin') {
    return next();
  }

  // Get country from params, body, or query
  const countryId = req.params.countryId || req.body.country || req.query.country;

  if (!countryId) {
    return next(new ApiError('Country ID is required', 400));
  }

  // Check if admin is assigned to this country
  if (req.user.role === 'admin') {
    if (!req.user.assignedCountry || req.user.assignedCountry.toString() !== countryId) {
      return next(new ApiError('You do not have access to this country', 403));
    }
  }

  next();
});

// Attach user's country to request
const attachUserCountry = asyncHandler(async (req, res, next) => {
  if (req.user && req.user.country) {
    const country = await Country.findById(req.user.country);
    req.userCountry = country;
  }
  next();
});

module.exports = { verifyCountryAccess, attachUserCountry };