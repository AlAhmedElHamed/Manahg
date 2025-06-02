/**
 * Notification Service
 * Handles sending notifications to users through various channels
 */

const User = require('../models/user.model');

/**
 * Notification service for sending various types of notifications
 */
const notificationService = {
  /**
   * Send a notification to a user
   * @param {string} userId - ID of the user to notify
   * @param {Object} notification - Notification data
   * @param {string} notification.title - Notification title
   * @param {string} notification.message - Notification message
   * @param {string} notification.type - Notification type (info, success, warning, error)
   * @param {string} notification.link - Optional link for the notification
   * @returns {Promise<Object>} The created notification
   */
  async sendNotification(userId, notification) {
    try {
      console.log(`Sending notification to user ${userId}:`, notification);
      
      // In a real implementation, this would save to a notifications collection
      // and potentially trigger real-time notifications via WebSockets
      
      return {
        userId,
        ...notification,
        read: false,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  },
  
  /**
   * Send a notification about new content being available
   * @param {string} userId - ID of the user to notify
   * @param {Object} content - Content data
   * @param {string} content.title - Content title
   * @param {string} content.type - Content type (lesson, module, etc.)
   * @param {string} content.courseId - ID of the course
   * @param {string} content.courseName - Name of the course
   * @returns {Promise<Object>} The created notification
   */
  async sendContentAvailableNotification(userId, content) {
    return this.sendNotification(userId, {
      title: 'New Content Available',
      message: `${content.title} is now available in ${content.courseName}`,
      type: 'info',
      link: `/courses/${content.courseId}`,
      metadata: {
        contentType: content.type,
        contentId: content.id
      }
    });
  },
  
  /**
   * Send a notification about upcoming content
   * @param {string} userId - ID of the user to notify
   * @param {Object} content - Content data
   * @param {string} content.title - Content title
   * @param {string} content.type - Content type (lesson, module, etc.)
   * @param {string} content.courseId - ID of the course
   * @param {string} content.courseName - Name of the course
   * @param {Date} releaseDate - When the content will be released
   * @returns {Promise<Object>} The created notification
   */
  async sendUpcomingContentNotification(userId, content, releaseDate) {
    const formattedDate = releaseDate.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    return this.sendNotification(userId, {
      title: 'Upcoming Content',
      message: `${content.title} will be available on ${formattedDate} in ${content.courseName}`,
      type: 'info',
      link: `/courses/${content.courseId}`,
      metadata: {
        contentType: content.type,
        contentId: content.id,
        releaseDate
      }
    });
  }
};

module.exports = notificationService;
