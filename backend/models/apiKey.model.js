const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

/**
 * Schema for API key permissions
 */
const permissionSchema = new Schema({
  // Resource type (e.g., 'course', 'user', 'order')
  resource: {
    type: String,
    required: true
  },
  
  // Actions allowed on this resource
  actions: [{
    type: String,
    enum: ['read', 'create', 'update', 'delete', 'all'],
    required: true
  }],
  
  // Specific resource IDs this permission applies to (optional)
  // If empty, applies to all resources of this type
  resourceIds: [{
    type: Schema.Types.ObjectId
  }]
});

/**
 * Schema for API keys
 */
const apiKeySchema = new Schema({
  // Name of the API key (for identification)
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // The API key (hashed for security)
  keyHash: {
    type: String,
    required: true
  },
  
  // Prefix of the API key (for display purposes)
  prefix: {
    type: String,
    required: true
  },
  
  // User who created this API key
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Organization this API key belongs to (if applicable)
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // Permissions for this API key
  permissions: [permissionSchema],
  
  // Rate limit (requests per minute)
  rateLimit: {
    type: Number,
    default: 60
  },
  
  // IP restrictions (optional)
  ipRestrictions: [{
    type: String,
    trim: true
  }],
  
  // Expiration date (optional)
  expiresAt: {
    type: Date
  },
  
  // Last used timestamp
  lastUsedAt: {
    type: Date
  },
  
  // Usage statistics
  usage: {
    totalRequests: {
      type: Number,
      default: 0
    },
    lastRequestAt: {
      type: Date
    },
    requestsToday: {
      type: Number,
      default: 0
    },
    requestsThisMonth: {
      type: Number,
      default: 0
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'revoked', 'expired'],
    default: 'active'
  },
  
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
apiKeySchema.index({ keyHash: 1 }, { unique: true });
apiKeySchema.index({ prefix: 1 });
apiKeySchema.index({ user: 1 });
apiKeySchema.index({ organization: 1 });
apiKeySchema.index({ status: 1 });
apiKeySchema.index({ expiresAt: 1 });

// Pre-save hook to update timestamps
apiKeySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Static method to generate a new API key
 */
apiKeySchema.statics.generateApiKey = function() {
  // Generate a secure random API key
  const apiKey = crypto.randomBytes(32).toString('hex');
  
  // Get the first 8 characters as the prefix
  const prefix = apiKey.substring(0, 8);
  
  // Hash the API key for storage
  const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
  
  return {
    key: apiKey,
    prefix,
    keyHash
  };
};

/**
 * Static method to verify an API key
 */
apiKeySchema.statics.verifyApiKey = async function(apiKey) {
  const ApiKey = this;
  
  // Hash the provided API key
  const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
  
  // Find the API key in the database
  const apiKeyDoc = await ApiKey.findOne({ keyHash, status: 'active' });
  
  if (!apiKeyDoc) {
    return null;
  }
  
  // Check if the API key has expired
  if (apiKeyDoc.expiresAt && apiKeyDoc.expiresAt < new Date()) {
    apiKeyDoc.status = 'expired';
    await apiKeyDoc.save();
    return null;
  }
  
  // Update usage statistics
  apiKeyDoc.lastUsedAt = new Date();
  apiKeyDoc.usage.totalRequests += 1;
  apiKeyDoc.usage.lastRequestAt = new Date();
  
  // Reset daily and monthly counts if needed
  const today = new Date();
  const lastRequest = apiKeyDoc.usage.lastRequestAt || new Date(0);
  
  if (today.getDate() !== lastRequest.getDate() || 
      today.getMonth() !== lastRequest.getMonth() || 
      today.getFullYear() !== lastRequest.getFullYear()) {
    apiKeyDoc.usage.requestsToday = 1;
  } else {
    apiKeyDoc.usage.requestsToday += 1;
  }
  
  if (today.getMonth() !== lastRequest.getMonth() || 
      today.getFullYear() !== lastRequest.getFullYear()) {
    apiKeyDoc.usage.requestsThisMonth = 1;
  } else {
    apiKeyDoc.usage.requestsThisMonth += 1;
  }
  
  await apiKeyDoc.save();
  
  return apiKeyDoc;
};

/**
 * Method to check if the API key has permission for an action
 */
apiKeySchema.methods.hasPermission = function(resource, action, resourceId = null) {
  // Check if the API key has the required permission
  const permission = this.permissions.find(p => p.resource === resource);
  
  if (!permission) {
    return false;
  }
  
  // Check if the action is allowed
  if (!permission.actions.includes(action) && !permission.actions.includes('all')) {
    return false;
  }
  
  // If resourceId is provided, check if it's in the allowed resourceIds
  if (resourceId && permission.resourceIds && permission.resourceIds.length > 0) {
    return permission.resourceIds.some(id => id.toString() === resourceId.toString());
  }
  
  return true;
};

/**
 * Method to check if the API key is restricted to specific IPs
 */
apiKeySchema.methods.isIpAllowed = function(ip) {
  // If no IP restrictions, allow all IPs
  if (!this.ipRestrictions || this.ipRestrictions.length === 0) {
    return true;
  }
  
  // Check if the IP is in the allowed list
  return this.ipRestrictions.includes(ip);
};

/**
 * Method to revoke the API key
 */
apiKeySchema.methods.revoke = async function() {
  this.status = 'revoked';
  this.updatedAt = Date.now();
  await this.save();
  return this;
};

const ApiKey = mongoose.model('ApiKey', apiKeySchema);

module.exports = ApiKey;
