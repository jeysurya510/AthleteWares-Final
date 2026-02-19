const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  items: [{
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
      }
    },
    
    addedAt: {
      type: Date,
      default: Date.now
    },
    
    notes: String
  }],
  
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
wishlistSchema.virtual('itemCount').get(function() {
  return this.items.length;
});

// Update lastUpdated timestamp
wishlistSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Indexes
wishlistSchema.index({ user: 1 });
wishlistSchema.index({ lastUpdated: -1 });
wishlistSchema.index({ 'items.product': 1 });

module.exports = mongoose.model('Wishlist', wishlistSchema);