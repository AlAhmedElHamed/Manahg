const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * UserPoints Model
 * 
 * Tracks points earned by users through various activities
 */
const UserPointsSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  points: {
    type: Number,
    required: true,
    default: 0
  },
  activityType: {
    type: String,
    enum: [
      'discussion_created', 
      'post_created', 
      'post_liked', 
      'answer_marked', 
      'peer_review_completed', 
      'badge_earned', 
      'quiz_completed', 
      'assignment_completed', 
      'course_completed',
      'streak_bonus',
      'instructor_awarded'
    ],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  relatedItemId: {
    type: Schema.Types.ObjectId
  },
  relatedItemType: {
    type: String,
    enum: ['discussion', 'post', 'peer_review', 'badge', 'course', 'quiz', 'assignment']
  },
  isGlobal: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Create indexes for better performance
// Note: No need for a simple userId index since it's covered by the compound index below
UserPointsSchema.index({ courseId: 1 });
UserPointsSchema.index({ activityType: 1 });
UserPointsSchema.index({ userId: 1, courseId: 1 });

module.exports = mongoose.model('UserPoints', UserPointsSchema);
