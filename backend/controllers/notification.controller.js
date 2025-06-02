/**
 * Notification Controller
 * Manages push notifications and notification preferences
 */

const User = require('../models/user.model');
const School = require('../models/school.model');
const Course = require('../models/course.model');
const Notification = require('../models/notification.model');
const mongoose = require('mongoose');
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
    
    // Prepare notification payload
    const payload = {
      notification: {
        title,
        body: message
      },
      data: {
        ...data,
        timestamp: new Date().toISOString()
      }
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
    
    // Prepare notification payload
    const payload = {
      notification: {
        title,
        body: message
      },
      data: {
        ...data,
        timestamp: new Date().toISOString()
      }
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
    
    // Prepare notification payload
    const payload = {
      notification: {
        title,
        body: message
      },
      data: {
        ...data,
        schoolId,
        timestamp: new Date().toISOString()
      }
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
    
    // Prepare notification payload
    const payload = {
      notification: {
        title,
        body: message
      },
      data: {
        ...data,
        courseId,
        timestamp: new Date().toISOString()
      }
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
 * Get user's notifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.userId;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    
    // Build query
    const query = { recipient: userId };
    
    if (unreadOnly === 'true') {
      query.read = false;
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with pagination
    const [notifications, totalNotifications] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      
      Notification.countDocuments(query)
    ]);
    
    logger.info('User notifications retrieved', {
      module: 'notification',
      function: 'getUserNotifications',
      userId,
      count: notifications.length
    });

    return res.status(200).json({
      success: true,
      pagination: {
        total: totalNotifications,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalNotifications / parseInt(limit))
      },
      notifications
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
 * Mark notification as read
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.markNotificationRead = async (req, res) => {
  try {
    const userId = req.userId;
    const { notificationId } = req.params;
    
    // Find notification
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }
    
    // Check if user is the recipient
    if (notification.recipient.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this notification'
      });
    }
    
    // Update notification
    notification.read = true;
    notification.readAt = new Date();
    await notification.save();
    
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
 * Mark all notifications as read
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.userId;
    
    // Update all unread notifications for the user
    const result = await Notification.updateMany(
      { recipient: userId, read: false },
      { read: true, readAt: new Date() }
    );
    
    logger.info('All notifications marked as read', {
      module: 'notification',
      function: 'markAllNotificationsRead',
      userId,
      count: result.nModified
    });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      count: result.nModified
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
 * Delete a notification
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteNotification = async (req, res) => {
  try {
    const userId = req.userId;
    const { notificationId } = req.params;
    
    // Find notification
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }
    
    // Check if user is the recipient
    if (notification.recipient.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this notification'
      });
    }
    
    // Delete notification
    await notification.remove();
    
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
 * Update notification preferences
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateNotificationPreferences = async (req, res) => {
  try {
    const userId = req.userId;
    const { preferences } = req.body;
    
    // Validate request
    if (!preferences) {
      return res.status(400).json({
        success: false,
        message: 'Notification preferences are required'
      });
    }
    
    // Update user notification preferences
    const user = await User.findByIdAndUpdate(
      userId,
      { 'notificationPreferences': preferences },
      { new: true }
    );
    
    logger.info('Notification preferences updated', {
      module: 'notification',
      function: 'updateNotificationPreferences',
      userId
    });

    return res.status(200).json({
      success: true,
      message: 'Notification preferences updated successfully',
      preferences: user.notificationPreferences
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
