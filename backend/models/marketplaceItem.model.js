const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Unified Marketplace Item Schema
 * 
 * This model represents any item that can be listed in the marketplace,
 * including certificates, integrations, courses, templates, themes, and services.
 */
const marketplaceItemSchema = new Schema({
  // Basic Information
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  shortDescription: {
    type: String,
    maxlength: 300
  },
  
  // Category and Classification
  category: {
    type: String,
    required: true,
    enum: ['learning_content', 'tools_integrations', 'design_assets', 'services']
  },
  subcategory: {
    type: String,
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // Item Type and Reference
  itemType: {
    type: String,
    required: true,
    enum: ['certificate', 'course', 'template', 'integration', 'theme', 'service', 'learning_path', 'media_asset', 'branding_kit']
  },
  itemReference: {
    type: Schema.Types.ObjectId,
    required: true,
    refPath: 'itemType'
  },
  
  // Vendor Information
  vendor: {
    id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    verified: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  },
  
  // Pricing Information
  pricing: {
    model: {
      type: String,
      enum: ['free', 'one_time', 'subscription', 'usage_based', 'negotiable'],
      required: true
    },
    plans: [{
      name: {
        type: String,
        required: true
      },
      price: {
        type: Number,
        min: 0,
        required: true
      },
      currency: {
        type: String,
        enum: ['USD', 'EUR', 'GBP', 'ETH', 'MATIC', 'BNB'],
        default: 'USD'
      },
      billingCycle: {
        type: String,
        enum: ['one_time', 'monthly', 'yearly', 'per_use']
      },
      features: [String],
      limitations: {
        type: Map,
        of: Schema.Types.Mixed
      },
      popular: {
        type: Boolean,
        default: false
      }
    }],
    freeTrialDays: {
      type: Number,
      min: 0
    },
    refundPolicy: String
  },
  
  // Media and Assets
  media: {
    icon: {
      type: String,
      required: true
    },
    screenshots: [{
      url: String,
      caption: String,
      order: Number
    }],
    videos: [{
      url: String,
      title: String,
      duration: Number,
      thumbnail: String
    }],
    demoUrl: String,
    previewUrl: String
  },
  
  // Marketplace Metrics
  metrics: {
    installs: {
      type: Number,
      default: 0
    },
    downloads: {
      type: Number,
      default: 0
    },
    views: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    salesCount: {
      type: Number,
      default: 0
    },
    revenue: {
      type: Number,
      default: 0
    },
    conversionRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    lastViewedAt: Date,
    lastPurchasedAt: Date
  },
  
  // Status and Visibility
  status: {
    type: String,
    enum: ['draft', 'pending_review', 'approved', 'rejected', 'suspended', 'archived'],
    default: 'draft'
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'unlisted'],
    default: 'public'
  },
  featured: {
    type: Boolean,
    default: false
  },
  trending: {
    type: Boolean,
    default: false
  },
  
  // Requirements and Compatibility
  requirements: {
    minimumVersion: String,
    compatibleVersions: [String],
    dependencies: [String],
    systemRequirements: {
      type: Map,
      of: String
    }
  },
  
  // Support and Documentation
  support: {
    documentationUrl: String,
    supportEmail: String,
    supportUrl: String,
    faqUrl: String,
    changelogUrl: String
  },
  
  // SEO and Marketing
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String],
    slug: {
      type: String,
      unique: true,
      sparse: true
    }
  },
  
  // Moderation and Quality
  moderation: {
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: Date,
    reviewNotes: String,
    qualityScore: {
      type: Number,
      min: 0,
      max: 100
    },
    flags: [{
      type: String,
      reason: String,
      reportedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      reportedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  
  // Timestamps
  listedAt: Date,
  lastUpdatedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
marketplaceItemSchema.index({ category: 1, subcategory: 1 });
marketplaceItemSchema.index({ status: 1, visibility: 1 });
marketplaceItemSchema.index({ 'vendor.id': 1 });
marketplaceItemSchema.index({ featured: 1, trending: 1 });
marketplaceItemSchema.index({ 'metrics.rating': -1 });
marketplaceItemSchema.index({ 'metrics.installs': -1 });
marketplaceItemSchema.index({ createdAt: -1 });
marketplaceItemSchema.index({ tags: 1 });
marketplaceItemSchema.index({ 'seo.slug': 1 });

// Text search index
marketplaceItemSchema.index({
  title: 'text',
  description: 'text',
  shortDescription: 'text',
  tags: 'text'
});

// Pre-save middleware
marketplaceItemSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Generate slug if not provided
  if (!this.seo.slug && this.title) {
    this.seo.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 100);
  }
  
  // Set listedAt when status changes to approved
  if (this.isModified('status') && this.status === 'approved' && !this.listedAt) {
    this.listedAt = Date.now();
  }
  
  next();
});

// Virtual for average rating calculation
marketplaceItemSchema.virtual('averageRating').get(function() {
  return this.metrics.reviewsCount > 0 ? this.metrics.rating : 0;
});

// Virtual for price range
marketplaceItemSchema.virtual('priceRange').get(function() {
  if (this.pricing.model === 'free') {
    return 'Free';
  }
  
  const prices = this.pricing.plans.map(plan => plan.price).filter(price => price > 0);
  if (prices.length === 0) return 'Free';
  
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  
  if (min === max) {
    return `$${min}`;
  }
  return `$${min} - $${max}`;
});

// Static methods
marketplaceItemSchema.statics.findByCategory = function(category, subcategory = null) {
  const query = { category, status: 'approved', visibility: 'public' };
  if (subcategory) {
    query.subcategory = subcategory;
  }
  return this.find(query).sort({ featured: -1, 'metrics.rating': -1 });
};

marketplaceItemSchema.statics.findFeatured = function(limit = 10) {
  return this.find({
    featured: true,
    status: 'approved',
    visibility: 'public'
  })
  .sort({ 'metrics.rating': -1, 'metrics.installs': -1 })
  .limit(limit);
};

marketplaceItemSchema.statics.findTrending = function(limit = 10) {
  return this.find({
    trending: true,
    status: 'approved',
    visibility: 'public'
  })
  .sort({ 'metrics.installs': -1, createdAt: -1 })
  .limit(limit);
};

marketplaceItemSchema.statics.searchItems = function(query, filters = {}) {
  const searchQuery = {
    $text: { $search: query },
    status: 'approved',
    visibility: 'public',
    ...filters
  };
  
  return this.find(searchQuery, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' }, 'metrics.rating': -1 });
};

// Instance methods
marketplaceItemSchema.methods.incrementViews = function() {
  this.metrics.views += 1;
  this.metrics.lastViewedAt = Date.now();
  return this.save();
};

marketplaceItemSchema.methods.recordPurchase = function(amount = 0) {
  this.metrics.salesCount += 1;
  this.metrics.revenue += amount;
  this.metrics.lastPurchasedAt = Date.now();
  return this.save();
};

marketplaceItemSchema.methods.updateRating = function(newRating, reviewsCount) {
  this.metrics.rating = newRating;
  this.metrics.reviewsCount = reviewsCount;
  this.vendor.rating = newRating;
  this.vendor.totalReviews = reviewsCount;
  return this.save();
};

module.exports = mongoose.model('MarketplaceItem', marketplaceItemSchema);