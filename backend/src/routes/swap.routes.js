const express = require('express');
const router = express.Router();
const swapController = require('../controllers/swap.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validation.middleware');
const {
  createSwapRequestValidation,
  swapResponseValidation,
} = require('../validators/swap.validator');
const { param } = require('express-validator');

// All routes require authentication
router.use(protect);

// Get all swappable slots (marketplace)
router.get('/swappable-slots', swapController.getSwappableSlots);

// Create a swap request
router.post(
  '/swap-request',
  createSwapRequestValidation,
  validate,
  swapController.createSwapRequest
);

// Respond to a swap request
router.post(
  '/swap-response/:requestId',
  swapResponseValidation,
  validate,
  swapController.respondToSwapRequest
);

// Get incoming requests
router.get('/swap-requests/incoming', swapController.getIncomingRequests);

// Get outgoing requests
router.get('/swap-requests/outgoing', swapController.getOutgoingRequests);

// Get request history
router.get('/swap-requests/history', swapController.getRequestHistory);

// Cancel a swap request
router.delete(
  '/swap-requests/:requestId',
  [param('requestId').isMongoId().withMessage('Invalid request ID')],
  validate,
  swapController.cancelSwapRequest
);

module.exports = router;