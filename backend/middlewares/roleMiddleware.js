const ApiError = require('../utils/apiError');
const { ROLES, ROLE_HIERARCHY, PERMISSIONS } = require('../constants/roles');

// Authorize roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError('Not authorized', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          `Role '${req.user.role}' is not authorized to access this route`,
          403
        )
      );
    }

    next();
  };
};

// Check if user has minimum role level
const authorizeMinRole = (minRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError('Not authorized', 401));
    }

    const userRoleLevel = ROLE_HIERARCHY[req.user.role];
    const requiredRoleLevel = ROLE_HIERARCHY[minRole];

    if (userRoleLevel < requiredRoleLevel) {
      return next(
        new ApiError(
          `Minimum role of '${minRole}' required to access this route`,
          403
        )
      );
    }

    next();
  };
};

// Check if user has specific permission
const hasPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError('Not authorized', 401));
    }

    const userPermissions = PERMISSIONS[req.user.role] || [];
    
    // Super admin has full access
    if (userPermissions.includes('full_access')) {
      return next();
    }

    if (!userPermissions.includes(permission)) {
      return next(
        new ApiError(
          `You don't have permission to perform this action`,
          403
        )
      );
    }

    next();
  };
};

// Student only middleware
const studentOnly = authorize(ROLES.STUDENT);

// Admin only middleware
const adminOnly = authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN);

// Super admin only middleware
const superAdminOnly = authorize(ROLES.SUPER_ADMIN);

// Admin or own resource middleware
const adminOrOwner = (resourceUserIdField = 'user') => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError('Not authorized', 401));
    }

    const isAdmin = [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(req.user.role);
    const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
    const isOwner = resourceUserId && resourceUserId.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return next(new ApiError('Not authorized to access this resource', 403));
    }

    next();
  };
};

module.exports = {
  authorize,
  authorizeMinRole,
  hasPermission,
  studentOnly,
  adminOnly,
  superAdminOnly,
  adminOrOwner
};