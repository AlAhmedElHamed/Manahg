const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for contact tags
 */
const contactTagSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  color: {
    type: String,
    default: '#6B7280' // Default gray color
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
contactTagSchema.index({ user: 1, name: 1 }, { unique: true });

const ContactTag = mongoose.model('ContactTag', contactTagSchema);

/**
 * Schema for contact segments
 */
const contactSegmentSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Segment criteria
  criteria: [{
    field: {
      type: String,
      required: true
    },
    operator: {
      type: String,
      enum: ['equals', 'not_equals', 'contains', 'not_contains', 'starts_with', 'ends_with', 'greater_than', 'less_than', 'between', 'in_list', 'not_in_list', 'has_tag', 'not_has_tag', 'has_activity', 'no_activity'],
      required: true
    },
    value: Schema.Types.Mixed,
    valueList: [Schema.Types.Mixed]
  }],
  // Whether this segment is dynamic (auto-updated) or static (manually managed)
  isDynamic: {
    type: Boolean,
    default: true
  },
  // For static segments, explicitly include these contacts
  includedContacts: [{
    type: Schema.Types.ObjectId,
    ref: 'Contact'
  }],
  // For static segments, explicitly exclude these contacts
  excludedContacts: [{
    type: Schema.Types.ObjectId,
    ref: 'Contact'
  }],
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
contactSegmentSchema.index({ user: 1, name: 1 }, { unique: true });

const ContactSegment = mongoose.model('ContactSegment', contactSegmentSchema);

/**
 * Schema for contact activities
 */
const contactActivitySchema = new Schema({
  contact: {
    type: Schema.Types.ObjectId,
    ref: 'Contact',
    required: true
  },
  type: {
    type: String,
    enum: ['email_opened', 'email_clicked', 'page_viewed', 'form_submitted', 'purchase', 'login', 'course_progress', 'custom'],
    required: true
  },
  description: String,
  // Related entity (course, email, page, etc.)
  entityType: String,
  entityId: Schema.Types.ObjectId,
  entityName: String,
  // Additional data
  data: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Metadata
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
contactActivitySchema.index({ contact: 1, timestamp: -1 });
contactActivitySchema.index({ contact: 1, type: 1, timestamp: -1 });
contactActivitySchema.index({ entityType: 1, entityId: 1 });

const ContactActivity = mongoose.model('ContactActivity', contactActivitySchema);

/**
 * Schema for contacts
 */
const contactSchema = new Schema({
  // User who owns this contact
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Contact type
  type: {
    type: String,
    enum: ['lead', 'customer', 'subscriber', 'partner', 'other'],
    default: 'lead'
  },
  // Contact status
  status: {
    type: String,
    enum: ['active', 'inactive', 'unsubscribed', 'bounced', 'spam'],
    default: 'active'
  },
  // Basic info
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  // Address
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  // Company info
  company: {
    name: String,
    position: String,
    website: String,
    industry: String
  },
  // Social profiles
  socialProfiles: {
    facebook: String,
    twitter: String,
    linkedin: String,
    instagram: String,
    youtube: String
  },
  // Tags
  tags: [{
    type: Schema.Types.ObjectId,
    ref: 'ContactTag'
  }],
  // Segments (calculated field, not directly managed)
  segments: [{
    type: Schema.Types.ObjectId,
    ref: 'ContactSegment'
  }],
  // Subscription preferences
  subscriptionPreferences: {
    marketingEmails: {
      type: Boolean,
      default: true
    },
    productUpdates: {
      type: Boolean,
      default: true
    },
    newsletter: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: false
    }
  },
  // Lead scoring
  leadScore: {
    type: Number,
    default: 0
  },
  // Customer value
  customerValue: {
    lifetimeValue: {
      type: Number,
      default: 0
    },
    totalOrders: {
      type: Number,
      default: 0
    },
    lastOrderDate: Date,
    averageOrderValue: {
      type: Number,
      default: 0
    }
  },
  // Engagement metrics
  engagement: {
    lastActivity: Date,
    emailOpenRate: Number,
    emailClickRate: Number,
    websiteVisits: {
      type: Number,
      default: 0
    },
    lastVisit: Date
  },
  // Custom fields (flexible schema)
  customFields: {
    type: Map,
    of: Schema.Types.Mixed
  },
  // Notes
  notes: [{
    content: {
      type: String,
      required: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Source information
  source: {
    type: {
      type: String,
      enum: ['website', 'import', 'manual', 'api', 'form', 'referral', 'other'],
      default: 'manual'
    },
    name: String,
    campaign: String,
    medium: String,
    referrer: String
  },
  // GDPR/privacy compliance
  privacyInfo: {
    consentGiven: {
      type: Boolean,
      default: false
    },
    consentTimestamp: Date,
    consentIp: String,
    consentSource: String,
    dataProcessingAgreement: {
      type: Boolean,
      default: false
    },
    dataRetentionPolicy: String
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes for better query performance
contactSchema.index({ user: 1, email: 1 }, { unique: true });
contactSchema.index({ user: 1, type: 1 });
contactSchema.index({ user: 1, status: 1 });
contactSchema.index({ user: 1, tags: 1 });
contactSchema.index({ user: 1, 'engagement.lastActivity': -1 });
contactSchema.index({ user: 1, leadScore: -1 });
contactSchema.index({ user: 1, 'customerValue.lifetimeValue': -1 });

// Virtual for full name
contactSchema.virtual('fullName').get(function() {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  } else if (this.firstName) {
    return this.firstName;
  } else if (this.lastName) {
    return this.lastName;
  } else {
    return this.email;
  }
});

// Pre-save hook to update timestamps
contactSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Contact = mongoose.model('Contact', contactSchema);

module.exports = {
  Contact,
  ContactTag,
  ContactSegment,
  ContactActivity
};
