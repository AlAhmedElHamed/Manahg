const mongoose = require('mongoose');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Order = require('../models/order.model');
const AuditLog = require('../models/auditLog.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ExcelJS = require('exceljs');
const csv = require('csv-writer');

/**
 * User Management Controller
 * Implements Phase 1 Critical User Management APIs + Missing Admin APIs
 */
class UserManagementController {

  /**
   * Get all users with filtering, sorting, and pagination
   * @route GET /api/users
   */
  async getAllUsers(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        role = '',
        status = '',
        sortBy = 'createdAt',
        sortOrder = 'desc',
        school = ''
      } = req.query;

      // Build filter object
      const filter = {};
      
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      
      if (role) filter.role = role;
      if (status) filter.status = status;
      if (school) filter.school = mongoose.Types.ObjectId(school);

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Execute queries
      const [users, totalCount] = await Promise.all([
        User.find(filter)
          .select('-password')
          .populate('school', 'name')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        User.countDocuments(filter)
      ]);

      // Get additional user statistics
      const userStats = await this._getUserStatistics(users.map(u => u._id));

      // Enhance users with statistics
      const enhancedUsers = users.map(user => ({
        ...user,
        stats: userStats[user._id.toString()] || {
          coursesEnrolled: 0,
          coursesCompleted: 0,
          totalSpent: 0,
          lastActivity: null
        }
      }));

      res.json({
        success: true,
        data: {
          users: enhancedUsers,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / parseInt(limit)),
            totalUsers: totalCount,
            hasNext: skip + parseInt(limit) < totalCount,
            hasPrev: parseInt(page) > 1
          },
          filters: {
            search,
            role,
            status,
            school,
            sortBy,
            sortOrder
          }
        }
      });
    } catch (error) {
      console.error('Error getting users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve users',
        error: error.message
      });
    }
  }

  /**
   * Get user by ID with detailed information
   * @route GET /api/users/:id
   */
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const { includeActivity = false } = req.query;

      // Get user details
      const user = await User.findById(id)
        .select('-password')
        .populate('school', 'name description')
        .lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Get user statistics
      const stats = await this._getUserDetailedStats(id);

      // Get recent activity if requested
      let recentActivity = [];
      if (includeActivity === 'true') {
        recentActivity = await this._getUserRecentActivity(id);
      }

      res.json({
        success: true,
        data: {
          user: {
            ...user,
            stats,
            recentActivity
          }
        }
      });
    } catch (error) {
      console.error('Error getting user by ID:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user',
        error: error.message
      });
    }
  }

  /**
   * Create new user
   * @route POST /api/users
   */
  async createUser(req, res) {
    try {
      const {
        name,
        email,
        password,
        role = 'student',
        school,
        permissions = [],
        profile = {}
      } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const user = new User({
        name,
        email,
        password: hashedPassword,
        role,
        school: school || null,
        permissions,
        profile
      });

      await user.save();

      // Log the action
      await this._logUserAction(req.user._id, user._id, 'user_created', {
        role,
        email,
        createdBy: req.user.email
      });

      // Return user without password
      const userResponse = await User.findById(user._id)
        .select('-password')
        .populate('school', 'name')
        .lean();

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user: userResponse }
      });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create user',
        error: error.message
      });
    }
  }

  /**
   * Update user
   * @route PUT /api/users/:id
   */
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Get current user for comparison
      const currentUser = await User.findById(id);
      if (!currentUser) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Handle password update
      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 12);
      }

      // Update user
      const updatedUser = await User.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true }
      ).select('-password').populate('school', 'name');

      // Log significant changes
      if (updates.role && updates.role !== currentUser.role) {
        await this._logUserAction(req.user._id, id, 'role_change', {
          previousRole: currentUser.role,
          newRole: updates.role,
          updatedBy: req.user.email
        });
      }

      if (updates.permissions) {
        await this._logUserAction(req.user._id, id, 'permissions_updated', {
          previousPermissions: currentUser.permissions,
          newPermissions: updates.permissions,
          updatedBy: req.user.email
        });
      }

      res.json({
        success: true,
        message: 'User updated successfully',
        data: { user: updatedUser }
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user',
        error: error.message
      });
    }
  }

  /**
   * Delete user (soft delete)
   * @route DELETE /api/users/:id
   */
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const { permanent = false } = req.query;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (permanent === 'true') {
        // Permanent deletion - handle related data
        await this._handleUserDeletion(id);
        await User.findByIdAndDelete(id);
        
        await this._logUserAction(req.user._id, id, 'user_permanently_deleted', {
          deletedUser: user.email,
          deletedBy: req.user.email
        });

        res.json({
          success: true,
          message: 'User permanently deleted'
        });
      } else {
        // Soft delete
        await User.findByIdAndUpdate(id, {
          status: 'deleted',
          deletedAt: new Date(),
          deletedBy: req.user._id
        });

        await this._logUserAction(req.user._id, id, 'user_soft_deleted', {
          deletedUser: user.email,
          deletedBy: req.user.email
        });

        res.json({
          success: true,
          message: 'User deactivated successfully'
        });
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete user',
        error: error.message
      });
    }
  }

  /**
   * Bulk user operations
   * @route POST /api/users/bulk
   */
  async bulkUserOperations(req, res) {
    try {
      const { operation, userIds, data = {} } = req.body;

      if (!operation || !userIds || !Array.isArray(userIds)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid bulk operation request'
        });
      }

      let result;
      switch (operation) {
        case 'updateRole':
          result = await this._bulkUpdateRole(userIds, data.role, req.user);
          break;
        case 'updateStatus':
          result = await this._bulkUpdateStatus(userIds, data.status, req.user);
          break;
        case 'delete':
          result = await this._bulkDeleteUsers(userIds, req.user);
          break;
        case 'assignSchool':
          result = await this._bulkAssignSchool(userIds, data.schoolId, req.user);
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid bulk operation'
          });
      }

      res.json({
        success: true,
        message: `Bulk ${operation} completed`,
        data: result
      });
    } catch (error) {
      console.error('Error in bulk operation:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to perform bulk operation',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Get user statistics
   */
  async _getUserStatistics(userIds) {
    const stats = {};
    
    // Get enrollment stats
    const enrollmentStats = await Enrollment.aggregate([
      { $match: { student: { $in: userIds.map(id => mongoose.Types.ObjectId(id)) } } },
      {
        $group: {
          _id: '$student',
          coursesEnrolled: { $sum: 1 },
          coursesCompleted: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          lastActivity: { $max: '$lastAccessDate' }
        }
      }
    ]);

    // Get spending stats
    const spendingStats = await Order.aggregate([
      {
        $match: {
          user: { $in: userIds.map(id => mongoose.Types.ObjectId(id)) },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$user',
          totalSpent: { $sum: '$total' }
        }
      }
    ]);

    // Combine stats
    enrollmentStats.forEach(stat => {
      stats[stat._id.toString()] = {
        coursesEnrolled: stat.coursesEnrolled,
        coursesCompleted: stat.coursesCompleted,
        lastActivity: stat.lastActivity
      };
    });

    spendingStats.forEach(stat => {
      if (stats[stat._id.toString()]) {
        stats[stat._id.toString()].totalSpent = stat.totalSpent;
      } else {
        stats[stat._id.toString()] = { totalSpent: stat.totalSpent };
      }
    });

    return stats;
  }

  /**
   * Get detailed user statistics
   */
  async _getUserDetailedStats(userId) {
    const [enrollments, orders, courses] = await Promise.all([
      Enrollment.find({ student: userId }).populate('course', 'title').lean(),
      Order.find({ user: userId, status: 'completed' }).lean(),
      Course.find({ instructor: userId }).lean()
    ]);

    return {
      enrollments: {
        total: enrollments.length,
        completed: enrollments.filter(e => e.status === 'completed').length,
        inProgress: enrollments.filter(e => e.status === 'active').length,
        courses: enrollments.map(e => ({
          id: e.course._id,
          title: e.course.title,
          status: e.status,
          progress: e.progress,
          enrolledAt: e.enrollmentDate
        }))
      },
      spending: {
        total: orders.reduce((sum, order) => sum + order.total, 0),
        orderCount: orders.length,
        avgOrderValue: orders.length > 0 ? orders.reduce((sum, order) => sum + order.total, 0) / orders.length : 0
      },
      teaching: {
        coursesCreated: courses.length,
        publishedCourses: courses.filter(c => c.status === 'published').length
      }
    };
  }

  /**
   * Get user recent activity
   */
  async _getUserRecentActivity(userId) {
    const activities = await AuditLog.find({
      $or: [
        { user: userId },
        { targetUser: userId }
      ]
    })
    .sort({ timestamp: -1 })
    .limit(20)
    .populate('user', 'name email')
    .populate('targetUser', 'name email')
    .lean();

    return activities.map(activity => ({
      id: activity._id,
      action: activity.action,
      details: activity.details,
      timestamp: activity.timestamp,
      performedBy: activity.user,
      targetUser: activity.targetUser
    }));
  }

  /**
   * Log user action
   */
  async _logUserAction(userId, targetUserId, action, details) {
    const auditLog = new AuditLog({
      user: userId,
      targetUser: targetUserId,
      action,
      details,
      timestamp: new Date()
    });

    await auditLog.save();
  }

  /**
   * Handle user deletion cleanup
   */
  async _handleUserDeletion(userId) {
    // This would handle cleanup of related data
    // For now, we'll just log it
    console.log(`Handling deletion cleanup for user: ${userId}`);
  }

  /**
   * Bulk update user roles
   */
  async _bulkUpdateRole(userIds, newRole, currentUser) {
    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { role: newRole } }
    );

    // Log bulk action
    for (const userId of userIds) {
      await this._logUserAction(currentUser._id, userId, 'bulk_role_change', {
        newRole,
        updatedBy: currentUser.email
      });
    }

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Bulk update user status
   */
  async _bulkUpdateStatus(userIds, newStatus, currentUser) {
    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { status: newStatus } }
    );

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Bulk delete users
   */
  async _bulkDeleteUsers(userIds, currentUser) {
    const result = await User.updateMany(
      { _id: { $in: userIds } },
      {
        $set: {
          status: 'deleted',
          deletedAt: new Date(),
          deletedBy: currentUser._id
        }
      }
    );

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Bulk assign school
   */
  async _bulkAssignSchool(userIds, schoolId, currentUser) {
    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { school: schoolId } }
    );

    return { modifiedCount: result.modifiedCount };
  }
}

module.exports = new UserManagementController();

  /**
   * Get user activity logs
   * @route GET /api/admin/users/activity-logs
   */
  async getUserActivityLogs(req, res) {
    try {
      const {
        userId,
        page = 1,
        limit = 50,
        startDate,
        endDate,
        action,
        resource
      } = req.query;

      // Build filter
      const filter = {};
      if (userId) filter.userId = mongoose.Types.ObjectId(userId);
      if (action) filter.action = action;
      if (resource) filter.resource = resource;
      
      if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate);
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [logs, totalCount] = await Promise.all([
        AuditLog.find(filter)
          .populate('userId', 'name email')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        AuditLog.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: {
          logs,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / parseInt(limit)),
            totalLogs: totalCount,
            hasNext: skip + parseInt(limit) < totalCount,
            hasPrev: parseInt(page) > 1
          }
        }
      });
    } catch (error) {
      console.error('Error getting user activity logs:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user activity logs',
        error: error.message
      });
    }
  }

  /**
   * Bulk user operations
   * @route POST /api/admin/users/bulk-actions
   */
  async bulkUserActions(req, res) {
    try {
      const { action, userIds, data = {} } = req.body;
      const adminId = req.user._id;

      if (!action || !userIds || !Array.isArray(userIds)) {
        return res.status(400).json({
          success: false,
          message: 'Action and userIds array are required'
        });
      }

      const results = {
        success: [],
        failed: [],
        total: userIds.length
      };

      for (const userId of userIds) {
        try {
          let result;
          switch (action) {
            case 'activate':
              result = await User.findByIdAndUpdate(userId, { isActive: true }, { new: true });
              break;
            case 'deactivate':
              result = await User.findByIdAndUpdate(userId, { isActive: false }, { new: true });
              break;
            case 'delete':
              result = await User.findByIdAndDelete(userId);
              break;
            case 'updateRole':
              if (!data.role) throw new Error('Role is required for updateRole action');
              result = await User.findByIdAndUpdate(userId, { role: data.role }, { new: true });
              break;
            case 'resetPassword':
              const tempPassword = Math.random().toString(36).slice(-8);
              const hashedPassword = await bcrypt.hash(tempPassword, 12);
              result = await User.findByIdAndUpdate(userId, { 
                password: hashedPassword,
                mustChangePassword: true 
              }, { new: true });
              result.tempPassword = tempPassword;
              break;
            default:
              throw new Error(`Unknown action: ${action}`);
          }

          if (result) {
            results.success.push({ userId, result });
            
            // Log the action
            await AuditLog.create({
              userId: adminId,
              action: `BULK_${action.toUpperCase()}`,
              resource: 'User',
              resourceId: userId,
              details: { bulkAction: true, ...data }
            });
          } else {
            results.failed.push({ userId, error: 'User not found' });
          }
        } catch (error) {
          results.failed.push({ userId, error: error.message });
        }
      }

      res.json({
        success: true,
        message: `Bulk ${action} completed`,
        data: results
      });
    } catch (error) {
      console.error('Error in bulk user actions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to perform bulk user actions',
        error: error.message
      });
    }
  }

  /**
   * Export user data
   * @route GET /api/admin/users/export
   */
  async exportUsers(req, res) {
    try {
      const {
        format = 'excel',
        filters = '{}',
        fields = 'name,email,role,status,createdAt'
      } = req.query;

      const filterObj = JSON.parse(filters);
      const selectedFields = fields.split(',');

      // Get users based on filters
      const users = await User.find(filterObj)
        .select(selectedFields.join(' '))
        .populate('school', 'name')
        .lean();

      if (format === 'excel') {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Users');

        // Add headers
        const headers = selectedFields.map(field => ({
          header: field.charAt(0).toUpperCase() + field.slice(1),
          key: field,
          width: 20
        }));
        worksheet.columns = headers;

        // Add data
        users.forEach(user => {
          const row = {};
          selectedFields.forEach(field => {
            if (field === 'school' && user.school) {
              row[field] = user.school.name;
            } else {
              row[field] = user[field];
            }
          });
          worksheet.addRow(row);
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=users.xlsx');
        
        await workbook.xlsx.write(res);
        res.end();
      } else if (format === 'csv') {
        const csvWriter = csv.createObjectCsvStringifier({
          header: selectedFields.map(field => ({ id: field, title: field }))
        });

        const csvData = csvWriter.getHeaderString() + csvWriter.stringifyRecords(users);
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=users.csv');
        res.send(csvData);
      } else {
        res.json({
          success: true,
          data: users
        });
      }
    } catch (error) {
      console.error('Error exporting users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to export user data',
        error: error.message
      });
    }
  }

  /**
   * Get user groups
   * @route GET /api/admin/users/groups
   */
  async getUserGroups(req, res) {
    try {
      const { page = 1, limit = 20, search = '' } = req.query;

      // For now, we'll create groups based on roles and status
      // In a real implementation, you might have a separate UserGroup model
      const pipeline = [
        {
          $group: {
            _id: {
              role: '$role',
              status: '$status',
              isActive: '$isActive'
            },
            count: { $sum: 1 },
            users: { $push: { _id: '$_id', name: '$name', email: '$email' } }
          }
        },
        {
          $project: {
            _id: 0,
            groupId: '$_id',
            name: {
              $concat: [
                { $toUpper: '$_id.role' },
                ' - ',
                { $cond: [{ $eq: ['$_id.isActive', true] }, 'Active', 'Inactive'] }
              ]
            },
            description: {
              $concat: [
                'Users with role: ',
                '$_id.role',
                ' and status: ',
                { $cond: [{ $eq: ['$_id.isActive', true] }, 'active', 'inactive'] }
              ]
            },
            userCount: '$count',
            users: { $slice: ['$users', 10] } // Limit to first 10 users for preview
          }
        }
      ];

      if (search) {
        pipeline.unshift({
          $match: {
            $or: [
              { name: { $regex: search, $options: 'i' } },
              { email: { $regex: search, $options: 'i' } },
              { role: { $regex: search, $options: 'i' } }
            ]
          }
        });
      }

      const groups = await User.aggregate(pipeline);

      res.json({
        success: true,
        data: {
          groups,
          totalGroups: groups.length
        }
      });
    } catch (error) {
      console.error('Error getting user groups:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user groups',
        error: error.message
      });
    }
  }

  /**
   * Bulk delete users
   */
  async _bulkDeleteUsers(userIds, currentUser) {
    const result = await User.updateMany(
      { _id: { $in: userIds } },
      {
        $set: {
          status: 'deleted',
          deletedAt: new Date(),
          deletedBy: currentUser._id
        }
      }
    );

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Bulk assign school
   */
  async _bulkAssignSchool(userIds, schoolId, currentUser) {
    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { school: schoolId } }
    );

    return { modifiedCount: result.modifiedCount };
  }
}

module.exports = new UserManagementController();