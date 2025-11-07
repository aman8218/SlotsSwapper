const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validation.middleware');
const {
  createEventValidation,
  updateEventValidation,
  eventIdValidation,
} = require('../validators/event.validator');
const { body } = require('express-validator');

// All routes require authentication
router.use(protect);

// Get user's swappable events (must be before /:id route)
router.get('/swappable/mine', eventController.getMySwappableEvents);

// Event CRUD operations
router
  .route('/')
  .get(eventController.getMyEvents)
  .post(createEventValidation, validate, eventController.createEvent);

router
  .route('/:id')
  .get(eventIdValidation, validate, eventController.getEventById)
  .put(updateEventValidation, validate, eventController.updateEvent)
  .delete(eventIdValidation, validate, eventController.deleteEvent);

// Update event status
router.patch(
  '/:id/status',
  [
    ...eventIdValidation,
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(['BUSY', 'SWAPPABLE'])
      .withMessage('Status must be either BUSY or SWAPPABLE'),
  ],
  validate,
  eventController.updateEventStatus
);

module.exports = router;