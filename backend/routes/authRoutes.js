const express = require('express');
const router = express.Router();

// Import controller
const {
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
} = require('../controllers/authController');

// Import middlewares
const { protect } = require('../middlewares/authMiddleware');
const { authLimiter, passwordResetLimiter } = require('../middlewares/rateLimitMiddleware');
const { validate } = require('../middlewares/validateMiddleware');

// Import validations
const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
  updateProfileValidation
} = require('../validations/authValidation');

// Public routes
router.post('/register', authLimiter, validate(registerValidation), register);
router.post('/login', authLimiter, validate(loginValidation), login);
router.post('/forgot-password', passwordResetLimiter, validate(forgotPasswordValidation), forgotPassword);
router.put('/reset-password/:token', validate(resetPasswordValidation), resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.post('/check-email', checkEmail);

// Protected routes
router.use(protect); // All routes below require authentication

router.post('/logout', logout);
router.get('/me', getMe);
router.put('/profile', validate(updateProfileValidation), updateProfile);
router.put('/preferences', updatePreferences);
router.put('/change-password', validate(changePasswordValidation), changePassword);
router.post('/resend-verification', resendVerification);

module.exports = router;