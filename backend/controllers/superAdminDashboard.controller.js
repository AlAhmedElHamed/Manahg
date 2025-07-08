/**
 * Super Admin Dashboard Controller
 * Handles platform-wide system administration and multi-tenant management
 */

const Tenant = require('../models/tenant.model');
const User = require('../models/user.model');
const School = require('../models/school.model');
const Course = require('../models/course.model');
const Subscription = require('../models/subscription.model');
const { errorHandler } = require('../utils/errorHandler');
const mongoose = require('mongoose');

/**
 * Get super admin dashboard overview
 * @route GET /api/superadmin/dashboard
 * @access Private (Super Admin)
 */
exports.getDashboard = async (req, res) => {
  try {
    // Get platform-wide statistics
    const totalTenants = await Tenant.countDocuments();
    const activeTenants = await Tenant.countDocuments({ status: 'active' });
    const totalUsers = await User.countDocuments();
    const totalSchools = await School.countDocuments();
    const totalCourses = await Course.countDocuments();
    
    // Get growth metrics (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newTenants = await Tenant.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    const newUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    const newSchools = await School.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    const newCourses = await Course.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Get tenant distribution by status
    const tenantsByStatus = await Tenant.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get tenant distribution by plan
    const tenantsByPlan = await Tenant.aggregate([
      {
        $group: {
          _id: '$plan',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent tenants (last 10)
    const recentTenants = await Tenant.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name domain status plan createdAt');

    // Get system health indicators
    const systemHealth = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      platform: process.platform
    };

    // Calculate revenue metrics (mock data - replace with actual billing integration)
    const monthlyRevenue = await calculateMonthlyRevenue();
    const yearlyRevenue = await calculateYearlyRevenue();

    // Get security alerts (mock data - replace with actual security monitoring)
    const securityAlerts = await getSecurityAlerts();

    return res.status(200).json({
      overview: {
        totalTenants,
        activeTenants,
        totalUsers,
        totalSchools,
        totalCourses,
        newTenants,
        newUsers,
        newSchools,
        newCourses
      },
      distribution: {
        tenantsByStatus,
        tenantsByPlan
      },
      recentActivity: {
        tenants: recentTenants
      },
      systemHealth,
      revenue: {
        monthly: monthlyRevenue,
        yearly: yearlyRevenue
      },
      securityAlerts
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get platform-wide statistics
 * @route GET /api/superadmin/dashboard/platform-stats
 * @access Private (Super Admin)
 */
exports.getPlatformStats = async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Get date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }

    // Get tenant growth over time
    const tenantGrowth = await Tenant.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Get user growth over time
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Get course creation trends
    const courseGrowth = await Course.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Get top performing tenants
    const topTenants = await Tenant.find({ status: 'active' })
      .sort({ 'stats.totalUsers': -1 })
      .limit(10)
      .select('name domain plan stats');

    return res.status(200).json({
      period,
      dateRange: { startDate, endDate },
      growth: {
        tenants: tenantGrowth,
        users: userGrowth,
        courses: courseGrowth
      },
      topTenants
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get system health monitoring data
 * @route GET /api/superadmin/dashboard/system-health
 * @access Private (Super Admin)
 */
exports.getSystemHealth = async (req, res) => {
  try {
    // System metrics
    const systemMetrics = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      nodeVersion: process.version,
      platform: process.platform,
      timestamp: new Date()
    };

    // Database health check
    const dbHealth = await checkDatabaseHealth();

    // Service status checks
    const serviceStatus = await checkServiceStatus();

    // Performance metrics
    const performanceMetrics = await getPerformanceMetrics();

    return res.status(200).json({
      system: systemMetrics,
      database: dbHealth,
      services: serviceStatus,
      performance: performanceMetrics,
      status: 'healthy', // Overall system status
      lastChecked: new Date()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get security alerts and monitoring data
 * @route GET /api/superadmin/dashboard/security-alerts
 * @access Private (Super Admin)
 */
exports.getSecurityAlerts = async (req, res) => {
  try {
    const { severity, limit = 50 } = req.query;
    
    // Get security alerts (mock implementation - replace with actual security monitoring)
    const alerts = await getSecurityAlerts(severity, limit);
    
    // Get security metrics
    const securityMetrics = {
      totalAlerts: alerts.length,
      criticalAlerts: alerts.filter(alert => alert.severity === 'critical').length,
      highAlerts: alerts.filter(alert => alert.severity === 'high').length,
      mediumAlerts: alerts.filter(alert => alert.severity === 'medium').length,
      lowAlerts: alerts.filter(alert => alert.severity === 'low').length
    };

    // Get recent failed login attempts
    const failedLogins = await getFailedLoginAttempts();

    // Get suspicious activities
    const suspiciousActivities = await getSuspiciousActivities();

    return res.status(200).json({
      alerts,
      metrics: securityMetrics,
      failedLogins,
      suspiciousActivities,
      lastUpdated: new Date()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get tenant management data
 * @route GET /api/superadmin/tenants
 * @access Private (Super Admin)
 */
exports.getTenantManagement = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, plan, search } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    // Build query based on filters
    const query = {};
    if (status) query.status = status;
    if (plan) query.plan = plan;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { domain: { $regex: search, $options: 'i' } },
        { contactEmail: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Execute query with pagination
    const tenants = await Tenant.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('subscriptionId', 'name price billingCycle')
      .select('name domain status plan contactEmail createdAt stats');
    
    // Get total count for pagination
    const totalTenants = await Tenant.countDocuments(query);
    
    return res.status(200).json({
      tenants,
      pagination: {
        totalPages: Math.ceil(totalTenants / limitNum),
        currentPage: pageNum,
        totalTenants,
        hasNext: pageNum < Math.ceil(totalTenants / limitNum),
        hasPrev: pageNum > 1
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Helper functions

/**
 * Calculate monthly revenue (mock implementation)
 */
async function calculateMonthlyRevenue() {
  // This should integrate with your actual billing system
  // For now, returning mock data
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  // Mock calculation based on active subscriptions
  const activeSubscriptions = await Subscription.find({ status: 'active' });
  const monthlyRevenue = activeSubscriptions.reduce((total, sub) => {
    return total + (sub.price || 0);
  }, 0);
  
  return {
    current: monthlyRevenue,
    previous: monthlyRevenue * 0.9, // Mock previous month data
    growth: 10 // Mock growth percentage
  };
}

/**
 * Calculate yearly revenue (mock implementation)
 */
async function calculateYearlyRevenue() {
  const monthlyRevenue = await calculateMonthlyRevenue();
  return {
    current: monthlyRevenue.current * 12,
    previous: monthlyRevenue.previous * 12,
    growth: monthlyRevenue.growth
  };
}

/**
 * Get security alerts (mock implementation)
 */
async function getSecurityAlerts(severity = null, limit = 50) {
  // This should integrate with your actual security monitoring system
  // For now, returning mock data
  const mockAlerts = [
    {
      id: '1',
      type: 'failed_login',
      severity: 'medium',
      message: 'Multiple failed login attempts detected',
      timestamp: new Date(),
      resolved: false
    },
    {
      id: '2',
      type: 'suspicious_activity',
      severity: 'high',
      message: 'Unusual API access pattern detected',
      timestamp: new Date(Date.now() - 3600000),
      resolved: false
    }
  ];
  
  let filteredAlerts = mockAlerts;
  if (severity) {
    filteredAlerts = mockAlerts.filter(alert => alert.severity === severity);
  }
  
  return filteredAlerts.slice(0, limit);
}

/**
 * Check database health
 */
async function checkDatabaseHealth() {
  try {
    const dbStats = await mongoose.connection.db.stats();
    return {
      status: 'healthy',
      collections: dbStats.collections,
      dataSize: dbStats.dataSize,
      indexSize: dbStats.indexSize,
      storageSize: dbStats.storageSize,
      connected: mongoose.connection.readyState === 1
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      connected: false
    };
  }
}

/**
 * Check service status
 */
async function checkServiceStatus() {
  return {
    api: 'healthy',
    database: 'healthy',
    cache: 'healthy',
    email: 'healthy',
    storage: 'healthy'
  };
}

/**
 * Get performance metrics
 */
async function getPerformanceMetrics() {
  return {
    averageResponseTime: 150, // ms
    requestsPerMinute: 1200,
    errorRate: 0.5, // percentage
    activeConnections: 45
  };
}

/**
 * Get failed login attempts
 */
async function getFailedLoginAttempts() {
  // Mock implementation - replace with actual security logging
  return [
    {
      ip: '192.168.1.100',
      attempts: 5,
      lastAttempt: new Date(),
      blocked: false
    }
  ];
}

/**
 * Get suspicious activities
 */
async function getSuspiciousActivities() {
  // Mock implementation - replace with actual security monitoring
  return [
    {
      type: 'unusual_access_pattern',
      description: 'User accessing multiple tenant data',
      timestamp: new Date(),
      severity: 'high'
    }
  ];
}