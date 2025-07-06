const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CourseReportSchema = new Schema({
  schoolId: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  reportType: {
    type: String,
    enum: ['performance', 'engagement', 'completion', 'revenue', 'comprehensive'],
    required: true
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'],
    default: 'monthly'
  },
  dateRange: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    }
  },
  enrollmentMetrics: {
    totalEnrollments: {
      type: Number,
      default: 0
    },
    newEnrollments: {
      type: Number,
      default: 0
    },
    enrollmentTrend: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable', 'variable'],
      default: 'stable'
    },
    enrollmentByDay: [{
      date: Date,
      count: Number
    }]
  },
  completionMetrics: {
    totalStudents: {
      type: Number,
      default: 0
    },
    completedStudents: {
      type: Number,
      default: 0
    },
    completionRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    averageCompletionTime: {
      type: Number, // in days
      default: 0
    },
    moduleCompletionRates: [{
      moduleId: {
        type: Schema.Types.ObjectId,
        ref: 'Module'
      },
      moduleTitle: String,
      completionRate: Number
    }]
  },
  engagementMetrics: {
    averageTimeSpent: {
      type: Number, // in minutes
      default: 0
    },
    averageSessionsPerStudent: {
      type: Number,
      default: 0
    },
    contentEngagement: [{
      lessonId: {
        type: Schema.Types.ObjectId,
        ref: 'Lesson'
      },
      lessonTitle: String,
      viewCount: Number,
      completionRate: Number,
      averageTimeSpent: Number
    }],
    engagementTrend: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable', 'variable'],
      default: 'stable'
    }
  },
  performanceMetrics: {
    quizAttempts: {
      type: Number,
      default: 0
    },
    averageQuizScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    quizPerformance: [{
      quizId: {
        type: Schema.Types.ObjectId,
        ref: 'Quiz'
      },
      quizTitle: String,
      attempts: Number,
      averageScore: Number,
      passingRate: Number
    }],
    assignmentSubmissions: {
      type: Number,
      default: 0
    },
    averageAssignmentScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  revenueMetrics: {
    totalRevenue: {
      type: Number,
      default: 0
    },
    averageRevenuePerStudent: {
      type: Number,
      default: 0
    },
    revenueByDay: [{
      date: Date,
      amount: Number
    }],
    revenueTrend: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable', 'variable'],
      default: 'stable'
    }
  },
  studentSegmentation: {
    highEngagement: {
      count: Number,
      percentage: Number
    },
    mediumEngagement: {
      count: Number,
      percentage: Number
    },
    lowEngagement: {
      count: Number,
      percentage: Number
    },
    atRiskStudents: {
      count: Number,
      percentage: Number
    }
  },
  insights: [{
    category: String,
    title: String,
    description: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'positive']
    }
  }],
  recommendations: [{
    area: String,
    suggestion: String,
    impact: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  }],
  generatedBy: {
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
}, { timestamps: true });

// Indexes for efficient querying
CourseReportSchema.index({ schoolId: 1, courseId: 1, reportType: 1, 'dateRange.startDate': 1, 'dateRange.endDate': 1 });
CourseReportSchema.index({ createdAt: -1 });

const CourseReport = mongoose.model('CourseReport', CourseReportSchema);

module.exports = CourseReport;
