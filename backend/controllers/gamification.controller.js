const Badge = require('../models/badge.model');
const UserBadge = require('../models/userBadge.model');
const UserPoints = require('../models/userPoints.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Notification = require('../models/notification.model');

/**
 * Gamification Controller
 * 
 * Handles badge awards, points, and gamification features
 */

/**
 * Get all badges
 */
exports.getAllBadges = async (req, res) => {
  try {
    const badges = await Badge.find({ isHidden: false })
      .populate('createdBy', 'name')
      .sort({ category: 1, name: 1 });
    
    return res.status(200).json(badges);
  } catch (error) {
    console.error('Error getting badges:', error);
    return res.status(500).json({ message: error.message || 'Failed to get badges' });
  }
};

/**
 * Get badges for a course
 */
exports.getCourseBadges = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const badges = await Badge.find({
      $or: [
        { courseId },
        { isGlobal: true }
      ],
      isHidden: false
    })
      .populate('createdBy', 'name')
      .sort({ category: 1, name: 1 });
    
    return res.status(200).json(badges);
  } catch (error) {
    console.error('Error getting course badges:', error);
    return res.status(500).json({ message: error.message || 'Failed to get course badges' });
  }
};

/**
 * Create a new badge
 */
exports.createBadge = async (req, res) => {
  try {
    const { 
      name, description, category, icon, color, 
      pointsAwarded, requirements, isHidden, isGlobal, courseId 
    } = req.body;
    
    // Check if user is authorized (admin or instructor)
    if (!req.user.roles.includes('admin') && !req.user.roles.includes('instructor')) {
      return res.status(403).json({ message: 'You are not authorized to create badges' });
    }
    
    // If badge is course-specific, check if user is instructor of the course
    if (courseId && !isGlobal) {
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      const isInstructor = course.instructorId.toString() === req.user._id.toString();
      const isAdmin = req.user.roles.includes('admin');
      
      if (!isInstructor && !isAdmin) {
        return res.status(403).json({ message: 'You are not authorized to create badges for this course' });
      }
    }
    
    // Create badge
    const badge = new Badge({
      name,
      description,
      category,
      icon,
      color: color || '#007bff',
      pointsAwarded: pointsAwarded || 0,
      requirements,
      isHidden: isHidden || false,
      isGlobal: isGlobal || false,
      courseId: courseId || null,
      createdBy: req.user._id
    });
    
    await badge.save();
    
    return res.status(201).json(badge);
  } catch (error) {
    console.error('Error creating badge:', error);
    return res.status(500).json({ message: error.message || 'Failed to create badge' });
  }
};

/**
 * Award a badge to a user
 */
exports.awardBadge = async (req, res) => {
  try {
    const { badgeId, userId, courseId, relatedItemId, relatedItemType } = req.body;
    
    // Check if user is authorized (admin or instructor)
    if (!req.user.roles.includes('admin') && !req.user.roles.includes('instructor')) {
      return res.status(403).json({ message: 'You are not authorized to award badges' });
    }
    
    // Find badge
    const badge = await Badge.findById(badgeId);
    
    if (!badge) {
      return res.status(404).json({ message: 'Badge not found' });
    }
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user already has this badge
    const existingBadge = await UserBadge.findOne({ userId, badgeId });
    
    if (existingBadge) {
      return res.status(400).json({ message: 'User already has this badge' });
    }
    
    // Award badge
    const userBadge = new UserBadge({
      userId,
      badgeId,
      courseId: courseId || null,
      relatedItemId: relatedItemId || null,
      relatedItemType: relatedItemType || null
    });
    
    await userBadge.save();
    
    // Award points if badge has points
    if (badge.pointsAwarded > 0) {
      const userPoints = new UserPoints({
        userId,
        courseId: courseId || null,
        points: badge.pointsAwarded,
        activityType: 'badge_earned',
        description: `Earned the "${badge.name}" badge`,
        relatedItemId: badge._id,
        relatedItemType: 'badge',
        isGlobal: badge.isGlobal
      });
      
      await userPoints.save();
    }
    
    // Notify user
    const notification = new Notification({
      userId,
      title: 'New Badge Earned',
      message: `You've earned the "${badge.name}" badge!`,
      type: 'badge_earned',
      relatedId: badge._id,
      relatedType: 'badge'
    });
    
    await notification.save();
    
    return res.status(200).json(userBadge);
  } catch (error) {
    console.error('Error awarding badge:', error);
    return res.status(500).json({ message: error.message || 'Failed to award badge' });
  }
};

/**
 * Award points to a user
 */
exports.awardPoints = async (req, res) => {
  try {
    const { 
      userId, courseId, points, activityType, 
      description, relatedItemId, relatedItemType, isGlobal 
    } = req.body;
    
    // Check if user is authorized (admin or instructor)
    if (!req.user.roles.includes('admin') && !req.user.roles.includes('instructor')) {
      return res.status(403).json({ message: 'You are not authorized to award points' });
    }
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Award points
    const userPoints = new UserPoints({
      userId,
      courseId: courseId || null,
      points,
      activityType,
      description,
      relatedItemId: relatedItemId || null,
      relatedItemType: relatedItemType || null,
      isGlobal: isGlobal || false
    });
    
    await userPoints.save();
    
    // Notify user
    const notification = new Notification({
      userId,
      title: 'Points Earned',
      message: `You've earned ${points} points: ${description}`,
      type: 'points_earned',
      relatedId: userPoints._id,
      relatedType: 'points'
    });
    
    await notification.save();
    
    return res.status(200).json(userPoints);
  } catch (error) {
    console.error('Error awarding points:', error);
    return res.status(500).json({ message: error.message || 'Failed to award points' });
  }
};

/**
 * Get user badges
 */
exports.getUserBadges = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user is authorized (self, admin, or instructor)
    const isSelf = userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view badges for this user' });
    }
    
    // Get user badges
    const userBadges = await UserBadge.find({ userId, isDisplayed: true })
      .populate('badgeId')
      .populate('courseId', 'title')
      .sort({ earnedAt: -1 });
    
    return res.status(200).json(userBadges);
  } catch (error) {
    console.error('Error getting user badges:', error);
    return res.status(500).json({ message: error.message || 'Failed to get user badges' });
  }
};

/**
 * Get user points
 */
exports.getUserPoints = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const { courseId } = req.query;
    
    // Check if user is authorized (self, admin, or instructor)
    const isSelf = userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view points for this user' });
    }
    
    // Build query
    const query = { userId };
    
    if (courseId) {
      query.courseId = courseId;
    }
    
    // Get user points
    const userPoints = await UserPoints.find(query)
      .populate('courseId', 'title')
      .sort({ createdAt: -1 });
    
    // Calculate total points
    const totalPoints = userPoints.reduce((total, record) => total + record.points, 0);
    
    // Group points by activity type
    const pointsByActivity = userPoints.reduce((acc, record) => {
      const activityType = record.activityType;
      
      if (!acc[activityType]) {
        acc[activityType] = 0;
      }
      
      acc[activityType] += record.points;
      
      return acc;
    }, {});
    
    // Group points by course
    const pointsByCourse = userPoints.reduce((acc, record) => {
      const courseId = record.courseId ? record.courseId._id.toString() : 'global';
      const courseName = record.courseId ? record.courseId.title : 'Global';
      
      if (!acc[courseId]) {
        acc[courseId] = {
          courseId,
          courseName,
          points: 0
        };
      }
      
      acc[courseId].points += record.points;
      
      return acc;
    }, {});
    
    return res.status(200).json({
      totalPoints,
      pointsByActivity,
      pointsByCourse: Object.values(pointsByCourse),
      pointsHistory: userPoints
    });
  } catch (error) {
    console.error('Error getting user points:', error);
    return res.status(500).json({ message: error.message || 'Failed to get user points' });
  }
};

/**
 * Get leaderboard
 */
exports.getLeaderboard = async (req, res) => {
  try {
    const { courseId, limit = 10 } = req.query;
    
    // Build aggregation pipeline
    const pipeline = [
      {
        $match: courseId ? { courseId: mongoose.Types.ObjectId(courseId) } : {}
      },
      {
        $group: {
          _id: '$userId',
          totalPoints: { $sum: '$points' }
        }
      },
      {
        $sort: { totalPoints: -1 }
      },
      {
        $limit: parseInt(limit)
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          avatar: '$user.avatar',
          totalPoints: 1
        }
      }
    ];
    
    // Execute aggregation
    const leaderboard = await UserPoints.aggregate(pipeline);
    
    return res.status(200).json(leaderboard);
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    return res.status(500).json({ message: error.message || 'Failed to get leaderboard' });
  }
};

/**
 * Check and award badges automatically based on user activity
 * This is an internal function not exposed as an API endpoint
 */
exports.checkAndAwardBadges = async (userId, courseId = null, activityType, relatedItemId = null, relatedItemType = null) => {
  try {
    // Get badges that match the activity type
    const badgeCategory = activityType.split('_')[0]; // e.g., 'discussion_created' -> 'discussion'
    
    const badges = await Badge.find({
      category: badgeCategory,
      $or: [
        { courseId },
        { isGlobal: true }
      ],
      isHidden: false
    });
    
    // Check each badge's requirements
    for (const badge of badges) {
      const requirements = badge.requirements;
      let requirementsMet = true;
      
      // Check if user already has this badge
      const existingBadge = await UserBadge.findOne({ userId, badgeId: badge._id });
      
      if (existingBadge) {
        continue; // Skip if user already has this badge
      }
      
      // Check count-based requirements
      if (requirements.count) {
        const count = await getUserActivityCount(userId, badgeCategory, courseId);
        
        if (count < requirements.count) {
          requirementsMet = false;
        }
      }
      
      // Check streak-based requirements
      if (requirements.streak) {
        const streak = await getUserActivityStreak(userId, badgeCategory, courseId);
        
        if (streak < requirements.streak) {
          requirementsMet = false;
        }
      }
      
      // Award badge if requirements are met
      if (requirementsMet) {
        // Create user badge
        const userBadge = new UserBadge({
          userId,
          badgeId: badge._id,
          courseId,
          relatedItemId,
          relatedItemType
        });
        
        await userBadge.save();
        
        // Award points
        if (badge.pointsAwarded > 0) {
          const userPoints = new UserPoints({
            userId,
            courseId,
            points: badge.pointsAwarded,
            activityType: 'badge_earned',
            description: `Earned the "${badge.name}" badge`,
            relatedItemId: badge._id,
            relatedItemType: 'badge',
            isGlobal: badge.isGlobal
          });
          
          await userPoints.save();
        }
        
        // Notify user
        const notification = new Notification({
          userId,
          title: 'New Badge Earned',
          message: `You've earned the "${badge.name}" badge!`,
          type: 'badge_earned',
          relatedId: badge._id,
          relatedType: 'badge'
        });
        
        await notification.save();
      }
    }
  } catch (error) {
    console.error('Error checking and awarding badges:', error);
  }
};

/**
 * Helper function to get user activity count
 */
const getUserActivityCount = async (userId, category, courseId = null) => {
  try {
    const query = { userId, activityType: { $regex: `^${category}` } };
    
    if (courseId) {
      query.courseId = courseId;
    }
    
    return await UserPoints.countDocuments(query);
  } catch (error) {
    console.error('Error getting user activity count:', error);
    return 0;
  }
};

/**
 * Helper function to get user activity streak
 */
const getUserActivityStreak = async (userId, category, courseId = null) => {
  try {
    const query = { userId, activityType: { $regex: `^${category}` } };
    
    if (courseId) {
      query.courseId = courseId;
    }
    
    const activities = await UserPoints.find(query)
      .sort({ createdAt: -1 });
    
    if (activities.length === 0) {
      return 0;
    }
    
    // Calculate streak
    let streak = 1;
    let currentDate = new Date(activities[0].createdAt).setHours(0, 0, 0, 0);
    
    for (let i = 1; i < activities.length; i++) {
      const activityDate = new Date(activities[i].createdAt).setHours(0, 0, 0, 0);
      const dayDifference = (currentDate - activityDate) / (1000 * 60 * 60 * 24);
      
      if (dayDifference === 1) {
        streak++;
        currentDate = activityDate;
      } else if (dayDifference > 1) {
        break;
      }
    }
    
    return streak;
  } catch (error) {
    console.error('Error getting user activity streak:', error);
    return 0;
  }
};
