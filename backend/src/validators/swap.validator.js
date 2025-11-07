const { body, param } = require('express-validator');

exports.createSwapRequestValidation = [
  body('mySlotId')
    .notEmpty()
    .withMessage('Your slot ID is required')
    .isMongoId()
    .withMessage('Invalid slot ID'),

  body('theirSlotId')
    .notEmpty()
    .withMessage('Target slot ID is required')
    .isMongoId()
    .withMessage('Invalid slot ID'),

  body('message')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Message cannot exceed 500 characters'),
];

exports.swapResponseValidation = [
  param('requestId').isMongoId().withMessage('Invalid request ID'),

  body('accept')
    .notEmpty()
    .withMessage('Accept status is required')
    .isBoolean()
    .withMessage('Accept must be a boolean value'),
];