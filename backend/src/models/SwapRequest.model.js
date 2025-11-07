const mongoose = require('mongoose');
const { SWAP_STATUS } = require('../config/constants');

const swapRequestSchema = new mongoose.Schema(
  {
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requesterSlotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetSlotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(SWAP_STATUS),
      default: SWAP_STATUS.PENDING,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
swapRequestSchema.index({ requesterId: 1, status: 1 });
swapRequestSchema.index({ targetUserId: 1, status: 1 });
swapRequestSchema.index({ status: 1 });

// Prevent duplicate pending requests for the same slot combination
swapRequestSchema.index(
  {
    requesterSlotId: 1,
    targetSlotId: 1,
    status: 1,
  },
  {
    unique: true,
    partialFilterExpression: { status: SWAP_STATUS.PENDING },
  }
);

// Virtual to check if request is pending
swapRequestSchema.virtual('isPending').get(function () {
  return this.status === SWAP_STATUS.PENDING;
});

// Check if user is the requester
swapRequestSchema.methods.isRequester = function (userId) {
  return this.requesterId.toString() === userId.toString();
};

// Check if user is the target
swapRequestSchema.methods.isTarget = function (userId) {
  return this.targetUserId.toString() === userId.toString();
};

// Static method to find incoming requests for a user
swapRequestSchema.statics.findIncomingRequests = function (userId) {
  return this.find({
    targetUserId: userId,
    status: SWAP_STATUS.PENDING,
  })
    .populate('requesterId', 'name email')
    .populate('requesterSlotId')
    .populate('targetSlotId')
    .sort({ createdAt: -1 });
};

// Static method to find outgoing requests from a user
swapRequestSchema.statics.findOutgoingRequests = function (userId) {
  return this.find({
    requesterId: userId,
    status: SWAP_STATUS.PENDING,
  })
    .populate('targetUserId', 'name email')
    .populate('requesterSlotId')
    .populate('targetSlotId')
    .sort({ createdAt: -1 });
};

// Static method to find all requests (history) for a user
swapRequestSchema.statics.findUserRequestHistory = function (userId) {
  return this.find({
    $or: [{ requesterId: userId }, { targetUserId: userId }],
  })
    .populate('requesterId', 'name email')
    .populate('targetUserId', 'name email')
    .populate('requesterSlotId')
    .populate('targetSlotId')
    .sort({ createdAt: -1 })
    .limit(50); // Limit to last 50 requests
};

// Enable virtuals in JSON
swapRequestSchema.set('toJSON', { virtuals: true });
swapRequestSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SwapRequest', swapRequestSchema);