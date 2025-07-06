const mongoose = require('mongoose');

const revenueInsightsSchema = new mongoose.Schema({
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
    required: true
  },
  metrics: {
    totalRevenue: {
      type: Number,
      default: 0
    },
    recurringRevenue: {
      type: Number,
      default: 0
    },
    oneTimeRevenue: {
      type: Number,
      default: 0
    },
    averageRevenuePerUser: {
      type: Number,
      default: 0
    },
    churnRate: {
      type: Number,
      default: 0
    },
    customerLifetimeValue: {
      type: Number,
      default: 0
    },
    refundAmount: {
      type: Number,
      default: 0
    },
    refundRate: {
      type: Number,
      default: 0
    }
  },
  revenueByProduct: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    productName: String,
    revenue: Number,
    units: Number,
    averagePrice: Number
  }],
  revenueBySubscriptionTier: [{
    tierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionTier'
    },
    tierName: String,
    revenue: Number,
    subscribers: Number,
    churnCount: Number,
    churnRate: Number
  }],
  revenueByGeography: [{
    country: String,
    region: String,
    revenue: Number,
    customers: Number,
    averageRevenuePerCustomer: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Add indexes for better query performance
revenueInsightsSchema.index({ schoolId: 1, date: 1, period: 1 });
revenueInsightsSchema.index({ date: 1 });
revenueInsightsSchema.index({ period: 1 });

// Pre-save middleware to update the updatedAt field
revenueInsightsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const RevenueInsights = mongoose.model('RevenueInsights', revenueInsightsSchema);

module.exports = RevenueInsights;
