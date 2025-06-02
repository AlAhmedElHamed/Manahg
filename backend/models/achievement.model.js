const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Achievement Schema
 * Represents an achievement that users can earn
 */
const AchievementSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['learning', 'engagement', 'community', 'milestone', 'skill', 'custom'],
    default: 'learning'
  },
  type: {
    type: String,
    enum: ['course', 'platform', 'community', 'skill'],
    default: 'platform'
  },
  icon: {
    type: String,
    default: 'trophy'
  },
  iconColor: {
    type: String,
    default: '#ffc107' // Bootstrap warning color
  },
  badgeImage: {
    type: String
  },
  xpReward: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1,
    min: 1,
    max: 5
  },
  requirements: {
    // For course completion
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course'
    },
    // For lesson completion
    lessonCount: {
      type: Number
    },
    // For quiz performance
    quizScore: {
      type: Number
    },
    // For engagement metrics
    commentCount: {
      type: Number
    },
    replyCount: {
      type: Number
    },
    // For community participation
    studyGroupCount: {
      type: Number
    },
    discussionCount: {
      type: Number
    },
    // For streak achievements
    streakDays: {
      type: Number
    },
    // For custom achievements
    customRequirement: {
      type: String
    }
  },
  isHidden: {
    type: Boolean,
    default: false
  },
  isSecret: {
    type: Boolean,
    default: false
  },
  isLimited: {
    type: Boolean,
    default: false
  },
  limitedStartDate: {
    type: Date
  },
  limitedEndDate: {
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
}, { timestamps: true });

/**
 * User Achievement Schema
 * Represents an achievement earned by a user
 */
const UserAchievementSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  achievementId: {
    type: Schema.Types.ObjectId,
    ref: 'Achievement',
    required: true
  },
  earnedDate: {
    type: Date,
    default: Date.now
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  isViewed: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Create compound index to ensure a user can only earn an achievement once
UserAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

// Export models
const Achievement = mongoose.model('Achievement', AchievementSchema);
const UserAchievement = mongoose.model('UserAchievement', UserAchievementSchema);

module.exports = {
  Achievement,
  UserAchievement
};
