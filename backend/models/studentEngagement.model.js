const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const StudentEngagementSchema = new Schema({
  schoolId: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },
  studentId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily'
  },
  metrics: {
    timeSpentMinutes: {
      type: Number,
      default: 0
    },
    sessionsCount: {
      type: Number,
      default: 0
    },
    averageSessionDurationMinutes: {
      type: Number,
      default: 0
    },
    contentInteractions: {
      type: Number,
      default: 0
    },
    completedLessons: {
      type: Number,
      default: 0
    },
    quizAttempts: {
      type: Number,
      default: 0
    },
    assignmentSubmissions: {
      type: Number,
      default: 0
    },
    forumPosts: {
      type: Number,
      default: 0
    },
    forumReplies: {
      type: Number,
      default: 0
    },
    commentsMade: {
      type: Number,
      default: 0
    },
    questionsAsked: {
      type: Number,
      default: 0
    },
    resourcesDownloaded: {
      type: Number,
      default: 0
    },
    videosWatched: {
      type: Number,
      default: 0
    },
    videosCompleted: {
      type: Number,
      default: 0
    },
    averageVideoCompletionRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  engagementScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  engagementLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'very_high'],
    default: 'medium'
  },
  progressPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  activityBreakdown: [{
    activityType: {
      type: String,
      enum: [
        'lesson_view', 
        'quiz_attempt', 
        'assignment', 
        'forum_post', 
        'comment', 
        'resource_download', 
        'video_watch'
      ]
    },
    count: {
      type: Number,
      default: 0
    },
    timeSpentMinutes: {
      type: Number,
      default: 0
    }
  }],
  contentEngagement: [{
    contentId: Schema.Types.ObjectId,
    contentType: {
      type: String,
      enum: ['lesson', 'quiz', 'assignment', 'resource', 'video', 'forum']
    },
    contentTitle: String,
    timeSpentMinutes: {
      type: Number,
      default: 0
    },
    interactionCount: {
      type: Number,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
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
}, { timestamps: true });

// Indexes for efficient querying
StudentEngagementSchema.index({ schoolId: 1, studentId: 1, courseId: 1, date: -1 });
StudentEngagementSchema.index({ engagementScore: -1 });
StudentEngagementSchema.index({ engagementLevel: 1 });
StudentEngagementSchema.index({ lastActivity: -1 });

// Static method to calculate engagement score
StudentEngagementSchema.statics.calculateEngagementScore = function(metrics) {
  // Weights for different engagement factors
  const weights = {
    timeSpent: 0.25,
    sessions: 0.15,
    contentInteractions: 0.15,
    completions: 0.20,
    social: 0.15,
    assessments: 0.10
  };
  
  // Calculate normalized scores (0-100) for each factor
  const timeSpentScore = Math.min(100, (metrics.timeSpentMinutes / 120) * 100); // 2 hours = 100%
  const sessionsScore = Math.min(100, (metrics.sessionsCount / 5) * 100); // 5 sessions = 100%
  const contentScore = Math.min(100, (metrics.contentInteractions / 20) * 100); // 20 interactions = 100%
  const completionsScore = Math.min(100, (metrics.completedLessons / 3) * 100); // 3 completions = 100%
  const socialScore = Math.min(100, ((metrics.forumPosts + metrics.forumReplies + metrics.commentsMade) / 5) * 100); // 5 social actions = 100%
  const assessmentsScore = Math.min(100, ((metrics.quizAttempts + metrics.assignmentSubmissions) / 3) * 100); // 3 assessment actions = 100%
  
  // Calculate weighted score
  const engagementScore = (
    (timeSpentScore * weights.timeSpent) +
    (sessionsScore * weights.sessions) +
    (contentScore * weights.contentInteractions) +
    (completionsScore * weights.completions) +
    (socialScore * weights.social) +
    (assessmentsScore * weights.assessments)
  );
  
  return Math.round(engagementScore);
};

// Method to determine engagement level from score
StudentEngagementSchema.statics.getEngagementLevel = function(score) {
  if (score >= 80) return 'very_high';
  if (score >= 60) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
};

const StudentEngagement = mongoose.model('StudentEngagement', StudentEngagementSchema);

module.exports = StudentEngagement;
