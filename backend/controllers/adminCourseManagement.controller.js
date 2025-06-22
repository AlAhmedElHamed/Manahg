const Course = require('../models/course.model');
const User = require('../models/user.model');
const Category = require('../models/category.model');
const AuditLog = require('../models/auditLog.model');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');

/**
 * Admin Course Management Controller
 * Implements missing admin APIs for course management
 */
class AdminCourseManagementController {

  /**
   * Bulk course operations
   * @route POST /api/admin/courses/bulk-operations
   */
  async bulkCourseOperations(req, res) {
    try {
      const { action, courseIds, data = {} } = req.body;
      const adminId = req.user._id;

      if (!action || !courseIds || !Array.isArray(courseIds)) {
        return res.status(400).json({
          success: false,
          message: 'Action and courseIds array are required'
        });
      }

      const results = {
        success: [],
        failed: [],
        total: courseIds.length
      };

      for (const courseId of courseIds) {
        try {
          let result;
          switch (action) {
            case 'publish':
              result = await Course.findByIdAndUpdate(courseId, { 
                status: 'published',
                publishedAt: new Date()
              }, { new: true });
              break;
            case 'unpublish':
              result = await Course.findByIdAndUpdate(courseId, { 
                status: 'draft'
              }, { new: true });
              break;
            case 'archive':
              result = await Course.findByIdAndUpdate(courseId, { 
                status: 'archived',
                archivedAt: new Date()
              }, { new: true });
              break;
            case 'delete':
              result = await Course.findByIdAndUpdate(courseId, { 
                status: 'deleted',
                deletedAt: new Date(),
                deletedBy: adminId
              }, { new: true });
              break;
            case 'updateCategory':
              if (!data.categoryId) throw new Error('Category ID is required');
              result = await Course.findByIdAndUpdate(courseId, { 
                category: data.categoryId 
              }, { new: true });
              break;
            case 'updatePrice':
              if (data.price === undefined) throw new Error('Price is required');
              result = await Course.findByIdAndUpdate(courseId, { 
                price: data.price 
              }, { new: true });
              break;
            case 'feature':
              result = await Course.findByIdAndUpdate(courseId, { 
                isFeatured: true 
              }, { new: true });
              break;
            case 'unfeature':
              result = await Course.findByIdAndUpdate(courseId, { 
                isFeatured: false 
              }, { new: true });
              break;
            default:
              throw new Error(`Unknown action: ${action}`);
          }

          if (result) {
            results.success.push({ courseId, result });
            
            // Log the action
            await AuditLog.create({
              userId: adminId,
              action: `BULK_COURSE_${action.toUpperCase()}`,
              resource: 'Course',
              resourceId: courseId,
              details: { bulkAction: true, ...data }
            });
          } else {
            results.failed.push({ courseId, error: 'Course not found' });
          }
        } catch (error) {
          results.failed.push({ courseId, error: error.message });
        }
      }

      res.json({
        success: true,
        message: `Bulk ${action} completed`,
        data: results
      });
    } catch (error) {
      console.error('Error in bulk course operations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to perform bulk course operations',
        error: error.message
      });
    }
  }

  /**
   * Get course approval queue
   * @route GET /api/admin/courses/approval-queue
   */
  async getCourseApprovalQueue(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status = 'pending_approval',
        sortBy = 'submittedAt',
        sortOrder = 'desc'
      } = req.query;

      const filter = { status };
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [courses, totalCount] = await Promise.all([
        Course.find(filter)
          .populate('instructor', 'name email')
          .populate('category', 'name')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Course.countDocuments(filter)
      ]);

      // Add approval metadata
      const enhancedCourses = courses.map(course => ({
        ...course,
        approvalMetadata: {
          submittedAt: course.submittedAt || course.createdAt,
          waitingTime: Date.now() - (course.submittedAt || course.createdAt),
          priority: this._calculateApprovalPriority(course)
        }
      }));

      res.json({
        success: true,
        data: {
          courses: enhancedCourses,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / parseInt(limit)),
            totalCourses: totalCount,
            hasNext: skip + parseInt(limit) < totalCount,
            hasPrev: parseInt(page) > 1
          },
          stats: {
            pending: await Course.countDocuments({ status: 'pending_approval' }),
            approved: await Course.countDocuments({ status: 'published' }),
            rejected: await Course.countDocuments({ status: 'rejected' })
          }
        }
      });
    } catch (error) {
      console.error('Error getting course approval queue:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course approval queue',
        error: error.message
      });
    }
  }

  /**
   * Approve or reject course
   * @route POST /api/admin/courses/approval-queue/:courseId/review
   */
  async reviewCourse(req, res) {
    try {
      const { courseId } = req.params;
      const { action, feedback, changes } = req.body;
      const adminId = req.user._id;

      if (!['approve', 'reject', 'request_changes'].includes(action)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid action. Must be approve, reject, or request_changes'
        });
      }

      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }

      let updateData = {
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewFeedback: feedback
      };

      switch (action) {
        case 'approve':
          updateData.status = 'published';
          updateData.publishedAt = new Date();
          break;
        case 'reject':
          updateData.status = 'rejected';
          break;
        case 'request_changes':
          updateData.status = 'changes_requested';
          updateData.requestedChanges = changes;
          break;
      }

      const updatedCourse = await Course.findByIdAndUpdate(
        courseId,
        updateData,
        { new: true }
      ).populate('instructor', 'name email');

      // Log the review action
      await AuditLog.create({
        userId: adminId,
        action: `COURSE_${action.toUpperCase()}`,
        resource: 'Course',
        resourceId: courseId,
        details: { feedback, changes }
      });

      res.json({
        success: true,
        message: `Course ${action}d successfully`,
        data: updatedCourse
      });
    } catch (error) {
      console.error('Error reviewing course:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to review course',
        error: error.message
      });
    }
  }

  /**
   * Get hierarchical category tree
   * @route GET /api/admin/courses/categories/tree
   */
  async getCategoryTree(req, res) {
    try {
      const { includeStats = false } = req.query;

      // Get all categories
      const categories = await Category.find({})
        .sort({ order: 1, name: 1 })
        .lean();

      // Build hierarchical tree
      const categoryTree = this._buildCategoryTree(categories);

      // Add statistics if requested
      if (includeStats === 'true') {
        await this._addCategoryStats(categoryTree);
      }

      res.json({
        success: true,
        data: {
          categories: categoryTree,
          totalCategories: categories.length
        }
      });
    } catch (error) {
      console.error('Error getting category tree:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve category tree',
        error: error.message
      });
    }
  }

  /**
   * Create new category
   * @route POST /api/admin/courses/categories/tree
   */
  async createCategory(req, res) {
    try {
      const { name, description, parentId, order, isActive = true } = req.body;
      const adminId = req.user._id;

      const categoryData = {
        name,
        description,
        parentId: parentId || null,
        order: order || 0,
        isActive,
        createdBy: adminId
      };

      const category = await Category.create(categoryData);

      // Log the action
      await AuditLog.create({
        userId: adminId,
        action: 'CREATE_CATEGORY',
        resource: 'Category',
        resourceId: category._id,
        details: categoryData
      });

      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: category
      });
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create category',
        error: error.message
      });
    }
  }

  /**
   * Content moderation tools
   * @route GET /api/admin/courses/content-moderation
   */
  async getContentModerationQueue(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        type = 'all', // all, flagged, reported, auto_detected
        severity = 'all', // all, low, medium, high, critical
        status = 'pending' // pending, reviewed, resolved
      } = req.query;

      const filter = {};
      
      // Build filter based on moderation flags
      if (type !== 'all') {
        switch (type) {
          case 'flagged':
            filter.moderationFlags = { $exists: true, $ne: [] };
            break;
          case 'reported':
            filter.reportCount = { $gt: 0 };
            break;
          case 'auto_detected':
            filter['moderationFlags.source'] = 'auto';
            break;
        }
      }

      if (severity !== 'all') {
        filter['moderationFlags.severity'] = severity;
      }

      if (status !== 'all') {
        filter.moderationStatus = status;
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [courses, totalCount] = await Promise.all([
        Course.find(filter)
          .populate('instructor', 'name email')
          .populate('category', 'name')
          .sort({ 'moderationFlags.createdAt': -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Course.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: {
          courses,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / parseInt(limit)),
            totalCourses: totalCount,
            hasNext: skip + parseInt(limit) < totalCount,
            hasPrev: parseInt(page) > 1
          },
          stats: {
            pending: await Course.countDocuments({ moderationStatus: 'pending' }),
            flagged: await Course.countDocuments({ moderationFlags: { $exists: true, $ne: [] } }),
            reported: await Course.countDocuments({ reportCount: { $gt: 0 } })
          }
        }
      });
    } catch (error) {
      console.error('Error getting content moderation queue:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve content moderation queue',
        error: error.message
      });
    }
  }

  /**
   * Moderate course content
   * @route POST /api/admin/courses/content-moderation/:courseId/moderate
   */
  async moderateCourse(req, res) {
    try {
      const { courseId } = req.params;
      const { action, reason, severity, notes } = req.body;
      const adminId = req.user._id;

      const validActions = ['approve', 'flag', 'remove', 'request_edit', 'ban'];
      if (!validActions.includes(action)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid moderation action'
        });
      }

      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }

      let updateData = {
        moderatedBy: adminId,
        moderatedAt: new Date(),
        moderationNotes: notes
      };

      switch (action) {
        case 'approve':
          updateData.moderationStatus = 'approved';
          updateData.moderationFlags = [];
          break;
        case 'flag':
          updateData.moderationStatus = 'flagged';
          updateData.moderationFlags = [
            ...(course.moderationFlags || []),
            {
              reason,
              severity,
              flaggedBy: adminId,
              flaggedAt: new Date(),
              source: 'manual'
            }
          ];
          break;
        case 'remove':
          updateData.status = 'removed';
          updateData.moderationStatus = 'removed';
          updateData.removedAt = new Date();
          break;
        case 'request_edit':
          updateData.moderationStatus = 'edit_requested';
          updateData.editRequests = [
            ...(course.editRequests || []),
            {
              reason,
              requestedBy: adminId,
              requestedAt: new Date()
            }
          ];
          break;
        case 'ban':
          updateData.status = 'banned';
          updateData.moderationStatus = 'banned';
          updateData.bannedAt = new Date();
          break;
      }

      const updatedCourse = await Course.findByIdAndUpdate(
        courseId,
        updateData,
        { new: true }
      );

      // Log the moderation action
      await AuditLog.create({
        userId: adminId,
        action: `MODERATE_COURSE_${action.toUpperCase()}`,
        resource: 'Course',
        resourceId: courseId,
        details: { reason, severity, notes }
      });

      res.json({
        success: true,
        message: `Course ${action} completed successfully`,
        data: updatedCourse
      });
    } catch (error) {
      console.error('Error moderating course:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to moderate course',
        error: error.message
      });
    }
  }

  // Helper methods
  _calculateApprovalPriority(course) {
    let priority = 'medium';
    const waitingTime = Date.now() - (course.submittedAt || course.createdAt);
    const daysSinceSubmission = waitingTime / (1000 * 60 * 60 * 24);

    if (daysSinceSubmission > 7) priority = 'high';
    if (daysSinceSubmission > 14) priority = 'critical';
    if (course.instructor?.isPremium) priority = 'high';
    if (course.price > 100) priority = 'high';

    return priority;
  }

  _buildCategoryTree(categories, parentId = null) {
    return categories
      .filter(cat => cat.parentId === parentId)
      .map(cat => ({
        ...cat,
        children: this._buildCategoryTree(categories, cat._id)
      }));
  }

  async _addCategoryStats(categories) {
    for (const category of categories) {
      const stats = await Course.aggregate([
        { $match: { category: category._id } },
        {
          $group: {
            _id: null,
            totalCourses: { $sum: 1 },
            publishedCourses: {
              $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
            },
            totalRevenue: { $sum: '$price' }
          }
        }
      ]);

      category.stats = stats[0] || {
        totalCourses: 0,
        publishedCourses: 0,
        totalRevenue: 0
      };

      if (category.children && category.children.length > 0) {
        await this._addCategoryStats(category.children);
      }
    }
  }
}

module.exports = new AdminCourseManagementController();