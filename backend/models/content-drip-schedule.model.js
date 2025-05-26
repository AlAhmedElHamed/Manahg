const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Content Drip Schedule Model
 * 
 * Defines the schema for content dripping schedules with flexible options
 * for releasing course content gradually over time.
 */
const ContentDripScheduleSchema = new Schema({
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  
  // Global course dripping settings
  enabled: {
    type: Boolean,
    default: false
  },
  
  defaultReleaseType: {
    type: String,
    enum: ['enrollment', 'fixed-date', 'sequential', 'day-of-week', 'completion'],
    default: 'enrollment'
  },
  
  // Default delay for sequential release (in days)
  defaultSequentialDelay: {
    type: Number,
    default: 7,
    min: 1
  },
  
  // Rules for content release
  rules: [{
    // What content this rule applies to (course, module, lesson)
    contentType: {
      type: String,
      enum: ['module', 'lesson'],
      required: true
    },
    
    // ID of the content this rule applies to
    contentId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    
    // Name of the content (for reference)
    contentName: {
      type: String,
      required: true
    },
    
    // Type of release schedule
    releaseType: {
      type: String,
      enum: ['enrollment', 'fixed-date', 'sequential', 'day-of-week', 'completion'],
      required: true
    },
    
    // For fixed-date release
    releaseDate: {
      type: Date
    },
    
    // For sequential release (days after enrollment or previous content)
    daysAfter: {
      type: Number,
      min: 0
    },
    
    // For sequential release based on previous content completion
    previousContent: {
      contentType: {
        type: String,
        enum: ['module', 'lesson']
      },
      contentId: {
        type: Schema.Types.ObjectId
      }
    },
    
    // For day-of-week release
    dayOfWeek: {
      type: Number, // 0 = Sunday, 1 = Monday, etc.
      min: 0,
      max: 6
    },
    
    // For completion-based release
    requiredCompletion: {
      contentType: {
        type: String,
        enum: ['module', 'lesson', 'quiz']
      },
      contentId: {
        type: Schema.Types.ObjectId
      },
      minimumScore: {
        type: Number,
        min: 0,
        max: 100
      }
    },
    
    // Additional conditions
    conditions: {
      // Minimum time spent (in minutes)
      minimumTimeSpent: {
        type: Number,
        min: 0
      },
      
      // Required quiz score
      requiredQuizScore: {
        quizId: {
          type: Schema.Types.ObjectId,
          ref: 'Quiz'
        },
        minimumScore: {
          type: Number,
          min: 0,
          max: 100
        }
      },
      
      // Required assignment submission
      requiredAssignment: {
        assignmentId: {
          type: Schema.Types.ObjectId,
          ref: 'Assignment'
        },
        status: {
          type: String,
          enum: ['submitted', 'approved']
        }
      }
    },
    
    // Release time (for all types)
    releaseTime: {
      type: String, // HH:MM format
      default: '00:00'
    },
    
    // Student timezone handling
    useStudentTimezone: {
      type: Boolean,
      default: false
    },
    
    // Whether to send notification on release
    sendNotification: {
      type: Boolean,
      default: true
    },
    
    // Custom notification message
    notificationMessage: {
      type: String
    },
    
    // Active status
    active: {
      type: Boolean,
      default: true
    },
    
    // Override global settings
    overrideGlobalSettings: {
      type: Boolean,
      default: false
    }
  }],
  
  // Notification templates
  notificationTemplates: {
    default: {
      type: String,
      default: 'New content is now available in your course: {{courseName}}'
    },
    module: {
      type: String,
      default: 'New module "{{moduleName}}" is now available in your course: {{courseName}}'
    },
    lesson: {
      type: String,
      default: 'New lesson "{{lessonName}}" is now available in module "{{moduleName}}" of your course: {{courseName}}'
    }
  },
  
  // Notification channels
  notificationChannels: {
    email: {
      type: Boolean,
      default: true
    },
    inApp: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: false
    },
    push: {
      type: Boolean,
      default: false
    }
  },
  
  // Drip history for audit and troubleshooting
  dripHistory: [{
    contentType: {
      type: String,
      enum: ['module', 'lesson']
    },
    contentId: {
      type: Schema.Types.ObjectId
    },
    contentName: {
      type: String
    },
    releasedAt: {
      type: Date,
      default: Date.now
    },
    releasedTo: [{
      student: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      notificationSent: {
        type: Boolean,
        default: false
      },
      notificationChannels: {
        email: Boolean,
        inApp: Boolean,
        sms: Boolean,
        push: Boolean
      }
    }]
  }],
  
  // Metadata
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
ContentDripScheduleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create a compound index for efficient querying
ContentDripScheduleSchema.index({ course: 1, 'rules.contentType': 1, 'rules.contentId': 1 });

module.exports = mongoose.model('ContentDripSchedule', ContentDripScheduleSchema);
