const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  
  variant: {
    size: String,
    color: {
      name: String,
      code: String
    },
    sku: String
  },
  
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  },
  
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  
  addedAt: {
    type: Date,
    default: Date.now
  }
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  items: [cartItemSchema],
  
  coupon: {
    code: String,
    discount: Number,
    discountType: String // 'percentage' or 'fixed'
  },
  
  shippingAddress: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Address'
  },
  
  billingAddress: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Address'
  },
  
  shippingMethod: {
    name: String,
    cost: Number,
    estimatedDays: Number
  },
  
  notes: String,
  
  lastUpdated: {
    type: Date,
    default: Date.now
  }
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for item count
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for subtotal
cartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
});

// Virtual for total
cartSchema.virtual('total').get(function() {
  let total = this.subtotal;
  
  // Apply coupon discount
  if (this.coupon && this.coupon.discount) {
    if (this.coupon.discountType === 'percentage') {
      total -= (total * this.coupon.discount) / 100;
    } else if (this.coupon.discountType === 'fixed') {
      total -= this.coupon.discount;
    }
  }
  
  // Add shipping cost
  if (this.shippingMethod && this.shippingMethod.cost) {
    total += this.shippingMethod.cost;
  }
  
  return Math.max(0, total); // Ensure total is not negative
});

// Update lastUpdated timestamp
cartSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Indexes
cartSchema.index({ user: 1 });
cartSchema.index({ lastUpdated: -1 });

module.exports = mongoose.model('Cart', cartSchema);