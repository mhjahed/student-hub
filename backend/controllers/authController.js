const crypto = require('crypto');
const User = require('../models/User');
const Country = require('../models/Country');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const { generateToken, setTokenCookie, clearTokenCookie } = require('../utils/generateToken');

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
const register = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, email, password, country } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    return next(new ApiError('User with this email already exists', 400));
  }

  // Verify country exists
  const countryExists = await Country.findById(country);
  if (!countryExists) {
    return next(new ApiError('Invalid country selected', 400));
  }

  if (!countryExists.isActive) {
    return next(new ApiError('This country is not available for registration', 400));
  }

  // Create user
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    country,
    role: 'student',
    preferences: {
      currency: countryExists.currency
    }
  });

  // Update country student count
  await countryExists.updateStudentCount();

  // Generate token
  const token = user.generateAuthToken();

  // Set cookie
  setTokenCookie(res, token);

  // Remove password from response
  user.password = undefined;

  // Send response
  ApiResponse.created(res, 'Registration successful! Welcome to Global Student Platform.', {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      country: {
        id: countryExists._id,
        name: countryExists.name,
        code: countryExists.code,
        flag: countryExists.flag,
        currency: countryExists.currency,
        currencySymbol: countryExists.currencySymbol
      },
      avatar: user.avatar,
      createdAt: user.createdAt
    },
    token
  });
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Check if email and password are provided
  if (!email || !password) {
    return next(new ApiError('Please provide email and password', 400));
  }

  // Find user and include password
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password')
    .populate('country', 'name code flag currency currencySymbol')
    .populate('assignedCountry', 'name code flag currency currencySymbol');

  // Check if user exists
  if (!user) {
    return next(new ApiError('Invalid email or password', 401));
  }

  // Check if user is active
  if (!user.isActive) {
    return next(new ApiError('Your account has been deactivated. Please contact support.', 401));
  }

  // Check if user is banned
  if (user.isBanned) {
    return next(new ApiError(`Your account has been banned. Reason: ${user.banReason || 'Contact support for details.'}`, 403));
  }

  // Check password
  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    return next(new ApiError('Invalid email or password', 401));
  }

  // Update login info
  await user.updateLoginInfo();

  // Generate token
  const token = user.generateAuthToken();

  // Set cookie
  setTokenCookie(res, token);

  // Remove password from response
  user.password = undefined;

  // Build response based on role
  const userData = {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt
  };

  // Add country based on role
  if (user.role === 'student' && user.country) {
    userData.country = user.country;
  } else if (user.role === 'admin' && user.assignedCountry) {
    userData.assignedCountry = user.assignedCountry;
  }

  ApiResponse.success(res, 'Login successful! Welcome back.', {
    user: userData,
    token
  });
});

// @desc    Logout user
// @route   POST /api/v1/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res, next) => {
  // Clear cookie
  clearTokenCookie(res);

  ApiResponse.success(res, 'Logged out successfully');
});

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id)
    .populate('country', 'name code flag currency currencySymbol timezone')
    .populate('assignedCountry', 'name code flag currency currencySymbol timezone');

  if (!user) {
    return next(new ApiError('User not found', 404));
  }

  const userData = {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
    gender: user.gender,
    bio: user.bio,
    university: user.university,
    course: user.course,
    yearOfStudy: user.yearOfStudy,
    preferences: user.preferences,
    socialLinks: user.socialLinks,
    isEmailVerified: user.isEmailVerified,
    lastLogin: user.lastLogin,
    loginCount: user.loginCount,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };

  // Add country based on role
  if (user.role === 'student' && user.country) {
    userData.country = user.country;
  } else if (user.role === 'admin' && user.assignedCountry) {
    userData.assignedCountry = user.assignedCountry;
  }

  ApiResponse.success(res, 'User profile retrieved successfully', { user: userData });
});

// @desc    Update user profile
// @route   PUT /api/v1/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res, next) => {
  // Fields that can be updated
  const allowedFields = [
    'firstName',
    'lastName',
    'phone',
    'dateOfBirth',
    'gender',
    'bio',
    'university',
    'course',
    'yearOfStudy',
    'socialLinks'
  ];

  // Build update object
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  // Update user
  const user = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  ).populate('country', 'name code flag currency currencySymbol');

  if (!user) {
    return next(new ApiError('User not found', 404));
  }

  ApiResponse.success(res, 'Profile updated successfully', { user });
});

// @desc    Update user preferences
// @route   PUT /api/v1/auth/preferences
// @access  Private
const updatePreferences = asyncHandler(async (req, res, next) => {
  const { currency, language, notifications, theme } = req.body;

  const updateData = { preferences: {} };

  if (currency) updateData.preferences.currency = currency;
  if (language) updateData.preferences.language = language;
  if (notifications) updateData.preferences.notifications = notifications;
  if (theme) updateData.preferences.theme = theme;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!user) {
    return next(new ApiError('User not found', 404));
  }

  ApiResponse.success(res, 'Preferences updated successfully', {
    preferences: user.preferences
  });
});

// @desc    Change password
// @route   PUT /api/v1/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user.id).select('+password');

  if (!user) {
    return next(new ApiError('User not found', 404));
  }

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(new ApiError('Current password is incorrect', 400));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  // Generate new token
  const token = user.generateAuthToken();
  setTokenCookie(res, token);

  ApiResponse.success(res, 'Password changed successfully', { token });
});

// @desc    Forgot password - Send reset email
// @route   POST /api/v1/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findByEmail(email);

  if (!user) {
    // Don't reveal that user doesn't exist
    return ApiResponse.success(res, 'If an account exists with this email, you will receive a password reset link.');
  }

  // Generate reset token
  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // Create reset URL
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  // In production, send email here
  // For now, just log it
  console.log('Password Reset URL:', resetUrl);

  ApiResponse.success(res, 'If an account exists with this email, you will receive a password reset link.', {
    // Only include in development
    ...(process.env.NODE_ENV === 'development' && { resetUrl })
  });
});

// @desc    Reset password
// @route   PUT /api/v1/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res, next) => {
  const { password } = req.body;

  // Hash the token from URL
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  // Find user by reset token and check expiry
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpire: { $gt: Date.now() }
  });

  if (!user) {
    return next(new ApiError('Invalid or expired reset token', 400));
  }

  // Set new password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpire = undefined;
  await user.save();

  // Generate new token and login
  const token = user.generateAuthToken();
  setTokenCookie(res, token);

  ApiResponse.success(res, 'Password reset successful', { token });
});

// @desc    Verify email
// @route   GET /api/v1/auth/verify-email/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res, next) => {
  // Hash the token from URL
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  // Find user by verification token
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpire: { $gt: Date.now() }
  });

  if (!user) {
    return next(new ApiError('Invalid or expired verification token', 400));
  }

  // Verify email
  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  ApiResponse.success(res, 'Email verified successfully');
});

// @desc    Resend verification email
// @route   POST /api/v1/auth/resend-verification
// @access  Private
const resendVerification = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ApiError('User not found', 404));
  }

  if (user.isEmailVerified) {
    return next(new ApiError('Email is already verified', 400));
  }

  // Generate new verification token
  const verificationToken = user.generateEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  // Create verification URL
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

  // In production, send email here
  console.log('Verification URL:', verificationUrl);

  ApiResponse.success(res, 'Verification email sent', {
    ...(process.env.NODE_ENV === 'development' && { verificationUrl })
  });
});

// @desc    Check if email exists
// @route   POST /api/v1/auth/check-email
// @access  Public
const checkEmail = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findByEmail(email);

  ApiResponse.success(res, 'Email check complete', {
    exists: !!user
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  updatePreferences,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  checkEmail
};