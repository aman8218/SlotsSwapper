const mongoose = require('mongoose');
const { EVENT_STATUS } = require('../config/constants');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an event title'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    startTime: {
      type: Date,
      required: [true, 'Please provide a start time'],
    },
    endTime: {
      type: Date,
      required: [true, 'Please provide an end time'],
    },
    status: {
      type: String,
      enum: Object.values(EVENT_STATUS),
      default: EVENT_STATUS.BUSY,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
eventSchema.index({ userId: 1, startTime: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ userId: 1, status: 1 });

// Validate that endTime is after startTime
eventSchema.pre('save', function (next) {
  if (this.endTime <= this.startTime) {
    return next(new Error('End time must be after start time'));
  }
  next();
});

// Validate that event is in the future (only for new events)
eventSchema.pre('save', function (next) {
  if (this.isNew && this.startTime < new Date()) {
    return next(new Error('Cannot create events in the past'));
  }
  next();
});

// Virtual for duration in minutes
eventSchema.virtual('durationMinutes').get(function () {
  return Math.round((this.endTime - this.startTime) / (1000 * 60));
});

// Check if event is swappable
eventSchema.methods.isSwappable = function () {
  return this.status === EVENT_STATUS.SWAPPABLE;
};

// Check if event belongs to a user
eventSchema.methods.belongsToUser = function (userId) {
  return this.userId.toString() === userId.toString();
};

// Static method to find swappable slots (excluding a specific user)
eventSchema.statics.findSwappableSlots = function (excludeUserId) {
  return this.find({
    status: EVENT_STATUS.SWAPPABLE,
    userId: { $ne: excludeUserId },
    startTime: { $gte: new Date() }, // Only future events
  })
    .populate('userId', 'name email')
    .sort({ startTime: 1 });
};

// Static method to find user's swappable slots
eventSchema.statics.findUserSwappableSlots = function (userId) {
  return this.find({
    userId,
    status: EVENT_STATUS.SWAPPABLE,
    startTime: { $gte: new Date() },
  }).sort({ startTime: 1 });
};

// Enable virtuals in JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);