const mongoose = require('mongoose');

// Define roles directly instead of using mockData
const ROLES = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
  AFFILIATE: 'affiliate',
  SCHOOL_ADMIN: 'school_admin'
};

// Define permissions directly
const PERMISSIONS = {
  CREATE_COURSE: 'create:course',
  EDIT_COURSE: 'edit:course',
  DELETE_COURSE: 'delete:course',
  VIEW_ANALYTICS: 'view:analytics',
  MANAGE_USERS: 'manage:users',
  CREATE_AFFILIATE_LINKS: 'create:affiliate_links',
  VIEW_FUNNEL: 'view:funnel',
  MANAGE_SUBSCRIPTIONS: 'manage:subscriptions',
  MANAGE_SYSTEM: 'manage:system',
  MANAGE_TENANTS: 'manage:tenants',
  MANAGE_BILLING: 'manage:billing',
  MANAGE_PLATFORM: 'manage:platform'
};

// Define default permissions for each role
const DEFAULT_PERMISSIONS = {
  [ROLES.SUPERADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter(p => ![
    PERMISSIONS.MANAGE_SYSTEM,
    PERMISSIONS.MANAGE_TENANTS,
    PERMISSIONS.MANAGE_PLATFORM
  ].includes(p)),
  [ROLES.INSTRUCTOR]: [
    PERMISSIONS.CREATE_COURSE,
    PERMISSIONS.EDIT_COURSE,
    PERMISSIONS.VIEW_ANALYTICS
  ],
  [ROLES.STUDENT]: [],
  [ROLES.AFFILIATE]: [
    PERMISSIONS.CREATE_AFFILIATE_LINKS,
    PERMISSIONS.VIEW_FUNNEL
  ],
  [ROLES.SCHOOL_ADMIN]: [
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.MANAGE_SUBSCRIPTIONS
  ]
};

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: function() {
      // Password is required only if the user is not using social authentication
      return !this.googleId && !this.facebookId;
    }
  },
  role: {
    type: String,
    enum: Object.values(ROLES),
    default: ROLES.STUDENT
  },
  permissions: {
    type: [String],
    default: function() {
      return DEFAULT_PERMISSIONS[this.role] || DEFAULT_PERMISSIONS[ROLES.STUDENT];
    }
  },
  // School relationship
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    default: null
  },
  // Whether this user is a school admin
  isSchoolAdmin: {
    type: Boolean,
    default: false
  },
  // School-specific role (for users associated with a school)
  schoolRole: {
    type: String,
    enum: ['admin', 'teacher', 'student', null],
    default: null
  },
  // Subscription related fields
  currentSubscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  subscriptionTier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubscriptionTier'
  },
  subscriptionStatus: {
    type: String,
    enum: ['active', 'canceled', 'expired', 'past_due', 'trialing', 'unpaid', 'none'],
    default: 'none'
  },
  subscriptionHistory: [{
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription'
    },
    startDate: {
      type: Date
    },
    endDate: {
      type: Date
    },
    status: {
      type: String
    }
  }],
  billingInfo: {
    name: {
      type: String,
      trim: true
    },
    address: {
      line1: { type: String },
      line2: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String }
    },
  },
  
  // Mobile app and notification settings
  deviceSettings: {
    pushNotifications: {
      type: Boolean,
      default: true
    },
    emailNotifications: {
      type: Boolean,
      default: true
    },
    darkMode: {
      type: Boolean,
      default: false
    },
    offlineAccess: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      default: 'en'
    }
  },
  
  // Registered devices for push notifications
  devices: [{
    deviceToken: {
      type: String,
      required: true
    },
    deviceType: {
      type: String,
      enum: ['ios', 'android', 'web'],
      required: true
    },
    deviceName: {
      type: String,
      default: ''
    },
    registeredAt: {
      type: Date,
      default: Date.now
    },
    lastActive: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Notification preferences
  notificationPreferences: {
    courseAnnouncements: {
      type: Boolean,
      default: true
    },
    courseReminders: {
      type: Boolean,
      default: true
    },
    newMessages: {
      type: Boolean,
      default: true
    },
    systemAnnouncements: {
      type: Boolean,
      default: true
    },
    marketingEmails: {
      type: Boolean,
      default: false
    },
    weeklyDigest: {
      type: Boolean,
      default: true
    }
  },
  taxId: {
    type: String
  },
  paymentMethods: [{
    type: {
      type: String,
      enum: ['credit_card', 'paypal', 'bank_transfer', 'fawry', 'paymob', 'other']
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    details: {
      type: Object
    },
    lastFour: {
      type: String
    },
    expiryDate: {
      type: String
    }
  }],
  lastSuccessfulPayment: {
    type: Date
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: {
    type: String
  },
  verificationTokenExpires: {
    type: Date
  },
  googleId: {
    type: String
  },
  facebookId: {
    type: String
  },
  profilePicture: {
    type: String
  },
  resetPasswordToken: {
    type: String
  },
  resetPasswordExpires: {
    type: Date
  },
  recoveryEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  recoveryPhone: {
    type: String,
    trim: true
  },
  securityQuestions: [{
    question: {
      type: String
    },
    answer: {
      type: String
    }
  }],
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorMethod: {
    type: String,
    enum: ['email', 'phone', 'app'],
    default: 'email'
  },
  twoFactorSecret: {
    type: String
  },
  // Organization and team fields
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
  },
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  isTeamAdmin: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

// Method to check if user has a specific permission
userSchema.methods.hasPermission = function(permission) {
  if (this.role === ROLES.ADMIN) return true;
  return this.permissions.includes(permission);
};

// Method to check if user is associated with a school
userSchema.methods.isAssociatedWithSchool = function() {
  return !!this.school;
};

// Method to check if user is a school admin
userSchema.methods.isSchoolAdministrator = function() {
  return this.isSchoolAdmin === true || this.role === ROLES.SCHOOL_ADMIN;
};

// Method to check if user has any of the specified permissions
userSchema.methods.hasAnyPermission = function(permissions) {
  if (this.role === ROLES.ADMIN) return true;
  return permissions.some(permission => this.permissions.includes(permission));
};

// Method to check if user has all of the specified permissions
userSchema.methods.hasAllPermissions = function(permissions) {
  if (this.role === ROLES.ADMIN) return true;
  return permissions.every(permission => this.permissions.includes(permission));
};

// Subscription-related methods

// Check if user has an active subscription
userSchema.methods.hasActiveSubscription = function() {
  return this.subscriptionStatus === 'active' || this.subscriptionStatus === 'trialing';
};

// Check if user can access a specific feature based on their subscription tier
userSchema.methods.canAccessFeature = async function(featureName) {
  if (this.role === ROLES.ADMIN) return true;
  
  if (!this.subscriptionTier) return false;
  
  // Populate the subscription tier if not already populated
  const tier = this.subscriptionTier._id ? 
    this.subscriptionTier : 
    await mongoose.model('SubscriptionTier').findById(this.subscriptionTier);
  
  if (!tier) return false;
  
  // Check if the feature exists in the tier's features
  const feature = tier.features.find(f => f.name === featureName);
  return feature && feature.included;
};

// Check if user can use a specific role based on their subscription tier
userSchema.methods.canUseRole = async function(roleName) {
  if (this.role === ROLES.ADMIN) return true;
  
  if (!this.subscriptionTier) return false;
  
  // Populate the subscription tier if not already populated
  const tier = this.subscriptionTier._id ? 
    this.subscriptionTier : 
    await mongoose.model('SubscriptionTier').findById(this.subscriptionTier);
  
  if (!tier) return false;
  
  return tier.allowedRoles.includes(roleName);
};

// Check if user is within their subscription limits
userSchema.methods.isWithinLimits = async function(limitType, currentCount) {
  if (this.role === ROLES.ADMIN) return true;
  
  if (!this.subscriptionTier) return false;
  
  // Populate the subscription tier if not already populated
  const tier = this.subscriptionTier._id ? 
    this.subscriptionTier : 
    await mongoose.model('SubscriptionTier').findById(this.subscriptionTier);
  
  if (!tier) return false;
  
  // Check the specific limit type
  switch(limitType) {
    case 'students':
      return tier.maxStudents === null || currentCount < tier.maxStudents;
    case 'courses':
      return tier.maxCourses === null || currentCount < tier.maxCourses;
    case 'funnels':
      return tier.maxFunnels === null || currentCount < tier.maxFunnels;
    case 'storage':
      return tier.maxStorage === null || currentCount < tier.maxStorage;
    default:
      return false;
  }
};

// Export the model and constants
module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
module.exports.PERMISSIONS = PERMISSIONS;