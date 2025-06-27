const mongoose = require('mongoose');

const FunnelVersionSchema = new mongoose.Schema({
  funnel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'funnel',
    required: true
  },
  versionNumber: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  flowData: {
    nodes: [Object],
    edges: [Object]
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
  createdAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  comment: {
    type: String
  }
});

module.exports = mongoose.model('funnelVersion', FunnelVersionSchema);
