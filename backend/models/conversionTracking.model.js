const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Funnel Schema
const FunnelSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  steps: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    url: {
      type: String,
      required: true,
      trim: true
    },
    order: {
      type: Number,
      required: true
    },
    isConversion: {
      type: Boolean,
      default: false
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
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

// FunnelEvent Schema - Records user interactions with funnel steps
const FunnelEventSchema = new Schema({
  funnelId: {
    type: Schema.Types.ObjectId,
    ref: 'Funnel',
    required: true
  },
  stepId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  visitorId: {
    type: String,
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  sessionId: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  referrer: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String
  },
  ipAddress: {
    type: String
  },
  eventType: {
    type: String,
    enum: ['pageView', 'conversion', 'abandonment'],
    required: true
  },
  metadata: {
    type: Object,
    default: {}
  }
});

// UserJourney Schema - Aggregates events for a single user session
const UserJourneySchema = new Schema({
  visitorId: {
    type: String,
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  sessionId: {
    type: String,
    required: true
  },
  funnelId: {
    type: Schema.Types.ObjectId,
    ref: 'Funnel',
    required: true
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  completed: {
    type: Boolean,
    default: false
  },
  abandoned: {
    type: Boolean,
    default: false
  },
  abandonmentStep: {
    type: Schema.Types.ObjectId
  },
  conversionStep: {
    type: Schema.Types.ObjectId
  },
  conversionTime: {
    type: Date
  },
  steps: [{
    stepId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    timeSpent: {
      type: Number,
      default: 0
    }
  }],
  referrer: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String
  },
  ipAddress: {
    type: String
  },
  utmSource: {
    type: String,
    trim: true
  },
  utmMedium: {
    type: String,
    trim: true
  },
  utmCampaign: {
    type: String,
    trim: true
  },
  utmTerm: {
    type: String,
    trim: true
  },
  utmContent: {
    type: String,
    trim: true
  },
  metadata: {
    type: Object,
    default: {}
  }
});

// ROI Calculation Schema
const ROICalculationSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  funnelId: {
    type: Schema.Types.ObjectId,
    ref: 'Funnel',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  costs: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true
    },
    category: {
      type: String,
      enum: ['advertising', 'development', 'content', 'tools', 'other'],
      default: 'other'
    },
    recurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly', 'onetime'],
      default: 'onetime'
    }
  }],
  revenue: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true
    },
    source: {
      type: String,
      trim: true
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  conversionValue: {
    type: Number,
    default: 0
  },
  totalCost: {
    type: Number,
    default: 0
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  roi: {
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
}, {
  timestamps: true
});

// Pre-save hook to calculate ROI
ROICalculationSchema.pre('save', function(next) {
  // Calculate total cost
  this.totalCost = this.costs.reduce((sum, cost) => sum + cost.amount, 0);
  
  // Calculate total revenue
  this.totalRevenue = this.revenue.reduce((sum, rev) => sum + rev.amount, 0);
  
  // Calculate ROI
  if (this.totalCost > 0) {
    this.roi = ((this.totalRevenue - this.totalCost) / this.totalCost) * 100;
  } else {
    this.roi = 0;
  }
  
  next();
});

const Funnel = mongoose.model('Funnel', FunnelSchema);
const FunnelEvent = mongoose.model('FunnelEvent', FunnelEventSchema);
const UserJourney = mongoose.model('UserJourney', UserJourneySchema);
const ROICalculation = mongoose.model('ROICalculation', ROICalculationSchema);

module.exports = {
  Funnel,
  FunnelEvent,
  UserJourney,
  ROICalculation
};
