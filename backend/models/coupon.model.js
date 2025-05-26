const mongoose = require('mongoose');

/**
 * Coupon Model
 * Defines promotional coupons for subscription discounts
 */
const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0
  },
  maxUses: {
    type: Number,
    default: null
  },
  usedCount: {
    type: Number,
    default: 0
  },
  validFrom: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  applicableTiers: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'SubscriptionTier',
    default: []
  },
  minSubscriptionMonths: {
    type: Number,
    default: 1
  },
  firstTimeSubscribersOnly: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook to update the updatedAt field
couponSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check if coupon is valid
couponSchema.methods.isValid = function() {
  const now = new Date();
  
  // Check if coupon is active
  if (!this.isActive) return false;
  
  // Check if coupon has reached max uses
  if (this.maxUses !== null && this.usedCount >= this.maxUses) return false;
  
  // Check if coupon is within valid date range
  if (this.validFrom && now < this.validFrom) return false;
  if (this.validUntil && now > this.validUntil) return false;
  
  return true;
};

// Method to apply coupon to a price
couponSchema.methods.applyDiscount = function(originalPrice) {
  if (!this.isValid()) return originalPrice;
  
  if (this.discountType === 'percentage') {
    const discountAmount = (originalPrice * this.discountValue) / 100;
    return Math.max(0, originalPrice - discountAmount);
  } else if (this.discountType === 'fixed') {
    return Math.max(0, originalPrice - this.discountValue);
  }
  
  return originalPrice;
};

// Method to increment used count
couponSchema.methods.incrementUsedCount = async function() {
  this.usedCount += 1;
  return this.save();
};

module.exports = mongoose.model('Coupon', couponSchema);
