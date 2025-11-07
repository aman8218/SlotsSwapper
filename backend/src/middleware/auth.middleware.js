const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Protect routes - Verify JWT token and attach user to request
 */
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Check if token exists
  if (!token) {
    return next(
      new AppError(
        'You are not logged in. Please log in to access this resource.',
        HTTP_STATUS.UNAUTHORIZED
      )
    );
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(
        new AppError(
          'The user belonging to this token no longer exists.',
          HTTP_STATUS.UNAUTHORIZED
        )
      );
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    return next(
      new AppError('Invalid or expired token. Please log in again.', HTTP_STATUS.UNAUTHORIZED)
    );
  }
});

/**
 * Optional authentication - Attach user if token exists, but don't require it
 */
exports.optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user) {
        req.user = user;
      }
    } catch (error) {
      // Token invalid, but that's okay for optional auth
      console.log('Optional auth: Invalid token');
    }
  }

  next();
});