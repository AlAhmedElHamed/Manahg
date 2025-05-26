const mongoose = require('mongoose');

/**
 * Email Provider Schema
 * Stores configuration for email service providers
 */
const emailProviderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  providerName: {
    type: String,
    required: true,
    enum: ['mailchimp', 'sendgrid', 'convertkit', 'activecampaign', 'aweber', 'getresponse', 'custom']
  },
  apiKey: {
    type: String,
    required: true
  },
  secretKey: {
    type: String
  },
  domain: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  settings: {
    type: Object,
    default: {}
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

/**
 * Email Template Schema
 * Stores email templates for campaigns
 */
const emailTemplateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  htmlContent: {
    type: String
  },
  previewText: {
    type: String
  },
  category: {
    type: String,
    enum: ['welcome', 'course', 'promotion', 'newsletter', 'announcement', 'follow-up', 'custom'],
    default: 'custom'
  },
  tags: [{
    type: String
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
}, { timestamps: true });

/**
 * Email Campaign Schema
 * Stores email campaigns configuration
 */
const emailCampaignSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmailProvider',
    required: true
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmailTemplate',
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled'],
    default: 'draft'
  },
  audience: {
    type: String,
    enum: ['all', 'segment', 'tag', 'course', 'funnel'],
    default: 'all'
  },
  audienceFilter: {
    type: Object,
    default: {}
  },
  scheduledAt: {
    type: Date
  },
  sentAt: {
    type: Date
  },
  stats: {
    sent: {
      type: Number,
      default: 0
    },
    delivered: {
      type: Number,
      default: 0
    },
    opened: {
      type: Number,
      default: 0
    },
    clicked: {
      type: Number,
      default: 0
    },
    bounced: {
      type: Number,
      default: 0
    },
    unsubscribed: {
      type: Number,
      default: 0
    },
    complaints: {
      type: Number,
      default: 0
    }
  },
  isAutomated: {
    type: Boolean,
    default: false
  },
  automationTrigger: {
    type: String,
    enum: ['enrollment', 'completion', 'purchase', 'abandonment', 'custom'],
  },
  automationSettings: {
    type: Object,
    default: {}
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

/**
 * Email Subscriber Schema
 * Stores email subscribers information
 */
const emailSubscriberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'unsubscribed', 'bounced', 'complained'],
    default: 'active'
  },
  tags: [{
    type: String
  }],
  customFields: {
    type: Object,
    default: {}
  },
  source: {
    type: String
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  unsubscribedAt: {
    type: Date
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

const EmailProvider = mongoose.model('EmailProvider', emailProviderSchema);
const EmailTemplate = mongoose.model('EmailTemplate', emailTemplateSchema);
const EmailCampaign = mongoose.model('EmailCampaign', emailCampaignSchema);
const EmailSubscriber = mongoose.model('EmailSubscriber', emailSubscriberSchema);

module.exports = {
  EmailProvider,
  EmailTemplate,
  EmailCampaign,
  EmailSubscriber
};
