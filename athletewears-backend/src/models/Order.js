const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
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
  
  productName: {
    type: String,
    required: true
  },
  
  productImage: String,
  
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  
  unitPrice: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  
  totalPrice: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  
  status: {
    type: String,
    enum: ['ordered', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'ordered'
  }
});

const addressSchema = new mongoose.Schema({
  name: String,
  phone: String,
  street: String,
  city: String,
  state: String,
  country: {
    type: String,
    default: 'India'
  },
  zipCode: String,
  type: {
    type: String,
    enum: ['home', 'work', 'other'],
    default: 'home'
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    uppercase: true
  },
  
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  items: [orderItemSchema],
  
  // Pricing
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Subtotal cannot be negative']
  },
  
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative']
  },
  
  shippingCharge: {
    type: Number,
    required: true,
    min: [0, 'Shipping charge cannot be negative']
  },
  
  tax: {
    type: Number,
    default: 0,
    min: [0, 'Tax cannot be negative']
  },
  
  total: {
    type: Number,
    required: true,
    min: [0, 'Total cannot be negative']
  },
  
  // Payment
  paymentMethod: {
    type: String,
    enum: ['cod', 'razorpay', 'stripe', 'paypal', 'card', 'netbanking', 'upi'],
    required: true
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  
  paymentId: String,
  paymentReceipt: String,
  
  // Shipping
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  
  shippingMethod: {
    name: String,
    carrier: String,
    trackingNumber: String,
    trackingUrl: String,
    estimatedDelivery: Date
  },
  
  // Order status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  
  // Cancellation/Return
  cancellationReason: String,
  returnReason: String,
  refundAmount: Number,
  
  // Notes
  customerNotes: String,
  adminNotes: String,
  
  // Timestamps
  orderedAt: {
    type: Date,
    default: Date.now
  },
  
  deliveredAt: Date,
  cancelledAt: Date,
  refundedAt: Date
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Get count of today's orders
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    
    const todaysOrderCount = await mongoose.models.Order.countDocuments({
      orderedAt: { $gte: startOfDay, $lt: endOfDay }
    });
    
    const sequence = (todaysOrderCount + 1).toString().padStart(4, '0');
    this.orderNumber = `ORD${year}${month}${day}${sequence}`;
  }
  
  // Calculate totals if not provided
  if (!this.subtotal && this.items && this.items.length > 0) {
    this.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  }
  
  if (!this.total) {
    this.total = this.subtotal + this.shippingCharge + this.tax - this.discount;
  }
  
  next();
});

// Virtual for formatted order date
orderSchema.virtual('formattedDate').get(function() {
  return this.orderedAt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
});

// Virtual for estimated delivery date
orderSchema.virtual('estimatedDeliveryDate').get(function() {
  if (!this.orderedAt || !this.shippingMethod?.estimatedDelivery) return null;
  
  const estDate = new Date(this.shippingMethod.estimatedDelivery);
  return estDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
});

// Virtual for item count
orderSchema.virtual('itemCount').get(function() {
  return this.items.reduce((count, item) => count + item.quantity, 0);
});

// Indexes for better query performance
orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ orderedAt: -1 });
orderSchema.index({ 'shippingMethod.trackingNumber': 1 });

module.exports = mongoose.model('Order', orderSchema);