const mongoose = require('mongoose');

const orderStatusHistorySchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  
  status: {
    type: String,
    required: true,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded']
  },
  
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  changedByType: {
    type: String,
    enum: ['system', 'customer', 'admin', 'staff']
  },
  
  reason: String,
  
  notes: String,
  
  metadata: mongoose.Schema.Types.Mixed
  
}, {
  timestamps: true
});

// Indexes
orderStatusHistorySchema.index({ order: 1 });
orderStatusHistorySchema.index({ createdAt: -1 });
orderStatusHistorySchema.index({ status: 1 });

module.exports = mongoose.model('OrderStatusHistory', orderStatusHistorySchema);