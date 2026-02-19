const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  variantSku: {
    type: String,
    required: true
  },
  totalStock: {
    type: Number,
    required: true,
    min: 0
  },
  reservedStock: {
    type: Number,
    default: 0
  },
  availableStock: {
    type: Number,
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 5
  },
  isLowStock: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

inventorySchema.pre('save', function (next) {
  this.availableStock = this.totalStock - this.reservedStock;
  this.isLowStock = this.availableStock <= this.lowStockThreshold;
  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);
