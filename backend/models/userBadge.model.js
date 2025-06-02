const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * UserBadge Model
 * 
 * Represents badges earned by users
 */
const UserBadgeSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  badgeId: {
    type: Schema.Types.ObjectId,
    ref: 'Badge',
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  earnedAt: {
    type: Date,
    default: Date.now
  },
  isDisplayed: {
    type: Boolean,
    default: true
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  relatedItemId: {
    type: Schema.Types.ObjectId
  },
  relatedItemType: {
    type: String,
    enum: ['discussion', 'post', 'peer_review', 'course', 'quiz', 'assignment']
  }
}, {
  timestamps: true
});

// Create indexes for better performance
UserBadgeSchema.index({ userId: 1 });
UserBadgeSchema.index({ badgeId: 1 });
UserBadgeSchema.index({ courseId: 1 });
UserBadgeSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

module.exports = mongoose.model('UserBadge', UserBadgeSchema);
