const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema(
  {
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
    reason: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['return', 'exchange'],
      default: 'return'
    },
    status: {
      type: String,
      enum: ['requested', 'approved', 'rejected', 'received', 'refunded'],
      default: 'requested'
    },
    adminNote: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('Return', returnSchema);
