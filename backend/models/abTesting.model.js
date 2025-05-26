const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for A/B Test Variants
 */
const VariantSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  isControl: {
    type: Boolean,
    default: false
  },
  trafficPercentage: {
    type: Number,
    required: true,
    min: 1,
    max: 100
  },
  visits: {
    type: Number,
    default: 0
  },
  conversions: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

/**
 * Schema for A/B Tests
 */
const ABTestSchema = new Schema({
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
  status: {
    type: String,
    enum: ['draft', 'running', 'paused', 'completed'],
    default: 'draft'
  },
  pageUrl: {
    type: String,
    required: true,
    trim: true
  },
  targetUrl: {
    type: String,
    trim: true
  },
  conversionGoal: {
    type: String,
    enum: ['pageView', 'buttonClick', 'formSubmission', 'purchase', 'custom'],
    required: true
  },
  conversionUrl: {
    type: String,
    trim: true
  },
  conversionSelector: {
    type: String,
    trim: true
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  variants: [VariantSchema],
  winner: {
    type: Schema.Types.ObjectId,
    ref: 'Variant'
  },
  confidenceLevel: {
    type: Number,
    min: 0,
    max: 100
  },
  notes: {
    type: String
  }
}, { timestamps: true });

/**
 * Schema for A/B Test Events
 */
const ABTestEventSchema = new Schema({
  testId: {
    type: Schema.Types.ObjectId,
    ref: 'ABTest',
    required: true
  },
  variantId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  visitorId: {
    type: String,
    required: true
  },
  eventType: {
    type: String,
    enum: ['visit', 'conversion'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    type: Object
  }
});

// Create indexes for better performance
ABTestEventSchema.index({ testId: 1, variantId: 1 });
ABTestEventSchema.index({ visitorId: 1 });
ABTestEventSchema.index({ timestamp: 1 });

// Create models
const ABTest = mongoose.model('ABTest', ABTestSchema);
const ABTestEvent = mongoose.model('ABTestEvent', ABTestEventSchema);

module.exports = {
  ABTest,
  ABTestEvent
};
