const mongoose = require('mongoose');

const FunnelSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  steps: [
    {
      name: {
        type: String,
        required: true
      },
      type: {
        type: String,
        enum: ['landing', 'checkout', 'upsell', 'thankyou', 'custom'],
        default: 'landing'
      },
      page: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'landingPage'
      },
      settings: {
        type: Object
      },
      order: {
        type: Number,
        required: true
      }
    }
  ],
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'course'
  },
  analytics: {
    visitors: {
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
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  publishedAt: {
    type: Date
  },
  publishedVersion: {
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
});

module.exports = mongoose.model('funnel', FunnelSchema);
