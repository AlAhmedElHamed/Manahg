const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for OAuth 2.0 clients
 */
const oauthClientSchema = new Schema({
  // Name of the application
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Description of the application
  description: {
    type: String,
    trim: true
  },
  
  // Website URL
  website: {
    type: String,
    trim: true
  },
  
  // Logo URL
  logoUrl: {
    type: String,
    trim: true
  },
  
  // Client ID (public identifier)
  clientId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Client secret (hashed for security)
  clientSecret: {
    type: String,
    required: true
  },
  
  // Redirect URIs for OAuth flow
  redirectUris: [{
    type: String,
    required: true
  }],
  
  // User who owns this client
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Allowed grant types
  grantTypes: [{
    type: String,
    enum: ['authorization_code', 'refresh_token', 'client_credentials'],
    default: ['authorization_code', 'refresh_token']
  }],
  
  // Default scopes
  defaultScopes: [{
    type: String,
    default: []
  }],
  
  // Is this client trusted? (Skip authorization screen)
  trusted: {
    type: Boolean,
    default: false
  },
  
  // Is this client active?
  active: {
    type: Boolean,
    default: true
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
oauthClientSchema.index({ clientId: 1 }, { unique: true });
oauthClientSchema.index({ owner: 1 });
oauthClientSchema.index({ active: 1 });

// Pre-save hook to update timestamps
oauthClientSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const OAuthClient = mongoose.model('OAuthClient', oauthClientSchema);

module.exports = OAuthClient;
