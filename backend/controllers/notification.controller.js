/**
 * Notification Controller
 * Enhanced for Phase 2: Communication Tools - Notification System
 * Manages push notifications, in-app notifications, and notification preferences
 */

const User = require('../models/user.model');
const School = require('../models/school.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Notification = require('../models/notification.model');
const AuditLog = require('../models/auditLog.model');
const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
 


// In a production environment, this would be replaced with a real push notification service
// like Firebase Cloud Messaging, OneSignal, etc.
const pushNotificationService = {
  sendToDevice: async (deviceToken, deviceType, payload) => {
    logger.info(`[MOCK] Push notification sent to device ${deviceToken}`, {
      deviceType,
      payload
    });
    return { success: true };
  },
  
  sendToMultipleDevices: async (devices, payload) => {
    logger.info(`[MOCK] Push notification sent to ${devices.length} devices`, {
      payload
    });
    return { success: true, sent: devices.length };
  }
};

/**
 * Send notification to a specific user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.sendUserNotification = async (req, res) => {
  try {
    const { userId, title, message, data = {}, saveToDatabase = true } = req.body;
    
    // Validate request
    if (!userId || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'User ID, title, and message are required'
      });
    }
    
    // Find user and their devices
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if user has devices registered
    if (!user.devices || user.devices.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'User has no registered devices',
        notificationId: saveToDatabase ? await saveNotification(userId, title, message, data) : null
      });
    }
    
    // Check if user has enabled push notifications
    if (user.deviceSettings && user.deviceSettings.pushNotifications === false) {
      return res.status(200).json({
        success: true,
        message: 'User has disabled push notifications',
        notificationId: saveToDatabase ? await saveNotification(userId, title, message, data) : null
      });
    }
    
    const payload = {
      title,
      message,
      data,
      timestamp: new Date().toISOString()
    };
    
    // Send push notification to all user devices
    const result = await pushNotificationService.sendToMultipleDevices(user.devices, payload);
    
    // Save notification to database if requested
    let notificationId = null;
    if (saveToDatabase) {
      notificationId = await saveNotification(userId, title, message, data);
    }
    
    logger.info('Push notification sent to user', {
      module: 'notification',
      function: 'sendUserNotification',
      userId,
      deviceCount: user.devices.length
    });

    return res.status(200).json({
      success: true,
      message: 'Notification sent successfully',
      result,
      notificationId
    });
  } catch (error) {
    logger.error('Error sending user notification', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'sendUserNotification'
    });
    return errorHandler(error, res);
  }
};

/**
 * Send notification to multiple users
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.sendBulkNotifications = async (req, res) => {
  try {
    const { userIds, title, message, data = {}, saveToDatabase = true } = req.body;
    
    // Validate request
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0 || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'User IDs array, title, and message are required'
      });
    }
    
    // Find users with their devices
    const users = await User.find({
      _id: { $in: userIds },
      'devices.0': { $exists: true }, // Only users with at least one device
      'deviceSettings.pushNotifications': { $ne: false } // Only users who haven't disabled notifications
    });
    
    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No eligible users found with registered devices',
        notificationIds: []
      });
    }
    
    const payload = {
      title,
      message,
      data,
      timestamp: new Date().toISOString()
    };
    
    // Process each user
    const results = await Promise.all(users.map(async (user) => {
      try {
        // Send push notification to all user devices
        const result = await pushNotificationService.sendToMultipleDevices(user.devices, payload);
        
        // Save notification to database if requested
        let notificationId = null;
        if (saveToDatabase) {
          notificationId = await saveNotification(user._id, title, message, data);
        }
        
        return {
          userId: user._id,
          success: true,
          deviceCount: user.devices.length,
          notificationId
        };
      } catch (error) {
        return {
          userId: user._id,
          success: false,
          error: error.message
        };
      }
    }));
    
    logger.info('Bulk push notifications sent', {
      module: 'notification',
      function: 'sendBulkNotifications',
      userCount: users.length,
      successCount: results.filter(r => r.success).length
    });

    return res.status(200).json({
      success: true,
      message: 'Bulk notifications processed',
      results
    });
  } catch (error) {
    logger.error('Error sending bulk notifications', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'sendBulkNotifications'
    });
    return errorHandler(error, res);
  }
};

/**
 * Send notification to all users in a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.sendSchoolNotification = async (req, res) => {
  try {
    const { schoolId, roles = ['student', 'teacher', 'school_admin'], title, message, data = {}, saveToDatabase = true } = req.body;
    
    // Validate request
    if (!schoolId || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'School ID, title, and message are required'
      });
    }
    
    // Validate school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }
    
    // Find users in the school with specified roles
    const users = await User.find({
      school: schoolId,
      roles: { $in: roles },
      'devices.0': { $exists: true }, // Only users with at least one device
      'deviceSettings.pushNotifications': { $ne: false } // Only users who haven't disabled notifications
    });
    
    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No eligible users found in the school with registered devices',
        notificationIds: []
      });
    }
    
    const payload = {
      title,
      message,
      data: { ...data, schoolId },
      timestamp: new Date().toISOString()
    };
    
    // Process each user
    const results = await Promise.all(users.map(async (user) => {
      try {
        // Send push notification to all user devices
        const result = await pushNotificationService.sendToMultipleDevices(user.devices, payload);
        
        // Save notification to database if requested
        let notificationId = null;
        if (saveToDatabase) {
          notificationId = await saveNotification(user._id, title, message, { ...data, schoolId });
        }
        
        return {
          userId: user._id,
          success: true,
          deviceCount: user.devices.length,
          notificationId
        };
      } catch (error) {
        return {
          userId: user._id,
          success: false,
          error: error.message
        };
      }
    }));
    
    logger.info('School push notifications sent', {
      module: 'notification',
      function: 'sendSchoolNotification',
      schoolId,
      userCount: users.length,
      successCount: results.filter(r => r.success).length
    });

    return res.status(200).json({
      success: true,
      message: 'School notifications processed',
      userCount: users.length,
      successCount: results.filter(r => r.success).length
    });
  } catch (error) {
    logger.error('Error sending school notifications', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'sendSchoolNotification'
    });
    return errorHandler(error, res);
  }
};

/**
 * Send notification to all users enrolled in a course
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.sendCourseNotification = async (req, res) => {
  try {
    const { courseId, title, message, data = {}, saveToDatabase = true } = req.body;
    
    // Validate request
    if (!courseId || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Course ID, title, and message are required'
      });
    }
    
    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Find enrollments for the course
    const enrollments = await Enrollment.find({ courseId })
      .select('studentId');
    
    if (enrollments.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No enrollments found for the course',
        notificationIds: []
      });
    }
    
    // Extract student IDs
    const studentIds = enrollments.map(enrollment => enrollment.studentId);
    
    // Find users with devices
    const users = await User.find({
      _id: { $in: studentIds },
      'devices.0': { $exists: true }, // Only users with at least one device
      'deviceSettings.pushNotifications': { $ne: false } // Only users who haven't disabled notifications
    });
    
    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No enrolled students found with registered devices',
        notificationIds: []
      });
    }
    
    const payload = {
      title,
      message,
      data: { ...data, courseId },
      timestamp: new Date().toISOString()
    };
    
    // Process each user
    const results = await Promise.all(users.map(async (user) => {
      try {
        // Send push notification to all user devices
        const result = await pushNotificationService.sendToMultipleDevices(user.devices, payload);
        
        // Save notification to database if requested
        let notificationId = null;
        if (saveToDatabase) {
          notificationId = await saveNotification(user._id, title, message, { ...data, courseId });
        }
        
        return {
          userId: user._id,
          success: true,
          deviceCount: user.devices.length,
          notificationId
        };
      } catch (error) {
        return {
          userId: user._id,
          success: false,
          error: error.message
        };
      }
    }));
    
    logger.info('Course push notifications sent', {
      module: 'notification',
      function: 'sendCourseNotification',
      courseId,
      userCount: users.length,
      successCount: results.filter(r => r.success).length
    });

    return res.status(200).json({
      success: true,
      message: 'Course notifications processed',
      userCount: users.length,
      successCount: results.filter(r => r.success).length
    });
  } catch (error) {
    logger.error('Error sending course notifications', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'sendCourseNotification'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get user's notifications (Enhanced for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.userId;
    const {
      page = 1,
      limit = 20,
      type = '',
      unreadOnly = false,
      courseId = ''
    } = req.query;
    
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {
      recipient: userId,
      isDeleted: false
    };

    if (type) filter.type = type;
    if (unreadOnly === 'true') filter.isRead = false;
    if (courseId) filter.course = courseId;

    // Get notifications with pagination
    const [notifications, totalCount, unreadCount] = await Promise.all([
      Notification.find(filter)
        .populate('sender', 'name profilePicture role')
        .populate('course', 'title')
        .populate('relatedEntity.entityId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ recipient: userId, isRead: false, isDeleted: false })
    ]);

    // Process notifications for response
    const processedNotifications = notifications.map(notification => {
      const processed = {
        ...notification,
        timeAgo: getTimeAgo(notification.createdAt),
        actionUrl: generateActionUrl(notification)
      };

      // Remove sensitive data if needed
      if (processed.relatedEntity && processed.relatedEntity.entityId) {
        delete processed.relatedEntity.entityId.__v;
      }

      return processed;
    });
    
    logger.info('User notifications retrieved', {
      module: 'notification',
      function: 'getUserNotifications',
      userId,
      count: notifications.length
    });

    return res.status(200).json({
      success: true,
      data: {
        notifications: processedNotifications,
        unreadCount,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    logger.error('Error retrieving user notifications', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'getUserNotifications'
    });
    return errorHandler(error, res);
  }
};

/**
 * Mark notification as read (Enhanced for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.markNotificationRead = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.userId;
    const { notificationId } = req.params;
    
    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId,
      isDeleted: false
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();

      // Log the action
      await logNotificationAction(userId, notificationId, 'notification_read', {
        notificationType: notification.type
      });
    }
    
    logger.info('Notification marked as read', {
      module: 'notification',
      function: 'markNotificationRead',
      userId,
      notificationId
    });

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    logger.error('Error marking notification as read', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'markNotificationRead'
    });
    return errorHandler(error, res);
  }
};

/**
 * Mark all notifications as read (Enhanced for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.userId;
    const { courseId } = req.body;

    const filter = {
      recipient: userId,
      isRead: false,
      isDeleted: false
    };

    if (courseId) filter.course = courseId;

    const result = await Notification.updateMany(filter, {
      isRead: true,
      readAt: new Date()
    });

    // Log the action
    await logNotificationAction(userId, null, 'notifications_read_all', {
      markedCount: result.modifiedCount,
      courseId: courseId || null
    });
    
    logger.info('All notifications marked as read', {
      module: 'notification',
      function: 'markAllNotificationsRead',
      userId,
      count: result.modifiedCount
    });

    return res.status(200).json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`
    });
  } catch (error) {
    logger.error('Error marking all notifications as read', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'markAllNotificationsRead'
    });
    return errorHandler(error, res);
  }
};

/**
 * Delete a notification (Enhanced for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteNotification = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.userId;
    const { notificationId } = req.params;
    
    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId,
      isDeleted: false
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    notification.isDeleted = true;
    notification.deletedAt = new Date();
    await notification.save();

    // Log the action
    await logNotificationAction(userId, notificationId, 'notification_deleted', {
      notificationType: notification.type
    });
    
    logger.info('Notification deleted', {
      module: 'notification',
      function: 'deleteNotification',
      userId,
      notificationId
    });

    return res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting notification', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'deleteNotification'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get notification preferences (Enhanced for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.userId;

    const user = await User.findById(userId)
      .select('notificationPreferences')
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Default preferences if not set
    const defaultPreferences = {
      email: {
        announcements: true,
        assignments: true,
        grades: true,
        messages: true,
        discussions: true,
        reminders: true
      },
      inApp: {
        announcements: true,
        assignments: true,
        grades: true,
        messages: true,
        discussions: true,
        reminders: true
      },
      push: {
        announcements: false,
        assignments: true,
        grades: true,
        messages: true,
        discussions: false,
        reminders: true
      }
    };

    const preferences = user.notificationPreferences || defaultPreferences;

    return res.status(200).json({
      success: true,
      data: {
        preferences
      }
    });
  } catch (error) {
    logger.error('Error retrieving notification preferences', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'getNotificationPreferences'
    });
    return errorHandler(error, res);
  }
};

/**
 * Update notification preferences (Enhanced for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateNotificationPreferences = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user ? req.user._id : req.userId;
    const { preferences } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.notificationPreferences = preferences;
    await user.save();

    // Log the action
    await logNotificationAction(userId, null, 'preferences_updated', {
      newPreferences: preferences
    });
    
    logger.info('Notification preferences updated', {
      module: 'notification',
      function: 'updateNotificationPreferences',
      userId
    });

    return res.status(200).json({
      success: true,
      message: 'Notification preferences updated successfully',
      data: {
        preferences
      }
    });
  } catch (error) {
    logger.error('Error updating notification preferences', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'updateNotificationPreferences'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get notification statistics (New for Phase 2)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getNotificationStats = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.userId;
    const { courseId } = req.query;

    const filter = {
      recipient: userId,
      isDeleted: false
    };

    if (courseId) filter.course = courseId;

    const [totalCount, unreadCount, typeStats] = await Promise.all([
      Notification.countDocuments(filter),
      Notification.countDocuments({ ...filter, isRead: false }),
      Notification.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            unreadCount: {
              $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] }
            }
          }
        },
        { $sort: { count: -1 } }
      ])
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalCount,
        unreadCount,
        readCount: totalCount - unreadCount,
        typeBreakdown: typeStats
      }
    });
  } catch (error) {
    logger.error('Error retrieving notification statistics', {
      error: error.message,
      stack: error.stack,
      module: 'notification',
      function: 'getNotificationStats'
    });
    return errorHandler(error, res);
  }
};

// Helper Functions

/**
 * Generate time ago string
 */
function getTimeAgo(date) {
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  
  return new Date(date).toLocaleDateString();
}

/**
 * Generate action URL based on notification type
 */
function generateActionUrl(notification) {
  if (notification.actionUrl) return notification.actionUrl;

  const baseUrl = '/dashboard';
  const courseId = notification.course?._id || notification.course;

  switch (notification.type) {
    case 'announcement':
      return courseId ? `${baseUrl}/courses/${courseId}/announcements` : `${baseUrl}/announcements`;
    case 'assignment':
      return courseId ? `${baseUrl}/courses/${courseId}/assignments` : `${baseUrl}/assignments`;
    case 'grade':
      return courseId ? `${baseUrl}/courses/${courseId}/grades` : `${baseUrl}/grades`;
    case 'message':
      return `${baseUrl}/messages`;
    case 'discussion':
      return courseId ? `${baseUrl}/courses/${courseId}/discussions` : `${baseUrl}/discussions`;
    case 'quiz':
      return courseId ? `${baseUrl}/courses/${courseId}/quizzes` : `${baseUrl}/quizzes`;
    case 'course_update':
      return courseId ? `${baseUrl}/courses/${courseId}` : `${baseUrl}/courses`;
    default:
      return baseUrl;
  }
}

/**
 * Log notification-related actions
 */
async function logNotificationAction(userId, notificationId, action, details = {}) {
  try {
    await AuditLog.create({
      user: userId,
      action,
      targetType: 'Notification',
      targetId: notificationId,
      details,
      ipAddress: '127.0.0.1',
      userAgent: 'Notification API'
    });
  } catch (error) {
    logger.error('Error logging notification action', {
      error: error.message
    });
  }
}

/**
 * Helper function to save notification to database
 * @param {String} userId - User ID
 * @param {String} title - Notification title
 * @param {String} message - Notification message
 * @param {Object} data - Additional data
 * @returns {String} Notification ID
 */
async function saveNotification(userId, title, message, data = {}) {
  try {
    const notification = new Notification({
      recipient: userId,
      title,
      message,
      data,
      read: false,
      isRead: false,
      createdAt: new Date()
    });
    
    await notification.save();
    return notification._id;
  } catch (error) {
    logger.error('Error saving notification to database', {
      error: error.message,
      userId
    });
    return null;
  }
}
