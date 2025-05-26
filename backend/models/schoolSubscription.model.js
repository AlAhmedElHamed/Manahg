const mongoose = require('mongoose');

/**
 * School Subscription Model
 * Tracks school subscriptions to different tiers
 */
const schoolSubscriptionSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  tier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchoolSubscriptionTier',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'canceled', 'expired', 'past_due', 'trialing', 'unpaid'],
    default: 'active'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'paypal', 'bank_transfer', 'fawry', 'paymob', 'other'],
    required: true
  },
  paymentMethodDetails: {
    type: Object
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'annual'],
    default: 'monthly'
  },
  price: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: true
  },
  autoRenew: {
    type: Boolean,
    default: true
  },
  // Subscription limits
  limits: {
    maxTeachers: {
      type: Number,
      required: true
    },
    maxStudents: {
      type: Number,
      required: true
    },
    maxCourses: {
      type: Number,
      required: true
    },
    maxStorage: {
      type: Number, // in MB
      required: true
    }
  },
  // Usage tracking
  usage: {
    currentTeachers: {
      type: Number,
      default: 0
    },
    currentStudents: {
      type: Number,
      default: 0
    },
    currentCourses: {
      type: Number,
      default: 0
    },
    currentStorage: {
      type: Number, // in MB
      default: 0
    }
  },
  // Billing information
  billing: {
    name: String,
    email: String,
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String
    },
    taxId: String,
    vatNumber: String
  },
  // Billing history
  invoices: [{
    invoiceNumber: String,
    amount: Number,
    currency: String,
    status: {
      type: String,
      enum: ['paid', 'unpaid', 'overdue', 'canceled'],
      default: 'unpaid'
    },
    issuedDate: Date,
    dueDate: Date,
    paidDate: Date,
    items: [{
      description: String,
      quantity: Number,
      unitPrice: Number,
      amount: Number
    }],
    notes: String
  }],
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Methods
schoolSubscriptionSchema.methods.isActive = function() {
  return this.status === 'active' && new Date() < this.endDate;
};

schoolSubscriptionSchema.methods.isInTrial = function() {
  return this.status === 'trialing';
};

schoolSubscriptionSchema.methods.isAboutToExpire = function(daysThreshold = 7) {
  if (!this.isActive()) return false;
  
  const now = new Date();
  const diffTime = this.endDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays <= daysThreshold;
};

schoolSubscriptionSchema.methods.hasTeacherCapacity = function(currentCount) {
  return this.limits.maxTeachers === -1 || currentCount < this.limits.maxTeachers;
};

schoolSubscriptionSchema.methods.hasStudentCapacity = function(currentCount) {
  return this.limits.maxStudents === -1 || currentCount < this.limits.maxStudents;
};

schoolSubscriptionSchema.methods.hasCourseCapacity = function(currentCount) {
  return this.limits.maxCourses === -1 || currentCount < this.limits.maxCourses;
};

schoolSubscriptionSchema.methods.hasStorageCapacity = function(currentUsage, additionalUsage = 0) {
  return this.limits.maxStorage === -1 || (currentUsage + additionalUsage) <= this.limits.maxStorage;
};

schoolSubscriptionSchema.methods.getRemainingTeacherSeats = function() {
  if (this.limits.maxTeachers === -1) return Infinity;
  return Math.max(0, this.limits.maxTeachers - this.usage.currentTeachers);
};

schoolSubscriptionSchema.methods.getRemainingStudentSeats = function() {
  if (this.limits.maxStudents === -1) return Infinity;
  return Math.max(0, this.limits.maxStudents - this.usage.currentStudents);
};

schoolSubscriptionSchema.methods.getRemainingCourseSlots = function() {
  if (this.limits.maxCourses === -1) return Infinity;
  return Math.max(0, this.limits.maxCourses - this.usage.currentCourses);
};

schoolSubscriptionSchema.methods.getRemainingStorage = function() {
  if (this.limits.maxStorage === -1) return Infinity;
  return Math.max(0, this.limits.maxStorage - this.usage.currentStorage);
};

// Pre-save middleware
schoolSubscriptionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('SchoolSubscription', schoolSubscriptionSchema);
