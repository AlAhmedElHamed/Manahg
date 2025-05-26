const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

/**
 * Schema for webhook events
 */
const eventSchema = new Schema({
  // Event name (e.g., 'user.created', 'course.published')
  name: {
    type: String,
    required: true
  },
  
  // Description of the event
  description: {
    type: String
  },
  
  // Is this event enabled for this webhook?
  enabled: {
    type: Boolean,
    default: true
  }
});

/**
 * Schema for webhook delivery attempts
 */
const deliveryAttemptSchema = new Schema({
  // Timestamp of the attempt
  timestamp: {
    type: Date,
    default: Date.now
  },
  
  // HTTP status code
  statusCode: {
    type: Number
  },
  
  // Response body
  response: {
    type: String
  },
  
  // Error message (if any)
  error: {
    type: String
  },
  
  // Duration of the request in milliseconds
  duration: {
    type: Number
  },
  
  // Request headers
  requestHeaders: {
    type: Object
  },
  
  // Request body
  requestBody: {
    type: Object
  }
});

/**
 * Schema for webhooks
 */
const webhookSchema = new Schema({
  // Name of the webhook (for identification)
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Description
  description: {
    type: String,
    trim: true
  },
  
  // URL to send webhook events to
  url: {
    type: String,
    required: true,
    trim: true
  },
  
  // Secret for signing webhook payloads
  secret: {
    type: String,
    required: true
  },
  
  // Events this webhook subscribes to
  events: [eventSchema],
  
  // User who created this webhook
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Organization this webhook belongs to (if applicable)
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // Content format
  contentType: {
    type: String,
    enum: ['application/json', 'application/x-www-form-urlencoded'],
    default: 'application/json'
  },
  
  // HTTP headers to include with webhook requests
  headers: {
    type: Map,
    of: String
  },
  
  // Is this webhook active?
  active: {
    type: Boolean,
    default: true
  },
  
  // Delivery statistics
  stats: {
    // Total number of successful deliveries
    successCount: {
      type: Number,
      default: 0
    },
    
    // Total number of failed deliveries
    failureCount: {
      type: Number,
      default: 0
    },
    
    // Last successful delivery timestamp
    lastSuccessAt: {
      type: Date
    },
    
    // Last failed delivery timestamp
    lastFailureAt: {
      type: Date
    }
  },
  
  // Recent delivery attempts
  recentDeliveries: [deliveryAttemptSchema],
  
  // Created at
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  // Updated at
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
webhookSchema.index({ user: 1 });
webhookSchema.index({ organization: 1 });
webhookSchema.index({ active: 1 });
webhookSchema.index({ 'events.name': 1 });

// Pre-save hook to update timestamps
webhookSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Static method to generate a webhook secret
 */
webhookSchema.statics.generateSecret = function() {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Method to sign a payload with the webhook secret
 */
webhookSchema.methods.signPayload = function(payload) {
  const stringPayload = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return crypto.createHmac('sha256', this.secret).update(stringPayload).digest('hex');
};

/**
 * Method to verify a signature
 */
webhookSchema.methods.verifySignature = function(payload, signature) {
  const expectedSignature = this.signPayload(payload);
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'hex'),
    Buffer.from(signature, 'hex')
  );
};

/**
 * Method to check if the webhook is subscribed to an event
 */
webhookSchema.methods.isSubscribedToEvent = function(eventName) {
  return this.active && this.events.some(e => e.name === eventName && e.enabled);
};

/**
 * Method to record a delivery attempt
 */
webhookSchema.methods.recordDeliveryAttempt = async function(attempt) {
  // Update statistics
  if (attempt.statusCode >= 200 && attempt.statusCode < 300) {
    this.stats.successCount += 1;
    this.stats.lastSuccessAt = attempt.timestamp;
  } else {
    this.stats.failureCount += 1;
    this.stats.lastFailureAt = attempt.timestamp;
  }
  
  // Add to recent deliveries (keep only the last 10)
  this.recentDeliveries.unshift(attempt);
  if (this.recentDeliveries.length > 10) {
    this.recentDeliveries = this.recentDeliveries.slice(0, 10);
  }
  
  await this.save();
  return this;
};

const Webhook = mongoose.model('Webhook', webhookSchema);

module.exports = Webhook;
