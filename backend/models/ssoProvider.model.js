const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

/**
 * Schema for SSO provider configurations
 */
const ssoProviderSchema = new Schema({
  // Provider name (for identification)
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Provider type
  type: {
    type: String,
    required: true,
    enum: ['oauth2', 'saml', 'oidc', 'custom'],
    default: 'oauth2'
  },
  
  // Provider icon URL
  iconUrl: {
    type: String,
    trim: true
  },
  
  // Is this provider enabled?
  enabled: {
    type: Boolean,
    default: true
  },
  
  // Organization this provider belongs to (if applicable)
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // User who created this provider
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // OAuth2 configuration
  oauth2Config: {
    clientId: {
      type: String,
      trim: true
    },
    clientSecret: {
      type: String,
      trim: true
    },
    authorizationURL: {
      type: String,
      trim: true
    },
    tokenURL: {
      type: String,
      trim: true
    },
    userInfoURL: {
      type: String,
      trim: true
    },
    scope: {
      type: String,
      default: 'profile email'
    },
    // Field mappings for user profile
    fieldMappings: {
      id: {
        type: String,
        default: 'id'
      },
      email: {
        type: String,
        default: 'email'
      },
      firstName: {
        type: String,
        default: 'given_name'
      },
      lastName: {
        type: String,
        default: 'family_name'
      },
      profileImage: {
        type: String,
        default: 'picture'
      }
    }
  },
  
  // SAML configuration
  samlConfig: {
    entryPoint: {
      type: String,
      trim: true
    },
    issuer: {
      type: String,
      trim: true
    },
    cert: {
      type: String,
      trim: true
    },
    privateKey: {
      type: String,
      trim: true
    },
    // Field mappings for user profile
    fieldMappings: {
      id: {
        type: String,
        default: 'nameID'
      },
      email: {
        type: String,
        default: 'email'
      },
      firstName: {
        type: String,
        default: 'firstName'
      },
      lastName: {
        type: String,
        default: 'lastName'
      }
    },
    // Additional SAML settings
    signatureAlgorithm: {
      type: String,
      default: 'sha256'
    },
    digestAlgorithm: {
      type: String,
      default: 'sha256'
    },
    validateInResponseTo: {
      type: Boolean,
      default: true
    },
    requestIdExpirationPeriodMs: {
      type: Number,
      default: 3600000 // 1 hour
    },
    audience: {
      type: String,
      trim: true
    }
  },
  
  // OpenID Connect configuration
  oidcConfig: {
    clientId: {
      type: String,
      trim: true
    },
    clientSecret: {
      type: String,
      trim: true
    },
    issuer: {
      type: String,
      trim: true
    },
    authorizationURL: {
      type: String,
      trim: true
    },
    tokenURL: {
      type: String,
      trim: true
    },
    userInfoURL: {
      type: String,
      trim: true
    },
    jwksUri: {
      type: String,
      trim: true
    },
    scope: {
      type: String,
      default: 'openid profile email'
    },
    // Field mappings for user profile
    fieldMappings: {
      id: {
        type: String,
        default: 'sub'
      },
      email: {
        type: String,
        default: 'email'
      },
      firstName: {
        type: String,
        default: 'given_name'
      },
      lastName: {
        type: String,
        default: 'family_name'
      },
      profileImage: {
        type: String,
        default: 'picture'
      }
    }
  },
  
  // Custom provider configuration
  customConfig: {
    // Endpoint URLs
    authorizationURL: {
      type: String,
      trim: true
    },
    tokenURL: {
      type: String,
      trim: true
    },
    userInfoURL: {
      type: String,
      trim: true
    },
    // Authentication parameters
    clientId: {
      type: String,
      trim: true
    },
    clientSecret: {
      type: String,
      trim: true
    },
    // Additional headers
    headers: {
      type: Map,
      of: String
    },
    // Authentication method
    authMethod: {
      type: String,
      enum: ['header', 'body', 'query'],
      default: 'header'
    },
    // Field mappings for user profile
    fieldMappings: {
      id: {
        type: String,
        default: 'id'
      },
      email: {
        type: String,
        default: 'email'
      },
      firstName: {
        type: String,
        default: 'first_name'
      },
      lastName: {
        type: String,
        default: 'last_name'
      },
      profileImage: {
        type: String,
        default: 'profile_image'
      }
    }
  },
  
  // Callback URL
  callbackURL: {
    type: String,
    trim: true
  },
  
  // Domain restrictions (optional)
  domainRestrictions: [{
    type: String,
    trim: true
  }],
  
  // Auto-provisioning settings
  autoProvision: {
    enabled: {
      type: Boolean,
      default: true
    },
    defaultRole: {
      type: Schema.Types.ObjectId,
      ref: 'Role'
    }
  },
  
  // JIT (Just-In-Time) provisioning settings
  jitProvisioning: {
    enabled: {
      type: Boolean,
      default: true
    },
    // Map of attributes to set on first login
    attributeMapping: {
      type: Map,
      of: String
    }
  },
  
  // Account linking settings
  accountLinking: {
    enabled: {
      type: Boolean,
      default: true
    },
    linkingStrategy: {
      type: String,
      enum: ['email', 'prompt', 'auto'],
      default: 'email'
    }
  },
  
  // Usage statistics
  stats: {
    totalLogins: {
      type: Number,
      default: 0
    },
    failedLogins: {
      type: Number,
      default: 0
    },
    lastLoginAt: {
      type: Date
    },
    lastFailureAt: {
      type: Date
    }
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
ssoProviderSchema.index({ organization: 1 });
ssoProviderSchema.index({ type: 1 });
ssoProviderSchema.index({ enabled: 1 });
ssoProviderSchema.index({ createdBy: 1 });

// Pre-save hook to update timestamps
ssoProviderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Method to generate a callback URL
 */
ssoProviderSchema.methods.generateCallbackURL = function(baseUrl) {
  return `${baseUrl}/api/auth/sso/${this._id}/callback`;
};

/**
 * Method to validate a domain for auto-provisioning
 */
ssoProviderSchema.methods.isValidDomain = function(email) {
  if (!this.domainRestrictions || this.domainRestrictions.length === 0) {
    return true;
  }
  
  if (!email) {
    return false;
  }
  
  const domain = email.split('@')[1];
  return this.domainRestrictions.includes(domain);
};

/**
 * Method to update login statistics
 */
ssoProviderSchema.methods.updateLoginStats = async function(success) {
  if (success) {
    this.stats.totalLogins += 1;
    this.stats.lastLoginAt = new Date();
  } else {
    this.stats.failedLogins += 1;
    this.stats.lastFailureAt = new Date();
  }
  
  await this.save();
  return this;
};

/**
 * Static method to find a provider by ID
 */
ssoProviderSchema.statics.findByProviderId = async function(providerId) {
  if (!mongoose.Types.ObjectId.isValid(providerId)) {
    return null;
  }
  
  return this.findById(providerId);
};

/**
 * Static method to find providers for an organization
 */
ssoProviderSchema.statics.findByOrganization = async function(organizationId) {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    return [];
  }
  
  return this.find({ organization: organizationId, enabled: true });
};

const SSOProvider = mongoose.model('SSOProvider', ssoProviderSchema);

module.exports = SSOProvider;
