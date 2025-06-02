const mongoose = require('mongoose');

// Define available roles
const ROLES = {
  ADMIN: 'admin',
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
  MANAGER: 'manager',
  AFFILIATE: 'affiliate',
  SCHOOL_ADMIN: 'school_admin'
};

// Define available permissions
const PERMISSIONS = {
  // User management
  MANAGE_USERS: 'manage_users',
  INVITE_USERS: 'invite_users',
  MANAGE_ROLES: 'manage_roles',
  
  // Content management
  MANAGE_CONTENT: 'manage_content',
  PUBLISH_CONTENT: 'publish_content',
  REVIEW_CONTENT: 'review_content',
  MANAGE_CATEGORIES: 'manage_categories',
  
  // Content permissions
  CREATE_CONTENT: 'create:content',
  EDIT_CONTENT: 'edit:content',
  DELETE_CONTENT: 'delete:content',
  
  // Enrollment permissions
  ENROLL_COURSE: 'enroll:course',
  MANAGE_ENROLLMENTS: 'manage:enrollments',
  
  // Analytics permissions
  VIEW_ANALYTICS: 'view:analytics',
  EXPORT_ANALYTICS: 'export:analytics',
  
  // Team permissions
  MANAGE_TEAM: 'manage:team',
  VIEW_TEAM_ANALYTICS: 'view:team:analytics',
  
  // Funnel permissions
  CREATE_FUNNEL: 'create:funnel',
  EDIT_FUNNEL: 'edit:funnel',
  DELETE_FUNNEL: 'delete:funnel',
  VIEW_FUNNEL: 'view:funnel',
  
  // Affiliate permissions
  MANAGE_AFFILIATES: 'manage:affiliates',
  VIEW_COMMISSIONS: 'view:commissions',
  CREATE_AFFILIATE_LINKS: 'create:affiliate:links',
  
  // School permissions
  MANAGE_SCHOOL: 'manage:school',
  MANAGE_SCHOOL_TEACHERS: 'manage:school:teachers',
  MANAGE_SCHOOL_STUDENTS: 'manage:school:students',
  MANAGE_SCHOOL_COURSES: 'manage:school:courses',
  VIEW_SCHOOL_ANALYTICS: 'view:school:analytics',
  MANAGE_SCHOOL_SETTINGS: 'manage:school:settings',
  MANAGE_SCHOOL_SUBSCRIPTION: 'manage:school:subscription',
  MANAGE_SCHOOL_RESOURCES: 'manage:school:resources',
  MANAGE_SCHOOL_CALENDAR: 'manage:school:calendar',
  MANAGE_SCHOOL_CERTIFICATES: 'manage:school:certificates',
  
  // Subscription permissions
  MANAGE_SUBSCRIPTIONS: 'manage:subscriptions',
  VIEW_BILLING: 'view:billing'
};

// Default permissions by role
const DEFAULT_PERMISSIONS = {
  [ROLES.ADMIN]: [
    PERMISSIONS.CREATE_COURSE,
    PERMISSIONS.EDIT_COURSE,
    PERMISSIONS.DELETE_COURSE,
    PERMISSIONS.VIEW_COURSE,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.ASSIGN_ROLES,
    PERMISSIONS.CREATE_CONTENT,
    PERMISSIONS.EDIT_CONTENT,
    PERMISSIONS.DELETE_CONTENT,
    PERMISSIONS.ENROLL_COURSE,
    PERMISSIONS.MANAGE_ENROLLMENTS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_ANALYTICS,
    PERMISSIONS.MANAGE_TEAM,
    PERMISSIONS.VIEW_TEAM_ANALYTICS,
    PERMISSIONS.CREATE_FUNNEL,
    PERMISSIONS.EDIT_FUNNEL,
    PERMISSIONS.DELETE_FUNNEL,
    PERMISSIONS.VIEW_FUNNEL,
    PERMISSIONS.MANAGE_AFFILIATES,
    PERMISSIONS.VIEW_COMMISSIONS,
    PERMISSIONS.MANAGE_SUBSCRIPTIONS,
    PERMISSIONS.VIEW_BILLING,
    PERMISSIONS.MANAGE_SCHOOL,
    PERMISSIONS.MANAGE_SCHOOL_TEACHERS,
    PERMISSIONS.MANAGE_SCHOOL_STUDENTS,
    PERMISSIONS.MANAGE_SCHOOL_COURSES,
    PERMISSIONS.VIEW_SCHOOL_ANALYTICS,
    PERMISSIONS.MANAGE_SCHOOL_SETTINGS,
    PERMISSIONS.MANAGE_SCHOOL_SUBSCRIPTION
  ],
  [ROLES.SCHOOL_ADMIN]: [
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_COURSE,
    PERMISSIONS.MANAGE_SCHOOL,
    PERMISSIONS.MANAGE_SCHOOL_TEACHERS,
    PERMISSIONS.MANAGE_SCHOOL_STUDENTS,
    PERMISSIONS.MANAGE_SCHOOL_COURSES,
    PERMISSIONS.VIEW_SCHOOL_ANALYTICS,
    PERMISSIONS.MANAGE_SCHOOL_SETTINGS,
    PERMISSIONS.MANAGE_SCHOOL_SUBSCRIPTION,
    PERMISSIONS.MANAGE_SCHOOL_RESOURCES,
    PERMISSIONS.MANAGE_SCHOOL_CALENDAR,
    PERMISSIONS.MANAGE_SCHOOL_CERTIFICATES
  ],
  [ROLES.INSTRUCTOR]: [
    PERMISSIONS.CREATE_COURSE,
    PERMISSIONS.EDIT_COURSE,
    PERMISSIONS.DELETE_COURSE,
    PERMISSIONS.VIEW_COURSE,
    PERMISSIONS.CREATE_CONTENT,
    PERMISSIONS.EDIT_CONTENT,
    PERMISSIONS.DELETE_CONTENT,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.CREATE_FUNNEL,
    PERMISSIONS.EDIT_FUNNEL,
    PERMISSIONS.DELETE_FUNNEL,
    PERMISSIONS.VIEW_FUNNEL,
    PERMISSIONS.MANAGE_ENROLLMENTS,
    PERMISSIONS.VIEW_BILLING
  ],
  [ROLES.STUDENT]: [
    PERMISSIONS.VIEW_COURSE,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.ENROLL_COURSE,
    PERMISSIONS.VIEW_FUNNEL
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.VIEW_COURSE,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_ANALYTICS,
    PERMISSIONS.MANAGE_TEAM,
    PERMISSIONS.VIEW_TEAM_ANALYTICS,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.MANAGE_ENROLLMENTS,
    PERMISSIONS.VIEW_FUNNEL,
    PERMISSIONS.VIEW_BILLING
  ],
  [ROLES.AFFILIATE]: [
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_COMMISSIONS,
    PERMISSIONS.CREATE_AFFILIATE_LINKS,
    PERMISSIONS.VIEW_FUNNEL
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