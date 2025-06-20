const mongoose = require('mongoose');
const { mockData } = require('../frconst TIERS = mockData.subscriptionTier_model_TIERS;c',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise'
};

/**
 * Subscription Tier Model
 * Defines the different subscription plans available in the system
 */
const subscriptionTierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: true
  },
  monthlyPrice: {
    type: Number,
    required: true,
    min: 0
  },
  annualPrice: {
    type: Number,
    required: true,
    min: 0
  },
  features: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    included: {
      type: Boolean,
      default: true
    },
    limit: {
      type: Number,
      default: null
    }
  }],
  allowedRoles: {
    type: [String],
    required: true,
    default: ['student']
  },
  maxStudents: {
    type: Number,
    default: null
  },
  maxCourses: {
    type: Number,
    default: null
  },
  maxFunnels: {
    type: Number,
    default: null
  },
  maxStorage: {
    type: Number, // Storage in MB
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  trialDays: {
    type: Number,
    default: 0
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
subscriptionTierSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// TIERS is already defined at the top of the file

module.exports = mongoose.model('SubscriptionTier', subscriptionTierSchema);
module.exports.TIERS = TIERS;
