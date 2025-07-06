const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FinancialInsightsSchema = new Schema({
  schoolId: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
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
    netProfit: {
      type: Number,
      default: 0
    },
    grossMargin: {
      type: Number,
      default: 0
    },
    operatingExpenses: {
      type: Number,
      default: 0
    },
    cashFlow: {
      type: Number,
      default: 0
    },
    revenueGrowth: {
      type: Number,
      default: 0
    },
    profitGrowth: {
      type: Number,
      default: 0
    },
    customerAcquisitionCost: {
      type: Number,
      default: 0
    },
    lifetimeValue: {
      type: Number,
      default: 0
    },
    ltvToCAC: {
      type: Number,
      default: 0
    },
    breakEvenPoint: {
      type: Number,
      default: 0
    },
    paybackPeriod: {
      type: Number, // in months
      default: 0
    }
  },
  revenueByCategory: [{
    category: String,
    amount: Number,
    percentage: Number
  }],
  expensesByCategory: [{
    category: String,
    amount: Number,
    percentage: Number
  }],
  revenueByProduct: [{
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product'
    },
    productName: String,
    amount: Number,
    percentage: Number
  }],
  revenueBySubscriptionTier: [{
    tier: String,
    amount: Number,
    percentage: Number
  }],
  monthlyRecurringRevenue: {
    type: Number,
    default: 0
  },
  annualRecurringRevenue: {
    type: Number,
    default: 0
  },
  churnRate: {
    type: Number,
    default: 0
  },
  cashReserves: {
    type: Number,
    default: 0
  },
  burnRate: {
    type: Number,
    default: 0
  },
  runway: {
    type: Number, // in months
    default: 0
  },
  financialProjections: {
    nextQuarterRevenue: {
      type: Number,
      default: 0
    },
    nextQuarterProfit: {
      type: Number,
      default: 0
    },
    nextYearRevenue: {
      type: Number,
      default: 0
    },
    nextYearProfit: {
      type: Number,
      default: 0
    }
  },
  taxLiability: {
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
}, { timestamps: true });

// Indexes for efficient querying
FinancialInsightsSchema.index({ schoolId: 1, date: -1, period: 1 });
FinancialInsightsSchema.index({ createdAt: -1 });

const FinancialInsights = mongoose.model('FinancialInsights', FinancialInsightsSchema);

module.exports = FinancialInsights;
