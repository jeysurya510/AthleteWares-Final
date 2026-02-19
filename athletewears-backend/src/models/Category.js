const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters']
    // NO unique: true here - we can have same name for different genders
  },
  
  slug: {
    type: String,
    required: true,
    lowercase: true
  },
  
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  parentCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  
  gender: {
    type: String,
    enum: ['men', 'women', 'kids', 'unisex', 'bulk'],
    required: true
  },
  
  image: {
    type: String,
    default: 'default-category.jpg'
  },
  
  displayOrder: {
    type: Number,
    default: 0
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String]
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for subcategories
categorySchema.virtual('subCategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parentCategory'
});

// Auto-generate slug from name and gender
categorySchema.pre('save', function(next) {
  if (this.isModified('name') || !this.slug) {
    const baseSlug = this.name
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    
    // Make slug unique by including gender
    this.slug = `${this.gender}-${baseSlug}`;
  }
  next();
});

// Index for better query performance
categorySchema.index({ gender: 1, isActive: 1 });
categorySchema.index({ parentCategory: 1 });
categorySchema.index({ displayOrder: 1 });
categorySchema.index({ slug: 1 }, { unique: true });

// Compound unique index: name + gender must be unique together
categorySchema.index({ name: 1, gender: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);