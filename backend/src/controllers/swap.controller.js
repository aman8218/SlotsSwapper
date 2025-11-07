// ==========================================
// FILE: src/validators/swap.validator.js
// ==========================================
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

// ==========================================
// FILE: src/controllers/swap.controller.js
// ==========================================
const { Event, SwapRequest } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { HTTP_STATUS, EVENT_STATUS, SWAP_STATUS } = require('../config/constants');
const mongoose = require('mongoose');

/**
 * @desc    Get all swappable slots from other users
 * @route   GET /api/swappable-slots
 * @access  Private
 */
exports.getSwappableSlots = asyncHandler(async (req, res, next) => {
  // Get all swappable slots excluding current user's slots
  const swappableSlots = await Event.findSwappableSlots(req.user.id);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    count: swappableSlots.length,
    data: { slots: swappableSlots },
  });
});

/**
 * @desc    Create a swap request
 * @route   POST /api/swap-request
 * @access  Private
 */
exports.createSwapRequest = asyncHandler(async (req, res, next) => {
  const { mySlotId, theirSlotId, message } = req.body;

  // Start a session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Verify both slots exist
    const mySlot = await Event.findById(mySlotId).session(session);
    const theirSlot = await Event.findById(theirSlotId).session(session);

    if (!mySlot) {
      await session.abortTransaction();
      return next(new AppError('Your slot not found', HTTP_STATUS.NOT_FOUND));
    }

    if (!theirSlot) {
      await session.abortTransaction();
      return next(
        new AppError('Target slot not found', HTTP_STATUS.NOT_FOUND)
      );
    }

    // 2. Verify user owns mySlot
    if (!mySlot.belongsToUser(req.user.id)) {
      await session.abortTransaction();
      return next(
        new AppError(
          'You do not own the slot you are offering',
          HTTP_STATUS.FORBIDDEN
        )
      );
    }

    // 3. Verify user doesn't own theirSlot
    if (theirSlot.belongsToUser(req.user.id)) {
      await session.abortTransaction();
      return next(
        new AppError(
          'You cannot swap with your own slot',
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    // 4. Verify both slots are SWAPPABLE
    if (mySlot.status !== EVENT_STATUS.SWAPPABLE) {
      await session.abortTransaction();
      return next(
        new AppError(
          'Your slot must be marked as swappable',
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    if (theirSlot.status !== EVENT_STATUS.SWAPPABLE) {
      await session.abortTransaction();
      return next(
        new AppError(
          'Target slot is not available for swapping',
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    // 5. Check for existing pending request with same slots
    const existingRequest = await SwapRequest.findOne({
      $or: [
        {
          requesterSlotId: mySlotId,
          targetSlotId: theirSlotId,
          status: SWAP_STATUS.PENDING,
        },
        {
          requesterSlotId: theirSlotId,
          targetSlotId: mySlotId,
          status: SWAP_STATUS.PENDING,
        },
      ],
    }).session(session);

    if (existingRequest) {
      await session.abortTransaction();
      return next(
        new AppError(
          'A pending swap request already exists for these slots',
          HTTP_STATUS.CONFLICT
        )
      );
    }

    // 6. Create swap request
    const swapRequest = await SwapRequest.create(
      [
        {
          requesterId: req.user.id,
          requesterSlotId: mySlotId,
          targetUserId: theirSlot.userId,
          targetSlotId: theirSlotId,
          message: message || '',
          status: SWAP_STATUS.PENDING,
        },
      ],
      { session }
    );

    // 7. Update both slots to SWAP_PENDING
    mySlot.status = EVENT_STATUS.SWAP_PENDING;
    theirSlot.status = EVENT_STATUS.SWAP_PENDING;

    await mySlot.save({ session });
    await theirSlot.save({ session });

    // Commit transaction
    await session.commitTransaction();

    // Populate the response
    const populatedRequest = await SwapRequest.findById(swapRequest[0]._id)
      .populate('requesterId', 'name email')
      .populate('requesterSlotId')
      .populate('targetUserId', 'name email')
      .populate('targetSlotId');

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Swap request created successfully',
      data: { swapRequest: populatedRequest },
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});

/**
 * @desc    Respond to a swap request (accept/reject)
 * @route   POST /api/swap-response/:requestId
 * @access  Private
 */
exports.respondToSwapRequest = asyncHandler(async (req, res, next) => {
  const { requestId } = req.params;
  const { accept } = req.body;

  // Start a session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Find the swap request
    const swapRequest = await SwapRequest.findById(requestId)
      .populate('requesterSlotId')
      .populate('targetSlotId')
      .session(session);

    if (!swapRequest) {
      await session.abortTransaction();
      return next(
        new AppError('Swap request not found', HTTP_STATUS.NOT_FOUND)
      );
    }

    // 2. Verify user is the target of this request
    if (!swapRequest.isTarget(req.user.id)) {
      await session.abortTransaction();
      return next(
        new AppError(
          'You are not authorized to respond to this request',
          HTTP_STATUS.FORBIDDEN
        )
      );
    }

    // 3. Verify request is still pending
    if (swapRequest.status !== SWAP_STATUS.PENDING) {
      await session.abortTransaction();
      return next(
        new AppError(
          'This swap request has already been processed',
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    // Get the actual event documents
    const requesterSlot = await Event.findById(
      swapRequest.requesterSlotId._id
    ).session(session);
    const targetSlot = await Event.findById(
      swapRequest.targetSlotId._id
    ).session(session);

    if (!requesterSlot || !targetSlot) {
      await session.abortTransaction();
      return next(
        new AppError('One or both slots no longer exist', HTTP_STATUS.NOT_FOUND)
      );
    }

    if (accept) {
      // ACCEPT: Swap the ownership
      const tempUserId = requesterSlot.userId;
      requesterSlot.userId = targetSlot.userId;
      targetSlot.userId = tempUserId;

      // Set both slots back to BUSY
      requesterSlot.status = EVENT_STATUS.BUSY;
      targetSlot.status = EVENT_STATUS.BUSY;

      await requesterSlot.save({ session });
      await targetSlot.save({ session });

      // Update swap request status
      swapRequest.status = SWAP_STATUS.ACCEPTED;
      swapRequest.respondedAt = new Date();
      await swapRequest.save({ session });

      await session.commitTransaction();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Swap request accepted successfully',
        data: { swapRequest },
      });
    } else {
      // REJECT: Set both slots back to SWAPPABLE
      requesterSlot.status = EVENT_STATUS.SWAPPABLE;
      targetSlot.status = EVENT_STATUS.SWAPPABLE;

      await requesterSlot.save({ session });
      await targetSlot.save({ session });

      // Update swap request status
      swapRequest.status = SWAP_STATUS.REJECTED;
      swapRequest.respondedAt = new Date();
      await swapRequest.save({ session });

      await session.commitTransaction();

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Swap request rejected',
        data: { swapRequest },
      });
    }
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});

/**
 * @desc    Get incoming swap requests (requests others sent to you)
 * @route   GET /api/swap-requests/incoming
 * @access  Private
 */
exports.getIncomingRequests = asyncHandler(async (req, res, next) => {
  const requests = await SwapRequest.findIncomingRequests(req.user.id);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    count: requests.length,
    data: { requests },
  });
});

/**
 * @desc    Get outgoing swap requests (requests you sent to others)
 * @route   GET /api/swap-requests/outgoing
 * @access  Private
 */
exports.getOutgoingRequests = asyncHandler(async (req, res, next) => {
  const requests = await SwapRequest.findOutgoingRequests(req.user.id);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    count: requests.length,
    data: { requests },
  });
});

/**
 * @desc    Get swap request history for the user
 * @route   GET /api/swap-requests/history
 * @access  Private
 */
exports.getRequestHistory = asyncHandler(async (req, res, next) => {
  const history = await SwapRequest.findUserRequestHistory(req.user.id);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    count: history.length,
    data: { history },
  });
});

/**
 * @desc    Cancel a pending swap request (by requester only)
 * @route   DELETE /api/swap-requests/:requestId
 * @access  Private
 */
exports.cancelSwapRequest = asyncHandler(async (req, res, next) => {
  const { requestId } = req.params;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const swapRequest = await SwapRequest.findById(requestId).session(session);

    if (!swapRequest) {
      await session.abortTransaction();
      return next(
        new AppError('Swap request not found', HTTP_STATUS.NOT_FOUND)
      );
    }

    // Verify user is the requester
    if (!swapRequest.isRequester(req.user.id)) {
      await session.abortTransaction();
      return next(
        new AppError(
          'You can only cancel your own requests',
          HTTP_STATUS.FORBIDDEN
        )
      );
    }

    // Can only cancel pending requests
    if (swapRequest.status !== SWAP_STATUS.PENDING) {
      await session.abortTransaction();
      return next(
        new AppError(
          'Can only cancel pending requests',
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    // Set both slots back to SWAPPABLE
    const requesterSlot = await Event.findById(
      swapRequest.requesterSlotId
    ).session(session);
    const targetSlot = await Event.findById(swapRequest.targetSlotId).session(
      session
    );

    if (requesterSlot) {
      requesterSlot.status = EVENT_STATUS.SWAPPABLE;
      await requesterSlot.save({ session });
    }

    if (targetSlot) {
      targetSlot.status = EVENT_STATUS.SWAPPABLE;
      await targetSlot.save({ session });
    }

    // Delete the swap request
    await swapRequest.deleteOne({ session });

    await session.commitTransaction();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Swap request cancelled successfully',
      data: null,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});