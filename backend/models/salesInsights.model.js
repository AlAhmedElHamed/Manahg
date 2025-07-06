const mongoose = require('mongoose');

const salesInsightsSchema = new mongoose.Schema({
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
    totalSales: {
      type: Number,
      default: 0
    },
    newCustomers: {
      type: Number,
      default: 0
    },
    returningCustomers: {
      type: Number,
      default: 0
    },
    averageOrderValue: {
      type: Number,
      default: 0
    },
    conversionRate: {
      type: Number,
      default: 0
    },
    abandonedCarts: {
      type: Number,
      default: 0
    }
  },
  productPerformance: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    productName: String,
    salesCount: Number,
    revenue: Number,
    refundCount: Number,
    refundRate: Number
  }],
  channelPerformance: [{
    channel: String,
    visits: Number,
    conversions: Number,
    conversionRate: Number,
    revenue: Number
  }],
  geographicData: [{
    country: String,
    region: String,
    salesCount: Number,
    revenue: Number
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
salesInsightsSchema.index({ schoolId: 1, date: 1, period: 1 });
salesInsightsSchema.index({ date: 1 });
salesInsightsSchema.index({ period: 1 });

// Pre-save middleware to update the updatedAt field
salesInsightsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const SalesInsights = mongoose.model('SalesInsights', salesInsightsSchema);

module.exports = SalesInsights;
