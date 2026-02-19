const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please enter your name'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Please enter your email'],
    lowercase: true,
    validate: [validator.isEmail, 'Please enter a valid email']
  },
  
  phone: {
    type: String,
    validate: {
      validator: function(v) {
        return /^[0-9]{10}$/.test(v);
      },
      message: 'Please enter a valid 10-digit phone number'
    }
  },
  
  password: {
    type: String,
    required: [true, 'Please enter a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password in queries
  },
  
  avatar: {
    type: String,
    default: 'default-avatar.png'
  },
  
  role: {
    type: String,
    enum: ['customer', 'staff', 'editor', 'admin'],
    default: 'customer'
  },
  
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  addresses: [{
    type: {
      type: String,
      enum: ['home', 'work', 'other'],
      default: 'home'
    },
    street: String,
    city: String,
    state: String,
    country: {
      type: String,
      default: 'India'
    },
    zipCode: String,
    isDefault: {
      type: Boolean,
      default: false
    }
  }],
  
  preferences: {
    language: {
      type: String,
      enum: ['en', 'hi', 'ta'],
      default: 'en'
    },
    currency: {
      type: String,
      enum: ['INR', 'USD', 'AED'],
      default: 'INR'
    },
    newsletter: {
      type: Boolean,
      default: true
    }
  },
  
  lastLogin: {
    type: Date
  }
  
}, {
  timestamps: true
});

// Hash password before saving - ONLY ONE HOOK
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  // Since password field is select: false, we need to get it explicitly
  if (!this.password) {
    const user = await this.constructor.findById(this._id).select('+password');
    return await bcrypt.compare(candidatePassword, user.password);
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

// Don't return password when converting to JSON
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.__v;
  return user;
};

// Index for better query performance
// Index for better query performance
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
module.exports = mongoose.model('User', userSchema);