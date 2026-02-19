const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  
  slug: {
    type: String,
    required: true,
    lowercase: true
  },
  
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  
  shortDescription: {
    type: String,
    maxlength: [300, 'Short description cannot exceed 300 characters']
  },
  
  brand: {
    type: String,
    required: [true, 'Brand is required']
  },
  
  gender: {
    type: String,
    enum: ['men', 'women', 'kids', 'unisex'],
    required: true
  },
  
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  
  subCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  
  discountPrice: {
    type: Number,
    min: [0, 'Discount price cannot be negative'],
    validate: {
      validator: function(value) {
        return value <= this.price;
      },
      message: 'Discount price cannot be greater than original price'
    }
  },
  
  costPrice: {
    type: Number,
    min: [0, 'Cost price cannot be negative']
  },
  
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  
  barcode: String,
  
  tags: [{
    type: String,
    lowercase: true
  }],
  
  // Product attributes
  attributes: {
    fabric: String,
    fit: {
      type: String,
      enum: ['slim', 'regular', 'oversized', 'relaxed'],
      default: 'regular'
    },
    sleeve: {
      type: String,
      enum: ['full', 'half', 'sleeveless'],
      default: 'full'
    },
    careInstructions: String,
    weight: String, // in grams
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    }
  },
  
  // Variants (size, color combinations)
  variants: [{
    size: {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
      required: true
    },
    color: {
      name: String,
      code: String // Hex color code
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0
    },
    sku: {
      type: String,
      unique: true,
      sparse: true // Allows null/duplicates for documents without variants
    },
    price: Number, // Override main price if different
    images: [String] // Variant-specific images
  }],
  
  // Main product images
  images: [{
    url: String,
    altText: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    order: Number
  }],
  
  // Flags
  isFeatured: {
    type: Boolean,
    default: false
  },
  
  isNewArrival: {
    type: Boolean,
    default: false
  },
  
  isTrending: {
    type: Boolean,
    default: false
  },
  
  isBulkOrderEligible: {
    type: Boolean,
    default: false
  },
  
  bulkMinQty: {
    type: Number,
    min: [2, 'Minimum bulk quantity should be at least 2'],
    default: 10
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Metadata for analytics
  meta: {
    views: {
      type: Number,
      default: 0
    },
    purchases: {
      type: Number,
      default: 0
    },
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    wishlistCount: {
      type: Number,
      default: 0
    }
  },
  
  // SEO
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
  
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (this.discountPrice && this.price) {
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  return 0;
});

// Virtual for selling price (price after discount)
productSchema.virtual('sellingPrice').get(function() {
  return this.discountPrice || this.price;
});

// Virtual for inStock status
productSchema.virtual('inStock').get(function() {
  if (this.variants && this.variants.length > 0) {
    return this.variants.some(variant => variant.stock > 0);
  }
  return false;
});

// Auto-update timestamps
productSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Auto-generate slug if not provided
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
  
  // Auto-generate SKU if not provided
  if (!this.sku) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.sku = `PROD-${timestamp}-${random}`;
  }
  
  next();
});

// Indexes for better query performance
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ gender: 1, isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isNewArrival: 1 });
productSchema.index({ 'variants.stock': 1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);