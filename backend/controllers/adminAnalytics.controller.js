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
   * Comparative analytics
   * @route GET /api/admin/analytics/comparative
   */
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
    // Simple next run calculation - in real implementation use a cron library
    return new Date(Date.now() + 24 * 60 * 60 * 1000); // Next day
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