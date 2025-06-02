const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for OAuth 2.0 tokens
 */
const oauthTokenSchema = new Schema({
  // Access token
  accessToken: {
    type: String,
    required: true,
    unique: true
  },
  
  // Refresh token (hashed)
  refreshToken: {
    type: String,
    required: true,
    unique: true
  },
  
  // Client ID the token was issued to
  clientId: {
    type: String,
    required: true
  },
  
  // User ID the token was issued for
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Scopes granted to this token
  scope: {
    type: String,
    default: ''
  },
  
  // Expiration date
  expiresAt: {
    type: Date,
    required: true
  },
  
  // Has this token been revoked?
  revoked: {
    type: Boolean,
    default: false
  },
  
  // When was this token revoked?
  revokedAt: {
    type: Date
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
oauthTokenSchema.index({ accessToken: 1 }, { unique: true });
oauthTokenSchema.index({ refreshToken: 1 }, { unique: true });
oauthTokenSchema.index({ clientId: 1 });
oauthTokenSchema.index({ userId: 1 });
oauthTokenSchema.index({ expiresAt: 1 });
oauthTokenSchema.index({ revoked: 1 });

// Pre-save hook to update timestamps
oauthTokenSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Check if the token has expired
 */
oauthTokenSchema.methods.isExpired = function() {
  return this.expiresAt < new Date();
};

/**
 * Check if the token is valid (not expired and not revoked)
 */
oauthTokenSchema.methods.isValid = function() {
  return !this.isExpired() && !this.revoked;
};

const OAuthToken = mongoose.model('OAuthToken', oauthTokenSchema);

module.exports = OAuthToken;
