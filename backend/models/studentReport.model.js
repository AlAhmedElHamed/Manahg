const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const StudentReportSchema = new Schema({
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
  reportType: {
    type: String,
    enum: ['progress', 'performance', 'engagement', 'completion', 'comprehensive'],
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
  courses: [{
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course'
    },
    courseTitle: String,
    enrollmentDate: Date,
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
    },
    completionDate: Date,
    timeSpent: {
      type: Number, // in minutes
      default: 0
    },
    lastActivity: Date,
    grades: {
      quizAverage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
      },
      assignmentAverage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
      },
      overallGrade: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
      }
    }
  }],
  metrics: {
    totalCourses: {
      type: Number,
      default: 0
    },
    completedCourses: {
      type: Number,
      default: 0
    },
    averageProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    totalTimeSpent: {
      type: Number, // in minutes
      default: 0
    },
    averageGrade: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    engagementScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    activityTrend: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable', 'variable'],
      default: 'stable'
    }
  },
  recommendations: {
    areas: [{
      area: String,
      description: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    }],
    suggestions: [{
      type: String
    }]
  },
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
StudentReportSchema.index({ schoolId: 1, studentId: 1, reportType: 1, 'dateRange.startDate': 1, 'dateRange.endDate': 1 });
StudentReportSchema.index({ createdAt: -1 });

const StudentReport = mongoose.model('StudentReport', StudentReportSchema);

module.exports = StudentReport;
