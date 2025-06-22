const mongoose = require('mongoose');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Order = require('../models/order.model');
const AnalyticsEvent = require('../models/analytics.model');
const AuditLog = require('../models/auditLog.model');

/**
 * Core Analytics Controller
 * Implements Phase 1 Critical Analytics APIs
 */
class CoreAnalyticsController {

  /**
   * Get comprehensive platform analytics
   * @route GET /api/analytics/platform-overview
   */
  async getPlatformOverview(req, res) {
    try {
      const { timeRange = '30d', compareWith } = req.query;
      const { startDate, endDate } = this._parseTimeRange(timeRange);
      
      // Get current period metrics
      const currentMetrics = await this._calculatePlatformMetrics(startDate, endDate);
      
      // Get comparison metrics if requested
      let comparison = null;
      if (compareWith) {
        const { startDate: compStartDate, endDate: compEndDate } = this._parseTimeRange(compareWith);
        const comparisonMetrics = await this._calculatePlatformMetrics(compStartDate, compEndDate);
        comparison = this._calculateComparison(currentMetrics, comparisonMetrics);
      }

      // Get trending data for charts
      const trends = await this._getPlatformTrends(startDate, endDate);
      
      res.json({
        success: true,
        data: {
          metrics: currentMetrics,
          comparison,
          trends,
          timeRange: {
            start: startDate,
            end: endDate,
            period: timeRange
          }
        }
      });
    } catch (error) {
      console.error('Error getting platform overview:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve platform analytics',
        error: error.message
      });
    }
  }

  /**
   * Get user engagement analytics
   * @route GET /api/analytics/user-engagement
   */
  async getUserEngagement(req, res) {
    try {
      const { timeRange = '30d', userType = 'all', segmentBy = 'day' } = req.query;
      const { startDate, endDate } = this._parseTimeRange(timeRange);
      
      // Build user filter
      const userFilter = userType !== 'all' ? { role: userType } : {};
      
      // Get engagement metrics
      const engagement = await this._calculateUserEngagement(startDate, endDate, userFilter, segmentBy);
      
      // Get user activity trends
      const activityTrends = await this._getUserActivityTrends(startDate, endDate, userFilter, segmentBy);
      
      // Get retention metrics
      const retention = await this._calculateUserRetention(startDate, endDate, userFilter);
      
      res.json({
        success: true,
        data: {
          engagement,
          activityTrends,
          retention,
          timeRange: {
            start: startDate,
            end: endDate,
            period: timeRange
          },
          filters: {
            userType,
            segmentBy
          }
        }
      });
    } catch (error) {
      console.error('Error getting user engagement:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user engagement analytics',
        error: error.message
      });
    }
  }

  /**
   * Get revenue analytics
   * @route GET /api/analytics/revenue
   */
  async getRevenueAnalytics(req, res) {
    try {
      const { timeRange = '30d', currency = 'USD', segmentBy = 'day' } = req.query;
      const { startDate, endDate } = this._parseTimeRange(timeRange);
      
      // Get revenue metrics
      const revenue = await this._calculateRevenueMetrics(startDate, endDate, currency);
      
      // Get revenue trends
      const trends = await this._getRevenueTrends(startDate, endDate, currency, segmentBy);
      
      // Get top performing courses
      const topCourses = await this._getTopPerformingCourses(startDate, endDate, currency);
      
      // Get payment method breakdown
      const paymentMethods = await this._getPaymentMethodBreakdown(startDate, endDate);
      
      res.json({
        success: true,
        data: {
          revenue,
          trends,
          topCourses,
          paymentMethods,
          timeRange: {
            start: startDate,
            end: endDate,
            period: timeRange
          },
          filters: {
            currency,
            segmentBy
          }
        }
      });
    } catch (error) {
      console.error('Error getting revenue analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve revenue analytics',
        error: error.message
      });
    }
  }

  /**
   * Get course performance analytics
   * @route GET /api/analytics/course-performance
   */
  async getCoursePerformance(req, res) {
    try {
      const { timeRange = '30d', courseId, instructorId, sortBy = 'enrollments', limit = 20 } = req.query;
      const { startDate, endDate } = this._parseTimeRange(timeRange);
      
      // Build course filter
      let courseFilter = {};
      if (courseId) courseFilter._id = mongoose.Types.ObjectId(courseId);
      if (instructorId) courseFilter.instructor = mongoose.Types.ObjectId(instructorId);
      
      // Get course performance data
      const performance = await this._calculateCoursePerformance(startDate, endDate, courseFilter, sortBy, parseInt(limit));
      
      // Get completion rate trends
      const completionTrends = await this._getCourseCompletionTrends(startDate, endDate, courseFilter);
      
      // Get engagement metrics by course
      const engagementMetrics = await this._getCourseEngagementMetrics(startDate, endDate, courseFilter);
      
      res.json({
        success: true,
        data: {
          performance,
          completionTrends,
          engagementMetrics,
          timeRange: {
            start: startDate,
            end: endDate,
            period: timeRange
          },
          filters: {
            courseId,
            instructorId,
            sortBy,
            limit: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Error getting course performance:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course performance analytics',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Parse time range string into start and end dates
   */
  _parseTimeRange(timeRange) {
    const now = new Date();
    let startDate, endDate = new Date(now);
    
    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        // Custom range format: YYYY-MM-DD:YYYY-MM-DD
        if (timeRange.includes(':')) {
          const [start, end] = timeRange.split(':');
          startDate = new Date(start);
          endDate = new Date(end);
        } else {
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }
    }
    
    return { startDate, endDate };
  }

  /**
   * Calculate platform-wide metrics
   */
  async _calculatePlatformMetrics(startDate, endDate) {
    const [users, courses, enrollments, orders, events] = await Promise.all([
      // Total users and new users in period
      User.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            newInPeriod: [
              { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
              { $count: 'count' }
            ],
            byRole: [
              { $group: { _id: '$role', count: { $sum: 1 } } }
            ]
          }
        }
      ]),
      
      // Total courses and new courses in period
      Course.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            newInPeriod: [
              { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
              { $count: 'count' }
            ],
            published: [
              { $match: { status: 'published' } },
              { $count: 'count' }
            ]
          }
        }
      ]),
      
      // Enrollments in period
      Enrollment.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            inPeriod: [
              { $match: { enrollmentDate: { $gte: startDate, $lte: endDate } } },
              { $count: 'count' }
            ],
            completed: [
              { $match: { status: 'completed' } },
              { $count: 'count' }
            ]
          }
        }
      ]),
      
      // Revenue from orders
      Order.aggregate([
        {
          $match: {
            status: 'completed',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            orderCount: { $sum: 1 },
            avgOrderValue: { $avg: '$total' }
          }
        }
      ]),
      
      // Analytics events
      AnalyticsEvent.aggregate([
        {
          $match: {
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: '$eventType',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    return {
      users: {
        total: users[0]?.total[0]?.count || 0,
        newInPeriod: users[0]?.newInPeriod[0]?.count || 0,
        byRole: users[0]?.byRole || []
      },
      courses: {
        total: courses[0]?.total[0]?.count || 0,
        newInPeriod: courses[0]?.newInPeriod[0]?.count || 0,
        published: courses[0]?.published[0]?.count || 0
      },
      enrollments: {
        total: enrollments[0]?.total[0]?.count || 0,
        inPeriod: enrollments[0]?.inPeriod[0]?.count || 0,
        completed: enrollments[0]?.completed[0]?.count || 0
      },
      revenue: {
        total: orders[0]?.totalRevenue || 0,
        orderCount: orders[0]?.orderCount || 0,
        avgOrderValue: orders[0]?.avgOrderValue || 0
      },
      events: events || []
    };
  }

  /**
   * Calculate comparison between two metric sets
   */
  _calculateComparison(current, previous) {
    const calculateChange = (curr, prev) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return ((curr - prev) / prev) * 100;
    };

    return {
      users: {
        total: calculateChange(current.users.total, previous.users.total),
        newInPeriod: calculateChange(current.users.newInPeriod, previous.users.newInPeriod)
      },
      courses: {
        total: calculateChange(current.courses.total, previous.courses.total),
        newInPeriod: calculateChange(current.courses.newInPeriod, previous.courses.newInPeriod)
      },
      enrollments: {
        total: calculateChange(current.enrollments.total, previous.enrollments.total),
        inPeriod: calculateChange(current.enrollments.inPeriod, previous.enrollments.inPeriod)
      },
      revenue: {
        total: calculateChange(current.revenue.total, previous.revenue.total),
        orderCount: calculateChange(current.revenue.orderCount, previous.revenue.orderCount)
      }
    };
  }

  /**
   * Get platform trends over time
   */
  async _getPlatformTrends(startDate, endDate) {
    // Implementation for trending data would go here
    // This is a simplified version
    return {
      userGrowth: [],
      enrollmentTrends: [],
      revenueTrends: []
    };
  }

  /**
   * Calculate user engagement metrics
   */
  async _calculateUserEngagement(startDate, endDate, userFilter, segmentBy) {
    // Implementation for user engagement calculation
    return {
      activeUsers: 0,
      sessionDuration: 0,
      pageViews: 0,
      bounceRate: 0
    };
  }

  /**
   * Get user activity trends
   */
  async _getUserActivityTrends(startDate, endDate, userFilter, segmentBy) {
    // Implementation for activity trends
    return [];
  }

  /**
   * Calculate user retention metrics
   */
  async _calculateUserRetention(startDate, endDate, userFilter) {
    // Implementation for retention calculation
    return {
      day1: 0,
      day7: 0,
      day30: 0
    };
  }

  /**
   * Calculate revenue metrics
   */
  async _calculateRevenueMetrics(startDate, endDate, currency) {
    // Implementation for revenue calculation
    return {
      totalRevenue: 0,
      recurringRevenue: 0,
      oneTimeRevenue: 0,
      refunds: 0
    };
  }

  /**
   * Get revenue trends
   */
  async _getRevenueTrends(startDate, endDate, currency, segmentBy) {
    // Implementation for revenue trends
    return [];
  }

  /**
   * Get top performing courses
   */
  async _getTopPerformingCourses(startDate, endDate, currency) {
    // Implementation for top courses
    return [];
  }

  /**
   * Get payment method breakdown
   */
  async _getPaymentMethodBreakdown(startDate, endDate) {
    // Implementation for payment methods
    return [];
  }

  /**
   * Calculate course performance
   */
  async _calculateCoursePerformance(startDate, endDate, courseFilter, sortBy, limit) {
    // Implementation for course performance
    return [];
  }

  /**
   * Get course completion trends
   */
  async _getCourseCompletionTrends(startDate, endDate, courseFilter) {
    // Implementation for completion trends
    return [];
  }

  /**
   * Get course engagement metrics
   */
  async _getCourseEngagementMetrics(startDate, endDate, courseFilter) {
    // Implementation for engagement metrics
    return [];
  }
}

module.exports = new CoreAnalyticsController();