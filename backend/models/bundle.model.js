const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for product bundles
 */
const bundleSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  // Courses included in this bundle
  courses: [{
    course: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    sortOrder: {
      type: Number,
      default: 0
    }
  }],
  // Products included in this bundle (non-course items)
  products: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    type: {
      type: String,
      enum: ['digital', 'physical', 'service'],
      default: 'digital'
    },
    price: {
      type: Number,
      required: true
    }
  }],
  // Pricing information
  pricing: {
    regularPrice: {
      type: Number,
      required: true
    },
    salePrice: {
      type: Number
    },
    // If true, calculate bundle price as sum of included items minus discount
    dynamicPricing: {
      type: Boolean,
      default: false
    },
    // Discount percentage for dynamic pricing
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  // Availability settings
  availability: {
    startDate: Date,
    endDate: Date,
    isLimited: {
      type: Boolean,
      default: false
    },
    maxSales: Number,
    currentSales: {
      type: Number,
      default: 0
    }
  },
  // Display settings
  display: {
    thumbnail: String,
    banner: String,
    featured: {
      type: Boolean,
      default: false
    },
    showIndividualPrices: {
      type: Boolean,
      default: true
    },
    highlightSavings: {
      type: Boolean,
      default: true
    }
  },
  // SEO settings
  seo: {
    title: String,
    description: String,
    keywords: [String]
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

// Pre-save hook to update timestamps and calculate prices
bundleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate total value of individual items
  if (this.isModified('courses') || this.isModified('products') || 
      this.isModified('pricing.discountPercentage')) {
    this.calculateTotalValue();
  }
  
  next();
});

// Method to calculate the total value of individual items
bundleSchema.methods.calculateTotalValue = async function() {
  let totalValue = 0;
  
  // Add up course prices
  if (this.courses && this.courses.length > 0) {
    // In a real implementation, we would fetch course prices from the database
    // For now, we'll use a placeholder value
    totalValue += this.courses.length * 99.99;
  }
  
  // Add up product prices
  if (this.products && this.products.length > 0) {
    this.products.forEach(product => {
      totalValue += product.price;
    });
  }
  
  // If dynamic pricing is enabled, calculate sale price based on discount
  if (this.pricing.dynamicPricing) {
    const discount = totalValue * (this.pricing.discountPercentage / 100);
    this.pricing.regularPrice = totalValue;
    this.pricing.salePrice = totalValue - discount;
  }
  
  return totalValue;
};

// Virtual for savings amount
bundleSchema.virtual('savings').get(function() {
  if (this.pricing.salePrice && this.pricing.regularPrice) {
    return this.pricing.regularPrice - this.pricing.salePrice;
  }
  return 0;
});

// Virtual for savings percentage
bundleSchema.virtual('savingsPercentage').get(function() {
  if (this.pricing.salePrice && this.pricing.regularPrice) {
    return Math.round((this.savings / this.pricing.regularPrice) * 100);
  }
  return 0;
});

// Create slug from name
bundleSchema.pre('validate', function(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

const Bundle = mongoose.model('Bundle', bundleSchema);

module.exports = Bundle;
