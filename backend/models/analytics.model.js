const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for analytics events
 */
const analyticsEventSchema = new Schema({
  // Event type (pageview, conversion, engagement, etc.)
  eventType: {
    type: String,
    required: true,
    index: true
  },
  // User who triggered the event (if authenticated)
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  // Anonymous visitor ID for non-authenticated users
  visitorId: {
    type: String,
    index: true
  },
  // Session ID to group events
  sessionId: {
    type: String,
    index: true
  },
  // Event timestamp
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  // Related entity (course, funnel, landing page, etc.)
  entityType: {
    type: String,
    index: true
  },
  // ID of the related entity
  entityId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  // Event properties (flexible schema)
  properties: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // User device info
  device: {
    type: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet', 'other']
    },
    browser: String,
    os: String,
    screenSize: String
  },
  // Location info
  location: {
    country: String,
    region: String,
    city: String,
    ip: String
  },
  // UTM parameters
  utm: {
    source: String,
    medium: String,
    campaign: String,
    term: String,
    content: String
  },
  // Referrer info
  referrer: {
    url: String,
    domain: String,
    type: String
  }
});

// Create compound indexes for common queries
analyticsEventSchema.index({ eventType: 1, timestamp: -1 });
analyticsEventSchema.index({ entityType: 1, entityId: 1, timestamp: -1 });
analyticsEventSchema.index({ user: 1, eventType: 1, timestamp: -1 });

const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);

/**
 * Schema for aggregated analytics data
 * Used for pre-calculated metrics to improve dashboard performance
 */
const aggregatedAnalyticsSchema = new Schema({
  // Metric name (e.g., page_views, conversions, revenue)
  metricName: {
    type: String,
    required: true
  },
  // Entity type this metric relates to
  entityType: {
    type: String,
    required: true
  },
  // ID of the related entity (optional)
  entityId: {
    type: Schema.Types.ObjectId
  },
  // Time period this aggregation covers
  timePeriod: {
    type: String,
    enum: ['hourly', 'daily', 'weekly', 'monthly', 'yearly', 'all_time'],
    required: true
  },
  // Start of the time period
  periodStart: {
    type: Date,
    required: true
  },
  // End of the time period
  periodEnd: {
    type: Date,
    required: true
  },
  // The aggregated value
  value: {
    type: Number,
    required: true
  },
  // Additional dimensions for this metric
  dimensions: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // When this aggregation was last updated
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create compound indexes for aggregated data
aggregatedAnalyticsSchema.index({ metricName: 1, entityType: 1, entityId: 1, timePeriod: 1, periodStart: 1 }, { unique: true });
aggregatedAnalyticsSchema.index({ metricName: 1, timePeriod: 1, periodStart: -1 });

const AggregatedAnalytics = mongoose.model('AggregatedAnalytics', aggregatedAnalyticsSchema);

/**
 * Schema for custom reports
 */
const customReportSchema = new Schema({
  // User who created the report
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Report name
  name: {
    type: String,
    required: true
  },
  // Report description
  description: String,
  // Report configuration
  config: {
    // Metrics to include
    metrics: [{
      name: String,
      displayName: String,
      aggregation: {
        type: String,
        enum: ['sum', 'avg', 'min', 'max', 'count', 'count_unique']
      },
      format: {
        type: String,
        enum: ['number', 'currency', 'percentage', 'duration']
      }
    }],
    // Dimensions to group by
    dimensions: [{
      name: String,
      displayName: String
    }],
    // Filters to apply
    filters: [{
      dimension: String,
      operator: {
        type: String,
        enum: ['equals', 'not_equals', 'contains', 'not_contains', 'greater_than', 'less_than', 'between']
      },
      value: Schema.Types.Mixed
    }],
    // Time range
    timeRange: {
      type: {
        type: String,
        enum: ['fixed', 'relative', 'custom']
      },
      start: Date,
      end: Date,
      relativeValue: Number,
      relativeUnit: {
        type: String,
        enum: ['day', 'week', 'month', 'year']
      }
    },
    // Sorting
    sort: {
      field: String,
      direction: {
        type: String,
        enum: ['asc', 'desc']
      }
    },
    // Limit results
    limit: Number
  },
  // Whether this report is shared with team
  isShared: {
    type: Boolean,
    default: false
  },
  // Report schedule (for automated delivery)
  schedule: {
    isEnabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly']
    },
    dayOfWeek: Number, // 0-6, Sunday to Saturday
    dayOfMonth: Number, // 1-31
    time: String, // HH:MM format
    recipients: [{
      email: String,
      name: String
    }],
    lastSent: Date
  },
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

customReportSchema.index({ user: 1, name: 1 }, { unique: true });

const CustomReport = mongoose.model('CustomReport', customReportSchema);

module.exports = {
  AnalyticsEvent,
  AggregatedAnalytics,
  CustomReport
};
