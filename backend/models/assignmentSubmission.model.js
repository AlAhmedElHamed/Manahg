/**
 * Assignment Submission Model for Manahg
 * 
 * Represents student submissions for course assignments.
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AssignmentSubmissionSchema = new Schema({
  // Assignment this submission is for
  assignmentId: {
    type: Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  
  // User (student) who submitted this assignment
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Course this submission belongs to
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  
  // Submission content (for text/essay submissions)
  content: {
    type: String
  },
  
  // File submissions
  files: {
    type: [{
      originalName: String,
      fileName: String,
      fileType: String,
      fileSize: Number,
      filePath: String,
      uploadDate: Date
    }],
    default: []
  },
  
  // Quiz/test answers
  answers: {
    type: [{
      questionId: Schema.Types.ObjectId,
      answer: Schema.Types.Mixed,
      isCorrect: Boolean,
      pointsEarned: Number
    }],
    default: []
  },
  
  // Code submission
  code: {
    type: {
      language: String,
      content: String,
      executionResult: String,
      testResults: [{
        testName: String,
        passed: Boolean,
        output: String,
        error: String
      }]
    }
  },
  
  // Submission status
  status: {
    type: String,
    enum: ['draft', 'submitted', 'resubmitted', 'graded', 'returned'],
    default: 'draft'
  },
  
  // Submission attempt number
  attemptNumber: {
    type: Number,
    default: 1,
    min: 1
  },
  
  // Submission grade
  grade: {
    type: {
      score: Number,
      outOf: Number,
      percentage: Number,
      letter: String,
      gradedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      gradedAt: Date,
      comments: String,
      rubricScores: [{
        criteriaId: Schema.Types.ObjectId,
        score: Number,
        comment: String
      }]
    }
  },
  
  // Instructor feedback
  feedback: {
    type: {
      comments: String,
      annotations: [{
        text: String,
        position: Schema.Types.Mixed,
        createdAt: Date
      }],
      files: [{
        originalName: String,
        fileName: String,
        fileType: String,
        fileSize: Number,
        filePath: String,
        uploadDate: Date
      }]
    }
  },
  
  // Whether this submission was late
  isLate: {
    type: Boolean,
    default: false
  },
  
  // Late penalty applied (if any)
  latePenalty: {
    type: Number,
    default: 0
  },
  
  // Plagiarism check results
  plagiarismCheck: {
    type: {
      similarityScore: Number,
      checkedAt: Date,
      reportUrl: String,
      status: {
        type: String,
        enum: ['not_checked', 'checking', 'flagged', 'cleared'],
        default: 'not_checked'
      }
    }
  },
  
  // Timestamps
  submittedAt: {
    type: Date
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
AssignmentSubmissionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Set submittedAt if status is changing to submitted
  if (this.isModified('status') && this.status === 'submitted' && !this.submittedAt) {
    this.submittedAt = Date.now();
  }
  
  next();
});

// Create indexes
AssignmentSubmissionSchema.index({ assignmentId: 1, userId: 1 });
AssignmentSubmissionSchema.index({ courseId: 1, userId: 1 });
AssignmentSubmissionSchema.index({ userId: 1, submittedAt: -1 });
AssignmentSubmissionSchema.index({ assignmentId: 1, status: 1 });

// Check if model already exists to prevent overwrite errors
module.exports = mongoose.models.AssignmentSubmission || mongoose.model('AssignmentSubmission', AssignmentSubmissionSchema);
