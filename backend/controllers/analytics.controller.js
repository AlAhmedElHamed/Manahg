const { AnalyticsEvent, AggregatedAnalytics, CustomReport } = require('../models/analytics.model');
const mongoose = require('mongoose');

/**
 * Controller for analytics functionality
 */
const analyticsController = {
  /**
   * Track an analytics event
   */
  async trackEvent(req, res) {
    try {
      const eventData = req.body;
      
      // Add user ID if authenticated
      if (req.user) {
        eventData.user = req.user.id;
      }
      
      // Create the event
      const event = new AnalyticsEvent(eventData);
      await event.save();
      
      res.status(201).json({ success: true, eventId: event._id });
    } catch (error) {
      console.error('Error tracking event:', error);
      res.status(500).json({ message: 'Error tracking event', error: error.message });
    }
  },

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(req, res) {
    try {
      const { timeRange = '30d', compareWith } = req.query;
      
      // Parse time range
      const endDate = new Date();
      let startDate = new Date();
      
      switch (timeRange) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }
      
      // For comparison period
      let compareStartDate, compareEndDate;
      if (compareWith) {
        compareEndDate = new Date(startDate);
        compareStartDate = new Date(startDate);
        
        const diff = endDate.getTime() - startDate.getTime();
        compareStartDate.setTime(compareStartDate.getTime() - diff);
      }
      
      // Get key metrics
      const metrics = await this._getKeyMetrics(startDate, endDate);
      
      // Get comparison metrics if requested
      let comparisonMetrics = null;
      if (compareWith) {
        comparisonMetrics = await this._getKeyMetrics(compareStartDate, compareEndDate);
      }
      
      // Calculate changes
      const stats = {
        currentPeriod: metrics,
        previousPeriod: comparisonMetrics,
        changes: comparisonMetrics ? this._calculateChanges(metrics, comparisonMetrics) : null,
        timeRange
      };
      
      res.status(200).json(stats);
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      res.status(500).json({ message: 'Error getting dashboard stats', error: error.message });
    }
  },

  /**
   * Helper method to get key metrics
   */
  async _getKeyMetrics(startDate, endDate) {
    // In a real implementation, this would query the database
    // For now, return mock data
    return {
      revenue: {
        total: 12500.75,
        average: 416.69,
        count: 30
      },
      users: {
        total: 250,
        new: 75,
        active: 180
      },
      courses: {
        sold: 85,
        views: 1250,
        completions: 42
      },
      funnels: {
        conversions: 95,
        visits: 3200,
        conversionRate: 0.0297
      }
    };
  },

  /**
   * Helper method to calculate changes between periods
   */
  _calculateChanges(current, previous) {
    return {
      revenue: {
        total: this._calculatePercentChange(current.revenue.total, previous.revenue.total),
        average: this._calculatePercentChange(current.revenue.average, previous.revenue.average),
        count: this._calculatePercentChange(current.revenue.count, previous.revenue.count)
      },
      users: {
        total: this._calculatePercentChange(current.users.total, previous.users.total),
        new: this._calculatePercentChange(current.users.new, previous.users.new),
        active: this._calculatePercentChange(current.users.active, previous.users.active)
      },
      courses: {
        sold: this._calculatePercentChange(current.courses.sold, previous.courses.sold),
        views: this._calculatePercentChange(current.courses.views, previous.courses.views),
        completions: this._calculatePercentChange(current.courses.completions, previous.courses.completions)
      },
      funnels: {
        conversions: this._calculatePercentChange(current.funnels.conversions, previous.funnels.conversions),
        visits: this._calculatePercentChange(current.funnels.visits, previous.funnels.visits),
        conversionRate: this._calculatePercentChange(current.funnels.conversionRate, previous.funnels.conversionRate)
      }
    };
  },

  /**
   * Helper method to calculate percent change
   */
  _calculatePercentChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  },

  /**
   * Get sales analytics
   */
  async getSalesAnalytics(req, res) {
    try {
      const { 
        timeRange = '30d', 
        interval = 'day',
        category
      } = req.query;
      
      // Parse time range
      const endDate = new Date();
      let startDate = new Date();
      
      switch (timeRange) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }
      
      // Generate mock data for the time range
      const salesData = this._generateSalesData(startDate, endDate, interval, category);
      
      res.status(200).json(salesData);
    } catch (error) {
      console.error('Error getting sales analytics:', error);
      res.status(500).json({ message: 'Error getting sales analytics', error: error.message });
    }
  },

  /**
   * Helper method to generate mock sales data
   */
  _generateSalesData(startDate, endDate, interval, category) {
    const data = {
      summary: {
        totalRevenue: 0,
        totalSales: 0,
        averageOrderValue: 0,
        refunds: 0
      },
      series: []
    };
    
    let current = new Date(startDate);
    let intervalCount = 0;
    
    while (current <= endDate) {
      intervalCount++;
      const date = new Date(current);
      
      // Generate random data
      const sales = Math.floor(Math.random() * 20) + 5;
      const revenue = sales * (Math.floor(Math.random() * 50) + 50);
      const refunds = Math.floor(Math.random() * 2);
      
      data.series.push({
        date: date.toISOString(),
        sales,
        revenue,
        refunds
      });
      
      // Update summary
      data.summary.totalRevenue += revenue;
      data.summary.totalSales += sales;
      data.summary.refunds += refunds;
      
      // Increment date based on interval
      switch (interval) {
        case 'hour':
          current.setHours(current.getHours() + 1);
          break;
        case 'day':
          current.setDate(current.getDate() + 1);
          break;
        case 'week':
          current.setDate(current.getDate() + 7);
          break;
        case 'month':
          current.setMonth(current.getMonth() + 1);
          break;
        default:
          current.setDate(current.getDate() + 1);
      }
    }
    
    // Calculate average order value
    data.summary.averageOrderValue = data.summary.totalSales > 0 
      ? data.summary.totalRevenue / data.summary.totalSales 
      : 0;
    
    return data;
  },

  /**
   * Get student engagement metrics
   */
  async getEngagementAnalytics(req, res) {
    try {
      const { 
        timeRange = '30d', 
        interval = 'day',
        courseId
      } = req.query;
      
      // Parse time range
      const endDate = new Date();
      let startDate = new Date();
      
      switch (timeRange) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }
      
      // Generate mock data for the time range
      const engagementData = this._generateEngagementData(startDate, endDate, interval, courseId);
      
      res.status(200).json(engagementData);
    } catch (error) {
      console.error('Error getting engagement analytics:', error);
      res.status(500).json({ message: 'Error getting engagement analytics', error: error.message });
    }
  },

  /**
   * Helper method to generate mock engagement data
   */
  _generateEngagementData(startDate, endDate, interval, courseId) {
    const data = {
      summary: {
        totalActiveUsers: 0,
        totalCompletions: 0,
        averageTimeSpent: 0,
        totalLessonsCompleted: 0
      },
      series: []
    };
    
    let current = new Date(startDate);
    let totalTimeSpent = 0;
    
    while (current <= endDate) {
      const date = new Date(current);
      
      // Generate random data
      const activeUsers = Math.floor(Math.random() * 50) + 20;
      const completions = Math.floor(Math.random() * 5);
      const timeSpent = Math.floor(Math.random() * 30) + 15; // minutes
      const lessonsCompleted = Math.floor(Math.random() * 15) + 5;
      
      data.series.push({
        date: date.toISOString(),
        activeUsers,
        completions,
        timeSpent,
        lessonsCompleted
      });
      
      // Update summary
      data.summary.totalActiveUsers += activeUsers;
      data.summary.totalCompletions += completions;
      totalTimeSpent += timeSpent * activeUsers;
      data.summary.totalLessonsCompleted += lessonsCompleted;
      
      // Increment date based on interval
      switch (interval) {
        case 'hour':
          current.setHours(current.getHours() + 1);
          break;
        case 'day':
          current.setDate(current.getDate() + 1);
          break;
        case 'week':
          current.setDate(current.getDate() + 7);
          break;
        case 'month':
          current.setMonth(current.getMonth() + 1);
          break;
        default:
          current.setDate(current.getDate() + 1);
      }
    }
    
    // Calculate average time spent
    data.summary.averageTimeSpent = data.summary.totalActiveUsers > 0 
      ? totalTimeSpent / data.summary.totalActiveUsers 
      : 0;
    
    return data;
  },

  /**
   * Get funnel conversion analytics
   */
  async getFunnelAnalytics(req, res) {
    try {
      const { funnelId } = req.query;
      
      // In a real implementation, query the database for funnel data
      // For now, return mock data
      
      const funnelData = {
        id: funnelId || 'all',
        name: funnelId ? 'Sample Funnel' : 'All Funnels',
        stages: [
          {
            name: 'Visit',
            count: 5000,
            conversionRate: 100
          },
          {
            name: 'View Product',
            count: 3500,
            conversionRate: 70
          },
          {
            name: 'Add to Cart',
            count: 1800,
            conversionRate: 51.4
          },
          {
            name: 'Checkout',
            count: 1200,
            conversionRate: 66.7
          },
          {
            name: 'Purchase',
            count: 950,
            conversionRate: 79.2
          }
        ],
        summary: {
          totalVisits: 5000,
          totalConversions: 950,
          overallConversionRate: 19,
          averageOrderValue: 127.50
        }
      };
      
      res.status(200).json(funnelData);
    } catch (error) {
      console.error('Error getting funnel analytics:', error);
      res.status(500).json({ message: 'Error getting funnel analytics', error: error.message });
    }
  },

  /**
   * Get course performance analytics
   */
  async getCoursePerformance(req, res) {
    try {
      const { timeRange = '30d' } = req.query;
      
      // In a real implementation, query the database for course performance
      // For now, return mock data
      
      const courseData = {
        summary: {
          totalCourses: 12,
          totalEnrollments: 2450,
          totalRevenue: 98750.50,
          completionRate: 68.5
        },
        courses: [
          {
            id: 'course1',
            name: 'Advanced Web Development',
            enrollments: 450,
            revenue: 22500,
            completionRate: 72.5,
            rating: 4.8,
            reviews: 125
          },
          {
            id: 'course2',
            name: 'UI/UX Design Fundamentals',
            enrollments: 380,
            revenue: 15200,
            completionRate: 65.2,
            rating: 4.6,
            reviews: 98
          },
          {
            id: 'course3',
            name: 'Mobile App Development',
            enrollments: 320,
            revenue: 19200,
            completionRate: 70.1,
            rating: 4.7,
            reviews: 87
          },
          {
            id: 'course4',
            name: 'Data Science Essentials',
            enrollments: 290,
            revenue: 17400,
            completionRate: 62.8,
            rating: 4.5,
            reviews: 76
          },
          {
            id: 'course5',
            name: 'Digital Marketing Mastery',
            enrollments: 410,
            revenue: 16400,
            completionRate: 75.3,
            rating: 4.9,
            reviews: 112
          }
        ]
      };
      
      res.status(200).json(courseData);
    } catch (error) {
      console.error('Error getting course performance:', error);
      res.status(500).json({ message: 'Error getting course performance', error: error.message });
    }
  },

  /**
   * Generate a custom report
   */
  async generateCustomReport(req, res) {
    try {
      const { 
        metrics, 
        dimensions, 
        filters, 
        timeRange,
        sort,
        limit
      } = req.body;
      
      // In a real implementation, this would build a complex query
      // For now, return mock data
      
      const reportData = {
        metadata: {
          generatedAt: new Date(),
          timeRange,
          metrics,
          dimensions,
          filters
        },
        data: [
          {
            dimension: 'Course',
            value: 'Advanced Web Development',
            metrics: {
              enrollments: 450,
              revenue: 22500,
              completionRate: 72.5
            }
          },
          {
            dimension: 'Course',
            value: 'UI/UX Design Fundamentals',
            metrics: {
              enrollments: 380,
              revenue: 15200,
              completionRate: 65.2
            }
          },
          {
            dimension: 'Course',
            value: 'Mobile App Development',
            metrics: {
              enrollments: 320,
              revenue: 19200,
              completionRate: 70.1
            }
          }
        ]
      };
      
      res.status(200).json(reportData);
    } catch (error) {
      console.error('Error generating custom report:', error);
      res.status(500).json({ message: 'Error generating custom report', error: error.message });
    }
  },

  /**
   * Export analytics data
   */
  async exportData(req, res) {
    try {
      const { 
        format = 'json', 
        dataType,
        timeRange,
        filters
      } = req.body;
      
      // In a real implementation, this would query and format the data
      // For now, return a mock response
      
      if (format === 'csv') {
        // Mock CSV data
        const csvData = 'date,revenue,enrollments,completions\n' +
                        '2025-05-01,1250,25,18\n' +
                        '2025-05-02,980,19,12\n' +
                        '2025-05-03,1450,29,21\n';
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="analytics_export_${Date.now()}.csv"`);
        return res.send(csvData);
      }
      
      // Default to JSON
      const jsonData = {
        metadata: {
          exportedAt: new Date(),
          dataType,
          timeRange,
          filters
        },
        data: [
          {
            date: '2025-05-01',
            revenue: 1250,
            enrollments: 25,
            completions: 18
          },
          {
            date: '2025-05-02',
            revenue: 980,
            enrollments: 19,
            completions: 12
          },
          {
            date: '2025-05-03',
            revenue: 1450,
            enrollments: 29,
            completions: 21
          }
        ]
      };
      
      res.status(200).json(jsonData);
    } catch (error) {
      console.error('Error exporting data:', error);
      res.status(500).json({ message: 'Error exporting data', error: error.message });
    }
  },

  /**
   * Save a custom report
   */
  async saveCustomReport(req, res) {
    try {
      const userId = req.user.id;
      const reportData = req.body;
      
      // Validate required fields
      if (!reportData.name || !reportData.config) {
        return res.status(400).json({ message: 'Report name and configuration are required' });
      }
      
      // Check if report with this name already exists
      const existingReport = await CustomReport.findOne({
        user: userId,
        name: reportData.name
      });
      
      if (existingReport) {
        return res.status(400).json({ message: 'A report with this name already exists' });
      }
      
      // Create the report
      const report = new CustomReport({
        user: userId,
        name: reportData.name,
        description: reportData.description,
        config: reportData.config,
        isShared: reportData.isShared || false,
        schedule: reportData.schedule || { isEnabled: false }
      });
      
      await report.save();
      
      res.status(201).json(report);
    } catch (error) {
      console.error('Error saving custom report:', error);
      res.status(500).json({ message: 'Error saving custom report', error: error.message });
    }
  },

  /**
   * Get saved custom reports
   */
  async getCustomReports(req, res) {
    try {
      const userId = req.user.id;
      
      const reports = await CustomReport.find({
        user: userId
      }).sort({ createdAt: -1 });
      
      res.status(200).json(reports);
    } catch (error) {
      console.error('Error fetching custom reports:', error);
      res.status(500).json({ message: 'Error fetching custom reports', error: error.message });
    }
  }
};

module.exports = analyticsController;
