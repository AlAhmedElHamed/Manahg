const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

/**
 * Schema for LTI (Learning Tools Interoperability) tools
 */
const ltiToolSchema = new Schema({
  // User who registered this tool
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Organization this tool belongs to (if applicable)
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // Tool name
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Tool description
  description: {
    type: String,
    trim: true
  },
  
  // Tool URL
  url: {
    type: String,
    required: true,
    trim: true
  },
  
  // LTI version
  version: {
    type: String,
    enum: ['1.0', '1.1', '1.3'],
    default: '1.3'
  },
  
  // Client ID (for LTI 1.3)
  clientId: {
    type: String,
    trim: true
  },
  
  // Deployment ID (for LTI 1.3)
  deploymentId: {
    type: String,
    trim: true
  },
  
  // Consumer key (for LTI 1.0/1.1)
  consumerKey: {
    type: String,
    trim: true
  },
  
  // Shared secret (for LTI 1.0/1.1)
  sharedSecret: {
    type: String,
    select: false // Don't return in queries by default
  },
  
  // Public key set URL (for LTI 1.3)
  publicKeySetUrl: {
    type: String,
    trim: true
  },
  
  // Authentication token URL (for LTI 1.3)
  authTokenUrl: {
    type: String,
    trim: true
  },
  
  // Authentication login URL (for LTI 1.3)
  authLoginUrl: {
    type: String,
    trim: true
  },
  
  // Redirect URI (for LTI 1.3)
  redirectUri: {
    type: String,
    trim: true
  },
  
  // Custom parameters
  customParameters: {
    type: Map,
    of: String
  },
  
  // Tool status
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'pending'
  },
  
  // Tool icon URL
  iconUrl: {
    type: String,
    trim: true
  },
  
  // Tool capabilities/scopes
  capabilities: [String],
  
  // Privacy settings
  privacy: {
    shareNames: {
      type: Boolean,
      default: true
    },
    shareEmail: {
      type: Boolean,
      default: false
    },
    shareAvatar: {
      type: Boolean,
      default: false
    }
  },
  
  // Usage statistics
  stats: {
    launchCount: {
      type: Number,
      default: 0
    },
    lastLaunch: Date,
    uniqueUsers: {
      type: Number,
      default: 0
    }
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

// Pre-save hook to update timestamps
ltiToolSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Generate a consumer key and shared secret for LTI 1.0/1.1
 */
ltiToolSchema.statics.generateCredentials = function() {
  return {
    consumerKey: `lti_${crypto.randomBytes(16).toString('hex')}`,
    sharedSecret: crypto.randomBytes(32).toString('hex')
  };
};

/**
 * Schema for LTI launches
 */
const ltiLaunchSchema = new Schema({
  // Tool being launched
  tool: {
    type: Schema.Types.ObjectId,
    ref: 'LTITool',
    required: true
  },
  
  // User launching the tool
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Course context
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  
  // Lesson context (if applicable)
  lesson: {
    type: Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  
  // Launch ID
  launchId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Launch parameters
  parameters: {
    type: Map,
    of: Schema.Types.Mixed
  },
  
  // Launch status
  status: {
    type: String,
    enum: ['initiated', 'completed', 'failed'],
    default: 'initiated'
  },
  
  // Error message (if applicable)
  error: String,
  
  // Launch timestamp
  launchedAt: {
    type: Date,
    default: Date.now
  },
  
  // Completion timestamp
  completedAt: Date
});

// Create indexes
ltiToolSchema.index({ user: 1 });
ltiToolSchema.index({ organization: 1 });
ltiToolSchema.index({ status: 1 });
ltiToolSchema.index({ 'stats.lastLaunch': 1 });

ltiLaunchSchema.index({ tool: 1 });
ltiLaunchSchema.index({ user: 1 });
ltiLaunchSchema.index({ course: 1 });
ltiLaunchSchema.index({ launchId: 1 }, { unique: true });
ltiLaunchSchema.index({ launchedAt: 1 });

const LTITool = mongoose.model('LTITool', ltiToolSchema);
const LTILaunch = mongoose.model('LTILaunch', ltiLaunchSchema);

module.exports = { LTITool, LTILaunch };
