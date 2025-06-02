const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Proctoring Session Schema
 * 
 * Stores information about a proctoring session for a quiz attempt
 */
const proctoringSessionSchema = new Schema({
  attemptId: {
    type: Schema.Types.ObjectId,
    ref: 'QuizAttempt',
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quizId: {
    type: Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  duration: {
    type: Number // in seconds
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'terminated'],
    default: 'active'
  },
  browserInfo: {
    userAgent: String,
    browser: String,
    browserVersion: String,
    os: String,
    osVersion: String
  },
  screenResolution: {
    width: Number,
    height: Number
  },
  deviceType: {
    type: String,
    enum: ['desktop', 'tablet', 'mobile'],
    default: 'desktop'
  },
  ipAddress: String,
  suspiciousActivityCount: {
    type: Number,
    default: 0
  },
  flagged: {
    type: Boolean,
    default: false
  },
  flagReason: String,
  flaggedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  flaggedAt: Date,
  settings: {
    enabled: {
      type: Boolean,
      default: true
    },
    webcamRequired: {
      type: Boolean,
      default: false
    },
    screenSharingRequired: {
      type: Boolean,
      default: false
    },
    browserLockdownRequired: {
      type: Boolean,
      default: false
    },
    suspiciousActivityThreshold: {
      type: Number,
      default: 3
    },
    aiProctoringEnabled: {
      type: Boolean,
      default: false
    },
    manualReviewRequired: {
      type: Boolean,
      default: false
    }
  },
  reviewStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  reviewNotes: String
}, {
  timestamps: true
});

// Create indexes for faster queries
proctoringSessionSchema.index({ attemptId: 1 }, { unique: true });
proctoringSessionSchema.index({ userId: 1 });
proctoringSessionSchema.index({ quizId: 1 });
proctoringSessionSchema.index({ flagged: 1 });
proctoringSessionSchema.index({ status: 1 });

const ProctoringSession = mongoose.model('ProctoringSession', proctoringSessionSchema);

module.exports = ProctoringSession;
