// ==========================================
// FILE: src/validators/event.validator.js
// ==========================================
const { body, param } = require('express-validator');

exports.createEventValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Start time must be a valid ISO 8601 date')
    .custom((value) => {
      const startTime = new Date(value);
      const now = new Date();
      if (startTime < now) {
        throw new Error('Start time cannot be in the past');
      }
      return true;
    }),

  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('End time must be a valid ISO 8601 date')
    .custom((value, { req }) => {
      const startTime = new Date(req.body.startTime);
      const endTime = new Date(value);
      if (endTime <= startTime) {
        throw new Error('End time must be after start time');
      }
      return true;
    }),
];

exports.updateEventValidation = [
  param('id').isMongoId().withMessage('Invalid event ID'),

  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('startTime')
    .optional()
    .isISO8601()
    .withMessage('Start time must be a valid ISO 8601 date'),

  body('endTime')
    .optional()
    .isISO8601()
    .withMessage('End time must be a valid ISO 8601 date')
    .custom((value, { req }) => {
      if (req.body.startTime) {
        const startTime = new Date(req.body.startTime);
        const endTime = new Date(value);
        if (endTime <= startTime) {
          throw new Error('End time must be after start time');
        }
      }
      return true;
    }),

  body('status')
    .optional()
    .isIn(['BUSY', 'SWAPPABLE'])
    .withMessage('Status must be either BUSY or SWAPPABLE'),
];

exports.eventIdValidation = [
  param('id').isMongoId().withMessage('Invalid event ID'),
];

// ==========================================
// FILE: src/controllers/event.controller.js
// ==========================================
const { Event } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { HTTP_STATUS, EVENT_STATUS } = require('../config/constants');

/**
 * @desc    Create a new event
 * @route   POST /api/events
 * @access  Private
 */
exports.createEvent = asyncHandler(async (req, res, next) => {
  const { title, description, startTime, endTime } = req.body;

  // Create event
  const event = await Event.create({
    title,
    description,
    startTime,
    endTime,
    userId: req.user.id,
    status: EVENT_STATUS.BUSY, // Default status
  });

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Event created successfully',
    data: { event },
  });
});

/**
 * @desc    Get all events for the logged-in user
 * @route   GET /api/events
 * @access  Private
 */
exports.getMyEvents = asyncHandler(async (req, res, next) => {
  const events = await Event.find({ userId: req.user.id }).sort({
    startTime: 1,
  });

  res.status(HTTP_STATUS.OK).json({
    success: true,
    count: events.length,
    data: { events },
  });
});

/**
 * @desc    Get a single event by ID
 * @route   GET /api/events/:id
 * @access  Private
 */
exports.getEventById = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(
      new AppError('Event not found', HTTP_STATUS.NOT_FOUND)
    );
  }

  // Check if user owns the event
  if (!event.belongsToUser(req.user.id)) {
    return next(
      new AppError(
        'You do not have permission to view this event',
        HTTP_STATUS.FORBIDDEN
      )
    );
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: { event },
  });
});

/**
 * @desc    Update an event
 * @route   PUT /api/events/:id
 * @access  Private
 */
exports.updateEvent = asyncHandler(async (req, res, next) => {
  const { title, description, startTime, endTime, status } = req.body;

  let event = await Event.findById(req.params.id);

  if (!event) {
    return next(
      new AppError('Event not found', HTTP_STATUS.NOT_FOUND)
    );
  }

  // Check if user owns the event
  if (!event.belongsToUser(req.user.id)) {
    return next(
      new AppError(
        'You do not have permission to update this event',
        HTTP_STATUS.FORBIDDEN
      )
    );
  }

  // Cannot update event with SWAP_PENDING status
  if (event.status === EVENT_STATUS.SWAP_PENDING) {
    return next(
      new AppError(
        'Cannot update event with pending swap request',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }

  // Update fields
  if (title) event.title = title;
  if (description !== undefined) event.description = description;
  if (startTime) event.startTime = startTime;
  if (endTime) event.endTime = endTime;
  if (status) event.status = status;

  await event.save();

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Event updated successfully',
    data: { event },
  });
});

/**
 * @desc    Delete an event
 * @route   DELETE /api/events/:id
 * @access  Private
 */
exports.deleteEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(
      new AppError('Event not found', HTTP_STATUS.NOT_FOUND)
    );
  }

  // Check if user owns the event
  if (!event.belongsToUser(req.user.id)) {
    return next(
      new AppError(
        'You do not have permission to delete this event',
        HTTP_STATUS.FORBIDDEN
      )
    );
  }

  // Cannot delete event with SWAP_PENDING status
  if (event.status === EVENT_STATUS.SWAP_PENDING) {
    return next(
      new AppError(
        'Cannot delete event with pending swap request',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }

  await event.deleteOne();

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Event deleted successfully',
    data: null,
  });
});

/**
 * @desc    Update event status (make swappable/busy)
 * @route   PATCH /api/events/:id/status
 * @access  Private
 */
exports.updateEventStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  if (!status || !['BUSY', 'SWAPPABLE'].includes(status)) {
    return next(
      new AppError(
        'Status must be either BUSY or SWAPPABLE',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }

  const event = await Event.findById(req.params.id);

  if (!event) {
    return next(
      new AppError('Event not found', HTTP_STATUS.NOT_FOUND)
    );
  }

  // Check if user owns the event
  if (!event.belongsToUser(req.user.id)) {
    return next(
      new AppError(
        'You do not have permission to update this event',
        HTTP_STATUS.FORBIDDEN
      )
    );
  }

  // Cannot update event with SWAP_PENDING status
  if (event.status === EVENT_STATUS.SWAP_PENDING) {
    return next(
      new AppError(
        'Cannot update status of event with pending swap request',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }

  event.status = status;
  await event.save();

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: `Event marked as ${status.toLowerCase()}`,
    data: { event },
  });
});

/**
 * @desc    Get user's swappable events
 * @route   GET /api/events/swappable/mine
 * @access  Private
 */
exports.getMySwappableEvents = asyncHandler(async (req, res, next) => {
  const events = await Event.findUserSwappableSlots(req.user.id);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    count: events.length,
    data: { events },
  });
});