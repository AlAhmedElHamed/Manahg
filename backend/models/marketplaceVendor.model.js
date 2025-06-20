const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Marketplace Vendor Schema
 * 
 * Handles vendor information, verification, and marketplace management
 */
const marketplaceVendorSchema = new Schema({
  // User reference
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  
  // Vendor Profile
  profile: {
    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      maxlength: 2000
    },
    tagline: {
      type: String,
      maxlength: 150
    },
    logo: String,
    banner: String,
    website: String,
    supportEmail: String,
    supportPhone: String
  },
  
  // Business Information
  business: {
    type: {
      type: String,
      enum: ['individual', 'business', 'enterprise'],
      required: true
    },
    registrationNumber: String,
    taxId: String,
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String
    },
    founded: Date,
    employeeCount: {
      type: String,
      enum: ['1', '2-10', '11-50', '51-200', '201-500', '500+']
    }
  },
  
  // Verification Status
  verification: {
    status: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected', 'suspended'],
      default: 'unverified'
    },
    level: {
      type: String,
      enum: ['basic', 'standard', 'premium', 'enterprise'],
      default: 'basic'
    },
    verifiedAt: Date,
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    documents: [{
      type: {
        type: String,
        enum: ['business_license', 'tax_document', 'identity', 'address_proof', 'other']
      },
      filename: String,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      },
      verified: {
        type: Boolean,
        default: false
      }
    }],
    notes: String,
    badges: [{
      type: String,
      enum: ['verified_business', 'top_seller', 'responsive_support', 'quality_assured', 'new_vendor']
    }]
  },
  
  // Marketplace Statistics
  stats: {
    totalListings: {
      type: Number,
      default: 0
    },
    activeListings: {
      type: Number,
      default: 0
    },
    totalSales: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    responseTime: {
      type: Number, // Average response time in hours
      default: 24
    },
    supportRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    }
  },
  
  // Financial Information
  financial: {
    payoutMethod: {
      type: String,
      enum: ['bank_transfer', 'paypal', 'stripe', 'crypto'],
      default: 'bank_transfer'
    },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      routingNumber: String,
      bankName: String,
      swiftCode: String
    },
    paypalEmail: String,
    stripeAccountId: String,
    cryptoWallet: {
      address: String,
      network: String
    },
    taxInfo: {
      taxExempt: {
        type: Boolean,
        default: false
      },
      vatNumber: String,
      taxRate: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
      }
    }
  },
  
  // Revenue and Payouts
  revenue: {
    totalEarned: {
      type: Number,
      default: 0
    },
    totalPaid: {
      type: Number,
      default: 0
    },
    pendingPayout: {
      type: Number,
      default: 0
    },
    lastPayoutDate: Date,
    commissionRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 30 // Platform takes 30% by default
    }
  },
  
  // Vendor Settings
  settings: {
    autoApproveReviews: {
      type: Boolean,
      default: false
    },
    emailNotifications: {
      newSale: {
        type: Boolean,
        default: true
      },
      newReview: {
        type: Boolean,
        default: true
      },
      payoutProcessed: {
        type: Boolean,
        default: true
      },
      listingApproved: {
        type: Boolean,
        default: true
      },
      listingRejected: {
        type: Boolean,
        default: true
      }
    },
    publicProfile: {
      type: Boolean,
      default: true
    },
    showContactInfo: {
      type: Boolean,
      default: false
    }
  },
  
  // Social Links
  social: {
    twitter: String,
    linkedin: String,
    facebook: String,
    github: String,
    youtube: String,
    blog: String
  },
  
  // Status and Moderation
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'banned'],
    default: 'active'
  },
  suspensionReason: String,
  suspendedUntil: Date,
  
  // Performance Metrics
  performance: {
    qualityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 50
    },
    customerSatisfaction: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    onTimeDelivery: {
      type: Number,
      min: 0,
      max: 100,
      default: 100
    },
    refundRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  
  // Timestamps
  joinedAt: {
    type: Date,
    default: Date.now
  },
  lastActiveAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
marketplaceVendorSchema.index({ user: 1 });
marketplaceVendorSchema.index({ 'verification.status': 1 });
marketplaceVendorSchema.index({ 'stats.averageRating': -1 });
marketplaceVendorSchema.index({ 'stats.totalSales': -1 });
marketplaceVendorSchema.index({ status: 1 });
marketplaceVendorSchema.index({ 'profile.companyName': 'text', 'profile.displayName': 'text' });

// Pre-save middleware
marketplaceVendorSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Update last active timestamp
  if (this.isModified() && !this.isModified('lastActiveAt')) {
    this.lastActiveAt = Date.now();
  }
  
  next();
});

// Virtual for vendor tier based on performance
marketplaceVendorSchema.virtual('tier').get(function() {
  const score = this.performance.qualityScore;
  if (score >= 90) return 'platinum';
  if (score >= 75) return 'gold';
  if (score >= 60) return 'silver';
  return 'bronze';
});

// Virtual for vendor reputation
marketplaceVendorSchema.virtual('reputation').get(function() {
  const rating = this.stats.averageRating;
  const reviews = this.stats.totalReviews;
  
  if (reviews < 5) return 'new';
  if (rating >= 4.5 && reviews >= 50) return 'excellent';
  if (rating >= 4.0 && reviews >= 20) return 'very_good';
  if (rating >= 3.5 && reviews >= 10) return 'good';
  if (rating >= 3.0) return 'average';
  return 'poor';
});

// Virtual for commission amount
marketplaceVendorSchema.virtual('vendorEarnings').get(function() {
  return this.revenue.totalEarned * (1 - this.revenue.commissionRate / 100);
});

// Static methods
marketplaceVendorSchema.statics.findVerified = function() {
  return this.find({ 'verification.status': 'verified', status: 'active' })
    .sort({ 'stats.averageRating': -1, 'stats.totalSales': -1 });
};

marketplaceVendorSchema.statics.findTopVendors = function(limit = 10) {
  return this.find({ 
    'verification.status': 'verified', 
    status: 'active',
    'stats.totalSales': { $gte: 10 }
  })
  .sort({ 'stats.averageRating': -1, 'stats.totalSales': -1 })
  .limit(limit);
};

marketplaceVendorSchema.statics.findPendingVerification = function() {
  return this.find({ 'verification.status': 'pending' })
    .populate('user', 'name email')
    .sort({ createdAt: 1 });
};

marketplaceVendorSchema.statics.getVendorStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalVendors: { $sum: 1 },
        verifiedVendors: {
          $sum: {
            $cond: [{ $eq: ['$verification.status', 'verified'] }, 1, 0]
          }
        },
        activeVendors: {
          $sum: {
            $cond: [{ $eq: ['$status', 'active'] }, 1, 0]
          }
        },
        totalRevenue: { $sum: '$revenue.totalEarned' },
        averageRating: { $avg: '$stats.averageRating' }
      }
    }
  ]);
  
  return stats[0] || {
    totalVendors: 0,
    verifiedVendors: 0,
    activeVendors: 0,
    totalRevenue: 0,
    averageRating: 0
  };
};

// Instance methods
marketplaceVendorSchema.methods.updateStats = async function() {
  const MarketplaceItem = mongoose.model('MarketplaceItem');
  const MarketplaceReview = mongoose.model('MarketplaceReview');
  
  // Count listings
  const totalListings = await MarketplaceItem.countDocuments({ 'vendor.id': this.user });
  const activeListings = await MarketplaceItem.countDocuments({ 
    'vendor.id': this.user, 
    status: 'approved',
    visibility: 'public'
  });
  
  // Calculate average rating from all vendor's items
  const ratingStats = await MarketplaceItem.aggregate([
    { $match: { 'vendor.id': this.user } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$metrics.rating' },
        totalReviews: { $sum: '$metrics.reviewsCount' },
        totalSales: { $sum: '$metrics.salesCount' },
        totalRevenue: { $sum: '$metrics.revenue' }
      }
    }
  ]);
  
  const stats = ratingStats[0] || {
    averageRating: 0,
    totalReviews: 0,
    totalSales: 0,
    totalRevenue: 0
  };
  
  // Update vendor stats
  this.stats.totalListings = totalListings;
  this.stats.activeListings = activeListings;
  this.stats.averageRating = Math.round(stats.averageRating * 10) / 10;
  this.stats.totalReviews = stats.totalReviews;
  this.stats.totalSales = stats.totalSales;
  this.stats.totalRevenue = stats.totalRevenue;
  
  // Update revenue
  this.revenue.totalEarned = stats.totalRevenue;
  this.revenue.pendingPayout = this.revenue.totalEarned - this.revenue.totalPaid;
  
  return this.save();
};

marketplaceVendorSchema.methods.verify = function(verifiedBy, level = 'standard', badges = []) {
  this.verification.status = 'verified';
  this.verification.level = level;
  this.verification.verifiedAt = new Date();
  this.verification.verifiedBy = verifiedBy;
  this.verification.badges = badges;
  
  return this.save();
};

marketplaceVendorSchema.methods.suspend = function(reason, duration = null) {
  this.status = 'suspended';
  this.suspensionReason = reason;
  if (duration) {
    this.suspendedUntil = new Date(Date.now() + duration);
  }
  
  return this.save();
};

marketplaceVendorSchema.methods.processPayout = function(amount, method = null) {
  const payoutAmount = Math.min(amount, this.revenue.pendingPayout);
  
  this.revenue.totalPaid += payoutAmount;
  this.revenue.pendingPayout -= payoutAmount;
  this.revenue.lastPayoutDate = new Date();
  
  // Create payout record (would be handled by a separate PayoutHistory model)
  
  return this.save();
};

marketplaceVendorSchema.methods.updatePerformanceScore = function() {
  // Calculate quality score based on various factors
  let score = 50; // Base score
  
  // Rating factor (0-30 points)
  if (this.stats.averageRating > 0) {
    score += (this.stats.averageRating - 3) * 10; // 3.0 = neutral, 5.0 = +20 points
  }
  
  // Review count factor (0-10 points)
  score += Math.min(this.stats.totalReviews / 10, 10);
  
  // Sales factor (0-10 points)
  score += Math.min(this.stats.totalSales / 50, 10);
  
  // Verification factor (0-10 points)
  if (this.verification.status === 'verified') {
    score += 10;
  }
  
  // Response time factor (-10 to +10 points)
  if (this.stats.responseTime <= 2) {
    score += 10;
  } else if (this.stats.responseTime <= 24) {
    score += 5;
  } else if (this.stats.responseTime > 72) {
    score -= 10;
  }
  
  this.performance.qualityScore = Math.max(0, Math.min(100, Math.round(score)));
  
  return this.save();
};

marketplaceVendorSchema.methods.canListItems = function() {
  return this.status === 'active' && 
         this.verification.status !== 'suspended' &&
         this.verification.status !== 'rejected';
};

module.exports = mongoose.model('MarketplaceVendor', marketplaceVendorSchema);