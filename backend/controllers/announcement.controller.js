const Announcement = require('../models/announcement.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Announcement Controller
 * Handles announcement creation, management, and delivery
 * Part of Phase 2: Communication Tools
 */
class AnnouncementController {

  /**
   * Get all announcements for instructor
   * @route GET /api/instructor/announcements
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
          .populate('course', 'title')
          .populate('targetAudience.users', 'name email')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Announcement.countDocuments(filter)
      ]);

      // Get statistics for each announcement
      const announcementsWithStats = await Promise.all(
        announcements.map(async (announcement) => {
          const stats = await this._getAnnouncementStats(announcement._id);
          return {
            ...announcement,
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
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getAnnouncements:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve announcements',
        error: error.message
      });
    }
  }

  /**
   * Get announcement by ID
   * @route GET /api/instructor/announcements/:announcementId
   */
  async getAnnouncementById(req, res) {
    try {
      const { announcementId } = req.params;
      const instructorId = req.user._id;

      const announcement = await Announcement.findOne({
        _id: announcementId,
        instructor: instructorId
      })
        .populate('course', 'title')
        .populate('targetAudience.users', 'name email profilePicture')
        .lean();

      if (!announcement) {
        return res.status(404).json({
          success: false,
          message: 'Announcement not found or access denied'
        });
      }

      // Get detailed statistics
      const stats = await this._getDetailedAnnouncementStats(announcementId);
      const readReceipts = await this._getReadReceipts(announcementId);

      res.json({
        success: true,
        data: {
          announcement,
          stats,
          readReceipts
        }
      });

    } catch (error) {
      console.error('Error in getAnnouncementById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve announcement',
        error: error.message
      });
    }
  }

  /**
   * Create a new announcement
   * @route POST /api/instructor/announcements
   */
  async createAnnouncement(req, res) {
    try {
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
        priority = 'normal',
        targetAudience = { type: 'all' },
        scheduledFor,
        expiresAt,
        allowComments = true,
        requireAcknowledgment = false,
        attachments = [],
        tags = []
      } = req.body;

      const instructorId = req.user._id;

      // Verify course ownership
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
      if (!validatedAudience.isValid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid target audience',
          details: validatedAudience.errors
        });
      }

      // Create announcement
      const announcement = new Announcement({
        title,
        content,
        course: courseId,
        instructor: instructorId,
        priority,
        targetAudience: validatedAudience.audience,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        allowComments,
        requireAcknowledgment,
        attachments,
        tags,
        status: scheduledFor && new Date(scheduledFor) > new Date() ? 'scheduled' : 'published',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await announcement.save();

      // If immediate publication, send notifications
      if (announcement.status === 'published') {
        await this._sendAnnouncementNotifications(announcement._id);
      }

      // Log announcement creation
      await this._logAnnouncementAction(instructorId, announcement._id, 'announcement_created', {
        title: announcement.title,
        courseId,
        priority: announcement.priority,
        targetAudienceType: targetAudience.type
      });

      res.status(201).json({
        success: true,
        message: 'Announcement created successfully',
        data: {
          announcementId: announcement._id,
          title: announcement.title,
          status: announcement.status,
          scheduledFor: announcement.scheduledFor
        }
      });

    } catch (error) {
      console.error('Error in createAnnouncement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create announcement',
        error: error.message
      });
    }
  }

  /**
   * Update an announcement
   * @route PUT /api/instructor/announcements/:announcementId
   */
  async updateAnnouncement(req, res) {
    try {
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
      if (announcement.status === 'sent' && updateData.content) {
        return res.status(403).json({
          success: false,
          message: 'Cannot modify content of sent announcements'
        });
      }

      // Validate target audience if provided
      if (updateData.targetAudience) {
        const validatedAudience = await this._validateTargetAudience(
          announcement.course,
          updateData.targetAudience
        );
        if (!validatedAudience.isValid) {
          return res.status(400).json({
            success: false,
            message: 'Invalid target audience',
            details: validatedAudience.errors
          });
        }
        updateData.targetAudience = validatedAudience.audience;
      }

      // Update announcement
      Object.assign(announcement, updateData);
      announcement.updatedAt = new Date();
      
      // Update status based on scheduled time
      if (announcement.scheduledFor && announcement.scheduledFor > new Date()) {
        announcement.status = 'scheduled';
      } else if (announcement.status === 'scheduled') {
        announcement.status = 'published';
      }

      await announcement.save();

      // Send notifications if newly published
      if (announcement.status === 'published' && updateData.scheduledFor) {
        await this._sendAnnouncementNotifications(announcement._id);
      }

      // Log announcement update
      await this._logAnnouncementAction(instructorId, announcement._id, 'announcement_updated', {
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Announcement updated successfully',
        data: {
          announcementId: announcement._id,
          status: announcement.status,
          updatedAt: announcement.updatedAt
        }
      });

    } catch (error) {
      console.error('Error in updateAnnouncement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update announcement',
        error: error.message
      });
    }
  }

  /**
   * Delete an announcement
   * @route DELETE /api/instructor/announcements/:announcementId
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
        return res.status(403).json({
          success: false,
          message: 'Cannot delete sent announcements'
        });
      }

      // Delete announcement
      await Announcement.findByIdAndDelete(announcementId);

      // Log announcement deletion
      await this._logAnnouncementAction(instructorId, announcementId, 'announcement_deleted', {
        title: announcement.title
      });

      res.json({
        success: true,
        message: 'Announcement deleted successfully'
      });

    } catch (error) {
      console.error('Error in deleteAnnouncement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete announcement',
        error: error.message
      });
    }
  }

  /**
   * Send announcement immediately
   * @route POST /api/instructor/announcements/:announcementId/send
   */
  async sendAnnouncement(req, res) {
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

      if (announcement.status === 'sent') {
        return res.status(400).json({
          success: false,
          message: 'Announcement has already been sent'
        });
      }

      // Send announcement
      const result = await this._sendAnnouncementNotifications(announcementId);
      
      // Update announcement status
      announcement.status = 'sent';
      announcement.sentAt = new Date();
      announcement.updatedAt = new Date();
      await announcement.save();

      // Log announcement sending
      await this._logAnnouncementAction(instructorId, announcement._id, 'announcement_sent', {
        title: announcement.title,
        recipientCount: result.recipientCount
      });

      res.json({
        success: true,
        message: 'Announcement sent successfully',
        data: {
          announcementId: announcement._id,
          status: announcement.status,
          sentAt: announcement.sentAt,
          recipientCount: result.recipientCount
        }
      });

    } catch (error) {
      console.error('Error in sendAnnouncement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send announcement',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Get announcement statistics
   */
  async _getAnnouncementStats(announcementId) {
    try {
      // This would integrate with a notification/read receipt system
      // For now, returning basic stats
      return {
        totalRecipients: 0,
        readCount: 0,
        acknowledgedCount: 0,
        commentCount: 0
      };
    } catch (error) {
      console.error('Error getting announcement stats:', error);
      return {
        totalRecipients: 0,
        readCount: 0,
        acknowledgedCount: 0,
        commentCount: 0
      };
    }
  }

  /**
   * Get detailed announcement statistics
   */
  async _getDetailedAnnouncementStats(announcementId) {
    try {
      const basicStats = await this._getAnnouncementStats(announcementId);
      
      // Additional detailed stats would go here
      return {
        ...basicStats,
        readRate: basicStats.totalRecipients > 0 ? 
          (basicStats.readCount / basicStats.totalRecipients * 100).toFixed(2) : 0,
        acknowledgmentRate: basicStats.totalRecipients > 0 ? 
          (basicStats.acknowledgedCount / basicStats.totalRecipients * 100).toFixed(2) : 0
      };
    } catch (error) {
      console.error('Error getting detailed announcement stats:', error);
      return this._getAnnouncementStats(announcementId);
    }
  }

  /**
   * Get read receipts
   */
  async _getReadReceipts(announcementId) {
    try {
      // This would integrate with a read receipt tracking system
      return [];
    } catch (error) {
      console.error('Error getting read receipts:', error);
      return [];
    }
  }

  /**
   * Validate target audience
   */
  async _validateTargetAudience(courseId, targetAudience) {
    try {
      const { type, users = [], groups = [] } = targetAudience;
      
      if (!['all', 'specific_users', 'groups'].includes(type)) {
        return {
          isValid: false,
          errors: ['Invalid audience type']
        };
      }

      if (type === 'all') {
        return {
          isValid: true,
          audience: { type: 'all' }
        };
      }

      if (type === 'specific_users') {
        // Validate that users are enrolled in the course
        const enrolledUsers = await Enrollment.find({
          course: courseId,
          student: { $in: users },
          status: 'active'
        }).select('student');

        const validUsers = enrolledUsers.map(e => e.student.toString());
        const invalidUsers = users.filter(u => !validUsers.includes(u.toString()));

        if (invalidUsers.length > 0) {
          return {
            isValid: false,
            errors: [`Invalid users: ${invalidUsers.join(', ')}`]
          };
        }

        return {
          isValid: true,
          audience: { type: 'specific_users', users: validUsers }
        };
      }

      if (type === 'groups') {
        // Validate groups (this would depend on your group system)
        return {
          isValid: true,
          audience: { type: 'groups', groups }
        };
      }

      return {
        isValid: false,
        errors: ['Unknown audience type']
      };
    } catch (error) {
      console.error('Error validating target audience:', error);
      return {
        isValid: false,
        errors: ['Failed to validate audience']
      };
    }
  }

  /**
   * Send announcement notifications
   */
  async _sendAnnouncementNotifications(announcementId) {
    try {
      // This would integrate with your notification system
      // For now, just returning a mock result
      return {
        success: true,
        recipientCount: 0
      };
    } catch (error) {
      console.error('Error sending announcement notifications:', error);
      throw error;
    }
  }

  /**
   * Log announcement-related actions
   */
  async _logAnnouncementAction(userId, announcementId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'Announcement',
        targetId: announcementId,
        details,
        ipAddress: '127.0.0.1',
        userAgent: 'Announcement API'
      });
    } catch (error) {
      console.error('Error logging announcement action:', error);
    }
  }
}

module.exports = new AnnouncementController();