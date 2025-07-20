const mongoose = require('mongoose');
 

const Schema = mongoose.Schema;

/**
 * User Level Schema
 * Tracks user's XP, level, and progression
 */
const UserLevelSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  xp: {
    type: Number,
    default: 0,
    min: 0
  },
  level: {
    type: Number,
    default: 1,
    min: 1
  },
  // XP history for tracking progress over time
  xpHistory: [{
    amount: {
      type: Number,
      required: true
    },
    source: {
      type: String,
      enum: ['course_completion', 'lesson_completion', 'quiz_completion', 'assignment_completion', 
             'discussion_participation', 'streak_bonus', 'achievement_earned', 'challenge_completed', 
             'study_group', 'live_session', 'admin_award', 'other'],
      required: true
    },
    sourceId: {
      type: Schema.Types.ObjectId
    },
    description: {
      type: String
    },
    earnedDate: {
      type: Date,
      default: Date.now
    }
  }],
  // Level up history
  levelHistory: [{
    level: {
      type: Number,
      required: true
    },
    xpRequired: {
      type: Number,
      required: true
    },
    earnedDate: {
      type: Date,
      default: Date.now
    },
    rewards: [{
      type: {
        type: String,
        enum: ['badge', 'certificate', 'feature_unlock', 'discount', 'custom'],
      },
      description: String,
      itemId: Schema.Types.ObjectId
    }]
  }],
  // Current streak data
  streak: {
    current: {
      type: Number,
      default: 0
    },
    longest: {
      type: Number,
      default: 0
    },
    lastActivityDate: {
      type: Date
    }
  },
  // User's rank in global leaderboard (updated periodically)
  globalRank: {
    type: Number
  },
  // Course-specific ranks (updated periodically)
  courseRanks: [{
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course'
    },
    rank: {
      type: Number
    },
    xp: {
      type: Number,
      default: 0
    }
  }],
  // Badges displayed on profile
  displayedBadges: [{
    type: Schema.Types.ObjectId,
    ref: 'Achievement'
  }],
  // User preferences for gamification
  preferences: {
    showLevelOnProfile: {
      type: Boolean,
      default: true
    },
    showXPProgress: {
      type: Boolean,
      default: true
    },
    showOnLeaderboards: {
      type: Boolean,
      default: true
    },
    receiveAchievementNotifications: {
      type: Boolean,
      default: true
    }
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

// Define virtual for XP to next level
UserLevelSchema.virtual('xpToNextLevel').get(function() {
  return calculateXpForLevel(this.level + 1) - this.xp;
});

// Define virtual for progress percentage to next level
UserLevelSchema.virtual('levelProgress').get(function() {
  const currentLevelXp = calculateXpForLevel(this.level);
  const nextLevelXp = calculateXpForLevel(this.level + 1);
  const levelXpRange = nextLevelXp - currentLevelXp;
  const userXpInCurrentLevel = this.xp - currentLevelXp;
  
  return Math.floor((userXpInCurrentLevel / levelXpRange) * 100);
});

// Helper function to calculate XP required for a specific level
// Using a common formula: nextLevel = baseXP * (level ^ growthFactor)
function calculateXpForLevel(level) {
  const baseXP = 100;
  const growthFactor = 1.5;
  
  return Math.floor(baseXP * Math.pow(level, growthFactor));
}

// Add method to add XP and handle level ups
UserLevelSchema.methods.addXP = async function(amount, source, sourceId, description) {
  if (amount <= 0) return;
  
  const oldLevel = this.level;
  
  // Add XP to user
  this.xp += amount;
  
  // Add to XP history
  this.xpHistory.push({
    amount,
    source,
    sourceId,
    description,
    earnedDate: new Date()
  });
  
  // Check if user leveled up
  let newLevel = oldLevel;
  let levelsGained = [];
  
  while (this.xp >= calculateXpForLevel(newLevel)) {
    // Use mock data for development/testing during rebranding
    const levelUpRecord = mockData.userLevel_model_levelUpRecord || {
      level: newLevel,
      earnedDate: new Date(),
      rewards: []
    };
    
    this.levelHistory.push(levelUpRecord);
    levelsGained.push(levelUpRecord);
  }
  
  // Update user level if changed
  if (newLevel > oldLevel) {
    this.level = newLevel;
  }
  
  // Save the changes
  await this.save();
  
  // Return level up information
  return {
    oldLevel,
    newLevel,
    levelsGained,
    xpAdded: amount,
    totalXp: this.xp,
    leveledUp: newLevel > oldLevel
  };
};

// Add method to update streak
UserLevelSchema.methods.updateStreak = async function() {
  const now = new Date();
  const lastActivity = this.streak.lastActivityDate;
  
  if (!lastActivity) {
    // First activity
    this.streak.current = 1;
    this.streak.longest = 1;
    this.streak.lastActivityDate = now;
  } else {
    // Calculate days between last activity and now
    const lastActivityDate = new Date(lastActivity);
    const dayDifference = Math.floor((now - lastActivityDate) / (1000 * 60 * 60 * 24));
    
    if (dayDifference === 0) {
      // Already logged activity today
      return this.streak;
    } else if (dayDifference === 1) {
      // Consecutive day
      this.streak.current += 1;
      
      // Update longest streak if needed
      if (this.streak.current > this.streak.longest) {
        this.streak.longest = this.streak.current;
      }
      
      this.streak.lastActivityDate = now;
    } else {
      // Streak broken
      this.streak.current = 1;
      this.streak.lastActivityDate = now;
    }
  }
  
  await this.save();
  return this.streak;
};

module.exports = mongoose.model('UserLevel', UserLevelSchema);
