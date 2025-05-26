const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // School relationship
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    default: null
  },
  // Whether this course is approved by the school
  schoolApproved: {
    type: Boolean,
    default: false
  },
  // School-specific settings
  schoolSettings: {
    isPublic: {
      type: Boolean,
      default: true
    },
    allowEnrollment: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    category: {
      type: String,
      trim: true
    },
    department: {
      type: String,
      trim: true
    }
  },
  modules: [{
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    order: {
      type: Number,
      default: 0
    },
    isPublished: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['draft', 'ready', 'published', 'archived'],
      default: 'draft'
    },
    publishedAt: {
      type: Date
    },
    lastUpdatedAt: {
      type: Date,
      default: Date.now
    },
    completionRequired: {
      type: Boolean,
      default: true
    },
    visibility: {
      type: String,
      enum: ['public', 'enrolled', 'scheduled', 'restricted'],
      default: 'enrolled'
    },
    visibleFrom: {
      type: Date
    },
    visibleUntil: {
      type: Date
    },
    prerequisiteModules: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }],
    lessons: [{
      title: {
        type: String,
        required: true,
        trim: true
      },
      content: {
        type: String
      },
      videoUrl: {
        type: String
      },
      duration: {
        type: Number,
        min: 0
      },
      order: {
        type: Number,
        default: 0
      },
      isPublished: {
        type: Boolean,
        default: false
      },
      status: {
        type: String,
        enum: ['draft', 'ready', 'published', 'archived'],
        default: 'draft'
      },
      completionRequired: {
        type: Boolean,
        default: true
      },
      completionCriteria: {
        type: String,
        enum: ['view', 'quiz', 'assignment', 'none'],
        default: 'view'
      },
      estimatedTime: {
        type: Number,
        min: 0,
        default: 0
      },
      publishedAt: {
        type: Date
      },
      lastUpdatedAt: {
        type: Date,
        default: Date.now
      },
      visibility: {
        type: String,
        enum: ['inherit', 'public', 'enrolled', 'scheduled', 'restricted'],
        default: 'inherit'
      },
      visibleFrom: {
        type: Date
      },
      visibleUntil: {
        type: Date
      },
      prerequisiteLessons: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson'
      }],
      resources: [{
        title: {
          type: String,
          required: true
        },
        type: {
          type: String,
          enum: ['pdf', 'document', 'image', 'link', 'other'],
          default: 'other'
        },
        url: {
          type: String,
          required: true
        },
        description: {
          type: String
        }
      }],
      quizzes: [{
        title: {
          type: String,
          required: true
        },
        questions: [{
          question: {
            type: String,
            required: true
          },
          options: [{
            text: {
              type: String,
              required: true
            },
            isCorrect: {
              type: Boolean,
              default: false
            }
          }],
          explanation: {
            type: String
          }
        }],
        passingScore: {
          type: Number,
          default: 70
        }
      }]
    }]
  }],
  lessons: [{
    title: String,
    content: String,
    videoUrl: String,
    duration: Number,
    order: Number,
    resources: [{
      title: {
        type: String,
        required: true
      },
      type: {
        type: String,
        enum: ['pdf', 'document', 'image', 'link', 'other'],
        default: 'other'
      },
      url: {
        type: String,
        required: true
      },
      description: {
        type: String
      }
    }]
  }],
  category: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String
  },
  published: {
    type: Boolean,
    default: false
  },
  publishedAt: {
    type: Date
  },
  publishStatus: {
    type: String,
    enum: ['draft', 'submitted', 'approved', 'published', 'rejected'],
    default: 'draft'
  },
  publishNotes: {
    type: String
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  isComplete: {
    type: Boolean,
    default: false
  },
  completionRequirements: {
    hasThumbnail: {
      type: Boolean,
      default: false
    },
    hasDescription: {
      type: Boolean,
      default: false
    },
    hasModules: {
      type: Boolean,
      default: false
    },
    minimumModules: {
      type: Number,
      default: 1
    }
  },
  previewEnabled: {
    type: Boolean,
    default: false
  },
  previewExpiration: {
    type: Date
  },
  previewToken: {
    type: String
  },
  previewSettings: {
    allowComments: {
      type: Boolean,
      default: true
    },
    showPricing: {
      type: Boolean,
      default: true
    },
    accessibleLessons: {
      type: Number,
      default: 1
    }
  },
  notifications: [{
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      auto: true
    },
    notificationType: {
      type: String,
      enum: ['content_release', 'module_available', 'lesson_available', 'custom'],
      required: true
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    message: {
      type: String,
      required: true
    },
    scheduledDate: {
      type: Date,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['scheduled', 'sent', 'failed', 'cancelled'],
      default: 'scheduled'
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Course', courseSchema);