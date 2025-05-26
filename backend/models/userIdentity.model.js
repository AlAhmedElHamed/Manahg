const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for user identities (linked accounts)
 */
const userIdentitySchema = new Schema({
  // User this identity belongs to
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Provider type
  provider: {
    type: String,
    required: true,
    enum: ['local', 'google', 'facebook', 'apple', 'twitter', 'github', 'linkedin', 'saml', 'oidc', 'oauth2', 'custom'],
    default: 'local'
  },
  
  // SSO Provider reference (if applicable)
  ssoProvider: {
    type: Schema.Types.ObjectId,
    ref: 'SSOProvider'
  },
  
  // Provider-specific user ID
  providerId: {
    type: String,
    required: true
  },
  
  // Provider-specific profile data
  profile: {
    type: Schema.Types.Mixed
  },
  
  // Provider-specific tokens
  credentials: {
    // Access token
    accessToken: {
      type: String
    },
    // Refresh token
    refreshToken: {
      type: String
    },
    // ID token (for OIDC)
    idToken: {
      type: String
    },
    // Token expiry
    expiresAt: {
      type: Date
    }
  },
  
  // Is this the primary identity for the user?
  isPrimary: {
    type: Boolean,
    default: false
  },
  
  // Is this identity verified?
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // Last login timestamp
  lastLoginAt: {
    type: Date
  },
  
  // Login count
  loginCount: {
    type: Number,
    default: 0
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
userIdentitySchema.index({ user: 1 });
userIdentitySchema.index({ provider: 1, providerId: 1 }, { unique: true });
userIdentitySchema.index({ ssoProvider: 1 });
userIdentitySchema.index({ isPrimary: 1 });

// Pre-save hook to update timestamps
userIdentitySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Static method to find an identity by provider and provider ID
 */
userIdentitySchema.statics.findByProviderAndProviderId = async function(provider, providerId) {
  return this.findOne({ provider, providerId })
    .populate('user')
    .populate('ssoProvider');
};

/**
 * Static method to find all identities for a user
 */
userIdentitySchema.statics.findByUser = async function(userId) {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }
  
  return this.find({ user: userId })
    .populate('ssoProvider')
    .sort({ isPrimary: -1, createdAt: -1 });
};

/**
 * Static method to find the primary identity for a user
 */
userIdentitySchema.statics.findPrimaryIdentity = async function(userId) {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return null;
  }
  
  return this.findOne({ user: userId, isPrimary: true })
    .populate('ssoProvider');
};

/**
 * Static method to create or update an identity
 */
userIdentitySchema.statics.createOrUpdate = async function(user, provider, providerId, profile, credentials, ssoProvider = null) {
  // Find existing identity
  let identity = await this.findOne({ provider, providerId });
  
  if (identity) {
    // Update existing identity
    identity.profile = profile;
    identity.credentials = credentials;
    identity.lastLoginAt = new Date();
    identity.loginCount += 1;
    
    await identity.save();
    return identity;
  } else {
    // Create new identity
    identity = new this({
      user,
      provider,
      providerId,
      profile,
      credentials,
      ssoProvider,
      lastLoginAt: new Date(),
      loginCount: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // If this is the first identity for the user, make it primary
    const existingIdentities = await this.countDocuments({ user });
    if (existingIdentities === 0) {
      identity.isPrimary = true;
      identity.isVerified = true;
    }
    
    await identity.save();
    return identity;
  }
};

/**
 * Method to set as primary identity
 */
userIdentitySchema.methods.setAsPrimary = async function() {
  // Unset primary flag on all other identities for this user
  await this.constructor.updateMany(
    { user: this.user, _id: { $ne: this._id } },
    { isPrimary: false }
  );
  
  // Set this identity as primary
  this.isPrimary = true;
  await this.save();
  
  return this;
};

/**
 * Method to update login information
 */
userIdentitySchema.methods.updateLoginInfo = async function(credentials = null) {
  this.lastLoginAt = new Date();
  this.loginCount += 1;
  
  if (credentials) {
    this.credentials = {
      ...this.credentials,
      ...credentials
    };
  }
  
  await this.save();
  return this;
};

/**
 * Method to verify identity
 */
userIdentitySchema.methods.verify = async function() {
  this.isVerified = true;
  await this.save();
  return this;
};

const UserIdentity = mongoose.model('UserIdentity', userIdentitySchema);

module.exports = UserIdentity;
