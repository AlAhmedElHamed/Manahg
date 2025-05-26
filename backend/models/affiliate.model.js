const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for affiliate links
 */
const affiliateLinkSchema = new Schema({
  affiliate: {
    type: Schema.Types.ObjectId,
    ref: 'Affiliate',
    required: true
  },
  code: {
    type: String,
    required: true,
    trim: true
  },
  targetType: {
    type: String,
    enum: ['course', 'bundle', 'product', 'general'],
    default: 'general'
  },
  targetId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  // Custom landing page URL (optional)
  customUrl: String,
  // UTM parameters
  utmParams: {
    source: {
      type: String,
      default: 'affiliate'
    },
    medium: String,
    campaign: String,
    content: String
  },
  // Link stats
  clicks: {
    type: Number,
    default: 0
  },
  conversions: {
    type: Number,
    default: 0
  },
  revenue: {
    type: Number,
    default: 0
  },
  commissionEarned: {
    type: Number,
    default: 0
  },
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
affiliateLinkSchema.index({ affiliate: 1, code: 1 }, { unique: true });
affiliateLinkSchema.index({ code: 1 });

const AffiliateLink = mongoose.model('AffiliateLink', affiliateLinkSchema);

/**
 * Schema for affiliate commissions
 */
const affiliateCommissionSchema = new Schema({
  affiliate: {
    type: Schema.Types.ObjectId,
    ref: 'Affiliate',
    required: true
  },
  order: {
    type: Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  customer: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  // Link that generated this commission
  affiliateLink: {
    type: Schema.Types.ObjectId,
    ref: 'AffiliateLink'
  },
  // Commission details
  orderTotal: {
    type: Number,
    required: true
  },
  commissionRate: {
    type: Number,
    required: true
  },
  commissionAmount: {
    type: Number,
    required: true
  },
  // Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'paid'],
    default: 'pending'
  },
  // Payment details
  paymentId: {
    type: Schema.Types.ObjectId,
    ref: 'Payment'
  },
  paymentDate: Date,
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  // Notes
  notes: String
});

// Create indexes
affiliateCommissionSchema.index({ affiliate: 1, status: 1 });
affiliateCommissionSchema.index({ affiliate: 1, createdAt: -1 });
affiliateCommissionSchema.index({ order: 1 });

const AffiliateCommission = mongoose.model('AffiliateCommission', affiliateCommissionSchema);

/**
 * Schema for affiliate payouts
 */
const affiliatePayoutSchema = new Schema({
  affiliate: {
    type: Schema.Types.ObjectId,
    ref: 'Affiliate',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  // Commissions included in this payout
  commissions: [{
    type: Schema.Types.ObjectId,
    ref: 'AffiliateCommission'
  }],
  // Payment details
  paymentMethod: {
    type: String,
    enum: ['bank_transfer', 'paypal', 'stripe', 'crypto', 'other'],
    required: true
  },
  paymentDetails: {
    // For PayPal
    email: String,
    // For bank transfer
    bankName: String,
    accountName: String,
    accountNumber: String,
    routingNumber: String,
    swiftCode: String,
    // For crypto
    walletAddress: String,
    network: String,
    // For other methods
    other: Schema.Types.Mixed
  },
  // Status
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  // Transaction details
  transactionId: String,
  transactionDate: Date,
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  // Notes
  notes: String
});

// Create indexes
affiliatePayoutSchema.index({ affiliate: 1, status: 1 });
affiliatePayoutSchema.index({ affiliate: 1, createdAt: -1 });

const AffiliatePayout = mongoose.model('AffiliatePayout', affiliatePayoutSchema);

/**
 * Schema for affiliate click tracking
 */
const affiliateClickSchema = new Schema({
  affiliateLink: {
    type: Schema.Types.ObjectId,
    ref: 'AffiliateLink',
    required: true
  },
  // Visitor info
  visitorId: String,
  ipAddress: String,
  userAgent: String,
  referrer: String,
  // Geo info
  country: String,
  region: String,
  city: String,
  // Device info
  device: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'other'],
    default: 'other'
  },
  browser: String,
  os: String,
  // Timestamp
  clickedAt: {
    type: Date,
    default: Date.now
  },
  // Conversion info (updated if conversion happens)
  converted: {
    type: Boolean,
    default: false
  },
  conversionDate: Date,
  orderId: {
    type: Schema.Types.ObjectId,
    ref: 'Order'
  }
});

// Create indexes
affiliateClickSchema.index({ affiliateLink: 1, clickedAt: -1 });
affiliateClickSchema.index({ visitorId: 1 });
affiliateClickSchema.index({ converted: 1 });

const AffiliateClick = mongoose.model('AffiliateClick', affiliateClickSchema);

/**
 * Schema for affiliates
 */
const affiliateSchema = new Schema({
  // User account associated with this affiliate
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Owner of the affiliate program
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'pending'
  },
  // Affiliate details
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  phone: String,
  website: String,
  company: String,
  // Bio/description
  bio: String,
  // Social profiles
  socialProfiles: {
    facebook: String,
    twitter: String,
    instagram: String,
    youtube: String,
    linkedin: String
  },
  // Commission settings
  commissionType: {
    type: String,
    enum: ['percentage', 'fixed'],
    default: 'percentage'
  },
  commissionValue: {
    type: Number,
    required: true,
    default: 10 // 10% or $10 depending on commissionType
  },
  // Custom commission rates for specific products
  customCommissions: [{
    productType: {
      type: String,
      enum: ['course', 'bundle', 'product'],
      required: true
    },
    productId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    commissionType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true
    },
    commissionValue: {
      type: Number,
      required: true
    }
  }],
  // Cookie tracking duration in days
  cookieDuration: {
    type: Number,
    default: 30
  },
  // Payment threshold
  paymentThreshold: {
    type: Number,
    default: 50
  },
  // Payment method
  preferredPaymentMethod: {
    type: String,
    enum: ['bank_transfer', 'paypal', 'stripe', 'crypto', 'other'],
    default: 'paypal'
  },
  paymentDetails: {
    // For PayPal
    paypalEmail: String,
    // For bank transfer
    bankName: String,
    accountName: String,
    accountNumber: String,
    routingNumber: String,
    swiftCode: String,
    // For crypto
    walletAddress: String,
    network: String,
    // For other methods
    other: Schema.Types.Mixed
  },
  // Stats
  stats: {
    totalClicks: {
      type: Number,
      default: 0
    },
    totalConversions: {
      type: Number,
      default: 0
    },
    conversionRate: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    totalCommission: {
      type: Number,
      default: 0
    },
    pendingCommission: {
      type: Number,
      default: 0
    },
    paidCommission: {
      type: Number,
      default: 0
    },
    lastClickDate: Date,
    lastConversionDate: Date,
    lastPayoutDate: Date
  },
  // Agreement
  agreementAccepted: {
    type: Boolean,
    default: false
  },
  agreementDate: Date,
  // Tax information
  taxInformation: {
    taxId: String,
    taxType: {
      type: String,
      enum: ['individual', 'business'],
      default: 'individual'
    },
    taxCountry: String,
    taxDocuments: [{
      name: String,
      url: String,
      uploadDate: Date
    }]
  },
  // Notes
  notes: [{
    content: String,
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
affiliateSchema.index({ user: 1 }, { unique: true });
affiliateSchema.index({ owner: 1 });
affiliateSchema.index({ status: 1 });
affiliateSchema.index({ email: 1 });

// Pre-save hook to update timestamps
affiliateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Affiliate = mongoose.model('Affiliate', affiliateSchema);

module.exports = {
  Affiliate,
  AffiliateLink,
  AffiliateCommission,
  AffiliatePayout,
  AffiliateClick
};
