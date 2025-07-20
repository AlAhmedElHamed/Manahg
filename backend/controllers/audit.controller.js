const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
 


/**
 * Controller for audit log management
 */
const auditController = {
  /**
   * Get audit logs with filtering
   */
  async getAuditLogs(req, res) {
    try {
      const {
        action,
        resourceType,
        resourceId,
        userId,
        status,
        startDate,
        endDate,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        page = 1,
        limit = 50
      } = req.query;
      
      // Build query
      const query = {};
      
      if (action) {
        query.action = action;
      }
      
      if (resourceType) {
        query.resourceType = resourceType;
      }
      
      if (resourceId) {
        query.resourceId = resourceId;
      }
      
      if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        query.user = userId;
      }
      
      if (status) {
        query.status = status;
      }
      
      // Date range
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) {
          query.createdAt.$gte = new Date(startDate);
        }
        if (endDate) {
          query.createdAt.$lte = new Date(endDate);
        }
      }
      
      // Determine sort options
      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await AuditLog.countDocuments(query);
      
      // Get audit logs
      const auditLogs = await AuditLog.find(query)
        .populate('user', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        auditLogs,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      res.status(500).json({ message: 'Error fetching audit logs', error: error.message });
    }
  },

  /**
   * Get a single audit log by ID
   */
  async getAuditLog(req, res) {
    try {
      const { id } = req.params;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid audit log ID' });
      }
      
      // Find the audit log
      const auditLog = await AuditLog.findById(id)
        .populate('user', 'firstName lastName email');
      
      if (!auditLog) {
        return res.status(404).json({ message: 'Audit log not found' });
      }
      
      res.status(200).json(auditLog);
    } catch (error) {
      console.error('Error fetching audit log:', error);
      res.status(500).json({ message: 'Error fetching audit log', error: error.message });
    }
  },

  /**
   * Export audit logs
   */
  async exportAuditLogs(req, res) {
    try {
      const {
        action,
        resourceType,
        resourceId,
        userId,
        status,
        startDate,
        endDate,
        format = 'json'
      } = req.query;
      
      // Build query
      const query = {};
      
      if (action) {
        query.action = action;
      }
      
      if (resourceType) {
        query.resourceType = resourceType;
      }
      
      if (resourceId) {
        query.resourceId = resourceId;
      }
      
      if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        query.user = userId;
      }
      
      if (status) {
        query.status = status;
      }
      
      // Date range
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) {
          query.createdAt.$gte = new Date(startDate);
        }
        if (endDate) {
          query.createdAt.$lte = new Date(endDate);
        }
      }
      
      // Get audit logs (limit to 10000 for performance)
      const auditLogs = await AuditLog.find(query)
        .populate('user', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(10000);
      
      // Format for export
      if (format === 'csv') {
        // Use mock data for development/testing during rebranding
        const fields = mockData.audit_controller_fields || [
          'user', 'ipAddress', 'status', 'createdAt'
        ];
        
        const csv = [
          fields.join(','),
          ...auditLogs.map(log => {
            const row = [
              log._id,
              log.action,
              log.resourceType,
              log.resourceId,
              `"${log.description.replace(/"/g, '""')}"`,
              log.user ? `${log.user.firstName} ${log.user.lastName}` : '',
              log.ipAddress,
              log.status,
              log.createdAt.toISOString()
            ];
            return row.join(',');
          })
        ].join('\n');
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.csv');
        return res.status(200).send(csv);
      } else {
        // JSON format
        res.status(200).json({
          auditLogs,
          count: auditLogs.length,
          exportedAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error exporting audit logs:', error);
      res.status(500).json({ message: 'Error exporting audit logs', error: error.message });
    }
  },

  /**
   * Get audit log statistics
   */
  async getAuditStats(req, res) {
    try {
      const { startDate, endDate } = req.query;
      
      // Build date range
      const dateRange = {};
      if (startDate) {
        dateRange.$gte = new Date(startDate);
      }
      if (endDate) {
        dateRange.$lte = new Date(endDate);
      }
      
      // Query conditions
      const conditions = {};
      if (Object.keys(dateRange).length > 0) {
        conditions.createdAt = dateRange;
      }
      
      // Get stats by action
      const actionStats = await AuditLog.aggregate([
        { $match: conditions },
        { $group: {
          _id: '$action',
          count: { $sum: 1 }
        }},
        { $sort: { count: -1 } }
      ]);
      
      // Get stats by resource type
      const resourceStats = await AuditLog.aggregate([
        { $match: conditions },
        { $group: {
          _id: '$resourceType',
          count: { $sum: 1 }
        }},
        { $sort: { count: -1 } }
      ]);
      
      // Get stats by status
      const statusStats = await AuditLog.aggregate([
        { $match: conditions },
        { $group: {
          _id: '$status',
          count: { $sum: 1 }
        }},
        { $sort: { count: -1 } }
      ]);
      
      // Get top users
      const userStats = await AuditLog.aggregate([
        { $match: conditions },
        { $group: {
          _id: '$user',
          count: { $sum: 1 }
        }},
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);
      
      // Get user details
      const userIds = userStats.map(stat => stat._id);
      const users = await mongoose.model('User').find(
        { _id: { $in: userIds } },
        'firstName lastName email'
      );
      
      // Map user details to stats
      const userStatsWithDetails = userStats.map(stat => {
        const user = users.find(u => u._id.toString() === stat._id.toString());
        return {
          userId: stat._id,
          name: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
          email: user ? user.email : 'Unknown',
          count: stat.count
        };
      });
      
      // Get activity over time
      const timeStats = await AuditLog.aggregate([
        { $match: conditions },
        { $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }},
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
      ]);
      
      // Format time stats
      const timeStatsFormatted = timeStats.map(stat => ({
        date: new Date(stat._id.year, stat._id.month - 1, stat._id.day).toISOString().split('T')[0],
        count: stat.count
      }));
      
      res.status(200).json({
        actionStats,
        resourceStats,
        statusStats,
        userStats: userStatsWithDetails,
        timeStats: timeStatsFormatted,
        totalLogs: await AuditLog.countDocuments(conditions)
      });
    } catch (error) {
      console.error('Error fetching audit stats:', error);
      res.status(500).json({ message: 'Error fetching audit stats', error: error.message });
    }
  },

  /**
   * Create an audit log entry
   */
  async createAuditLog(req, res) {
    try {
      const userId = req.user.id;
      const {
        action,
        resourceType,
        resourceId,
        description,
        previousState,
        newState,
        changes,
        metadata,
        status = 'success',
        errorMessage
      } = req.body;
      
      // Validate required fields
      if (!action || !resourceType || !description) {
        return res.status(400).json({ message: 'Action, resource type, and description are required' });
      }
      
      // Create new audit log
      const auditLog = new AuditLog({
        user: userId,
        action,
        resourceType,
        resourceId,
        description,
        previousState,
        newState,
        changes,
        metadata,
        status,
        errorMessage,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json(auditLog);
    } catch (error) {
      console.error('Error creating audit log:', error);
      res.status(500).json({ message: 'Error creating audit log', error: error.message });
    }
  }
};

module.exports = auditController;
