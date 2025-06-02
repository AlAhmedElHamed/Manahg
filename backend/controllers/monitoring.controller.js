/**
 * Monitoring Controller
 * Provides endpoints for monitoring system performance and viewing logs
 */

const fs = require('fs');
const path = require('path');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const mongoose = require('mongoose');
const os = require('os');

// Models for usage statistics
const School = require('../models/school.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');

/**
 * Get system health status
 * @route GET /api/monitoring/health
 * @access Private (Admin)
 */
exports.getSystemHealth = async (req, res) => {
  try {
    // Get MongoDB connection status
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    // Get system metrics
    const systemMetrics = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      osUptime: os.uptime(),
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      cpus: os.cpus().length
    };
    
    // Get application metrics
    const applicationMetrics = {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      pid: process.pid
    };
    
    return res.status(200).json({
      status: 'ok',
      timestamp: Date.now(),
      database: {
        status: dbStatus,
        name: mongoose.connection.name,
        host: mongoose.connection.host
      },
      system: systemMetrics,
      application: applicationMetrics
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get usage statistics
 * @route GET /api/monitoring/stats
 * @access Private (Admin)
 */
exports.getUsageStatistics = async (req, res) => {
  try {
    // Get counts from various collections
    const schoolCount = await School.countDocuments();
    const userCount = await User.countDocuments();
    const courseCount = await Course.countDocuments();
    const enrollmentCount = await Enrollment.countDocuments();
    
    // Get active schools
    const activeSchoolCount = await School.countDocuments({ status: 'active' });
    
    // Get user counts by role
    const adminCount = await User.countDocuments({ role: 'admin' });
    const schoolAdminCount = await User.countDocuments({ role: 'school_admin' });
    const teacherCount = await User.countDocuments({ role: 'teacher' });
    const studentCount = await User.countDocuments({ role: 'student' });
    
    // Get course counts by status
    const publishedCourseCount = await Course.countDocuments({ status: 'published' });
    const draftCourseCount = await Course.countDocuments({ status: 'draft' });
    const archivedCourseCount = await Course.countDocuments({ status: 'archived' });
    
    // Get enrollment counts by status
    const activeEnrollmentCount = await Enrollment.countDocuments({ status: 'active' });
    const completedEnrollmentCount = await Enrollment.countDocuments({ status: 'completed' });
    const pendingEnrollmentCount = await Enrollment.countDocuments({ status: 'pending' });
    
    return res.status(200).json({
      timestamp: Date.now(),
      counts: {
        schools: {
          total: schoolCount,
          active: activeSchoolCount,
          inactive: schoolCount - activeSchoolCount
        },
        users: {
          total: userCount,
          byRole: {
            admin: adminCount,
            schoolAdmin: schoolAdminCount,
            teacher: teacherCount,
            student: studentCount
          }
        },
        courses: {
          total: courseCount,
          byStatus: {
            published: publishedCourseCount,
            draft: draftCourseCount,
            archived: archivedCourseCount
          }
        },
        enrollments: {
          total: enrollmentCount,
          byStatus: {
            active: activeEnrollmentCount,
            completed: completedEnrollmentCount,
            pending: pendingEnrollmentCount
          }
        }
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school usage statistics
 * @route GET /api/monitoring/stats/school/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.getSchoolUsageStatistics = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Get school details
    const school = await School.findById(schoolId);
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Get user counts for the school
    const userCount = await User.countDocuments({ school: schoolId });
    const schoolAdminCount = await User.countDocuments({ school: schoolId, role: 'school_admin' });
    const teacherCount = await User.countDocuments({ school: schoolId, role: 'teacher' });
    const studentCount = await User.countDocuments({ school: schoolId, role: 'student' });
    
    // Get course counts for the school
    const courseCount = await Course.countDocuments({ school: schoolId });
    const publishedCourseCount = await Course.countDocuments({ school: schoolId, status: 'published' });
    const draftCourseCount = await Course.countDocuments({ school: schoolId, status: 'draft' });
    const archivedCourseCount = await Course.countDocuments({ school: schoolId, status: 'archived' });
    
    // Get enrollment counts for the school's courses
    const courses = await Course.find({ school: schoolId }, '_id');
    const courseIds = courses.map(course => course._id);
    
    const enrollmentCount = await Enrollment.countDocuments({ course: { $in: courseIds } });
    const activeEnrollmentCount = await Enrollment.countDocuments({ course: { $in: courseIds }, status: 'active' });
    const completedEnrollmentCount = await Enrollment.countDocuments({ course: { $in: courseIds }, status: 'completed' });
    const pendingEnrollmentCount = await Enrollment.countDocuments({ course: { $in: courseIds }, status: 'pending' });
    
    return res.status(200).json({
      school: {
        id: school._id,
        name: school.name,
        status: school.status,
        createdAt: school.createdAt
      },
      timestamp: Date.now(),
      counts: {
        users: {
          total: userCount,
          byRole: {
            schoolAdmin: schoolAdminCount,
            teacher: teacherCount,
            student: studentCount
          }
        },
        courses: {
          total: courseCount,
          byStatus: {
            published: publishedCourseCount,
            draft: draftCourseCount,
            archived: archivedCourseCount
          }
        },
        enrollments: {
          total: enrollmentCount,
          byStatus: {
            active: activeEnrollmentCount,
            completed: completedEnrollmentCount,
            pending: pendingEnrollmentCount
          }
        }
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get log entries
 * @route GET /api/monitoring/logs
 * @access Private (Admin)
 */
exports.getLogs = async (req, res) => {
  try {
    const { type = 'combined', limit = 100, page = 1 } = req.query;
    
    // Validate log type
    const validLogTypes = ['combined', 'error', 'access', 'debug', 'exceptions', 'rejections'];
    if (!validLogTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid log type' });
    }
    
    // Define log file path
    const logsDir = path.join(process.cwd(), 'logs');
    const logFile = path.join(logsDir, `${type}.log`);
    
    // Check if log file exists
    if (!fs.existsSync(logFile)) {
      return res.status(404).json({ message: `Log file ${type}.log not found` });
    }
    
    // Read log file
    const logContent = fs.readFileSync(logFile, 'utf8');
    
    // Split log content into lines
    const logLines = logContent.split('\n').filter(line => line.trim() !== '');
    
    // Parse JSON log entries
    const logEntries = logLines.map(line => {
      try {
        return JSON.parse(line);
      } catch (error) {
        return { message: line, timestamp: Date.now() };
      }
    });
    
    // Sort log entries by timestamp (newest first)
    logEntries.sort((a, b) => {
      const timestampA = a.timestamp || 0;
      const timestampB = b.timestamp || 0;
      return timestampB - timestampA;
    });
    
    // Paginate log entries
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedEntries = logEntries.slice(startIndex, endIndex);
    
    return res.status(200).json({
      type,
      total: logEntries.length,
      page,
      limit,
      entries: paginatedEntries
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get API usage metrics
 * @route GET /api/monitoring/api-usage
 * @access Private (Admin)
 */
exports.getApiUsageMetrics = async (req, res) => {
  try {
    const { period = 'day' } = req.query;
    
    // Define log file path
    const logsDir = path.join(process.cwd(), 'logs');
    const logFile = path.join(logsDir, 'access.log');
    
    // Check if log file exists
    if (!fs.existsSync(logFile)) {
      return res.status(404).json({ message: 'Access log file not found' });
    }
    
    // Read log file
    const logContent = fs.readFileSync(logFile, 'utf8');
    
    // Split log content into lines
    const logLines = logContent.split('\n').filter(line => line.trim() !== '');
    
    // Parse JSON log entries
    const logEntries = logLines.map(line => {
      try {
        return JSON.parse(line);
      } catch (error) {
        return null;
      }
    }).filter(entry => entry !== null);
    
    // Calculate time threshold based on period
    const now = Date.now();
    let threshold;
    
    switch (period) {
      case 'hour':
        threshold = now - 60 * 60 * 1000; // 1 hour ago
        break;
      case 'day':
        threshold = now - 24 * 60 * 60 * 1000; // 1 day ago
        break;
      case 'week':
        threshold = now - 7 * 24 * 60 * 60 * 1000; // 1 week ago
        break;
      case 'month':
        threshold = now - 30 * 24 * 60 * 60 * 1000; // 30 days ago
        break;
      default:
        threshold = now - 24 * 60 * 60 * 1000; // Default to 1 day
    }
    
    // Filter log entries by timestamp
    const filteredEntries = logEntries.filter(entry => entry.timestamp >= threshold);
    
    // Group entries by endpoint
    const endpointMetrics = {};
    
    filteredEntries.forEach(entry => {
      const endpoint = entry.message.split(' ')[1] || 'unknown';
      
      if (!endpointMetrics[endpoint]) {
        endpointMetrics[endpoint] = {
          count: 0,
          methods: {},
          statusCodes: {},
          averageResponseTime: 0,
          totalResponseTime: 0
        };
      }
      
      // Increment count
      endpointMetrics[endpoint].count++;
      
      // Track HTTP method
      const method = entry.message.split(' ')[0] || 'unknown';
      endpointMetrics[endpoint].methods[method] = (endpointMetrics[endpoint].methods[method] || 0) + 1;
      
      // Track status code
      const statusCode = entry.statusCode || 0;
      endpointMetrics[endpoint].statusCodes[statusCode] = (endpointMetrics[endpoint].statusCodes[statusCode] || 0) + 1;
      
      // Track response time
      const responseTime = entry.responseTime || 0;
      endpointMetrics[endpoint].totalResponseTime += responseTime;
    });
    
    // Calculate average response time
    Object.keys(endpointMetrics).forEach(endpoint => {
      endpointMetrics[endpoint].averageResponseTime = 
        endpointMetrics[endpoint].totalResponseTime / endpointMetrics[endpoint].count;
    });
    
    // Sort endpoints by count (descending)
    const sortedEndpoints = Object.keys(endpointMetrics).sort((a, b) => {
      return endpointMetrics[b].count - endpointMetrics[a].count;
    });
    
    // Format response
    const metrics = sortedEndpoints.map(endpoint => ({
      endpoint,
      ...endpointMetrics[endpoint],
      averageResponseTime: parseFloat(endpointMetrics[endpoint].averageResponseTime.toFixed(2))
    }));
    
    return res.status(200).json({
      period,
      timestamp: now,
      totalRequests: filteredEntries.length,
      metrics
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get error tracking metrics
 * @route GET /api/monitoring/errors
 * @access Private (Admin)
 */
exports.getErrorMetrics = async (req, res) => {
  try {
    const { period = 'day' } = req.query;
    
    // Define log file path
    const logsDir = path.join(process.cwd(), 'logs');
    const logFile = path.join(logsDir, 'error.log');
    
    // Check if log file exists
    if (!fs.existsSync(logFile)) {
      return res.status(404).json({ message: 'Error log file not found' });
    }
    
    // Read log file
    const logContent = fs.readFileSync(logFile, 'utf8');
    
    // Split log content into lines
    const logLines = logContent.split('\n').filter(line => line.trim() !== '');
    
    // Parse JSON log entries
    const logEntries = logLines.map(line => {
      try {
        return JSON.parse(line);
      } catch (error) {
        return null;
      }
    }).filter(entry => entry !== null);
    
    // Calculate time threshold based on period
    const now = Date.now();
    let threshold;
    
    switch (period) {
      case 'hour':
        threshold = now - 60 * 60 * 1000; // 1 hour ago
        break;
      case 'day':
        threshold = now - 24 * 60 * 60 * 1000; // 1 day ago
        break;
      case 'week':
        threshold = now - 7 * 24 * 60 * 60 * 1000; // 1 week ago
        break;
      case 'month':
        threshold = now - 30 * 24 * 60 * 60 * 1000; // 30 days ago
        break;
      default:
        threshold = now - 24 * 60 * 60 * 1000; // Default to 1 day
    }
    
    // Filter log entries by timestamp
    const filteredEntries = logEntries.filter(entry => entry.timestamp >= threshold);
    
    // Group errors by name
    const errorMetrics = {};
    
    filteredEntries.forEach(entry => {
      const errorName = entry.error?.name || 'Unknown Error';
      
      if (!errorMetrics[errorName]) {
        errorMetrics[errorName] = {
          count: 0,
          messages: {},
          endpoints: {},
          latestOccurrence: 0
        };
      }
      
      // Increment count
      errorMetrics[errorName].count++;
      
      // Track error message
      const errorMessage = entry.error?.message || 'No message';
      errorMetrics[errorName].messages[errorMessage] = (errorMetrics[errorName].messages[errorMessage] || 0) + 1;
      
      // Track endpoint
      const endpoint = entry.request?.url || 'unknown';
      errorMetrics[errorName].endpoints[endpoint] = (errorMetrics[errorName].endpoints[endpoint] || 0) + 1;
      
      // Track latest occurrence
      errorMetrics[errorName].latestOccurrence = Math.max(errorMetrics[errorName].latestOccurrence, entry.timestamp || 0);
    });
    
    // Sort errors by count (descending)
    const sortedErrors = Object.keys(errorMetrics).sort((a, b) => {
      return errorMetrics[b].count - errorMetrics[a].count;
    });
    
    // Format response
    const metrics = sortedErrors.map(errorName => ({
      errorName,
      ...errorMetrics[errorName]
    }));
    
    return res.status(200).json({
      period,
      timestamp: now,
      totalErrors: filteredEntries.length,
      metrics
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get performance metrics
 * @route GET /api/monitoring/performance
 * @access Private (Admin)
 */
exports.getPerformanceMetrics = async (req, res) => {
  try {
    // Get system metrics
    const systemMetrics = {
      uptime: process.uptime(),
      memoryUsage: {
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024), // MB
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024), // MB
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024), // MB
        external: Math.round(process.memoryUsage().external / 1024 / 1024) // MB
      },
      cpuUsage: process.cpuUsage(),
      osUptime: os.uptime(),
      totalMemory: Math.round(os.totalmem() / 1024 / 1024), // MB
      freeMemory: Math.round(os.freemem() / 1024 / 1024), // MB
      cpus: os.cpus().length,
      loadAverage: os.loadavg()
    };
    
    // Calculate memory usage percentage
    systemMetrics.memoryUsagePercentage = Math.round((systemMetrics.memoryUsage.rss / systemMetrics.totalMemory) * 100);
    
    // Calculate CPU usage percentage (approximation)
    const cpuUsagePercentage = Math.round((systemMetrics.loadAverage[0] / systemMetrics.cpus) * 100);
    systemMetrics.cpuUsagePercentage = Math.min(cpuUsagePercentage, 100); // Cap at 100%
    
    // Get MongoDB metrics
    const dbStats = await mongoose.connection.db.stats();
    
    const databaseMetrics = {
      collections: dbStats.collections,
      objects: dbStats.objects,
      dataSize: Math.round(dbStats.dataSize / 1024 / 1024), // MB
      storageSize: Math.round(dbStats.storageSize / 1024 / 1024), // MB
      indexes: dbStats.indexes,
      indexSize: Math.round(dbStats.indexSize / 1024 / 1024) // MB
    };
    
    return res.status(200).json({
      timestamp: Date.now(),
      system: systemMetrics,
      database: databaseMetrics
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
