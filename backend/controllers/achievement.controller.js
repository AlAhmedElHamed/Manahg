const { Achievement, UserAchievement } = require('../models/achievement.model');
const UserLevel = require('../models/userLevel.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up multer storage for badge image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/badges');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'badge-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedFileTypes = /jpeg|jpg|png|gif|svg/;
    const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedFileTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for badge images.'));
    }
  }
}).single('badgeImage');

// Helper function to get file URL
const getFileUrl = (req, filename) => {
  if (!filename) return null;
  return `${req.protocol}://${req.get('host')}/uploads/badges/${filename}`;
};

/**
 * Create a new achievement
 */
exports.createAchievement = async (req, res) => {
  try {
    // Create new achievement
    const achievement = new Achievement({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category || 'learning',
      type: req.body.type || 'platform',
      icon: req.body.icon || 'trophy',
      iconColor: req.body.iconColor || '#ffc107',
      xpReward: req.body.xpReward || 0,
      level: req.body.level || 1,
      requirements: req.body.requirements || {},
      isHidden: req.body.isHidden || false,
      isSecret: req.body.isSecret || false,
      isLimited: req.body.isLimited || false,
      limitedStartDate: req.body.limitedStartDate,
      limitedEndDate: req.body.limitedEndDate
    });
    
    // Add badge image if provided
    if (req.file) {
      achievement.badgeImage = getFileUrl(req, req.file.filename);
    }
    
    await achievement.save();
    
    res.status(201).json(achievement);
  } catch (error) {
    console.error('Error creating achievement:', error);
    res.status(500).json({ message: 'Failed to create achievement', error: error.message });
  }
};

/**
 * Update an achievement
 */
exports.updateAchievement = async (req, res) => {
  try {
    const achievementId = req.params.id;
    
    // Find achievement
    const achievement = await Achievement.findById(achievementId);
    
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    
    // Update fields
    if (req.body.title) achievement.title = req.body.title;
    if (req.body.description) achievement.description = req.body.description;
    if (req.body.category) achievement.category = req.body.category;
    if (req.body.type) achievement.type = req.body.type;
    if (req.body.icon) achievement.icon = req.body.icon;
    if (req.body.iconColor) achievement.iconColor = req.body.iconColor;
    if (req.body.xpReward !== undefined) achievement.xpReward = req.body.xpReward;
    if (req.body.level) achievement.level = req.body.level;
    if (req.body.requirements) achievement.requirements = req.body.requirements;
    if (req.body.isHidden !== undefined) achievement.isHidden = req.body.isHidden;
    if (req.body.isSecret !== undefined) achievement.isSecret = req.body.isSecret;
    if (req.body.isLimited !== undefined) achievement.isLimited = req.body.isLimited;
    if (req.body.limitedStartDate) achievement.limitedStartDate = req.body.limitedStartDate;
    if (req.body.limitedEndDate) achievement.limitedEndDate = req.body.limitedEndDate;
    
    // Update badge image if provided
    if (req.file) {
      achievement.badgeImage = getFileUrl(req, req.file.filename);
    }
    
    await achievement.save();
    
    res.status(200).json(achievement);
  } catch (error) {
    console.error('Error updating achievement:', error);
    res.status(500).json({ message: 'Failed to update achievement', error: error.message });
  }
};

/**
 * Delete an achievement
 */
exports.deleteAchievement = async (req, res) => {
  try {
    const achievementId = req.params.id;
    
    // Delete achievement
    const result = await Achievement.findByIdAndDelete(achievementId);
    
    if (!result) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    
    // Delete all user achievements for this achievement
    await UserAchievement.deleteMany({ achievementId });
    
    res.status(200).json({ message: 'Achievement deleted successfully' });
  } catch (error) {
    console.error('Error deleting achievement:', error);
    res.status(500).json({ message: 'Failed to delete achievement', error: error.message });
  }
};

/**
 * Get all achievements
 */
exports.getAllAchievements = async (req, res) => {
  try {
    // Filter options
    const filter = {};
    
    // Apply filters if provided
    if (req.query.category) filter.category = req.query.category;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.level) filter.level = parseInt(req.query.level);
    
    // Don't show hidden achievements unless specifically requested
    if (req.query.includeHidden !== 'true') {
      filter.isHidden = false;
    }
    
    // Don't show secret achievements unless specifically requested
    if (req.query.includeSecret !== 'true') {
      filter.isSecret = false;
    }
    
    // Get achievements
    const achievements = await Achievement.find(filter).sort({ level: 1, category: 1, title: 1 });
    
    res.status(200).json(achievements);
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({ message: 'Failed to fetch achievements', error: error.message });
  }
};

/**
 * Get a specific achievement
 */
exports.getAchievement = async (req, res) => {
  try {
    const achievementId = req.params.id;
    
    // Get achievement
    const achievement = await Achievement.findById(achievementId);
    
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    
    res.status(200).json(achievement);
  } catch (error) {
    console.error('Error fetching achievement:', error);
    res.status(500).json({ message: 'Failed to fetch achievement', error: error.message });
  }
};

/**
 * Award an achievement to a user
 */
exports.awardAchievement = async (req, res) => {
  try {
    const { userId, achievementId } = req.body;
    
    // Validate input
    if (!userId || !achievementId) {
      return res.status(400).json({ message: 'User ID and Achievement ID are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if achievement exists
    const achievement = await Achievement.findById(achievementId);
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    
    // Check if user already has this achievement
    const existingAchievement = await UserAchievement.findOne({ userId, achievementId });
    
    if (existingAchievement && existingAchievement.isCompleted) {
      return res.status(400).json({ message: 'User already has this achievement' });
    }
    
    // Create or update user achievement
    let userAchievement;
    
    if (existingAchievement) {
      // Update existing achievement
      existingAchievement.isCompleted = true;
      existingAchievement.progress = 100;
      existingAchievement.earnedDate = new Date();
      userAchievement = await existingAchievement.save();
    } else {
      // Create new user achievement
      userAchievement = await UserAchievement.create({
        userId,
        achievementId,
        isCompleted: true,
        progress: 100,
        earnedDate: new Date()
      });
    }
    
    // Award XP if applicable
    if (achievement.xpReward > 0) {
      // Find or create user level record
      let userLevel = await UserLevel.findOne({ userId });
      
      if (!userLevel) {
        userLevel = new UserLevel({ userId });
      }
      
      // Add XP
      await userLevel.addXP(
        achievement.xpReward,
        'achievement_earned',
        achievement._id,
        `Earned the "${achievement.title}" achievement`
      );
    }
    
    res.status(200).json(userAchievement);
  } catch (error) {
    console.error('Error awarding achievement:', error);
    res.status(500).json({ message: 'Failed to award achievement', error: error.message });
  }
};

/**
 * Update user achievement progress
 */
exports.updateAchievementProgress = async (req, res) => {
  try {
    const { userId, achievementId, progress } = req.body;
    
    // Validate input
    if (!userId || !achievementId || progress === undefined) {
      return res.status(400).json({ message: 'User ID, Achievement ID, and progress are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if achievement exists
    const achievement = await Achievement.findById(achievementId);
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    
    // Find or create user achievement
    let userAchievement = await UserAchievement.findOne({ userId, achievementId });
    
    if (!userAchievement) {
      userAchievement = new UserAchievement({
        userId,
        achievementId,
        progress: 0
      });
    }
    
    // Update progress
    userAchievement.progress = Math.min(Math.max(0, progress), 100);
    
    // Check if achievement is completed
    if (userAchievement.progress >= 100 && !userAchievement.isCompleted) {
      userAchievement.isCompleted = true;
      userAchievement.earnedDate = new Date();
      
      // Award XP if applicable
      if (achievement.xpReward > 0) {
        // Find or create user level record
        let userLevel = await UserLevel.findOne({ userId });
        
        if (!userLevel) {
          userLevel = new UserLevel({ userId });
        }
        
        // Add XP
        await userLevel.addXP(
          achievement.xpReward,
          'achievement_earned',
          achievement._id,
          `Earned the "${achievement.title}" achievement`
        );
      }
    }
    
    await userAchievement.save();
    
    res.status(200).json(userAchievement);
  } catch (error) {
    console.error('Error updating achievement progress:', error);
    res.status(500).json({ message: 'Failed to update achievement progress', error: error.message });
  }
};

/**
 * Get user achievements
 */
exports.getUserAchievements = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user achievements
    const userAchievements = await UserAchievement.find({ userId })
      .populate('achievementId')
      .sort({ earnedDate: -1 });
    
    res.status(200).json(userAchievements);
  } catch (error) {
    console.error('Error fetching user achievements:', error);
    res.status(500).json({ message: 'Failed to fetch user achievements', error: error.message });
  }
};

/**
 * Get current user's achievements
 */
exports.getMyAchievements = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user achievements
    const userAchievements = await UserAchievement.find({ userId })
      .populate('achievementId')
      .sort({ earnedDate: -1 });
    
    // Get all achievements for progress tracking
    const allAchievements = await Achievement.find({ 
      isHidden: false,
      $or: [
        { isSecret: false },
        { _id: { $in: userAchievements.map(ua => ua.achievementId._id) } }
      ]
    });
    
    // Format response
    const result = {
      earned: userAchievements.filter(ua => ua.isCompleted).map(ua => ({
        ...ua.achievementId.toObject(),
        progress: ua.progress,
        earnedDate: ua.earnedDate,
        isViewed: ua.isViewed
      })),
      inProgress: userAchievements.filter(ua => !ua.isCompleted && ua.progress > 0).map(ua => ({
        ...ua.achievementId.toObject(),
        progress: ua.progress
      })),
      available: allAchievements.filter(achievement => 
        !userAchievements.some(ua => ua.achievementId._id.equals(achievement._id))
      )
    };
    
    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching user achievements:', error);
    res.status(500).json({ message: 'Failed to fetch user achievements', error: error.message });
  }
};

/**
 * Mark achievement as viewed
 */
exports.markAchievementViewed = async (req, res) => {
  try {
    const userId = req.user._id;
    const achievementId = req.params.achievementId;
    
    // Find user achievement
    const userAchievement = await UserAchievement.findOne({ 
      userId, 
      achievementId,
      isCompleted: true
    });
    
    if (!userAchievement) {
      return res.status(404).json({ message: 'Achievement not found or not earned' });
    }
    
    // Mark as viewed
    userAchievement.isViewed = true;
    await userAchievement.save();
    
    res.status(200).json({ message: 'Achievement marked as viewed' });
  } catch (error) {
    console.error('Error marking achievement as viewed:', error);
    res.status(500).json({ message: 'Failed to mark achievement as viewed', error: error.message });
  }
};

/**
 * Check for achievements that should be awarded based on user activity
 */
exports.checkAchievements = async (req, res) => {
  try {
    const userId = req.body.userId || req.user._id;
    const activityType = req.body.activityType;
    const activityData = req.body.activityData || {};
    
    // Validate input
    if (!userId || !activityType) {
      return res.status(400).json({ message: 'User ID and activity type are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Find achievements that match the activity type
    const achievements = await Achievement.find({
      isHidden: false,
      $or: [
        { 'requirements.courseId': activityData.courseId },
        { type: 'platform' }
      ]
    });
    
    // Get user's existing achievements
    const userAchievements = await UserAchievement.find({ userId });
    
    // Array to store newly earned achievements
    const newlyEarnedAchievements = [];
    const updatedAchievements = [];
    
    // Process each achievement
    for (const achievement of achievements) {
      // Skip if already completed
      const existingAchievement = userAchievements.find(ua => 
        ua.achievementId.equals(achievement._id) && ua.isCompleted
      );
      
      if (existingAchievement) continue;
      
      // Check if achievement should be awarded based on activity
      let shouldAward = false;
      let progress = 0;
      
      switch (activityType) {
        case 'course_completion':
          if (achievement.requirements.courseId && 
              achievement.requirements.courseId.equals(activityData.courseId)) {
            shouldAward = true;
            progress = 100;
          }
          break;
          
        case 'lesson_completion':
          if (achievement.requirements.lessonCount) {
            // Get count of completed lessons
            const completedLessons = activityData.completedLessons || 0;
            progress = Math.min(100, Math.floor((completedLessons / achievement.requirements.lessonCount) * 100));
            shouldAward = progress >= 100;
          }
          break;
          
        case 'quiz_completion':
          if (achievement.requirements.quizScore && activityData.score) {
            progress = Math.min(100, Math.floor((activityData.score / achievement.requirements.quizScore) * 100));
            shouldAward = progress >= 100;
          }
          break;
          
        case 'comment_creation':
          if (achievement.requirements.commentCount) {
            // Get count of comments
            const commentCount = activityData.commentCount || 0;
            progress = Math.min(100, Math.floor((commentCount / achievement.requirements.commentCount) * 100));
            shouldAward = progress >= 100;
          }
          break;
          
        case 'study_group_join':
          if (achievement.requirements.studyGroupCount) {
            // Get count of study groups
            const studyGroupCount = activityData.studyGroupCount || 0;
            progress = Math.min(100, Math.floor((studyGroupCount / achievement.requirements.studyGroupCount) * 100));
            shouldAward = progress >= 100;
          }
          break;
          
        case 'discussion_creation':
          if (achievement.requirements.discussionCount) {
            // Get count of discussions
            const discussionCount = activityData.discussionCount || 0;
            progress = Math.min(100, Math.floor((discussionCount / achievement.requirements.discussionCount) * 100));
            shouldAward = progress >= 100;
          }
          break;
          
        case 'streak_update':
          if (achievement.requirements.streakDays && activityData.streakDays) {
            progress = Math.min(100, Math.floor((activityData.streakDays / achievement.requirements.streakDays) * 100));
            shouldAward = progress >= 100;
          }
          break;
          
        default:
          // Custom or unhandled activity type
          break;
      }
      
      // Update or create user achievement
      if (progress > 0) {
        let userAchievement = userAchievements.find(ua => ua.achievementId.equals(achievement._id));
        
        if (userAchievement) {
          // Update progress if higher
          if (progress > userAchievement.progress) {
            userAchievement.progress = progress;
            
            if (shouldAward && !userAchievement.isCompleted) {
              userAchievement.isCompleted = true;
              userAchievement.earnedDate = new Date();
              newlyEarnedAchievements.push(achievement);
            }
            
            await userAchievement.save();
            updatedAchievements.push(userAchievement);
          }
        } else {
          // Create new user achievement
          userAchievement = new UserAchievement({
            userId,
            achievementId: achievement._id,
            progress,
            isCompleted: shouldAward,
            earnedDate: shouldAward ? new Date() : null
          });
          
          await userAchievement.save();
          updatedAchievements.push(userAchievement);
          
          if (shouldAward) {
            newlyEarnedAchievements.push(achievement);
          }
        }
      }
    }
    
    // Award XP for newly earned achievements
    if (newlyEarnedAchievements.length > 0) {
      // Find or create user level record
      let userLevel = await UserLevel.findOne({ userId });
      
      if (!userLevel) {
        userLevel = new UserLevel({ userId });
      }
      
      // Add XP for each achievement
      for (const achievement of newlyEarnedAchievements) {
        if (achievement.xpReward > 0) {
          await userLevel.addXP(
            achievement.xpReward,
            'achievement_earned',
            achievement._id,
            `Earned the "${achievement.title}" achievement`
          );
        }
      }
    }
    
    res.status(200).json({
      newlyEarnedAchievements,
      updatedAchievements
    });
  } catch (error) {
    console.error('Error checking achievements:', error);
    res.status(500).json({ message: 'Failed to check achievements', error: error.message });
  }
};

// Export multer upload for use in routes
exports.uploadBadgeImage = upload;
