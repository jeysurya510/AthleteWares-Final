const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  reason: String,

  status: {
    type: String,
    enum: ['requested', 'approved', 'processed', 'rejected'],
    default: 'requested'
  },

  razorpayRefundId: String

}, { timestamps: true });

module.exports = mongoose.model('Refund', refundSchema);
