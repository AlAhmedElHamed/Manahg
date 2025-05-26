const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for third-party integrations
 */
const integrationSchema = new Schema({
  // User who owns this integration
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Integration type
  type: {
    type: String,
    enum: [
      'email_marketing', 
      'payment_processor', 
      'video_platform', 
      'analytics', 
      'crm', 
      'social_media',
      'sso',
      'lms',
      'webhook',
      'custom'
    ],
    required: true
  },
  // Integration provider
  provider: {
    type: String,
    required: true
  },
  // Integration name (user-defined)
  name: {
    type: String,
    required: true
  },
  // Integration status
  status: {
    type: String,
    enum: ['active', 'inactive', 'error', 'pending'],
    default: 'inactive'
  },
  // Authentication details
  auth: {
    // OAuth tokens
    accessToken: {
      type: String,
      select: false // Don't return in queries by default
    },
    refreshToken: {
      type: String,
      select: false
    },
    tokenExpiry: Date,
    // API keys
    apiKey: {
      type: String,
      select: false
    },
    apiSecret: {
      type: String,
      select: false
    },
    // Other auth details
    username: String,
    password: {
      type: String,
      select: false
    },
    // OAuth connection details
    authType: {
      type: String,
      enum: ['oauth', 'api_key', 'basic', 'custom'],
      default: 'api_key'
    },
    // OAuth scopes
    scopes: [String]
  },
  // Connection settings
  settings: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Webhook configuration
  webhooks: [{
    event: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    active: {
      type: Boolean,
      default: true
    },
    secret: {
      type: String,
      select: false
    },
    headers: {
      type: Map,
      of: String
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    lastTriggered: Date,
    failureCount: {
      type: Number,
      default: 0
    }
  }],
  // Sync settings
  sync: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['realtime', 'hourly', 'daily', 'weekly', 'manual'],
      default: 'manual'
    },
    lastSync: Date,
    nextSync: Date,
    direction: {
      type: String,
      enum: ['import', 'export', 'bidirectional'],
      default: 'export'
    }
  },
  // Mapping between local and external data
  dataMapping: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Integration metadata
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Error log
  errorLog: [{
    date: {
      type: Date,
      default: Date.now
    },
    message: String,
    code: String,
    details: Schema.Types.Mixed
  }],
  // Last successful connection
  lastSuccessfulConnection: Date,
  // Creation and update timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook to update timestamps
integrationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Schema for integration events
 */
const integrationEventSchema = new Schema({
  // Integration this event is related to
  integration: {
    type: Schema.Types.ObjectId,
    ref: 'Integration',
    required: true
  },
  // Event type
  eventType: {
    type: String,
    required: true
  },
  // Event direction
  direction: {
    type: String,
    enum: ['incoming', 'outgoing'],
    required: true
  },
  // Event status
  status: {
    type: String,
    enum: ['success', 'error', 'pending'],
    default: 'pending'
  },
  // Event data
  payload: Schema.Types.Mixed,
  // Response data
  response: Schema.Types.Mixed,
  // Error details
  error: {
    message: String,
    code: String,
    details: Schema.Types.Mixed
  },
  // Processing time in ms
  processingTime: Number,
  // Event timestamp
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
integrationSchema.index({ user: 1, type: 1, provider: 1 });
integrationSchema.index({ status: 1 });
integrationEventSchema.index({ integration: 1, timestamp: -1 });
integrationEventSchema.index({ status: 1 });

const Integration = mongoose.model('Integration', integrationSchema);
const IntegrationEvent = mongoose.model('IntegrationEvent', integrationEventSchema);

module.exports = {
  Integration,
  IntegrationEvent
};
