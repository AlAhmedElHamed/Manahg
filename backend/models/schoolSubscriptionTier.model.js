const mongoose = require('mongoose');

/**
 * School Subscription Tier Model
 * Defines the different subscription tiers available for schools
 */
const schoolSubscriptionTierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  features: [{
    name: String,
    description: String,
    included: Boolean
  }],
  // Pricing
  monthlyPrice: {
    type: Number,
    required: true
  },
  annualPrice: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  // Limits
  limits: {
    maxTeachers: {
      type: Number,
      required: true,
      default: 5
    },
    maxStudents: {
      type: Number,
      required: true,
      default: 100
    },
    maxCourses: {
      type: Number,
      required: true,
      default: 20
    },
    maxStorage: {
      type: Number, // in MB
      required: true,
      default: 5120 // 5GB
    }
  },
  // API Rate Limits
  apiLimits: {
    requestsPerMinute: {
      type: Number,
      default: 60
    },
    requestsPerHour: {
      type: Number,
      default: 1000
    },
    requestsPerDay: {
      type: Number,
      default: 10000
    },
    concurrentRequests: {
      type: Number,
      default: 10
    }
  },
  // Feature Quotas (monthly)
  quotas: {
    api: {
      type: Number,
      default: 10000
    },
    storage: {
      type: Number, // in GB
      default: 1
    },
    users: {
      type: Number,
      default: 50
    },
    courses: {
      type: Number,
      default: 10
    },
    aiContent: {
      type: Number,
      default: 100
    },
    videoStorage: {
      type: Number, // in GB
      default: 1
    },
    liveStudySessions: {
      type: Number,
      default: 10
    }
  },
  // Feature access
  featureAccess: {
    bulkEnrollment: {
      type: Boolean,
      default: false
    },
    customCertificates: {
      type: Boolean,
      default: false
    },
    advancedAnalytics: {
      type: Boolean,
      default: false
    },
    whiteLabeling: {
      type: Boolean,
      default: false
    },
    apiAccess: {
      type: Boolean,
      default: false
    },
    prioritySupport: {
      type: Boolean,
      default: false
    },
    customDomain: {
      type: Boolean,
      default: false
    },
    ssoIntegration: {
      type: Boolean,
      default: false
    },
    lmsIntegration: {
      type: Boolean,
      default: false
    },
    contentLibrary: {
      type: Boolean,
      default: false
    },
    resourceSharing: {
      type: Boolean,
      default: false
    },
    calendarEvents: {
      type: Boolean,
      default: false
    }
  },
  // Display order for pricing page
  displayOrder: {
    type: Number,
    default: 0
  },
  // Whether this tier is recommended
  isRecommended: {
    type: Boolean,
    default: false
  },
  // Whether this tier is active and available for purchase
  isActive: {
    type: Boolean,
    default: true
  },
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Pre-save middleware
schoolSubscriptionTierSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create slug from name if not provided
schoolSubscriptionTierSchema.pre('validate', function(next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

// Methods
schoolSubscriptionTierSchema.methods.hasFeature = function(featureName) {
  return this.featureAccess[featureName] === true;
};

schoolSubscriptionTierSchema.methods.getMonthlyPricePerTeacher = function() {
  if (this.limits.maxTeachers <= 0) return 0;
  return this.monthlyPrice / this.limits.maxTeachers;
};

schoolSubscriptionTierSchema.methods.getAnnualPricePerTeacher = function() {
  if (this.limits.maxTeachers <= 0) return 0;
  return this.annualPrice / this.limits.maxTeachers;
};

// Statics
schoolSubscriptionTierSchema.statics.getActiveTiers = function() {
  return this.find({ isActive: true }).sort({ displayOrder: 1 });
};

schoolSubscriptionTierSchema.statics.getRecommendedTier = function() {
  return this.findOne({ isRecommended: true, isActive: true });
};

module.exports = mongoose.model('SchoolSubscriptionTier', schoolSubscriptionTierSchema);
