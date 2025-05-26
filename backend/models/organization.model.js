const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for organization branding
 */
const brandingSchema = new Schema({
  // Logo settings
  logo: {
    main: {
      url: String,
      width: Number,
      height: Number
    },
    favicon: {
      url: String
    },
    email: {
      url: String
    },
    mobileLogo: {
      url: String
    }
  },
  // Color scheme
  colors: {
    primary: {
      type: String,
      default: '#3B82F6' // Default blue
    },
    secondary: {
      type: String,
      default: '#10B981' // Default green
    },
    accent: {
      type: String,
      default: '#F59E0B' // Default amber
    },
    text: {
      type: String,
      default: '#1F2937' // Default gray-800
    },
    background: {
      type: String,
      default: '#FFFFFF' // Default white
    },
    darkModePrimary: {
      type: String,
      default: '#60A5FA' // Default blue-400
    },
    darkModeBackground: {
      type: String,
      default: '#111827' // Default gray-900
    }
  },
  // Typography
  typography: {
    headingFont: {
      type: String,
      default: 'Inter'
    },
    bodyFont: {
      type: String,
      default: 'Inter'
    },
    fontSize: {
      type: String,
      enum: ['small', 'medium', 'large'],
      default: 'medium'
    }
  },
  // Custom CSS
  customCSS: String,
  // Custom JavaScript
  customJS: String
});

/**
 * Schema for organization domains
 */
const domainSchema = new Schema({
  domain: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  // Domain verification status
  verified: {
    type: Boolean,
    default: false
  },
  // Verification method
  verificationMethod: {
    type: String,
    enum: ['dns', 'file', 'meta_tag', 'none'],
    default: 'none'
  },
  // Verification details
  verificationDetails: {
    token: String,
    value: String,
    verifiedAt: Date
  },
  // SSL certificate status
  ssl: {
    enabled: {
      type: Boolean,
      default: false
    },
    provider: {
      type: String,
      enum: ['auto', 'manual', 'none'],
      default: 'none'
    },
    expiresAt: Date,
    lastRenewalAt: Date
  },
  // Domain status
  status: {
    type: String,
    enum: ['active', 'pending', 'failed', 'expired'],
    default: 'pending'
  },
  // Primary domain flag
  isPrimary: {
    type: Boolean,
    default: false
  },
  // Custom routes
  customRoutes: [{
    path: String,
    target: String,
    type: {
      type: String,
      enum: ['redirect', 'rewrite'],
      default: 'redirect'
    }
  }],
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

/**
 * Schema for organization email settings
 */
const emailSettingsSchema = new Schema({
  // From name
  fromName: {
    type: String,
    trim: true
  },
  // From email
  fromEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  // Reply-to email
  replyToEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  // Email footer
  footer: {
    text: String,
    includeAddress: {
      type: Boolean,
      default: true
    },
    includeSocialLinks: {
      type: Boolean,
      default: true
    }
  },
  // Email templates
  templates: {
    welcome: {
      subject: String,
      content: String,
      enabled: {
        type: Boolean,
        default: true
      }
    },
    courseEnrollment: {
      subject: String,
      content: String,
      enabled: {
        type: Boolean,
        default: true
      }
    },
    orderConfirmation: {
      subject: String,
      content: String,
      enabled: {
        type: Boolean,
        default: true
      }
    },
    passwordReset: {
      subject: String,
      content: String,
      enabled: {
        type: Boolean,
        default: true
      }
    }
  }
});

/**
 * Schema for organization localization settings
 */
const localizationSchema = new Schema({
  // Default language
  defaultLanguage: {
    type: String,
    default: 'en'
  },
  // Supported languages
  supportedLanguages: [{
    code: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    enabled: {
      type: Boolean,
      default: true
    },
    default: {
      type: Boolean,
      default: false
    }
  }],
  // Date format
  dateFormat: {
    type: String,
    default: 'MM/DD/YYYY'
  },
  // Time format
  timeFormat: {
    type: String,
    default: 'h:mm A'
  },
  // Currency
  currency: {
    code: {
      type: String,
      default: 'USD'
    },
    symbol: {
      type: String,
      default: '$'
    },
    position: {
      type: String,
      enum: ['before', 'after'],
      default: 'before'
    }
  },
  // Timezone
  timezone: {
    type: String,
    default: 'UTC'
  }
});

/**
 * Schema for organization settings
 */
const settingsSchema = new Schema({
  // Site settings
  site: {
    title: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    keywords: [String],
    favicon: String,
    defaultMetaImage: String
  },
  // Privacy settings
  privacy: {
    termsUrl: String,
    privacyUrl: String,
    cookiePolicyUrl: String,
    showCookieBanner: {
      type: Boolean,
      default: true
    },
    cookieBannerText: String,
    dataRetentionDays: {
      type: Number,
      default: 365
    }
  },
  // Authentication settings
  authentication: {
    allowRegistration: {
      type: Boolean,
      default: true
    },
    requireEmailVerification: {
      type: Boolean,
      default: true
    },
    passwordMinLength: {
      type: Number,
      default: 8
    },
    passwordRequireSpecialChar: {
      type: Boolean,
      default: true
    },
    passwordRequireNumber: {
      type: Boolean,
      default: true
    },
    passwordRequireUppercase: {
      type: Boolean,
      default: true
    },
    sessionTimeoutMinutes: {
      type: Number,
      default: 60
    },
    allowSocialLogin: {
      type: Boolean,
      default: true
    },
    enabledSocialProviders: {
      google: {
        type: Boolean,
        default: true
      },
      facebook: {
        type: Boolean,
        default: true
      },
      apple: {
        type: Boolean,
        default: false
      }
    }
  },
  // Feature flags
  features: {
    enableBlog: {
      type: Boolean,
      default: true
    },
    enableForum: {
      type: Boolean,
      default: true
    },
    enableAffiliates: {
      type: Boolean,
      default: true
    },
    enableTeams: {
      type: Boolean,
      default: true
    },
    enableAPI: {
      type: Boolean,
      default: true
    },
    enableWebhooks: {
      type: Boolean,
      default: true
    }
  },
  // Analytics settings
  analytics: {
    googleAnalyticsId: String,
    facebookPixelId: String,
    enabledEvents: {
      pageView: {
        type: Boolean,
        default: true
      },
      courseView: {
        type: Boolean,
        default: true
      },
      lessonComplete: {
        type: Boolean,
        default: true
      },
      purchase: {
        type: Boolean,
        default: true
      },
      registration: {
        type: Boolean,
        default: true
      }
    }
  }
});

/**
 * Schema for organizations
 */
const organizationSchema = new Schema({
  // Organization name
  name: {
    type: String,
    required: true,
    trim: true
  },
  // Organization slug (for URLs)
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  // Organization type
  type: {
    type: String,
    enum: ['business', 'educational', 'non_profit', 'individual'],
    default: 'business'
  },
  // Organization owner
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Organization admins
  admins: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Organization members
  members: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: Schema.Types.ObjectId,
      ref: 'Role'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Contact information
  contact: {
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String
    },
    website: {
      type: String,
      trim: true
    }
  },
  // Social media profiles
  socialProfiles: {
    facebook: String,
    twitter: String,
    instagram: String,
    linkedin: String,
    youtube: String
  },
  // Branding settings
  branding: brandingSchema,
  // Domains
  domains: [domainSchema],
  // Email settings
  emailSettings: emailSettingsSchema,
  // Localization settings
  localization: localizationSchema,
  // General settings
  settings: settingsSchema,
  // Subscription information
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'starter', 'professional', 'enterprise', 'custom'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'trialing', 'past_due', 'canceled', 'unpaid'],
      default: 'active'
    },
    startDate: Date,
    endDate: Date,
    trialEndsAt: Date,
    canceledAt: Date
  },
  // Billing information
  billing: {
    customerId: String,
    paymentMethodId: String,
    invoices: [{
      invoiceId: String,
      amount: Number,
      currency: String,
      status: String,
      date: Date,
      paidAt: Date
    }]
  },
  // Organization status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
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
organizationSchema.index({ slug: 1 }, { unique: true });
organizationSchema.index({ owner: 1 });
organizationSchema.index({ 'members.user': 1 });
organizationSchema.index({ 'domains.domain': 1 });
organizationSchema.index({ status: 1 });

// Pre-save hook to update timestamps
organizationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Update domain timestamps
  if (this.isModified('domains')) {
    this.domains.forEach(domain => {
      domain.updatedAt = Date.now();
    });
  }
  
  next();
});

// Method to check if a user is a member of the organization
organizationSchema.methods.isMember = function(userId) {
  if (this.owner.toString() === userId.toString()) return true;
  
  if (this.admins.some(adminId => adminId.toString() === userId.toString())) return true;
  
  return this.members.some(member => member.user.toString() === userId.toString());
};

// Method to check if a user is an admin of the organization
organizationSchema.methods.isAdmin = function(userId) {
  if (this.owner.toString() === userId.toString()) return true;
  
  return this.admins.some(adminId => adminId.toString() === userId.toString());
};

// Method to get a user's role in the organization
organizationSchema.methods.getUserRole = function(userId) {
  if (this.owner.toString() === userId.toString()) return 'owner';
  
  if (this.admins.some(adminId => adminId.toString() === userId.toString())) return 'admin';
  
  const member = this.members.find(member => member.user.toString() === userId.toString());
  return member ? 'member' : null;
};

// Method to get primary domain
organizationSchema.methods.getPrimaryDomain = function() {
  const primaryDomain = this.domains.find(domain => domain.isPrimary);
  return primaryDomain ? primaryDomain.domain : null;
};

const Organization = mongoose.model('Organization', organizationSchema);

module.exports = Organization;
