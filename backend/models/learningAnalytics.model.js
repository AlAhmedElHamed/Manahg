const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Learning Analytics Schema
 * Tracks detailed student learning behaviors and patterns for analytics
 */
const LearningAnalyticsSchema = new Schema({
  // Student reference
  studentId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Course reference
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  
  // Enrollment reference
  enrollmentId: {
    type: Schema.Types.ObjectId,
    ref: 'Enrollment'
  },
  
  // Overall engagement metrics
  engagementMetrics: {
    // Time spent in the course (minutes)
    totalTimeSpent: {
      type: Number,
      default: 0
    },
    
    // Last active timestamp
    lastActive: {
      type: Date
    },
    
    // Activity frequency (days active per week)
    activityFrequency: {
      type: Number,
      default: 0
    },
    
    // Consistency score (0-100)
    consistencyScore: {
      type: Number,
      default: 0
    },
    
    // Current streak (consecutive days active)
    currentStreak: {
      type: Number,
      default: 0
    },
    
    // Longest streak
    longestStreak: {
      type: Number,
      default: 0
    }
  },
  
  // Progress metrics
  progressMetrics: {
    // Overall completion percentage
    completionPercentage: {
      type: Number,
      default: 0
    },
    
    // Pace relative to cohort (percentile)
    pacePercentile: {
      type: Number
    },
    
    // Average time to complete lessons (minutes)
    avgLessonCompletionTime: {
      type: Number
    },
    
    // Estimated completion date
    estimatedCompletionDate: {
      type: Date
    },
    
    // Days since last progress
    daysSinceProgress: {
      type: Number,
      default: 0
    }
  },
  
  // Performance metrics
  performanceMetrics: {
    // Average quiz score (percentage)
    avgQuizScore: {
      type: Number
    },
    
    // Average assignment score (percentage)
    avgAssignmentScore: {
      type: Number
    },
    
    // Number of quiz attempts
    quizAttempts: {
      type: Number,
      default: 0
    },
    
    // Number of assignment submissions
    assignmentSubmissions: {
      type: Number,
      default: 0
    },
    
    // Improvement trend (-100 to 100)
    improvementTrend: {
      type: Number
    }
  },
  
  // Interaction metrics
  interactionMetrics: {
    // Discussion posts count
    discussionPosts: {
      type: Number,
      default: 0
    },
    
    // Comments on others' posts
    discussionComments: {
      type: Number,
      default: 0
    },
    
    // Questions asked
    questionsAsked: {
      type: Number,
      default: 0
    },
    
    // Peer interactions count
    peerInteractions: {
      type: Number,
      default: 0
    },
    
    // Instructor interactions count
    instructorInteractions: {
      type: Number,
      default: 0
    }
  },
  
  // Content interaction details (heatmap data)
  contentInteractions: [{
    // Content reference (lesson, quiz, etc.)
    contentId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    
    // Content type
    contentType: {
      type: String,
      enum: ['lesson', 'quiz', 'assignment', 'discussion', 'resource', 'video'],
      required: true
    },
    
    // Number of views/accesses
    viewCount: {
      type: Number,
      default: 1
    },
    
    // Total time spent (minutes)
    timeSpent: {
      type: Number,
      default: 0
    },
    
    // Last accessed timestamp
    lastAccessed: {
      type: Date,
      default: Date.now
    },
    
    // Completion status
    completed: {
      type: Boolean,
      default: false
    },
    
    // For video content
    videoInteractions: {
      // Playback completion percentage
      completionPercentage: {
        type: Number,
        default: 0
      },
      
      // Sections watched multiple times
      replayedSegments: [{
        startTime: Number,
        endTime: Number,
        replayCount: Number
      }],
      
      // Sections skipped
      skippedSegments: [{
        startTime: Number,
        endTime: Number
      }],
      
      // Playback speed changes
      speedChanges: [{
        timestamp: Date,
        speed: Number
      }]
    }
  }],
  
  // Risk assessment
  riskAssessment: {
    // Dropout risk score (0-100)
    dropoutRiskScore: {
      type: Number
    },
    
    // Risk factors identified
    riskFactors: [{
      factor: String,
      severity: {
        type: Number,
        min: 1,
        max: 10
      }
    }],
    
    // Last updated timestamp
    lastUpdated: {
      type: Date
    }
  },
  
  // Learning patterns
  learningPatterns: {
    // Preferred study times
    preferredStudyTimes: [{
      dayOfWeek: Number, // 0-6 (Sunday-Saturday)
      hourOfDay: Number, // 0-23
      frequency: Number
    }],
    
    // Learning style indicators
    learningStyleIndicators: {
      visual: {
        type: Number,
        min: 0,
        max: 100
      },
      auditory: {
        type: Number,
        min: 0,
        max: 100
      },
      reading: {
        type: Number,
        min: 0,
        max: 100
      },
      kinesthetic: {
        type: Number,
        min: 0,
        max: 100
      }
    },
    
    // Content type preferences
    contentPreferences: {
      video: {
        type: Number,
        min: 0,
        max: 100
      },
      text: {
        type: Number,
        min: 0,
        max: 100
      },
      interactive: {
        type: Number,
        min: 0,
        max: 100
      },
      assessment: {
        type: Number,
        min: 0,
        max: 100
      }
    }
  },
  
  // Intervention history
  interventions: [{
    // Intervention type
    type: {
      type: String,
      enum: ['email', 'notification', 'instructor_contact', 'resource_recommendation', 'peer_connection', 'schedule_adjustment'],
      required: true
    },
    
    // Reason for intervention
    reason: {
      type: String,
      required: true
    },
    
    // Timestamp
    timestamp: {
      type: Date,
      default: Date.now
    },
    
    // Response tracking
    response: {
      // Whether student responded
      responded: {
        type: Boolean,
        default: false
      },
      
      // Response timestamp
      respondedAt: {
        type: Date
      },
      
      // Effectiveness rating (1-5)
      effectivenessRating: {
        type: Number,
        min: 1,
        max: 5
      }
    }
  }]
}, {
  timestamps: true
});

// Create compound index for faster queries
LearningAnalyticsSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
LearningAnalyticsSchema.index({ courseId: 1, 'riskAssessment.dropoutRiskScore': -1 });
LearningAnalyticsSchema.index({ courseId: 1, 'progressMetrics.completionPercentage': 1 });

const LearningAnalytics = mongoose.model('LearningAnalytics', LearningAnalyticsSchema);

module.exports = LearningAnalytics;
