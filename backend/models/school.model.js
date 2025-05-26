const mongoose = require('mongoose');

/**
 * School Model
 * Represents an educational institution in the platform
 */
const schoolSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  logo: {
    type: String,
    default: '/images/default-school-logo.png'
  },
  coverImage: {
    type: String,
    default: '/images/default-school-cover.jpg'
  },
  contactEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  contactPhone: {
    type: String,
    trim: true
  },
  website: {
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
  // School admins (users with admin privileges for this school)
  admins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Primary admin (main account owner)
  primaryAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // School subscription
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchoolSubscription'
  },
  // School settings
  settings: {
    // Branding
    branding: {
      primaryColor: {
        type: String,
        default: '#4f46e5'
      },
      secondaryColor: {
        type: String,
        default: '#10b981'
      },
      fontFamily: {
        type: String,
        default: 'Inter, sans-serif'
      },
      customCss: String
    },
    // Notifications
    notifications: {
      emailNotifications: {
        type: Boolean,
        default: true
      },
      studentEnrollmentNotification: {
        type: Boolean,
        default: true
      },
      courseCompletionNotification: {
        type: Boolean,
        default: true
      },
      teacherActivityNotification: {
        type: Boolean,
        default: true
      }
    },
    // Integrations
    integrations: {
      googleAnalyticsId: String,
      facebookPixelId: String,
      zapierWebhook: String,
      slackWebhook: String
    },
    // Privacy
    privacy: {
      allowTeacherProfiles: {
        type: Boolean,
        default: true
      },
      allowStudentProfiles: {
        type: Boolean,
        default: false
      },
      showCoursePrices: {
        type: Boolean,
        default: true
      }
    }
  },
  // School stats
  stats: {
    totalTeachers: {
      type: Number,
      default: 0
    },
    totalStudents: {
      type: Number,
      default: 0
    },
    totalCourses: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    activeStudents: {
      type: Number,
      default: 0
    }
  },
  // Status
  status: {
    type: String,
    enum: ['active', 'pending', 'suspended', 'inactive'],
    default: 'pending'
  },
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual fields for related data
schoolSchema.virtual('teachers', {
  ref: 'User',
  localField: '_id',
  foreignField: 'school',
  match: { role: 'instructor' }
});

schoolSchema.virtual('students', {
  ref: 'User',
  localField: '_id',
  foreignField: 'school',
  match: { role: 'student' }
});

schoolSchema.virtual('courses', {
  ref: 'Course',
  localField: '_id',
  foreignField: 'school'
});

// Methods
schoolSchema.methods.isActive = function() {
  return this.status === 'active';
};

schoolSchema.methods.hasTeacherCapacity = function(currentCount) {
  return this.subscription ? this.subscription.hasTeacherCapacity(currentCount) : false;
};

schoolSchema.methods.hasStudentCapacity = function(currentCount) {
  return this.subscription ? this.subscription.hasStudentCapacity(currentCount) : false;
};

schoolSchema.methods.hasCourseCapacity = function(currentCount) {
  return this.subscription ? this.subscription.hasCourseCapacity(currentCount) : false;
};

schoolSchema.methods.hasStorageCapacity = function(currentUsage, additionalUsage) {
  return this.subscription ? this.subscription.hasStorageCapacity(currentUsage, additionalUsage) : false;
};

// Pre-save middleware
schoolSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create slug from name if not provided
schoolSchema.pre('validate', function(next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

module.exports = mongoose.model('School', schoolSchema);
