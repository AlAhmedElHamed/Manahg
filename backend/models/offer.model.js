const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for offers
 */
const offerSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed_amount', 'free_item', 'buy_x_get_y'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'scheduled', 'expired'],
    default: 'active'
  },
  // Discount value (percentage or fixed amount)
  value: {
    type: Number,
    required: true,
    min: 0
  },
  // Currency for fixed amount discounts
  currency: {
    type: String,
    default: 'USD'
  },
  // Minimum purchase requirements
  minimumPurchase: {
    amount: {
      type: Number,
      default: 0
    },
    quantity: {
      type: Number,
      default: 0
    }
  },
  // Maximum discount amount (for percentage discounts)
  maximumDiscountAmount: {
    type: Number
  },
  // Validity period
  validFrom: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date
  },
  // Usage limits
  usageLimits: {
    perUser: {
      type: Number
    },
    total: {
      type: Number
    }
  },
  // Current usage count
  usageCount: {
    type: Number,
    default: 0
  },
  // User usage tracking
  userUsage: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    usageCount: {
      type: Number,
      default: 1
    },
    lastUsed: {
      type: Date,
      default: Date.now
    }
  }],
  // Applicable items
  applicableTo: {
    // If empty, applies to all items
    courses: [{
      type: Schema.Types.ObjectId,
      ref: 'Course'
    }],
    bundles: [{
      type: Schema.Types.ObjectId,
      ref: 'Bundle'
    }],
    subscriptions: [{
      type: Schema.Types.ObjectId,
      ref: 'SubscriptionTier'
    }],
    // For buy X get Y offers
    freeItems: [{
      itemType: {
        type: String,
        enum: ['course', 'bundle', 'subscription']
      },
      itemId: {
        type: Schema.Types.ObjectId
      },
      quantity: {
        type: Number,
        default: 1
      }
    }]
  },
  // User restrictions
  userRestrictions: {
    // If true, only new users can use this offer
    newUsersOnly: {
      type: Boolean,
      default: false
    },
    // If specified, only these user groups can use this offer
    userGroups: [{
      type: String
    }],
    // If specified, only these specific users can use this offer
    specificUsers: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  // Display settings
  display: {
    showOnProductPage: {
      type: Boolean,
      default: true
    },
    showInCart: {
      type: Boolean,
      default: true
    },
    highlight: {
      type: Boolean,
      default: false
    },
    banner: String,
    customCSS: String
  },
  // Metadata for additional properties
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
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

// Pre-save hook to update timestamps and auto-generate offer code if needed
offerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-generate offer code if not provided
  if (!this.code && this.isNew) {
    // Generate a random code based on name and timestamp
    const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
    const namePart = this.name.substring(0, 3).toUpperCase();
    this.code = `${namePart}-${randomPart}`;
  }
  
  // Check if offer has expired
  if (this.validUntil && new Date(this.validUntil) < new Date()) {
    this.status = 'expired';
  }
  
  // Check if offer is scheduled
  if (this.validFrom && new Date(this.validFrom) > new Date() && this.status !== 'expired') {
    this.status = 'scheduled';
  }
  
  // Check if usage limit has been reached
  if (this.usageLimits.total && this.usageCount >= this.usageLimits.total) {
    this.status = 'expired';
  }
  
  next();
});

// Method to check if offer is valid for a user
offerSchema.methods.isValidForUser = function(userId) {
  // Check if offer is active
  if (this.status !== 'active') {
    return false;
  }
  
  // Check validity period
  const now = new Date();
  if (this.validFrom && now < new Date(this.validFrom)) {
    return false;
  }
  if (this.validUntil && now > new Date(this.validUntil)) {
    return false;
  }
  
  // Check usage limits
  if (this.usageLimits.total && this.usageCount >= this.usageLimits.total) {
    return false;
  }
  
  // Check per-user limits
  if (userId && this.usageLimits.perUser) {
    const userUsage = this.userUsage.find(u => u.user.toString() === userId.toString());
    if (userUsage && userUsage.usageCount >= this.usageLimits.perUser) {
      return false;
    }
  }
  
  // Check user restrictions
  if (userId && this.userRestrictions.specificUsers.length > 0) {
    if (!this.userRestrictions.specificUsers.some(u => u.toString() === userId.toString())) {
      return false;
    }
  }
  
  return true;
};

// Method to calculate discount amount
offerSchema.methods.calculateDiscount = function(subtotal, items) {
  let discountAmount = 0;
  
  switch (this.type) {
    case 'percentage':
      discountAmount = subtotal * (this.value / 100);
      // Apply maximum discount if specified
      if (this.maximumDiscountAmount && discountAmount > this.maximumDiscountAmount) {
        discountAmount = this.maximumDiscountAmount;
      }
      break;
    
    case 'fixed_amount':
      discountAmount = this.value;
      // Ensure discount doesn't exceed subtotal
      if (discountAmount > subtotal) {
        discountAmount = subtotal;
      }
      break;
    
    // For other offer types, calculation would be more complex
    // and would depend on the specific items in the cart
    default:
      discountAmount = 0;
  }
  
  return discountAmount;
};

// Method to record usage of this offer
offerSchema.methods.recordUsage = async function(userId) {
  this.usageCount += 1;
  
  if (userId) {
    const userUsageIndex = this.userUsage.findIndex(u => 
      u.user.toString() === userId.toString()
    );
    
    if (userUsageIndex >= 0) {
      this.userUsage[userUsageIndex].usageCount += 1;
      this.userUsage[userUsageIndex].lastUsed = new Date();
    } else {
      this.userUsage.push({
        user: userId,
        usageCount: 1,
        lastUsed: new Date()
      });
    }
  }
  
  await this.save();
};

const Offer = mongoose.model('Offer', offerSchema);

module.exports = Offer;
