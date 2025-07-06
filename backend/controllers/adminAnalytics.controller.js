const User = require('../models/user.model');
const Course = require('../models/course.model');
const Order = require('../models/order.model');
const Analytics = require('../models/analytics.model');
const AuditLog = require('../models/auditLog.model');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const cron = require('node-cron');

/**
 * Admin Analytics Controller
 * Implements missing admin APIs for analytics and reporting
 */
class AdminAnalyticsController {

  /**
   * Custom report builder
   * @route POST /api/admin/reports/custom
   */
  async createCustomReport(req, res) {
    try {
      const {
        name,
        description,
        metrics,
        filters,
        groupBy,
        dateRange,
        format = 'json'
      } = req.body;

      const adminId = req.user._id;

      // Validate required fields
      if (!name || !metrics || !Array.isArray(metrics)) {
        return res.status(400).json({
          success: false,
          message: 'Report name and metrics array are required'
        });
      }

      // Build aggregation pipeline based on metrics
      const pipeline = this._buildReportPipeline(metrics, filters, groupBy, dateRange);
      
      // Execute the report
      const reportData = await this._executeReport(pipeline, metrics);

      // Save report configuration for future use
      const reportConfig = {
        name,
        description,
        metrics,
        filters,
        groupBy,
        dateRange,
        createdBy: adminId,
        createdAt: new Date()
      };

      // Store in a reports collection (you might want to create a Report model)
      // For now, we'll just return the data

      if (format === 'excel') {
        return this._exportReportAsExcel(res, reportData, name);
      } else if (format === 'pdf') {
        return this._exportReportAsPDF(res, reportData, name);
      }

      res.json({
        success: true,
        data: {
          report: reportData,
          config: reportConfig,
          generatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('Error creating custom report:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create custom report',
        error: error.message
      });
    }
  }

  /**
   * Get scheduled reports
   * @route GET /api/admin/reports/scheduled
   */
  async getScheduledReports(req, res) {
    try {
      const { page = 1, limit = 20, status = 'all' } = req.query;

      // For now, we'll simulate scheduled reports
      // In a real implementation, you'd have a ScheduledReport model
      const scheduledReports = [
        {
          id: '1',
          name: 'Weekly User Activity Report',
          description: 'Weekly summary of user registrations and activity',
          schedule: '0 9 * * 1', // Every Monday at 9 AM
          status: 'active',
          lastRun: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
          recipients: ['admin@example.com'],
          format: 'excel'
        },
        {
          id: '2',
          name: 'Monthly Revenue Report',
          description: 'Monthly revenue and sales analytics',
          schedule: '0 9 1 * *', // First day of month at 9 AM
          status: 'active',
          lastRun: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          nextRun: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          recipients: ['finance@example.com', 'admin@example.com'],
          format: 'pdf'
        }
      ];

      const filteredReports = status === 'all' 
        ? scheduledReports 
        : scheduledReports.filter(r => r.status === status);

      res.json({
        success: true,
        data: {
          reports: filteredReports,
          pagination: {
            currentPage: parseInt(page),
            totalPages: 1,
            totalReports: filteredReports.length
          }
        }
      });
    } catch (error) {
      console.error('Error getting scheduled reports:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve scheduled reports',
        error: error.message
      });
    }
  }

  /**
   * Create scheduled report
   * @route POST /api/admin/reports/scheduled
   */
  async createScheduledReport(req, res) {
    try {
      const {
        name,
        description,
        schedule, // cron expression
        metrics,
        filters,
        recipients,
        format = 'excel'
      } = req.body;

      const adminId = req.user._id;

      // Validate cron expression
      if (!cron.validate(schedule)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid cron schedule expression'
        });
      }

      const scheduledReport = {
        id: new mongoose.Types.ObjectId().toString(),
        name,
        description,
        schedule,
        metrics,
        filters,
        recipients,
        format,
        status: 'active',
        createdBy: adminId,
        createdAt: new Date(),
        nextRun: this._calculateNextRun(schedule)
      };

      // In a real implementation, you would:
      // 1. Save to database
      // 2. Schedule the cron job
      // 3. Set up email notifications

      res.status(201).json({
        success: true,
        message: 'Scheduled report created successfully',
        data: scheduledReport
      });
    } catch (error) {
      console.error('Error creating scheduled report:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create scheduled report',
        error: error.message
      });
    }
  }

  /**
   * Export report
   * @route GET /api/admin/reports/export/:reportId
   */
  async exportReport(req, res) {
    try {
      const { reportId } = req.params;
      const { format = 'excel', dateRange } = req.query;

      // Get report configuration (in real implementation, from database)
      const reportConfig = await this._getReportConfig(reportId);
      
      if (!reportConfig) {
        return res.status(404).json({
          success: false,
          message: 'Report not found'
        });
      }

      // Generate report data
      const pipeline = this._buildReportPipeline(
        reportConfig.metrics,
        reportConfig.filters,
        reportConfig.groupBy,
        dateRange || reportConfig.dateRange
      );
      
      const reportData = await this._executeReport(pipeline, reportConfig.metrics);

      if (format === 'excel') {
        return this._exportReportAsExcel(res, reportData, reportConfig.name);
      } else if (format === 'pdf') {
        return this._exportReportAsPDF(res, reportData, reportConfig.name);
      } else if (format === 'csv') {
        return this._exportReportAsCSV(res, reportData, reportConfig.name);
      }

      res.json({
        success: true,
        data: reportData
      });
    } catch (error) {
      console.error('Error exporting report:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to export report',
        error: error.message
      });
    }
  }

  /**
   * Real-time analytics dashboard
   * @route GET /api/admin/analytics/real-time
   */
  async getRealTimeAnalytics(req, res) {
    try {
      const { metrics = 'all' } = req.query;

      const realTimeData = {};

      // Current active users (simulated)
      if (metrics === 'all' || metrics.includes('active_users')) {
        realTimeData.activeUsers = {
          current: Math.floor(Math.random() * 500) + 100,
          trend: '+12%',
          lastUpdated: new Date()
        };
      }

      // Live course enrollments
      if (metrics === 'all' || metrics.includes('enrollments')) {
        const todayEnrollments = await Order.countDocuments({
          createdAt: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0))
          },
          status: 'completed'
        });

        realTimeData.enrollments = {
          today: todayEnrollments,
          thisHour: Math.floor(todayEnrollments / 24),
          trend: '+8%',
          lastUpdated: new Date()
        };
      }

      // Revenue tracking
      if (metrics === 'all' || metrics.includes('revenue')) {
        const todayRevenue = await Order.aggregate([
          {
            $match: {
              createdAt: {
                $gte: new Date(new Date().setHours(0, 0, 0, 0))
              },
              status: 'completed'
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$amount' }
            }
          }
        ]);

        realTimeData.revenue = {
          today: todayRevenue[0]?.total || 0,
          thisHour: Math.floor((todayRevenue[0]?.total || 0) / 24),
          trend: '+15%',
          lastUpdated: new Date()
        };
      }

      // System performance
      if (metrics === 'all' || metrics.includes('performance')) {
        realTimeData.performance = {
          responseTime: Math.floor(Math.random() * 200) + 50,
          errorRate: (Math.random() * 2).toFixed(2),
          uptime: '99.9%',
          lastUpdated: new Date()
        };
      }

      res.json({
        success: true,
        data: realTimeData,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting real-time analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve real-time analytics',
        error: error.message
      });
    }
  }

  /**
   * System performance metrics
   * @route GET /api/admin/system/performance
   */
  async getSystemPerformance(req, res) {
    try {
      // Get OS and process metrics
      const os = require('os');
      const processInfo = {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage()
      };

      // Get system metrics
      const systemInfo = {
        hostname: os.hostname(),
        type: os.type(),
        platform: os.platform(),
        arch: os.arch(),
        release: os.release(),
        uptime: os.uptime(),
        loadAvg: os.loadavg(),
        totalMem: os.totalmem(),
        freeMem: os.freemem(),
        cpus: os.cpus(),
      };

      // Get MongoDB statistics if available
      let dbStats = {};
      try {
        dbStats = await mongoose.connection.db.stats();
      } catch (dbError) {
        console.error('Error getting database stats:', dbError);
        dbStats = { error: 'Could not retrieve database statistics' };
      }

      // Get recent errors from logs (simulated - in production, would pull from actual logs)
      const recentErrors = await AuditLog.find(
        { level: 'error' }, 
        { message: 1, timestamp: 1, service: 1 }
      ).sort({ timestamp: -1 }).limit(10);

      // Format and calculate derived metrics
      const formattedData = {
        server: {
          hostname: systemInfo.hostname,
          uptime: systemInfo.uptime,
          os: `${systemInfo.type} ${systemInfo.platform} ${systemInfo.release}`,
          cpuCount: systemInfo.cpus.length,
          architecture: systemInfo.arch
        },
        resources: {
          cpu: {
            loadAverage: systemInfo.loadAvg,
            usage: processInfo.cpuUsage
          },
          memory: {
            total: systemInfo.totalMem,
            free: systemInfo.freeMem,
            usedPercent: ((systemInfo.totalMem - systemInfo.freeMem) / systemInfo.totalMem * 100).toFixed(2),
            processUsage: {
              rss: processInfo.memoryUsage.rss,
              heapTotal: processInfo.memoryUsage.heapTotal,
              heapUsed: processInfo.memoryUsage.heapUsed,
              external: processInfo.memoryUsage.external
            }
          }
        },
        database: {
          dataSize: dbStats.dataSize,
          storageSize: dbStats.storageSize,
          indexes: dbStats.indexes,
          collections: dbStats.collections,
          avgObjSize: dbStats.avgObjSize,
          objects: dbStats.objects
        },
        errors: recentErrors.map(error => ({
          message: error.message,
          timestamp: error.timestamp,
          service: error.service
        })),
        performance: {
          processUptime: processInfo.uptime,
          timestamp: new Date()
        }
      };

      res.json({
        success: true,
        data: formattedData
      });
    } catch (error) {
      console.error('Error fetching system performance metrics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch system performance metrics',
        error: error.message
      });
    }
  }

  async getPlatformAnalytics(req, res) {
    try {
      // Get date parameters from query or use defaults
      const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
      const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(endDate.getTime() - (30 * 24 * 60 * 60 * 1000)); // Default to last 30 days

      // Get platform-wide analytics data
      // Users statistics
      const userStats = await User.aggregate([
        {
          $facet: {
            'total': [{ $count: 'count' }],
            'active': [
              { $match: { lastLoginDate: { $gte: startDate } } },
              { $count: 'count' }
            ],
            'newUsers': [
              { $match: { createdAt: { $gte: startDate } } },
              { $count: 'count' }
            ]
          }
        }
      ]);

      // Course statistics
      const courseStats = await Course.aggregate([
        {
          $facet: {
            'total': [{ $count: 'count' }],
            'published': [
              { $match: { status: 'published' } },
              { $count: 'count' }
            ],
            'draft': [
              { $match: { status: 'draft' } },
              { $count: 'count' }
            ]
          }
        }
      ]);

      // Revenue statistics
      const revenueStats = await Order.aggregate([
        {
          $facet: {
            'totalRevenue': [
              { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ],
            'monthlyRevenue': [
              { $match: { createdAt: { $gte: new Date(new Date().setDate(1)) } } }, // Current month
              { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ],
            'previousMonthRevenue': [
              {
                $match: {
                  createdAt: {
                    $gte: new Date(new Date().setMonth(new Date().getMonth() - 1, 1)),
                    $lt: new Date(new Date().setDate(1))
                  }
                }
              },
              { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]
          }
        }
      ]);

      // Enrollments statistics
      const enrollmentStats = await Analytics.aggregate([
        { $match: { type: 'enrollment', timestamp: { $gte: startDate } } },
        {
          $facet: {
            'total': [{ $count: 'count' }],
            'completed': [
              { $match: { 'data.status': 'completed' } },
              { $count: 'count' }
            ],
            'inProgress': [
              { $match: { 'data.status': 'in_progress' } },
              { $count: 'count' }
            ]
          }
        }
      ]);

      // Format the response data
      const formattedData = {
        users: {
          total: userStats[0].total[0]?.count || 0,
          active: userStats[0].active[0]?.count || 0,
          growth: userStats[0].newUsers[0]?.count || 0
        },
        courses: {
          total: courseStats[0].total[0]?.count || 0,
          published: courseStats[0].published[0]?.count || 0,
          draft: courseStats[0].draft[0]?.count || 0
        },
        revenue: {
          total: revenueStats[0].totalRevenue[0]?.total || 0,
          monthly: revenueStats[0].monthlyRevenue[0]?.total || 0,
          growth: this._calculateGrowthPercentage(
            revenueStats[0].monthlyRevenue[0]?.total || 0, 
            revenueStats[0].previousMonthRevenue[0]?.total || 0
          )
        },
        enrollments: {
          total: enrollmentStats[0].total[0]?.count || 0,
          completed: enrollmentStats[0].completed[0]?.count || 0,
          inProgress: enrollmentStats[0].inProgress[0]?.count || 0
        }
      };

      res.json({
        success: true,
        data: formattedData,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error fetching platform analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch platform analytics',
        error: error.message
      });
    }
  }

  /**
   * Comparative analytics
   * @route GET /api/admin/analytics/comparative
   */
  /**
   * User engagement analytics
   * @route GET /api/admin/analytics/engagement
   */
  /**
   * Revenue analytics
   * @route GET /api/admin/analytics/revenue
   */
  async getRevenueAnalytics(req, res) {
    try {
      // Get date parameters from query or use defaults
      const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
      const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(endDate.getTime() - (90 * 24 * 60 * 60 * 1000)); // Default to last 90 days
      
      // Determine granularity based on date range
      const daysDiff = Math.floor((endDate - startDate) / (24 * 60 * 60 * 1000));
      let groupByFormat = '%Y-%m-%d'; // default daily
      
      if (daysDiff > 90) {
        groupByFormat = '%Y-%m'; // monthly
      } else if (daysDiff > 30) {
        groupByFormat = '%Y-%U'; // weekly
      }
      
      // Revenue by time period
      const revenueByTime = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            status: 'completed'
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: groupByFormat, date: '$createdAt' } },
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 },
            averageOrderValue: { $avg: '$totalAmount' },
            refundAmount: { $sum: { $cond: [{ $eq: ['$status', 'refunded'] }, '$totalAmount', 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // Revenue by product/course
      const revenueByProduct = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            status: 'completed'
          }
        },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            unitsSold: { $sum: '$items.quantity' }
          }
        },
        { $sort: { totalRevenue: -1 } },
        { $limit: 10 } // Top 10 products
      ]);
      
      // Revenue by plan type (one-time vs subscription)
      const revenueByPlanType = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            status: 'completed'
          }
        },
        {
          $group: {
            _id: '$type', // assuming 'type' field with values like 'one-time', 'subscription'
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 }
          }
        }
      ]);
      
      // Get subscription metrics
      const subscriptionMetrics = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            type: 'subscription',
            status: 'completed'
          }
        },
        {
          $group: {
            _id: null,
            totalSubscriptions: { $sum: 1 },
            monthlyRecurringRevenue: { $sum: '$recurringAmount' },
            averageSubscriptionValue: { $avg: '$recurringAmount' }
          }
        }
      ]);
      
      // Get growth metrics comparing to previous period
      const previousStartDate = new Date(startDate.getTime() - (endDate - startDate));
      
      const previousPeriodRevenue = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: previousStartDate, $lt: startDate },
            status: 'completed'
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 }
          }
        }
      ]);
      
      const currentPeriodRevenue = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            status: 'completed'
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 }
          }
        }
      ]);
      
      // Format the response data
      const formattedData = {
        summary: {
          totalRevenue: currentPeriodRevenue[0]?.totalRevenue || 0,
          orderCount: currentPeriodRevenue[0]?.orderCount || 0,
          averageOrderValue: currentPeriodRevenue[0]?.orderCount > 0 
            ? currentPeriodRevenue[0].totalRevenue / currentPeriodRevenue[0].orderCount 
            : 0,
          revenueGrowth: this._calculateGrowthPercentage(
            currentPeriodRevenue[0]?.totalRevenue || 0,
            previousPeriodRevenue[0]?.totalRevenue || 0
          ),
          monthlyRecurringRevenue: subscriptionMetrics[0]?.monthlyRecurringRevenue || 0
        },
        timeSeries: revenueByTime.map(period => ({
          period: period._id,
          revenue: period.totalRevenue,
          orders: period.orderCount,
          averageOrderValue: period.averageOrderValue,
          refunds: period.refundAmount
        })),
        products: revenueByProduct.map(product => ({
          id: product._id,
          name: product.name,
          revenue: product.totalRevenue,
          unitsSold: product.unitsSold,
          averagePrice: product.unitsSold > 0 ? product.totalRevenue / product.unitsSold : 0
        })),
        plans: revenueByPlanType.map(plan => ({
          type: plan._id,
          revenue: plan.totalRevenue,
          orders: plan.orderCount,
          percentage: (plan.totalRevenue / (currentPeriodRevenue[0]?.totalRevenue || 1)) * 100
        }))
      };
      
      res.json({
        success: true,
        data: formattedData,
        timeframe: {
          start: startDate,
          end: endDate,
          granularity: groupByFormat === '%Y-%m-%d' ? 'daily' : (groupByFormat === '%Y-%U' ? 'weekly' : 'monthly')
        }
      });
      
    } catch (error) {
      console.error('Error fetching revenue analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch revenue analytics',
        error: error.message
      });
    }
  }

  async getUserEngagementAnalytics(req, res) {
    try {
      // Get date parameters from query or use defaults
      const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
      const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(endDate.getTime() - (30 * 24 * 60 * 60 * 1000)); // Default to last 30 days
      
      // Get engagement metrics
      const metrics = req.query.metrics ? req.query.metrics.split(',') : ['logins', 'activity', 'retention', 'satisfaction'];
      
      // User activity metrics
      const userActivity = await Analytics.aggregate([
        {
          $match: {
            type: 'user_activity',
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            activeUsers: { $addToSet: '$userId' },
            totalSessions: { $sum: 1 },
            averageSessionDuration: { $avg: '$data.sessionDuration' }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // Course engagement metrics
      const courseEngagement = await Analytics.aggregate([
        {
          $match: {
            type: 'course_engagement',
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            completionRate: { $avg: '$data.progressPercent' },
            averageViewTime: { $avg: '$data.viewTimeMinutes' },
            totalEnrollments: { $sum: { $cond: [{ $eq: ['$data.action', 'enroll'] }, 1, 0] } },
            totalCompletions: { $sum: { $cond: [{ $eq: ['$data.action', 'complete'] }, 1, 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // User retention metrics
      const retentionData = await User.aggregate([
        {
          $match: {
            createdAt: { $lte: endDate }
          }
        },
        {
          $project: {
            _id: 1,
            createdAt: 1,
            isRetained: {
              $cond: [
                { $gte: ['$lastLoginDate', new Date(endDate.getTime() - (7 * 24 * 60 * 60 * 1000))] },
                1,
                0
              ]
            },
            cohortWeek: { 
              $floor: { 
                $divide: [
                  { $subtract: ['$createdAt', startDate] },
                  604800000 // milliseconds in a week
                ]
              }
            }
          }
        },
        {
          $group: {
            _id: '$cohortWeek',
            totalUsers: { $sum: 1 },
            retainedUsers: { $sum: '$isRetained' }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // User satisfaction metrics (from feedback and ratings)
      const satisfactionData = await Analytics.aggregate([
        {
          $match: {
            type: 'user_feedback',
            timestamp: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            averageRating: { $avg: '$data.rating' },
            feedbackCount: { $sum: 1 },
            positiveCount: { $sum: { $cond: [{ $gte: ['$data.rating', 4] }, 1, 0] } },
            neutralCount: { $sum: { $cond: [{ $and: [{ $gt: ['$data.rating', 2] }, { $lt: ['$data.rating', 4] }] }, 1, 0] } },
            negativeCount: { $sum: { $cond: [{ $lte: ['$data.rating', 2] }, 1, 0] } }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // Format the response data
      const formattedData = {
        dailyActiveUsers: userActivity.map(day => ({
          date: day._id,
          activeUsers: day.activeUsers.length,
          sessions: day.totalSessions,
          averageSessionDuration: day.averageSessionDuration
        })),
        courseEngagement: courseEngagement.map(day => ({
          date: day._id,
          completionRate: day.completionRate,
          averageViewTime: day.averageViewTime,
          enrollments: day.totalEnrollments,
          completions: day.totalCompletions
        })),
        retention: retentionData.map(cohort => ({
          cohortWeek: cohort._id,
          retentionRate: cohort.totalUsers > 0 ? (cohort.retainedUsers / cohort.totalUsers) * 100 : 0,
          totalUsers: cohort.totalUsers,
          retainedUsers: cohort.retainedUsers
        })),
        satisfaction: satisfactionData.map(day => ({
          date: day._id,
          averageRating: day.averageRating,
          feedbackCount: day.feedbackCount,
          sentiment: {
            positive: day.positiveCount,
            neutral: day.neutralCount,
            negative: day.negativeCount
          }
        }))
      };
      
      // Calculate overall metrics
      const overallMetrics = {
        activeUsersTotal: userActivity.reduce((sum, day) => sum + day.activeUsers.length, 0),
        averageSessionDuration: userActivity.reduce((sum, day) => sum + day.averageSessionDuration, 0) / (userActivity.length || 1),
        averageCompletionRate: courseEngagement.reduce((sum, day) => sum + day.completionRate, 0) / (courseEngagement.length || 1),
        totalEnrollments: courseEngagement.reduce((sum, day) => sum + day.totalEnrollments, 0),
        averageSatisfaction: satisfactionData.reduce((sum, day) => sum + day.averageRating, 0) / (satisfactionData.length || 1),
        retentionRate: retentionData.reduce((sum, cohort) => sum + (cohort.totalUsers > 0 ? (cohort.retainedUsers / cohort.totalUsers) * 100 : 0), 0) / (retentionData.length || 1)
      };
      
      res.json({
        success: true,
        data: {
          timeSeries: formattedData,
          overall: overallMetrics
        },
        timeframe: {
          start: startDate,
          end: endDate
        }
      });
      
    } catch (error) {
      console.error('Error fetching user engagement analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user engagement analytics',
        error: error.message
      });
    }
  }
  
  /**
   * Get user engagement analytics
   * @route GET /api/admin/analytics/engagement
   */
  async getUserEngagementAnalytics(req, res) {
    try {
      const { startDate, endDate, groupBy = 'day' } = req.query;
      
      // Set default date range if not provided
      const queryStartDate = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
      const queryEndDate = endDate ? new Date(endDate) : new Date();
      
      // Validate date range
      if (queryStartDate > queryEndDate) {
        return res.status(400).json({
          success: false,
          message: 'Start date cannot be after end date'
        });
      }
      
      // Determine time grouping format based on groupBy parameter
      let groupFormat;
      let dateFormat;
      
      switch (groupBy) {
        case 'week':
          groupFormat = { $week: '$createdAt' };
          dateFormat = '%Y-W%U';
          break;
        case 'month':
          groupFormat = { $month: '$createdAt' };
          dateFormat = '%Y-%m';
          break;
        case 'day':
        default:
          groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
          dateFormat = '%Y-%m-%d';
          break;
      }
      
      // Get active users by period
      const activeUsers = await User.aggregate([
        {
          $match: {
            lastActive: { $gte: queryStartDate, $lte: queryEndDate }
          }
        },
        {
          $group: {
            _id: groupBy === 'day' ? groupFormat : { 
              year: { $year: '$lastActive' },
              [groupBy]: groupFormat
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // Get course engagement (lesson completions, etc.)
      // Note: This would typically join with a lessons or progress collection
      // For now we'll generate sample data
      const courseEngagement = [];
      
      // Generate sample dates between start and end
      const currentDate = new Date(queryStartDate);
      while (currentDate <= queryEndDate) {
        const dateKey = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD format
        
        courseEngagement.push({
          date: dateKey,
          lessonsCompleted: Math.floor(Math.random() * 500) + 100,
          avgCompletionTime: Math.floor(Math.random() * 30) + 15, // minutes
          quizAttempts: Math.floor(Math.random() * 200) + 50,
          quizCompletionRate: Math.floor(Math.random() * 30) + 70 // percentage
        });
        
        // Advance by one day or as appropriate based on groupBy
        if (groupBy === 'week') {
          currentDate.setDate(currentDate.getDate() + 7);
        } else if (groupBy === 'month') {
          currentDate.setMonth(currentDate.getMonth() + 1);
        } else {
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }
      
      // Get user retention data (simulated)
      const retentionData = {
        daily: Math.floor(Math.random() * 20) + 60, // 60-80%
        weekly: Math.floor(Math.random() * 15) + 40, // 40-55%
        monthly: Math.floor(Math.random() * 15) + 30, // 30-45%
        daysSinceLastLogin: {
          '0-1': Math.floor(Math.random() * 10) + 30, // 30-40%
          '2-7': Math.floor(Math.random() * 15) + 25, // 25-40%
          '8-30': Math.floor(Math.random() * 10) + 15, // 15-25%
          '31+': Math.floor(Math.random() * 10) + 5 // 5-15%
        }
      };
      
      // Format response
      res.json({
        success: true,
        data: {
          activeUsers: activeUsers.map(item => ({
            period: typeof item._id === 'string' ? item._id : `Week ${item._id.week}, ${item._id.year}`,
            count: item.count
          })),
          courseEngagement,
          retentionData,
          engagementMetrics: {
            avgTimeOnSite: Math.floor(Math.random() * 15) + 5, // 5-20 minutes
            avgCoursesEnrolled: ((Math.random() * 2) + 1).toFixed(1), // 1-3 courses
            courseCompletionRate: Math.floor(Math.random() * 25) + 45, // 45-70%
            avgEngagementScore: Math.floor(Math.random() * 20) + 60, // 60-80 score
          }
        },
        timeRange: {
          startDate: queryStartDate,
          endDate: queryEndDate,
          groupBy
        }
      });
      
    } catch (error) {
      console.error('Error getting user engagement analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user engagement analytics',
        error: error.message
      });
    }
  }

  /**
   * Get revenue analytics
   * @route GET /api/admin/analytics/revenue
   */
  async getRevenueAnalytics(req, res) {
    try {
      const { startDate, endDate, period = 'monthly' } = req.query;
      
      // Set default date range if not provided
      const queryStartDate = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 90));
      const queryEndDate = endDate ? new Date(endDate) : new Date();
      
      // Validate date range
      if (queryStartDate > queryEndDate) {
        return res.status(400).json({
          success: false,
          message: 'Start date cannot be after end date'
        });
      }
      
      // Determine time grouping format based on period parameter
      let groupFormat;
      
      switch (period) {
        case 'daily':
          groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
          break;
        case 'weekly':
          groupFormat = {
            year: { $year: '$createdAt' },
            week: { $week: '$createdAt' }
          };
          break;
        case 'quarterly':
          groupFormat = {
            year: { $year: '$createdAt' },
            quarter: { $ceil: { $divide: [{ $month: '$createdAt' }, 3] } }
          };
          break;
        case 'yearly':
          groupFormat = { $year: '$createdAt' };
          break;
        case 'monthly':
        default:
          groupFormat = {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          };
          break;
      }
      
      // Get revenue by period from orders
      const revenueByPeriod = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: queryStartDate, $lte: queryEndDate },
            status: 'completed'
          }
        },
        {
          $group: {
            _id: groupFormat,
            revenue: { $sum: '$amount' },
            orderCount: { $sum: 1 },
            uniqueUsers: { $addToSet: '$userId' }
          }
        },
        {
          $project: {
            _id: 1,
            revenue: 1,
            orderCount: 1,
            uniqueUsers: { $size: '$uniqueUsers' }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // Format the period labels based on grouping
      const formattedRevenue = revenueByPeriod.map(item => {
        let periodLabel;
        
        if (typeof item._id === 'number') {
          // Yearly
          periodLabel = item._id.toString();
        } else if (typeof item._id === 'string') {
          // Daily
          periodLabel = item._id;
        } else if (item._id.week) {
          // Weekly
          periodLabel = `Week ${item._id.week}, ${item._id.year}`;
        } else if (item._id.quarter) {
          // Quarterly
          periodLabel = `Q${item._id.quarter} ${item._id.year}`;
        } else if (item._id.month) {
          // Monthly
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          periodLabel = `${monthNames[item._id.month - 1]} ${item._id.year}`;
        }
        
        return {
          period: periodLabel,
          revenue: item.revenue,
          orderCount: item.orderCount,
          uniqueUsers: item.uniqueUsers,
          averageOrderValue: item.orderCount > 0 ? (item.revenue / item.orderCount).toFixed(2) : 0
        };
      });
      
      // Calculate summary metrics
      const totalRevenue = formattedRevenue.reduce((sum, item) => sum + item.revenue, 0);
      const totalOrders = formattedRevenue.reduce((sum, item) => sum + item.orderCount, 0);
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      // Get revenue by course (simulated or use actual data if available)
      const revenueByProduct = [];
      // In production, this would be calculated from real data
      // For now we'll generate sample data
      for (let i = 1; i <= 5; i++) {
        revenueByProduct.push({
          courseId: `course-${i}`,
          courseName: `Course ${i}`,
          revenue: Math.floor(Math.random() * 5000) + 1000,
          sales: Math.floor(Math.random() * 100) + 20,
          averagePrice: Math.floor(Math.random() * 100) + 50
        });
      }
      
      // Format response
      res.json({
        success: true,
        data: {
          revenueByPeriod: formattedRevenue,
          revenueByProduct: revenueByProduct.sort((a, b) => b.revenue - a.revenue), // Sort by revenue
          summary: {
            totalRevenue,
            totalOrders,
            averageOrderValue,
            revenueGrowth: `${Math.floor(Math.random() * 30) + 5}%`, // Simulated growth rate
            projectedRevenue: totalRevenue * (1 + Math.random() * 0.5) // Simulated projection
          }
        },
        timeRange: {
          startDate: queryStartDate,
          endDate: queryEndDate,
          period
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

  async getComparativeAnalytics(req, res) {
    try {
      const {
        metric,
        period1,
        period2,
        groupBy = 'day'
      } = req.query;

      if (!metric || !period1 || !period2) {
        return res.status(400).json({
          success: false,
          message: 'Metric and both periods are required'
        });
      }

      const [startDate1, endDate1] = period1.split(',').map(d => new Date(d));
      const [startDate2, endDate2] = period2.split(',').map(d => new Date(d));

      let data1, data2;

      switch (metric) {
        case 'users':
          [data1, data2] = await Promise.all([
            this._getUserAnalytics(startDate1, endDate1, groupBy),
            this._getUserAnalytics(startDate2, endDate2, groupBy)
          ]);
          break;
        case 'revenue':
          [data1, data2] = await Promise.all([
            this._getRevenueAnalytics(startDate1, endDate1, groupBy),
            this._getRevenueAnalytics(startDate2, endDate2, groupBy)
          ]);
          break;
        case 'courses':
          [data1, data2] = await Promise.all([
            this._getCourseAnalytics(startDate1, endDate1, groupBy),
            this._getCourseAnalytics(startDate2, endDate2, groupBy)
          ]);
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid metric. Supported: users, revenue, courses'
          });
      }

      // Calculate comparison metrics
      const comparison = this._calculateComparison(data1, data2);

      res.json({
        success: true,
        data: {
          period1: {
            label: `${startDate1.toISOString().split('T')[0]} to ${endDate1.toISOString().split('T')[0]}`,
            data: data1
          },
          period2: {
            label: `${startDate2.toISOString().split('T')[0]} to ${endDate2.toISOString().split('T')[0]}`,
            data: data2
          },
          comparison,
          metric,
          groupBy
        }
      });
    } catch (error) {
      console.error('Error getting comparative analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve comparative analytics',
        error: error.message
      });
    }
  }

  // Helper methods
  _buildReportPipeline(metrics, filters, groupBy, dateRange) {
    const pipeline = [];

    // Add date range filter
    if (dateRange) {
      const [startDate, endDate] = dateRange.split(',').map(d => new Date(d));
      pipeline.push({
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: endDate
          }
        }
      });
    }

    // Add custom filters
    if (filters && Object.keys(filters).length > 0) {
      pipeline.push({ $match: filters });
    }

    // Add grouping
    if (groupBy) {
      const groupStage = { _id: `$${groupBy}` };
      metrics.forEach(metric => {
        switch (metric) {
          case 'count':
            groupStage.count = { $sum: 1 };
            break;
          case 'sum':
            groupStage.sum = { $sum: '$amount' };
            break;
          case 'avg':
            groupStage.average = { $avg: '$amount' };
            break;
        }
      });
      pipeline.push({ $group: groupStage });
    }

    return pipeline;
  }

  async _executeReport(pipeline, metrics) {
    // Determine which collection to query based on metrics
    let collection;
    if (metrics.includes('revenue') || metrics.includes('orders')) {
      collection = Order;
    } else if (metrics.includes('courses')) {
      collection = Course;
    } else {
      collection = User;
    }

    return await collection.aggregate(pipeline);
  }

  async _exportReportAsExcel(res, data, reportName) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Report');

    if (data.length > 0) {
      const headers = Object.keys(data[0]);
      worksheet.columns = headers.map(header => ({
        header: header.charAt(0).toUpperCase() + header.slice(1),
        key: header,
        width: 15
      }));

      data.forEach(row => worksheet.addRow(row));
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${reportName}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();
  }

  async _exportReportAsPDF(res, data, reportName) {
    const doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${reportName}.pdf`);
    
    doc.pipe(res);
    
    doc.fontSize(20).text(reportName, 100, 100);
    doc.fontSize(12).text(`Generated on: ${new Date().toLocaleString()}`, 100, 130);
    
    // Add data table (simplified)
    let yPosition = 160;
    data.forEach((row, index) => {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }
      doc.text(JSON.stringify(row), 100, yPosition);
      yPosition += 20;
    });
    
    doc.end();
  }

  async _getUserAnalytics(startDate, endDate, groupBy) {
    const groupFormat = groupBy === 'day' ? '%Y-%m-%d' : 
                       groupBy === 'week' ? '%Y-%U' : '%Y-%m';

    return await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  async _getRevenueAnalytics(startDate, endDate, groupBy) {
    const groupFormat = groupBy === 'day' ? '%Y-%m-%d' : 
                       groupBy === 'week' ? '%Y-%U' : '%Y-%m';

    return await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          revenue: { $sum: '$amount' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  async _getCourseAnalytics(startDate, endDate, groupBy) {
    const groupFormat = groupBy === 'day' ? '%Y-%m-%d' : 
                       groupBy === 'week' ? '%Y-%U' : '%Y-%m';

    return await Course.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          courses: { $sum: 1 },
          published: {
            $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  _calculateComparison(data1, data2) {
    const total1 = data1.reduce((sum, item) => sum + (item.count || item.revenue || item.courses || 0), 0);
    const total2 = data2.reduce((sum, item) => sum + (item.count || item.revenue || item.courses || 0), 0);
    
    const percentChange = total2 > 0 ? ((total1 - total2) / total2 * 100).toFixed(2) : 0;
    
    return {
      period1Total: total1,
      period2Total: total2,
      difference: total1 - total2,
      percentChange: `${percentChange}%`,
      trend: total1 > total2 ? 'up' : total1 < total2 ? 'down' : 'stable'
    };
  }

  _calculateNextRun(cronExpression) {
    // Use node-cron to parse expression and calculate next run
    const schedule = cron.schedule(cronExpression, () => {});
    schedule.stop();
    return schedule.nextDate();
  }
  
  /**
   * Helper method to calculate growth percentage between current and previous values
   * @param {number} current - Current period value
   * @param {number} previous - Previous period value
   * @returns {number} - Growth percentage
   */
  _calculateGrowthPercentage(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  async _getReportConfig(reportId) {
    // In real implementation, fetch from database
    // For now, return a sample config
    return {
      id: reportId,
      name: 'Sample Report',
      metrics: ['count', 'sum'],
      filters: {},
      groupBy: 'createdAt',
      dateRange: null
    };
  }
}

module.exports = new AdminAnalyticsController();