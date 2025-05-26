const AuditLog = require('../models/auditLog.model');
const User = require('../models/user.model');

/**
 * Controller for managing audit logs
 */
const auditLogController = {
  /**
   * Create a new audit log entry
   * @param {Object} logData - The audit log data
   * @returns {Promise<Object>} - The created audit log
   */
  async createLog(logData) {
    try {
      const newLog = new AuditLog(logData);
      return await newLog.save();
    } catch (error) {
      console.error('Error creating audit log:', error);
      throw error;
    }
  },

  /**
   * Get all audit logs with pagination
   */
  async getAllLogs(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      
      const filter = {};
      
      // Apply filters if provided
      if (req.query.userId) {
        filter.user = req.query.userId;
      }
      
      if (req.query.targetUserId) {
        filter.targetUser = req.query.targetUserId;
      }
      
      if (req.query.action) {
        filter.action = req.query.action;
      }
      
      if (req.query.startDate && req.query.endDate) {
        filter.timestamp = {
          $gte: new Date(req.query.startDate),
          $lte: new Date(req.query.endDate)
        };
      }
      
      // Get total count for pagination
      const total = await AuditLog.countDocuments(filter);
      
      // Get logs with pagination
      const logs = await AuditLog.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email')
        .populate('targetUser', 'name email');
      
      res.status(200).json({
        logs,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Error fetching audit logs', error: error.message });
    }
  },

  /**
   * Get audit logs for a specific user
   */
  async getUserLogs(req, res) {
    try {
      const userId = req.params.userId;
      
      // Validate user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      
      // Get logs where user is either the actor or the target
      const filter = {
        $or: [
          { user: userId },
          { targetUser: userId }
        ]
      };
      
      // Apply action filter if provided
      if (req.query.action) {
        filter.action = req.query.action;
      }
      
      // Apply date range filter if provided
      if (req.query.startDate && req.query.endDate) {
        filter.timestamp = {
          $gte: new Date(req.query.startDate),
          $lte: new Date(req.query.endDate)
        };
      }
      
      // Get total count for pagination
      const total = await AuditLog.countDocuments(filter);
      
      // Get logs with pagination
      const logs = await AuditLog.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email')
        .populate('targetUser', 'name email');
      
      res.status(200).json({
        logs,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Error fetching user audit logs', error: error.message });
    }
  },

  /**
   * Get audit log statistics
   */
  async getLogStats(req, res) {
    try {
      // Get date range from query params or default to last 30 days
      const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
      const startDate = req.query.startDate ? 
        new Date(req.query.startDate) : 
        new Date(endDate.getTime() - (30 * 24 * 60 * 60 * 1000)); // 30 days ago
      
      // Count logs by action type
      const actionCounts = await AuditLog.aggregate([
        {
          $match: {
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: '$action',
            count: { $sum: 1 }
          }
        }
      ]);
      
      // Count logs by day
      const dailyCounts = await AuditLog.aggregate([
        {
          $match: {
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$timestamp' },
              month: { $month: '$timestamp' },
              day: { $dayOfMonth: '$timestamp' }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: {
            '_id.year': 1,
            '_id.month': 1,
            '_id.day': 1
          }
        }
      ]);
      
      // Format daily counts for chart
      const formattedDailyCounts = dailyCounts.map(item => {
        const date = new Date(item._id.year, item._id.month - 1, item._id.day);
        return {
          date: date.toISOString().split('T')[0],
          count: item.count
        };
      });
      
      // Get top users making changes
      const topUsers = await AuditLog.aggregate([
        {
          $match: {
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: '$user',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 5
        }
      ]);
      
      // Populate user details
      const populatedTopUsers = await User.populate(topUsers, {
        path: '_id',
        select: 'name email'
      });
      
      const formattedTopUsers = populatedTopUsers.map(item => ({
        user: item._id,
        count: item.count
      }));
      
      res.status(200).json({
        actionCounts,
        dailyCounts: formattedDailyCounts,
        topUsers: formattedTopUsers,
        dateRange: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Error fetching audit log statistics', error: error.message });
    }
  },

  /**
   * Export audit logs as CSV
   */
  async exportLogs(req, res) {
    try {
      const filter = {};
      
      // Apply filters if provided
      if (req.query.userId) {
        filter.user = req.query.userId;
      }
      
      if (req.query.targetUserId) {
        filter.targetUser = req.query.targetUserId;
      }
      
      if (req.query.action) {
        filter.action = req.query.action;
      }
      
      if (req.query.startDate && req.query.endDate) {
        filter.timestamp = {
          $gte: new Date(req.query.startDate),
          $lte: new Date(req.query.endDate)
        };
      }
      
      // Get logs
      const logs = await AuditLog.find(filter)
        .sort({ timestamp: -1 })
        .populate('user', 'name email')
        .populate('targetUser', 'name email');
      
      // Format logs for CSV
      const csvData = [
        ['Timestamp', 'User', 'Target User', 'Action', 'Details', 'IP Address']
      ];
      
      logs.forEach(log => {
        const userName = log.user ? `${log.user.name} (${log.user.email})` : 'Unknown';
        const targetUserName = log.targetUser ? `${log.targetUser.name} (${log.targetUser.email})` : 'Unknown';
        
        let details = '';
        if (log.action === 'role_change') {
          details = `Changed role from ${log.details.previousRole} to ${log.details.newRole}`;
        } else if (log.action === 'permission_add' || log.action === 'custom_permission_add') {
          details = `Added permission: ${log.details.permission}`;
        } else if (log.action === 'permission_remove' || log.action === 'custom_permission_remove') {
          details = `Removed permission: ${log.details.permission}`;
        } else if (log.details.description) {
          details = log.details.description;
        }
        
        csvData.push([
          new Date(log.timestamp).toISOString(),
          userName,
          targetUserName,
          log.action.replace(/_/g, ' '),
          details,
          log.ipAddress || 'N/A'
        ]);
      });
      
      // Convert to CSV string
      const csvString = csvData.map(row => row.join(',')).join('\n');
      
      // Set headers for file download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=audit_logs.csv');
      
      // Send CSV data
      res.status(200).send(csvString);
    } catch (error) {
      res.status(500).json({ message: 'Error exporting audit logs', error: error.message });
    }
  }
};

module.exports = auditLogController;
