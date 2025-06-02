const LearningAnalytics = require('../models/learningAnalytics.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const User = require('../models/user.model');
const School = require('../models/school.model');
const { AnalyticsEvent, AggregatedAnalytics, CustomReport } = require('../models/analytics.model');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');

/**
 * Generate a custom report based on specified metrics and filters
 */
exports.generateCustomReport = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { 
      metrics = [], 
      filters = {}, 
      groupBy = 'none',
      dateRange = {},
      format = 'json'
    } = req.body;
    
    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Build match stage for aggregation
    const matchStage = { courseId: mongoose.Types.ObjectId(courseId) };
    
    // Apply date range filter if provided
    if (dateRange.startDate || dateRange.endDate) {
      matchStage.createdAt = {};
      
      if (dateRange.startDate) {
        matchStage.createdAt.$gte = new Date(dateRange.startDate);
      }
      
      if (dateRange.endDate) {
        matchStage.createdAt.$lte = new Date(dateRange.endDate);
      }
    }
    
    // Apply custom filters
    if (filters.riskScore) {
      matchStage['riskAssessment.dropoutRiskScore'] = {
        $gte: parseInt(filters.riskScore.min || 0),
        $lte: parseInt(filters.riskScore.max || 100)
      };
    }
    
    if (filters.completionPercentage) {
      matchStage['progressMetrics.completionPercentage'] = {
        $gte: parseInt(filters.completionPercentage.min || 0),
        $lte: parseInt(filters.completionPercentage.max || 100)
      };
    }
    
    if (filters.engagementLevel) {
      // Map engagement level to time spent ranges
      const engagementRanges = {
        low: { min: 0, max: 60 },
        medium: { min: 60, max: 300 },
        high: { min: 300, max: Number.MAX_SAFE_INTEGER }
      };
      
      const range = engagementRanges[filters.engagementLevel];
      if (range) {
        matchStage['engagementMetrics.totalTimeSpent'] = {
          $gte: range.min,
          $lte: range.max
        };
      }
    }

    // Build projection stage based on requested metrics
    const projectionStage = {
      studentId: 1,
      courseId: 1
    };
    
    // Map metric names to their paths in the data model
    const metricPaths = {
      'riskScore': 'riskAssessment.dropoutRiskScore',
      'completionPercentage': 'progressMetrics.completionPercentage',
      'timeSpent': 'engagementMetrics.totalTimeSpent',
      'lastActive': 'engagementMetrics.lastActive',
      'activityFrequency': 'engagementMetrics.activityFrequency',
      'consistencyScore': 'engagementMetrics.consistencyScore',
      'currentStreak': 'engagementMetrics.currentStreak',
      'quizScore': 'performanceMetrics.avgQuizScore',
      'assignmentScore': 'performanceMetrics.avgAssignmentScore',
      'discussionPosts': 'interactionMetrics.discussionPosts',
      'peerInteractions': 'interactionMetrics.peerInteractions'
    };
    
    // Add requested metrics to projection
    metrics.forEach(metric => {
      if (metricPaths[metric]) {
        projectionStage[metric] = `$${metricPaths[metric]}`;
      }
    });

    // Build group stage based on groupBy parameter
    let groupStage = {};
    
    if (groupBy === 'none') {
      // No grouping, return individual student data
      groupStage = {
        $group: {
          _id: '$studentId',
          data: { $first: '$$ROOT' }
        }
      };
    } else if (groupBy === 'riskLevel') {
      // Group by risk level
      groupStage = {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ['$riskAssessment.dropoutRiskScore', 40] }, then: 'Low Risk' },
                { case: { $lt: ['$riskAssessment.dropoutRiskScore', 70] }, then: 'Medium Risk' },
                { case: { $gte: ['$riskAssessment.dropoutRiskScore', 70] }, then: 'High Risk' }
              ],
              default: 'Unknown'
            }
          },
          count: { $sum: 1 },
          avgCompletionPercentage: { $avg: '$progressMetrics.completionPercentage' },
          avgTimeSpent: { $avg: '$engagementMetrics.totalTimeSpent' },
          avgQuizScore: { $avg: '$performanceMetrics.avgQuizScore' },
          avgAssignmentScore: { $avg: '$performanceMetrics.avgAssignmentScore' }
        }
      };
    } else if (groupBy === 'completionStage') {
      // Group by completion stage
      groupStage = {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ['$progressMetrics.completionPercentage', 25] }, then: 'Just Started' },
                { case: { $lt: ['$progressMetrics.completionPercentage', 50] }, then: 'Early Progress' },
                { case: { $lt: ['$progressMetrics.completionPercentage', 75] }, then: 'Midway' },
                { case: { $lt: ['$progressMetrics.completionPercentage', 100] }, then: 'Nearly Complete' },
                { case: { $eq: ['$progressMetrics.completionPercentage', 100] }, then: 'Completed' }
              ],
              default: 'Unknown'
            }
          },
          count: { $sum: 1 },
          avgRiskScore: { $avg: '$riskAssessment.dropoutRiskScore' },
          avgTimeSpent: { $avg: '$engagementMetrics.totalTimeSpent' },
          avgQuizScore: { $avg: '$performanceMetrics.avgQuizScore' },
          avgAssignmentScore: { $avg: '$performanceMetrics.avgAssignmentScore' }
        }
      };
    } else if (groupBy === 'engagementLevel') {
      // Group by engagement level
      groupStage = {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ['$engagementMetrics.totalTimeSpent', 60] }, then: 'Low Engagement' },
                { case: { $lt: ['$engagementMetrics.totalTimeSpent', 300] }, then: 'Medium Engagement' },
                { case: { $gte: ['$engagementMetrics.totalTimeSpent', 300] }, then: 'High Engagement' }
              ],
              default: 'Unknown'
            }
          },
          count: { $sum: 1 },
          avgRiskScore: { $avg: '$riskAssessment.dropoutRiskScore' },
          avgCompletionPercentage: { $avg: '$progressMetrics.completionPercentage' },
          avgQuizScore: { $avg: '$performanceMetrics.avgQuizScore' },
          avgAssignmentScore: { $avg: '$performanceMetrics.avgAssignmentScore' }
        }
      };
    }

    // Execute aggregation pipeline
    let pipeline = [
      { $match: matchStage }
    ];
    
    if (groupBy === 'none') {
      pipeline.push({ $project: projectionStage });
    }
    
    pipeline.push(groupStage);
    
    // Sort results
    if (groupBy === 'none') {
      pipeline.push({ $sort: { 'data.studentId': 1 } });
    } else {
      pipeline.push({ $sort: { _id: 1 } });
    }
    
    const reportData = await LearningAnalytics.aggregate(pipeline);

    // If individual student data, populate student information
    if (groupBy === 'none') {
      const studentIds = reportData.map(item => item._id);
      const students = await User.find({ _id: { $in: studentIds } })
        .select('firstName lastName email');
      
      const studentMap = {};
      students.forEach(student => {
        studentMap[student._id.toString()] = student;
      });
      
      reportData.forEach(item => {
        const student = studentMap[item._id.toString()];
        if (student) {
          item.student = {
            firstName: student.firstName,
            lastName: student.lastName,
            email: student.email
          };
        }
      });
    }

    // Return data in requested format
    if (format === 'json') {
      res.status(200).json({
        course: {
          _id: course._id,
          title: course.title
        },
        reportType: groupBy === 'none' ? 'individual' : 'grouped',
        groupBy: groupBy === 'none' ? null : groupBy,
        metrics,
        filters,
        dateRange,
        data: reportData
      });
    } else if (format === 'excel') {
      // Generate Excel file
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Report');
      
      // Add headers
      let headers = [];
      
      if (groupBy === 'none') {
        headers = ['Student ID', 'First Name', 'Last Name', 'Email'];
        metrics.forEach(metric => {
          headers.push(formatMetricName(metric));
        });
      } else {
        headers = [formatGroupByName(groupBy), 'Count'];
        
        if (groupBy === 'riskLevel') {
          headers.push('Avg Completion %', 'Avg Time Spent (min)', 'Avg Quiz Score', 'Avg Assignment Score');
        } else if (groupBy === 'completionStage') {
          headers.push('Avg Risk Score', 'Avg Time Spent (min)', 'Avg Quiz Score', 'Avg Assignment Score');
        } else if (groupBy === 'engagementLevel') {
          headers.push('Avg Risk Score', 'Avg Completion %', 'Avg Quiz Score', 'Avg Assignment Score');
        }
      }
      
      worksheet.addRow(headers);
      
      // Add data rows
      if (groupBy === 'none') {
        reportData.forEach(item => {
          const row = [
            item._id.toString(),
            item.student?.firstName || 'Unknown',
            item.student?.lastName || 'Unknown',
            item.student?.email || 'Unknown'
          ];
          
          metrics.forEach(metric => {
            row.push(item.data[metric] !== undefined ? item.data[metric] : 'N/A');
          });
          
          worksheet.addRow(row);
        });
      } else {
        reportData.forEach(item => {
          const row = [item._id, item.count];
          
          if (groupBy === 'riskLevel') {
            row.push(
              formatNumber(item.avgCompletionPercentage),
              formatNumber(item.avgTimeSpent),
              formatNumber(item.avgQuizScore),
              formatNumber(item.avgAssignmentScore)
            );
          } else if (groupBy === 'completionStage') {
            row.push(
              formatNumber(item.avgRiskScore),
              formatNumber(item.avgTimeSpent),
              formatNumber(item.avgQuizScore),
              formatNumber(item.avgAssignmentScore)
            );
          } else if (groupBy === 'engagementLevel') {
            row.push(
              formatNumber(item.avgRiskScore),
              formatNumber(item.avgCompletionPercentage),
              formatNumber(item.avgQuizScore),
              formatNumber(item.avgAssignmentScore)
            );
          }
          
          worksheet.addRow(row);
        });
      }
      
      // Format cells
      worksheet.columns.forEach(column => {
        column.width = 20;
      });
      
      // Generate file
      const reportId = uuidv4();
      const reportDir = path.join(__dirname, '../public/reports');
      
      // Ensure directory exists
      if (!fs.existsSync(reportDir)) {
        fs.mkdirSync(reportDir, { recursive: true });
      }
      
      const filePath = path.join(reportDir, `report_${reportId}.xlsx`);
      await workbook.xlsx.writeFile(filePath);
      
      // Return file URL
      const fileUrl = `/reports/report_${reportId}.xlsx`;
      
      res.status(200).json({
        fileUrl,
        message: 'Report generated successfully'
      });
    } else {
      res.status(400).json({ message: 'Invalid format. Supported formats: json, excel' });
    }
  } catch (error) {
    console.error('Error generating custom report:', error);
    res.status(500).json({ message: 'Failed to generate custom report', error: error.message });
  }
};

/**
 * Get available report metrics and options
 */
exports.getReportOptions = async (req, res) => {
  try {
    // Define available metrics
    const metrics = [
      { id: 'riskScore', name: 'Dropout Risk Score', description: 'Predicted likelihood of student dropping out (0-100)' },
      { id: 'completionPercentage', name: 'Completion Percentage', description: 'Overall course completion progress (0-100%)' },
      { id: 'timeSpent', name: 'Time Spent', description: 'Total time spent in the course (minutes)' },
      { id: 'lastActive', name: 'Last Active', description: 'Date and time of last activity' },
      { id: 'activityFrequency', name: 'Activity Frequency', description: 'Average days active per week' },
      { id: 'consistencyScore', name: 'Consistency Score', description: 'Measure of regular engagement (0-100)' },
      { id: 'currentStreak', name: 'Current Streak', description: 'Consecutive days of activity' },
      { id: 'quizScore', name: 'Quiz Score', description: 'Average quiz performance (0-100%)' },
      { id: 'assignmentScore', name: 'Assignment Score', description: 'Average assignment grade (0-100%)' },
      { id: 'discussionPosts', name: 'Discussion Posts', description: 'Number of forum posts and comments' },
      { id: 'peerInteractions', name: 'Peer Interactions', description: 'Count of interactions with other students' }
    ];
    
    // Define grouping options
    const groupByOptions = [
      { id: 'none', name: 'No Grouping', description: 'Individual student data' },
      { id: 'riskLevel', name: 'Risk Level', description: 'Group by dropout risk (Low, Medium, High)' },
      { id: 'completionStage', name: 'Completion Stage', description: 'Group by course progress stage' },
      { id: 'engagementLevel', name: 'Engagement Level', description: 'Group by level of engagement' }
    ];
    
    // Define filter options
    const filterOptions = [
      { 
        id: 'riskScore', 
        name: 'Risk Score Range', 
        type: 'range',
        min: 0,
        max: 100,
        description: 'Filter by dropout risk score' 
      },
      { 
        id: 'completionPercentage', 
        name: 'Completion Percentage', 
        type: 'range',
        min: 0,
        max: 100,
        description: 'Filter by course completion progress' 
      },
      { 
        id: 'engagementLevel', 
        name: 'Engagement Level', 
        type: 'select',
        options: ['low', 'medium', 'high'],
        description: 'Filter by student engagement level' 
      }
    ];
    
    // Define export formats
    const exportFormats = [
      { id: 'json', name: 'JSON', description: 'Data in JSON format' },
      { id: 'excel', name: 'Excel', description: 'Microsoft Excel spreadsheet' }
    ];
    
    res.status(200).json({
      metrics,
      groupByOptions,
      filterOptions,
      exportFormats
    });
  } catch (error) {
    console.error('Error getting report options:', error);
    res.status(500).json({ message: 'Failed to get report options', error: error.message });
  }
};

/**
 * Get learning behavior patterns
 */
exports.getLearningPatterns = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Get preferred study times
    const studyTimePatterns = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $unwind: '$learningPatterns.preferredStudyTimes' },
      {
        $group: {
          _id: {
            dayOfWeek: '$learningPatterns.preferredStudyTimes.dayOfWeek',
            hourOfDay: '$learningPatterns.preferredStudyTimes.hourOfDay'
          },
          frequency: { $sum: '$learningPatterns.preferredStudyTimes.frequency' }
        }
      },
      {
        $project: {
          _id: 0,
          dayOfWeek: '$_id.dayOfWeek',
          hourOfDay: '$_id.hourOfDay',
          frequency: 1
        }
      },
      { $sort: { dayOfWeek: 1, hourOfDay: 1 } }
    ]);

    // Get learning style distribution
    const learningStyles = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: null,
          visual: { $avg: '$learningPatterns.learningStyleIndicators.visual' },
          auditory: { $avg: '$learningPatterns.learningStyleIndicators.auditory' },
          reading: { $avg: '$learningPatterns.learningStyleIndicators.reading' },
          kinesthetic: { $avg: '$learningPatterns.learningStyleIndicators.kinesthetic' },
          totalStudents: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          visual: 1,
          auditory: 1,
          reading: 1,
          kinesthetic: 1,
          totalStudents: 1
        }
      }
    ]);

    // Get content preference distribution
    const contentPreferences = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: null,
          video: { $avg: '$learningPatterns.contentPreferences.video' },
          text: { $avg: '$learningPatterns.contentPreferences.text' },
          interactive: { $avg: '$learningPatterns.contentPreferences.interactive' },
          assessment: { $avg: '$learningPatterns.contentPreferences.assessment' },
          totalStudents: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          video: 1,
          text: 1,
          interactive: 1,
          assessment: 1,
          totalStudents: 1
        }
      }
    ]);

    // Get engagement patterns over time
    const timeBasedPatterns = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $unwind: '$contentInteractions' },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$contentInteractions.lastAccessed'
            }
          },
          count: { $sum: 1 },
          avgTimeSpent: { $avg: '$contentInteractions.timeSpent' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      studyTimePatterns,
      learningStyles: learningStyles.length > 0 ? learningStyles[0] : null,
      contentPreferences: contentPreferences.length > 0 ? contentPreferences[0] : null,
      timeBasedPatterns
    });
  } catch (error) {
    console.error('Error getting learning patterns:', error);
    res.status(500).json({ message: 'Failed to get learning patterns', error: error.message });
  }
};

/**
 * Get revenue and conversion analytics
 */
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { timeframe = 'monthly' } = req.query;
    
    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Define date format based on timeframe
    let dateFormat;
    let dateGrouping;
    
    switch (timeframe) {
      case 'daily':
        dateFormat = '%Y-%m-%d';
        dateGrouping = { $dayOfMonth: '$createdAt' };
        break;
      case 'weekly':
        dateFormat = '%Y-W%V';
        dateGrouping = { $week: '$createdAt' };
        break;
      case 'monthly':
        dateFormat = '%Y-%m';
        dateGrouping = { $month: '$createdAt' };
        break;
      case 'quarterly':
        dateFormat = '%Y-Q%q';
        dateGrouping = { 
          $concat: [
            { $toString: { $year: '$createdAt' } },
            '-Q',
            { $toString: { $ceil: { $divide: [{ $month: '$createdAt' }, 3] } } }
          ]
        };
        break;
      case 'yearly':
        dateFormat = '%Y';
        dateGrouping = { $year: '$createdAt' };
        break;
      default:
        dateFormat = '%Y-%m';
        dateGrouping = { $month: '$createdAt' };
    }

    // Get enrollment revenue over time
    const revenueOverTime = await Enrollment.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: dateFormat,
              date: '$createdAt'
            }
          },
          revenue: { $sum: '$paymentAmount' },
          enrollments: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get conversion rates from course views to enrollments
    // This would require integration with page view tracking which isn't implemented yet
    // For now, we'll return placeholder data
    const conversionRates = {
      message: 'Conversion rate data requires page view tracking integration'
    };

    // Get revenue by payment method
    const revenueByPaymentMethod = await Enrollment.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: '$paymentMethod',
          revenue: { $sum: '$paymentAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    // Get revenue by coupon usage
    const revenueByCoupon = await Enrollment.aggregate([
      { $match: { 
        courseId: mongoose.Types.ObjectId(courseId),
        couponCode: { $exists: true, $ne: null }
      }},
      {
        $group: {
          _id: '$couponCode',
          revenue: { $sum: '$paymentAmount' },
          count: { $sum: 1 },
          averageDiscount: { $avg: '$discountAmount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get overall revenue statistics
    const revenueStats = await Enrollment.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$paymentAmount' },
          totalEnrollments: { $sum: 1 },
          averageRevenue: { $avg: '$paymentAmount' },
          minRevenue: { $min: '$paymentAmount' },
          maxRevenue: { $max: '$paymentAmount' }
        }
      }
    ]);

    res.status(200).json({
      revenueOverTime,
      conversionRates,
      revenueByPaymentMethod,
      revenueByCoupon,
      revenueStats: revenueStats.length > 0 ? revenueStats[0] : null
    });
  } catch (error) {
    console.error('Error getting revenue analytics:', error);
    res.status(500).json({ message: 'Failed to get revenue analytics', error: error.message });
  }
};

/**
 * Format metric name for display
 */
const formatMetricName = (metric) => {
  const metricNames = {
    'riskScore': 'Risk Score',
    'completionPercentage': 'Completion %',
    'timeSpent': 'Time Spent (min)',
    'lastActive': 'Last Active',
    'activityFrequency': 'Activity Frequency',
    'consistencyScore': 'Consistency Score',
    'currentStreak': 'Current Streak',
    'quizScore': 'Quiz Score',
    'assignmentScore': 'Assignment Score',
    'discussionPosts': 'Discussion Posts',
    'peerInteractions': 'Peer Interactions'
  };
  
  return metricNames[metric] || metric;
};

/**
 * Format group by name for display
 */
const formatGroupByName = (groupBy) => {
  const groupByNames = {
    'riskLevel': 'Risk Level',
    'completionStage': 'Completion Stage',
    'engagementLevel': 'Engagement Level'
  };
  
  return groupByNames[groupBy] || groupBy;
};

/**
 * Format number for display
 */
const formatNumber = (value) => {
  if (value === undefined || value === null) {
    return 'N/A';
  }
  
  return Math.round(value * 100) / 100;
};

/**
 * Generate a school-level report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.generateSchoolReport = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { 
      metrics = [], 
      filters = {}, 
      groupBy = 'none',
      dateRange = {},
      format = 'json'
    } = req.body;
    
    // Validate school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Build match stage for aggregation
    const matchStage = { 'properties.schoolId': schoolId };
    
    // Apply date range filter if provided
    if (dateRange.startDate || dateRange.endDate) {
      matchStage.timestamp = {};
      
      if (dateRange.startDate) {
        matchStage.timestamp.$gte = new Date(dateRange.startDate);
      }
      
      if (dateRange.endDate) {
        matchStage.timestamp.$lte = new Date(dateRange.endDate);
      }
    }
    
    // Apply event type filter if provided
    if (filters.eventType) {
      matchStage.eventType = filters.eventType;
    }
    
    // Apply user role filter if provided
    if (filters.userRole) {
      matchStage['properties.userRole'] = filters.userRole;
    }
    
    // Apply course filter if provided
    if (filters.courseId) {
      matchStage['properties.courseId'] = filters.courseId;
    }

    // Build group stage based on groupBy parameter
    let groupStage = {};
    
    if (groupBy === 'none') {
      // No grouping, return all events
      groupStage = {
        $group: {
          _id: null,
          events: { $push: '$$ROOT' },
          count: { $sum: 1 }
        }
      };
    } else if (groupBy === 'eventType') {
      // Group by event type
      groupStage = {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$user' }
        }
      };
    } else if (groupBy === 'userRole') {
      // Group by user role
      groupStage = {
        $group: {
          _id: '$properties.userRole',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$user' }
        }
      };
    } else if (groupBy === 'course') {
      // Group by course
      groupStage = {
        $group: {
          _id: '$properties.courseId',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$user' }
        }
      };
    } else if (groupBy === 'date') {
      // Group by date
      groupStage = {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$user' }
        }
      };
    } else if (groupBy === 'device') {
      // Group by device type
      groupStage = {
        $group: {
          _id: '$device.type',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$user' }
        }
      };
    }

    // Execute aggregation pipeline
    let pipeline = [
      { $match: matchStage },
      groupStage
    ];
    
    // Add sort stage
    if (groupBy === 'none') {
      pipeline.push({ $sort: { 'timestamp': -1 } });
    } else if (groupBy === 'date') {
      pipeline.push({ $sort: { '_id': 1 } });
    } else {
      pipeline.push({ $sort: { 'count': -1 } });
    }
    
    // Execute the aggregation
    const analyticsData = await AnalyticsEvent.aggregate(pipeline);
    
    // Process the results
    let reportData;
    
    if (groupBy === 'none') {
      // For no grouping, just return the events
      reportData = analyticsData.length > 0 ? analyticsData[0].events : [];
    } else {
      // For grouped data, format the results
      reportData = analyticsData.map(group => {
        const result = {
          [groupBy]: group._id || 'Unknown',
          count: group.count,
          uniqueUsers: group.uniqueUsers ? group.uniqueUsers.length : 0
        };
        
        // Add additional metrics if available
        if (group.avgValue !== undefined) {
          result.average = formatNumber(group.avgValue);
        }
        
        return result;
      });
    }
    
    // If course grouping, lookup course names
    if (groupBy === 'course' && reportData.length > 0) {
      const courseIds = reportData.map(item => item.course).filter(id => id !== 'Unknown');
      const courses = await Course.find({ _id: { $in: courseIds } }, 'title');
      
      // Create a map of course IDs to titles
      const courseTitles = {};
      courses.forEach(course => {
        courseTitles[course._id.toString()] = course.title;
      });
      
      // Add course titles to the report data
      reportData = reportData.map(item => ({
        ...item,
        courseTitle: item.course !== 'Unknown' ? courseTitles[item.course] || 'Unknown Course' : 'Unknown'
      }));
    }
    
    // Generate report metadata
    const reportMetadata = {
      schoolName: school.name,
      generatedAt: new Date(),
      dateRange: {
        start: dateRange.startDate ? new Date(dateRange.startDate) : 'All time',
        end: dateRange.endDate ? new Date(dateRange.endDate) : 'Present'
      },
      filters: filters,
      groupBy: groupBy,
      totalRecords: reportData.length
    };
    
    // Format the response based on requested format
    if (format === 'excel') {
      // Generate Excel file
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('School Report');
      
      // Add metadata
      worksheet.addRow(['School Report']);
      worksheet.addRow(['School', school.name]);
      worksheet.addRow(['Generated At', new Date().toISOString()]);
      worksheet.addRow(['Date Range', `${reportMetadata.dateRange.start} to ${reportMetadata.dateRange.end}`]);
      worksheet.addRow(['Grouped By', formatGroupByName(groupBy)]);
      worksheet.addRow([]);
      
      // Add headers
      const headers = [groupBy === 'none' ? 'Event Type' : formatGroupByName(groupBy), 'Count', 'Unique Users'];
      if (groupBy === 'course') {
        headers.push('Course Title');
      }
      worksheet.addRow(headers);
      
      // Add data
      reportData.forEach(item => {
        const row = [item[groupBy], item.count, item.uniqueUsers];
        if (groupBy === 'course') {
          row.push(item.courseTitle);
        }
        worksheet.addRow(row);
      });
      
      // Generate a unique filename
      const filename = `school_report_${schoolId}_${Date.now()}.xlsx`;
      const filepath = path.join(__dirname, '..', 'temp', filename);
      
      // Ensure temp directory exists
      if (!fs.existsSync(path.join(__dirname, '..', 'temp'))) {
        fs.mkdirSync(path.join(__dirname, '..', 'temp'), { recursive: true });
      }
      
      // Write the file
      await workbook.xlsx.writeFile(filepath);
      
      // Send the file
      res.download(filepath, filename, (err) => {
        if (err) {
          console.error('Error sending file:', err);
        }
        
        // Delete the file after sending
        fs.unlinkSync(filepath);
      });
    } else {
      // Return JSON response
      return res.status(200).json({
        success: true,
        metadata: reportMetadata,
        data: reportData
      });
    }
  } catch (error) {
    logger.error('Error generating school report', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'generateSchoolReport'
    });
    return errorHandler(error, res);
  }
};

/**
 * Save a report template
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.saveReportTemplate = async (req, res) => {
  try {
    const { name, description, config, entityType, entityId } = req.body;
    
    // Validate required fields
    if (!name || !config || !entityType) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    // Create the report template
    const template = new CustomReport({
      user: req.userId,
      name,
      description,
      config,
      entityType,
      entityId
    });
    
    await template.save();
    
    logger.info('Report template saved', {
      module: 'customReports',
      function: 'saveReportTemplate',
      userId: req.userId,
      templateId: template._id
    });
    
    return res.status(201).json({
      success: true,
      message: 'Report template saved successfully',
      template
    });
  } catch (error) {
    logger.error('Error saving report template', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'saveReportTemplate'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get user's report templates
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserReportTemplates = async (req, res) => {
  try {
    const templates = await CustomReport.find({ user: req.userId })
      .sort({ createdAt: -1 });
    
    return res.status(200).json({
      success: true,
      templates
    });
  } catch (error) {
    logger.error('Error getting user report templates', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'getUserReportTemplates'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get a specific report template
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getReportTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    
    const template = await CustomReport.findById(templateId);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Report template not found'
      });
    }
    
    // Check if user has access to this template
    if (template.user.toString() !== req.userId && req.userRole !== 'platform_admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this template'
      });
    }
    
    return res.status(200).json({
      success: true,
      template
    });
  } catch (error) {
    logger.error('Error getting report template', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'getReportTemplate'
    });
    return errorHandler(error, res);
  }
};

/**
 * Update a report template
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateReportTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    const updateData = req.body;
    
    const template = await CustomReport.findById(templateId);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Report template not found'
      });
    }
    
    // Check if user has access to this template
    if (template.user.toString() !== req.userId && req.userRole !== 'platform_admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this template'
      });
    }
    
    // Update the template
    const updatedTemplate = await CustomReport.findByIdAndUpdate(
      templateId,
      updateData,
      { new: true, runValidators: true }
    );
    
    logger.info('Report template updated', {
      module: 'customReports',
      function: 'updateReportTemplate',
      userId: req.userId,
      templateId
    });
    
    return res.status(200).json({
      success: true,
      message: 'Report template updated successfully',
      template: updatedTemplate
    });
  } catch (error) {
    logger.error('Error updating report template', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'updateReportTemplate'
    });
    return errorHandler(error, res);
  }
};

/**
 * Delete a report template
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteReportTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    
    const template = await CustomReport.findById(templateId);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Report template not found'
      });
    }
    
    // Check if user has access to this template
    if (template.user.toString() !== req.userId && req.userRole !== 'platform_admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this template'
      });
    }
    
    // Delete the template
    await CustomReport.findByIdAndDelete(templateId);
    
    logger.info('Report template deleted', {
      module: 'customReports',
      function: 'deleteReportTemplate',
      userId: req.userId,
      templateId
    });
    
    return res.status(200).json({
      success: true,
      message: 'Report template deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting report template', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'deleteReportTemplate'
    });
    return errorHandler(error, res);
  }
};

/**
 * Schedule a recurring report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.scheduleReport = async (req, res) => {
  try {
    const { templateId, schedule, recipients, format } = req.body;
    
    // Validate required fields
    if (!templateId || !schedule || !recipients || !format) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    // Check if template exists
    const template = await CustomReport.findById(templateId);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Report template not found'
      });
    }
    
    // Create the scheduled report
    // Note: In a real implementation, this would be integrated with a job scheduler
    const scheduledReport = {
      _id: uuidv4(),
      templateId,
      schedule,
      recipients,
      format,
      createdBy: req.userId,
      createdAt: new Date()
    };
    
    // In a real implementation, save to database
    // For this demo, we'll just return success
    
    logger.info('Report scheduled', {
      module: 'customReports',
      function: 'scheduleReport',
      userId: req.userId,
      templateId,
      schedule
    });
    
    return res.status(201).json({
      success: true,
      message: 'Report scheduled successfully',
      scheduledReport
    });
  } catch (error) {
    logger.error('Error scheduling report', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'scheduleReport'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get user's scheduled reports
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserScheduledReports = async (req, res) => {
  try {
    // In a real implementation, fetch from database
    // For this demo, we'll just return an empty array
    
    return res.status(200).json({
      success: true,
      scheduledReports: []
    });
  } catch (error) {
    logger.error('Error getting user scheduled reports', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'getUserScheduledReports'
    });
    return errorHandler(error, res);
  }
};

/**
 * Update a scheduled report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateScheduledReport = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    
    // In a real implementation, update in database
    // For this demo, we'll just return success
    
    logger.info('Scheduled report updated', {
      module: 'customReports',
      function: 'updateScheduledReport',
      userId: req.userId,
      scheduleId
    });
    
    return res.status(200).json({
      success: true,
      message: 'Scheduled report updated successfully'
    });
  } catch (error) {
    logger.error('Error updating scheduled report', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'updateScheduledReport'
    });
    return errorHandler(error, res);
  }
};

/**
 * Delete a scheduled report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteScheduledReport = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    
    // In a real implementation, delete from database
    // For this demo, we'll just return success
    
    logger.info('Scheduled report deleted', {
      module: 'customReports',
      function: 'deleteScheduledReport',
      userId: req.userId,
      scheduleId
    });
    
    return res.status(200).json({
      success: true,
      message: 'Scheduled report deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting scheduled report', {
      error: error.message,
      stack: error.stack,
      module: 'customReports',
      function: 'deleteScheduledReport'
    });
    return errorHandler(error, res);
  }
};

// This formatNumber function was removed as it's already defined at line 728
