const UserLevel = require('../models/userLevel.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');

/**
 * Get user's level information
 */
exports.getUserLevel = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user level
    let userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      // Create new user level if not found
      userLevel = new UserLevel({ userId });
      await userLevel.save();
    }
    
    res.status(200).json(userLevel);
  } catch (error) {
    console.error('Error fetching user level:', error);
    res.status(500).json({ message: 'Failed to fetch user level', error: error.message });
  }
};

/**
 * Get current user's level information
 */
exports.getMyLevel = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user level
    let userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      // Create new user level if not found
      userLevel = new UserLevel({ userId });
      await userLevel.save();
    }
    
    // Calculate additional level information
    const currentLevelXp = calculateXpForLevel(userLevel.level);
    const nextLevelXp = calculateXpForLevel(userLevel.level + 1);
    
    // Format response
    const result = {
      ...userLevel.toObject(),
      currentLevelXp,
      nextLevelXp,
      xpToNextLevel: nextLevelXp - userLevel.xp,
      levelProgress: Math.floor(((userLevel.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100)
    };
    
    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching user level:', error);
    res.status(500).json({ message: 'Failed to fetch user level', error: error.message });
  }
};

/**
 * Add XP to user
 */
exports.addXP = async (req, res) => {
  try {
    const { userId, amount, source, sourceId, description } = req.body;
    
    // Validate input
    if (!userId || !amount || !source) {
      return res.status(400).json({ message: 'User ID, amount, and source are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Find or create user level
    let userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      userLevel = new UserLevel({ userId });
    }
    
    // Add XP
    const result = await userLevel.addXP(amount, source, sourceId, description);
    
    res.status(200).json(result);
  } catch (error) {
    console.error('Error adding XP:', error);
    res.status(500).json({ message: 'Failed to add XP', error: error.message });
  }
};

/**
 * Update user streak
 */
exports.updateStreak = async (req, res) => {
  try {
    const userId = req.body.userId || req.user._id;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Find or create user level
    let userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      userLevel = new UserLevel({ userId });
    }
    
    // Update streak
    const streak = await userLevel.updateStreak();
    
    // Check for streak achievements
    if (streak.current % 7 === 0 || // Weekly streak
        streak.current % 30 === 0 || // Monthly streak
        streak.current === 100) { // 100-day streak
      
      // Award bonus XP
      let bonusXP = 0;
      let description = '';
      
      if (streak.current % 30 === 0) {
        bonusXP = 300;
        description = `${streak.current}-day monthly streak bonus`;
      } else if (streak.current % 7 === 0) {
        bonusXP = 70;
        description = `${streak.current}-day weekly streak bonus`;
      } else if (streak.current === 100) {
        bonusXP = 1000;
        description = '100-day streak achievement bonus';
      }
      
      if (bonusXP > 0) {
        await userLevel.addXP(bonusXP, 'streak_bonus', null, description);
      }
    }
    
    res.status(200).json({
      streak,
      currentStreak: streak.current,
      longestStreak: streak.longest,
      lastActivityDate: streak.lastActivityDate
    });
  } catch (error) {
    console.error('Error updating streak:', error);
    res.status(500).json({ message: 'Failed to update streak', error: error.message });
  }
};

/**
 * Get user's XP history
 */
exports.getXPHistory = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user level
    const userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      return res.status(404).json({ message: 'User level not found' });
    }
    
    // Get XP history
    const xpHistory = userLevel.xpHistory.sort((a, b) => b.earnedDate - a.earnedDate);
    
    res.status(200).json(xpHistory);
  } catch (error) {
    console.error('Error fetching XP history:', error);
    res.status(500).json({ message: 'Failed to fetch XP history', error: error.message });
  }
};

/**
 * Get user's level history
 */
exports.getLevelHistory = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user level
    const userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      return res.status(404).json({ message: 'User level not found' });
    }
    
    // Get level history
    const levelHistory = userLevel.levelHistory.sort((a, b) => b.earnedDate - a.earnedDate);
    
    res.status(200).json(levelHistory);
  } catch (error) {
    console.error('Error fetching level history:', error);
    res.status(500).json({ message: 'Failed to fetch level history', error: error.message });
  }
};

/**
 * Update user level preferences
 */
exports.updatePreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user level
    let userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      userLevel = new UserLevel({ userId });
    }
    
    // Update preferences
    if (req.body.preferences) {
      userLevel.preferences = {
        ...userLevel.preferences,
        ...req.body.preferences
      };
    }
    
    await userLevel.save();
    
    res.status(200).json(userLevel.preferences);
  } catch (error) {
    console.error('Error updating preferences:', error);
    res.status(500).json({ message: 'Failed to update preferences', error: error.message });
  }
};

/**
 * Update displayed badges
 */
exports.updateDisplayedBadges = async (req, res) => {
  try {
    const userId = req.user._id;
    const { badgeIds } = req.body;
    
    // Validate input
    if (!badgeIds || !Array.isArray(badgeIds)) {
      return res.status(400).json({ message: 'Badge IDs array is required' });
    }
    
    // Get user level
    let userLevel = await UserLevel.findOne({ userId });
    
    if (!userLevel) {
      userLevel = new UserLevel({ userId });
    }
    
    // Update displayed badges
    userLevel.displayedBadges = badgeIds;
    await userLevel.save();
    
    res.status(200).json({ displayedBadges: userLevel.displayedBadges });
  } catch (error) {
    console.error('Error updating displayed badges:', error);
    res.status(500).json({ message: 'Failed to update displayed badges', error: error.message });
  }
};

/**
 * Get leaderboard
 */
exports.getLeaderboard = async (req, res) => {
  try {
    const { courseId, limit = 10, skip = 0 } = req.query;
    
    let query = {};
    
    // Course-specific leaderboard
    if (courseId) {
      // Check if course exists
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Get users enrolled in the course
      const enrolledUsers = await User.find({ 
        'enrolledCourses.courseId': courseId 
      }).select('_id');
      
      const enrolledUserIds = enrolledUsers.map(user => user._id);
      
      query = { 
        userId: { $in: enrolledUserIds },
        'preferences.showOnLeaderboards': true
      };
    } else {
      // Global leaderboard
      query = { 'preferences.showOnLeaderboards': true };
    }
    
    // Get leaderboard
    const leaderboard = await UserLevel.find(query)
      .sort({ xp: -1, level: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .populate('userId', 'name email avatar')
      .select('userId xp level streak displayedBadges');
    
    // Get total count
    const totalCount = await UserLevel.countDocuments(query);
    
    // Get current user's rank if authenticated
    let userRank = null;
    
    if (req.user) {
      const userId = req.user._id;
      
      // Find user's XP
      const userLevel = await UserLevel.findOne({ userId });
      
      if (userLevel) {
        // Count users with more XP
        const higherRankedCount = await UserLevel.countDocuments({
          ...query,
          $or: [
            { xp: { $gt: userLevel.xp } },
            { 
              xp: userLevel.xp,
              userId: { $lt: userId }
            }
          ]
        });
        
        userRank = higherRankedCount + 1;
      }
    }
    
    res.status(200).json({
      leaderboard,
      totalCount,
      userRank
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ message: 'Failed to fetch leaderboard', error: error.message });
  }
};

/**
 * Helper function to calculate XP required for a specific level
 * Using a common formula: nextLevel = baseXP * (level ^ growthFactor)
 */
function calculateXpForLevel(level) {
  const baseXP = 100;
  const growthFactor = 1.5;
  
  return Math.floor(baseXP * Math.pow(level, growthFactor));
}
