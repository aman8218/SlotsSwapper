const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validation.middleware');
const {
  signupValidation,
  loginValidation,
} = require('../validators/auth.validator');
const { body } = require('express-validator');

// Public routes
router.post(
  '/signup',
  signupValidation,
  validate,
  authController.signup
);

router.post(
  '/login',
  loginValidation,
  validate,
  authController.login
);

// Protected routes (require authentication)
router.use(protect); // All routes below this are protected

router.get('/me', authController.getMe);

router.put(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),
  ],
  validate,
  authController.updateProfile
);

router.put(
  '/change-password',
  [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .notEmpty()
      .withMessage('New password is required')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/\d/)
      .withMessage('Password must contain at least one number'),
  ],
  validate,
  authController.changePassword
);

module.exports = router;