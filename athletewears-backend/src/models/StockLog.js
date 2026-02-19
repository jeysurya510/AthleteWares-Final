const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },

  variantSku: String,

  changeType: {
    type: String,
    enum: ['order', 'refund', 'manual'],
    required: true
  },

  quantityChanged: Number,

  previousStock: Number,
  newStock: Number,

  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }

}, { timestamps: true });

module.exports = mongoose.model('StockLog', stockLogSchema);
