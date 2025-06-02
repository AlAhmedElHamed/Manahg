const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Peer Review Model
 * 
 * Represents peer reviews for assignments and projects
 */
const PeerReviewSchema = new Schema({
  assignmentId: {
    type: Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  submissionId: {
    type: Schema.Types.ObjectId,
    ref: 'AssignmentSubmission',
    required: true
  },
  reviewerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  authorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'disputed', 'resolved'],
    default: 'pending'
  },
  reviewContent: {
    type: String,
    required: false
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: false
  },
  rubricScores: [{
    criteriaId: {
      type: Schema.Types.ObjectId,
      ref: 'RubricCriteria'
    },
    score: {
      type: Number,
      required: true
    },
    feedback: {
      type: String
    }
  }],
  strengths: [String],
  improvements: [String],
  reviewerFeedback: {
    type: String
  },
  authorFeedback: {
    type: String
  },
  instructorNotes: {
    type: String
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  dueDate: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  reviewDuration: {
    type: Number, // Time spent in minutes
    default: 0
  }
}, {
  timestamps: true
});

// Create indexes for better performance
PeerReviewSchema.index({ assignmentId: 1, reviewerId: 1 });
PeerReviewSchema.index({ submissionId: 1 });
PeerReviewSchema.index({ authorId: 1 });
PeerReviewSchema.index({ status: 1 });

module.exports = mongoose.model('PeerReview', PeerReviewSchema);
