const Announcement = require('../models/announcement.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const Notification = require('../models/notification.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Communication Controller
 * Handles instructor communication tools including announcements and messaging
 * Part of Phase 2: Communication Tools
 */
class CommunicationController {

  /**
   * Get all announcements for instructor
   * @route GET /api/instructor/communication/announcements
   */
  async getAnnouncements(req, res) {
    try {
      const {
        courseId,
        page = 1,
        limit = 20,
        status = '',
        priority = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter
      const filter = { instructor: instructorId };
      if (courseId) filter.course = courseId;
      if (status) filter.status = status;
      if (priority) filter.priority = priority;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get announcements with pagination
      const [announcements, totalCount] = await Promise.all([
        Announcement.find(filter)
          .populate('course', 'title enrollmentCount')
          .populate('targetAudience.users', 'name email')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        Announcement.countDocuments(filter)
      ]);

      // Get statistics for each announcement
      const announcementsWithStats = await Promise.all(
        announcements.map(async (announcement) => {
          const stats = await this._getAnnouncementStats(announcement._id);
          return {
            ...announcement.toObject(),
            stats
          };
        })
      );

      res.json({
        success: true,
        data: {
          announcements: announcementsWithStats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error fetching announcements:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch announcements',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get announcement by ID
   * @route GET /api/instructor/communication/announcements/:announcementId
   */
  async getAnnouncementById(req, res) {
    try {
      const { announcementId } = req.params;
      const instructorId = req.user._id;

      const announcement = await Announcement.findOne({
        _id: announcementId,
        instructor: instructorId
      })
        .populate('course', 'title enrollmentCount')
        .populate('targetAudience.users', 'name email avatar')
        .populate('readBy.user', 'name email');

      if (!announcement) {
        return res.status(404).json({
          success: false,
          message: 'Announcement not found'
        });
      }

      // Get detailed statistics
      const stats = await this._getDetailedAnnouncementStats(announcementId);

      res.json({
        success: true,
        data: {
          announcement: {
            ...announcement.toObject(),
            stats
          }
        }
      });

    } catch (error) {
      console.error('Error fetching announcement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch announcement',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create a new announcement
   * @route POST /api/instructor/communication/announcements
   */
  async createAnnouncement(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        title,
        content,
        courseId,
        targetAudience,
        priority = 'normal',
        scheduledFor,
        attachments = [],
        allowComments = true,
        sendEmail = false,
        sendPush = true
      } = req.body;

      const instructorId = req.user._id;

      // Validate course ownership
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Validate target audience
      const validatedAudience = await this._validateTargetAudience(courseId, targetAudience);

      // Create announcement
      const announcement = new Announcement({
        title,
        content,
        instructor: instructorId,
        course: courseId,
        targetAudience: validatedAudience,
        priority,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
        attachments,
        settings: {
          allowComments,
          sendEmail,
          sendPush
        },
        status: scheduledFor && new Date(scheduledFor) > new Date() ? 'scheduled' : 'draft'
      });

      await announcement.save();

      // Populate for response
      await announcement.populate('course', 'title enrollmentCount');
      await announcement.populate('targetAudience.users', 'name email');

      // Log action
      await this._logCommunicationAction(instructorId, announcement._id, 'create_announcement', {
        title,
        courseId,
        targetAudienceType: targetAudience.type,
        priority
      });

      res.status(201).json({
        success: true,
        message: 'Announcement created successfully',
        data: { announcement }
      });

    } catch (error) {
      console.error('Error creating announcement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create announcement',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update an announcement
   * @route PUT /api/instructor/communication/announcements/:announcementId
   */
  async updateAnnouncement(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { announcementId } = req.params;
      const updateData = req.body;
      const instructorId = req.user._id;

      // Find announcement
      const announcement = await Announcement.findOne({
        _id: announcementId,
        instructor: instructorId
      });

      if (!announcement) {
        return res.status(404).json({
          success: false,
          message: 'Announcement not found or access denied'
        });
      }

      // Check if announcement can be updated
      if (announcement.status === 'sent') {
        return res.status(400).json({
          success: false,
          message: 'Cannot update sent announcements'
        });
      }

      // Validate target audience if provided
      if (updateData.targetAudience) {
        updateData.targetAudience = await this._validateTargetAudience(
          announcement.course,
          updateData.targetAudience
        );
      }

      // Update announcement
      Object.assign(announcement, updateData);
      announcement.updatedAt = new Date();

      // Update status based on scheduled time
      if (updateData.scheduledFor) {
        const scheduledDate = new Date(updateData.scheduledFor);
        announcement.status = scheduledDate > new Date() ? 'scheduled' : 'draft';
      }

      await announcement.save();

      // Populate for response
      await announcement.populate('course', 'title enrollmentCount');
      await announcement.populate('targetAudience.users', 'name email');

      // Log action
      await this._logCommunicationAction(instructorId, announcementId, 'update_announcement', {
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Announcement updated successfully',
        data: { announcement }
      });

    } catch (error) {
      console.error('Error updating announcement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update announcement',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Delete an announcement
   * @route DELETE /api/instructor/communication/announcements/:announcementId
   */
  async deleteAnnouncement(req, res) {
    try {
      const { announcementId } = req.params;
      const instructorId = req.user._id;

      // Find announcement
      const announcement = await Announcement.findOne({
        _id: announcementId,
        instructor: instructorId
      });

      if (!announcement) {
        return res.status(404).json({
          success: false,
          message: 'Announcement not found or access denied'
        });
      }

      // Check if announcement can be deleted
      if (announcement.status === 'sent') {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete sent announcements. You can archive them instead.'
        });
      }

      await Announcement.findByIdAndDelete(announcementId);

      // Log action
      await this._logCommunicationAction(instructorId, announcementId, 'delete_announcement', {
        title: announcement.title
      });

      res.json({
        success: true,
        message: 'Announcement deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting announcement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete announcement',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Send announcement immediately
   * @route POST /api/instructor/communication/announcements/:announcementId/send
   */
  async sendAnnouncement(req, res) {
    try {
      const { announcementId } = req.params;
      const instructorId = req.user._id;

      // Find announcement
      const announcement = await Announcement.findOne({
        _id: announcementId,
        instructor: instructorId
      }).populate('course', 'title');

      if (!announcement) {
        return res.status(404).json({
          success: false,
          message: 'Announcement not found or access denied'
        });
      }

      // Check if announcement can be sent
      if (announcement.status === 'sent') {
        return res.status(400).json({
          success: false,
          message: 'Announcement has already been sent'
        });
      }

      // Update announcement status
      announcement.status = 'sent';
      announcement.sentAt = new Date();
      await announcement.save();

      // Send notifications
      await this._sendAnnouncementNotifications(announcementId);

      // Log action
      await this._logCommunicationAction(instructorId, announcementId, 'send_announcement', {
        title: announcement.title,
        recipientCount: announcement.targetAudience.users.length
      });

      res.json({
        success: true,
        message: 'Announcement sent successfully',
        data: {
          sentAt: announcement.sentAt,
          recipientCount: announcement.targetAudience.users.length
        }
      });

    } catch (error) {
      console.error('Error sending announcement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send announcement',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get bulk messaging interface
   * @route GET /api/instructor/communication/bulk-messaging
   */
  async getBulkMessaging(req, res) {
    try {
      const { courseId } = req.query;
      const instructorId = req.user._id;

      // Build filter for instructor's courses
      const courseFilter = { instructor: instructorId };
      if (courseId) courseFilter._id = courseId;

      // Get courses with enrollment data
      const courses = await Course.find(courseFilter)
        .select('title enrollmentCount')
        .populate({
          path: 'enrollments',
          populate: {
            path: 'student',
            select: 'name email avatar lastActive'
          }
        });

      // Get message templates
      const templates = await this._getMessageTemplates(instructorId);

      res.json({
        success: true,
        data: {
          courses,
          templates,
          stats: {
            totalCourses: courses.length,
            totalStudents: courses.reduce((sum, course) => sum + course.enrollmentCount, 0)
          }
        }
      });

    } catch (error) {
      console.error('Error fetching bulk messaging data:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch bulk messaging data',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Send bulk message
   * @route POST /api/instructor/communication/bulk-messaging
   */
  async sendBulkMessage(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        subject,
        message,
        recipients,
        courseId,
        messageType = 'email',
        scheduledFor
      } = req.body;

      const instructorId = req.user._id;

      // Validate course ownership if courseId provided
      if (courseId) {
        const course = await Course.findOne({
          _id: courseId,
          instructor: instructorId
        });

        if (!course) {
          return res.status(404).json({
            success: false,
            message: 'Course not found or access denied'
          });
        }
      }

      // Validate recipients
      const validRecipients = await this._validateBulkMessageRecipients(recipients, courseId, instructorId);

      if (validRecipients.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No valid recipients found'
        });
      }

      // Create bulk message record
      const bulkMessage = {
        subject,
        message,
        instructor: instructorId,
        course: courseId,
        recipients: validRecipients,
        messageType,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
        status: scheduledFor && new Date(scheduledFor) > new Date() ? 'scheduled' : 'sending'
      };

      // Process bulk message (this would typically be handled by a queue)
      const messageResults = await this._processBulkMessage(bulkMessage);

      // Log action
      await this._logCommunicationAction(instructorId, null, 'send_bulk_message', {
        subject,
        recipientCount: validRecipients.length,
        messageType,
        courseId
      });

      res.json({
        success: true,
        message: 'Bulk message sent successfully',
        data: {
          recipientCount: validRecipients.length,
          successCount: messageResults.successCount,
          failureCount: messageResults.failureCount,
          messageId: messageResults.messageId
        }
      });

    } catch (error) {
      console.error('Error sending bulk message:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send bulk message',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Helper methods

  async _getAnnouncementStats(announcementId) {
    try {
      const announcement = await Announcement.findById(announcementId);
      if (!announcement) return null;

      const totalRecipients = announcement.targetAudience.users.length;
      const readCount = announcement.readBy ? announcement.readBy.length : 0;
      const readRate = totalRecipients > 0 ? (readCount / totalRecipients) * 100 : 0;

      return {
        totalRecipients,
        readCount,
        unreadCount: totalRecipients - readCount,
        readRate: Math.round(readRate * 100) / 100
      };
    } catch (error) {
      console.error('Error getting announcement stats:', error);
      return null;
    }
  }

  async _getDetailedAnnouncementStats(announcementId) {
    try {
      const basicStats = await this._getAnnouncementStats(announcementId);
      const readReceipts = await this._getReadReceipts(announcementId);

      return {
        ...basicStats,
        readReceipts
      };
    } catch (error) {
      console.error('Error getting detailed announcement stats:', error);
      return null;
    }
  }

  async _getReadReceipts(announcementId) {
    try {
      const announcement = await Announcement.findById(announcementId)
        .populate('readBy.user', 'name email avatar');

      return announcement.readBy || [];
    } catch (error) {
      console.error('Error getting read receipts:', error);
      return [];
    }
  }

  async _validateTargetAudience(courseId, targetAudience) {
    try {
      const { type, userIds = [], filters = {} } = targetAudience;

      let users = [];

      switch (type) {
        case 'all':
          // Get all enrolled students
          const enrollments = await Enrollment.find({ course: courseId })
            .populate('student', '_id');
          users = enrollments.map(enrollment => enrollment.student._id);
          break;

        case 'specific':
          // Validate specific user IDs
          const validUsers = await User.find({
            _id: { $in: userIds },
            // Ensure users are enrolled in the course
            _id: {
              $in: await Enrollment.find({ course: courseId })
                .distinct('student')
            }
          }).select('_id');
          users = validUsers.map(user => user._id);
          break;

        case 'filtered':
          // Apply filters to get target users
          users = await this._applyAudienceFilters(courseId, filters);
          break;

        default:
          throw new Error('Invalid target audience type');
      }

      return {
        type,
        users,
        filters: type === 'filtered' ? filters : undefined
      };
    } catch (error) {
      console.error('Error validating target audience:', error);
      throw error;
    }
  }

  async _applyAudienceFilters(courseId, filters) {
    try {
      // This is a simplified implementation
      // In a real application, you'd have more sophisticated filtering
      const enrollmentFilter = { course: courseId };

      if (filters.progressRange) {
        // Filter by progress percentage
        enrollmentFilter.progressPercentage = {
          $gte: filters.progressRange.min || 0,
          $lte: filters.progressRange.max || 100
        };
      }

      if (filters.lastActiveRange) {
        // Filter by last active date
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (filters.lastActiveRange.days || 30));
        enrollmentFilter.lastAccessed = { $gte: startDate };
      }

      const enrollments = await Enrollment.find(enrollmentFilter)
        .populate('student', '_id');

      return enrollments.map(enrollment => enrollment.student._id);
    } catch (error) {
      console.error('Error applying audience filters:', error);
      return [];
    }
  }

  async _sendAnnouncementNotifications(announcementId) {
    try {
      const announcement = await Announcement.findById(announcementId)
        .populate('targetAudience.users', 'name email preferences')
        .populate('course', 'title');

      if (!announcement) return;

      // Create notifications for each recipient
      const notifications = announcement.targetAudience.users.map(user => ({
        user: user._id,
        type: 'announcement',
        title: `New announcement: ${announcement.title}`,
        message: announcement.content.substring(0, 200) + '...',
        data: {
          announcementId: announcement._id,
          courseId: announcement.course._id,
          courseName: announcement.course.title
        },
        priority: announcement.priority
      }));

      await Notification.insertMany(notifications);

      // Send email notifications if enabled
      if (announcement.settings.sendEmail) {
        // Email sending logic would go here
        console.log(`Sending email notifications for announcement ${announcementId}`);
      }

      // Send push notifications if enabled
      if (announcement.settings.sendPush) {
        // Push notification logic would go here
        console.log(`Sending push notifications for announcement ${announcementId}`);
      }

    } catch (error) {
      console.error('Error sending announcement notifications:', error);
    }
  }

  async _getMessageTemplates(instructorId) {
    try {
      // This would typically come from a MessageTemplate model
      // For now, return some default templates
      return [
        {
          id: 'welcome',
          name: 'Welcome Message',
          subject: 'Welcome to {{courseName}}!',
          content: 'Welcome to {{courseName}}! I\'m excited to have you in this course...'
        },
        {
          id: 'reminder',
          name: 'Assignment Reminder',
          subject: 'Reminder: {{assignmentName}} due soon',
          content: 'This is a friendly reminder that {{assignmentName}} is due on {{dueDate}}...'
        },
        {
          id: 'encouragement',
          name: 'Encouragement Message',
          subject: 'Keep up the great work!',
          content: 'I wanted to reach out and let you know that you\'re doing great in {{courseName}}...'
        }
      ];
    } catch (error) {
      console.error('Error getting message templates:', error);
      return [];
    }
  }

  async _validateBulkMessageRecipients(recipients, courseId, instructorId) {
    try {
      // Get all students enrolled in instructor's courses
      const courseFilter = { instructor: instructorId };
      if (courseId) courseFilter._id = courseId;

      const enrollments = await Enrollment.find({
        course: { $in: await Course.find(courseFilter).distinct('_id') }
      }).populate('student', '_id email name');

      const validStudentIds = enrollments.map(e => e.student._id.toString());

      // Filter recipients to only include valid students
      return recipients.filter(recipientId => 
        validStudentIds.includes(recipientId.toString())
      );
    } catch (error) {
      console.error('Error validating bulk message recipients:', error);
      return [];
    }
  }

  async _processBulkMessage(bulkMessage) {
    try {
      // This would typically be handled by a message queue
      // For now, simulate the process
      let successCount = 0;
      let failureCount = 0;

      for (const recipientId of bulkMessage.recipients) {
        try {
          // Create individual message/notification
          await Notification.create({
            user: recipientId,
            type: 'bulk_message',
            title: bulkMessage.subject,
            message: bulkMessage.message,
            data: {
              courseId: bulkMessage.course,
              messageType: bulkMessage.messageType
            }
          });
          successCount++;
        } catch (error) {
          console.error(`Failed to send message to ${recipientId}:`, error);
          failureCount++;
        }
      }

      return {
        successCount,
        failureCount,
        messageId: new mongoose.Types.ObjectId().toString()
      };
    } catch (error) {
      console.error('Error processing bulk message:', error);
      throw error;
    }
  }

  async _logCommunicationAction(userId, targetId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action: `communication_${action}`,
        targetType: 'Communication',
        targetId,
        details,
        ipAddress: '127.0.0.1', // This should come from request in real implementation
        userAgent: 'Communication API'
      });
    } catch (error) {
      console.error('Error logging communication action:', error);
    }
  }
}

module.exports = new CommunicationController();