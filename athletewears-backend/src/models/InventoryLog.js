const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },

  variantSku: String,

  action: {
    type: String,
    enum: ['order', 'cancel', 'refund', 'manual'],
    required: true
  },

  quantity: Number,

  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }

}, { timestamps: true });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
