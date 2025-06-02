/**
 * School Analytics Controller
 * Provides endpoints for school-level analytics data
 */

const { AnalyticsEvent, AggregatedAnalytics, CustomReport } = require('../models/analytics.model');
const School = require('../models/school.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const mongoose = require('mongoose');

/**
 * Get overview analytics for a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getSchoolOverview = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { startDate, endDate } = req.query;

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default to last 30 days
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Verify school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get aggregated metrics for the school
    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      activeStudents,
      courseEngagement,
      studentProgress
    ] = await Promise.all([
      // Total students count
      User.countDocuments({ 
        school: schoolId, 
        roles: { $in: ['student'] } 
      }),
      
      // Total teachers count
      User.countDocuments({ 
        school: schoolId, 
        roles: { $in: ['teacher', 'school_admin'] } 
      }),
      
      // Total courses count
      Course.countDocuments({ schoolId }),
      
      // Active students (logged in during date range)
      AnalyticsEvent.distinct('user', {
        eventType: 'login',
        timestamp: { $gte: start, $lte: end },
        'properties.schoolId': schoolId,
        'properties.userRole': 'student'
      }).then(users => users.length),
      
      // Course engagement (average time spent)
      AggregatedAnalytics.find({
        metricName: 'avg_time_spent',
        entityType: 'school',
        entityId: mongoose.Types.ObjectId(schoolId),
        timePeriod: 'daily',
        periodStart: { $gte: start },
        periodEnd: { $lte: end }
      }).sort({ periodStart: 1 }),
      
      // Student progress (average completion percentage)
      AggregatedAnalytics.find({
        metricName: 'avg_completion_percentage',
        entityType: 'school',
        entityId: mongoose.Types.ObjectId(schoolId),
        timePeriod: 'daily',
        periodStart: { $gte: start },
        periodEnd: { $lte: end }
      }).sort({ periodStart: 1 })
    ]);

    // Format the time series data
    const formatTimeSeriesData = (data) => {
      return data.map(item => ({
        date: item.periodStart,
        value: item.value
      }));
    };

    // Calculate retention rate
    const retentionRate = activeStudents > 0 ? (activeStudents / totalStudents * 100).toFixed(2) : 0;

    // Prepare response
    const overview = {
      totalStudents,
      totalTeachers,
      totalCourses,
      activeStudents,
      retentionRate,
      courseEngagement: formatTimeSeriesData(courseEngagement),
      studentProgress: formatTimeSeriesData(studentProgress)
    };

    logger.info('School overview analytics retrieved', {
      module: 'schoolAnalytics',
      function: 'getSchoolOverview',
      schoolId
    });

    return res.status(200).json({
      success: true,
      overview
    });
  } catch (error) {
    logger.error('Error retrieving school overview analytics', {
      error: error.message,
      stack: error.stack,
      module: 'schoolAnalytics',
      function: 'getSchoolOverview'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get student analytics for a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getStudentAnalytics = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { startDate, endDate, courseId } = req.query;

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Build the query
    const query = {
      eventType: { $in: ['course_view', 'lesson_view', 'assessment_submit', 'login'] },
      timestamp: { $gte: start, $lte: end },
      'properties.schoolId': schoolId
    };

    // Add course filter if provided
    if (courseId) {
      query['properties.courseId'] = courseId;
    }

    // Get student activity data
    const studentActivity = await AnalyticsEvent.aggregate([
      { $match: query },
      { $group: {
          _id: {
            user: '$user',
            date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }
          },
          count: { $sum: 1 }
        }
      },
      { $group: {
          _id: '$_id.date',
          activeUsers: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get top performing students
    const topStudents = await AnalyticsEvent.aggregate([
      { $match: {
          eventType: 'assessment_submit',
          timestamp: { $gte: start, $lte: end },
          'properties.schoolId': schoolId,
          'properties.score': { $exists: true }
        }
      },
      { $group: {
          _id: '$user',
          avgScore: { $avg: { $toDouble: '$properties.score' } },
          submissions: { $sum: 1 }
        }
      },
      { $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      { $project: {
          _id: 1,
          name: { $concat: ['$userDetails.firstName', ' ', '$userDetails.lastName'] },
          email: '$userDetails.email',
          avgScore: 1,
          submissions: 1
        }
      },
      { $sort: { avgScore: -1 } },
      { $limit: 10 }
    ]);

    // Get student engagement by course
    const courseEngagement = await AnalyticsEvent.aggregate([
      { $match: {
          eventType: { $in: ['course_view', 'lesson_view'] },
          timestamp: { $gte: start, $lte: end },
          'properties.schoolId': schoolId,
          'properties.courseId': { $exists: true }
        }
      },
      { $group: {
          _id: '$properties.courseId',
          views: { $sum: 1 },
          uniqueStudents: { $addToSet: '$user' }
        }
      },
      { $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'courseDetails'
        }
      },
      { $unwind: '$courseDetails' },
      { $project: {
          _id: 1,
          courseName: '$courseDetails.title',
          views: 1,
          uniqueStudents: { $size: '$uniqueStudents' }
        }
      },
      { $sort: { uniqueStudents: -1 } }
    ]);

    // Format the student activity data
    const formattedActivity = studentActivity.map(item => ({
      date: item._id,
      activeUsers: item.activeUsers
    }));

    logger.info('Student analytics retrieved', {
      module: 'schoolAnalytics',
      function: 'getStudentAnalytics',
      schoolId
    });

    return res.status(200).json({
      success: true,
      studentActivity: formattedActivity,
      topStudents,
      courseEngagement
    });
  } catch (error) {
    logger.error('Error retrieving student analytics', {
      error: error.message,
      stack: error.stack,
      module: 'schoolAnalytics',
      function: 'getStudentAnalytics'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get course analytics for a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCourseAnalytics = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { startDate, endDate } = req.query;

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Get course enrollment data
    const courseEnrollments = await Course.aggregate([
      { $match: { schoolId: mongoose.Types.ObjectId(schoolId) } },
      { $lookup: {
          from: 'enrollments',
          localField: '_id',
          foreignField: 'courseId',
          as: 'enrollments'
        }
      },
      { $project: {
          _id: 1,
          title: 1,
          enrollmentCount: { $size: '$enrollments' }
        }
      },
      { $sort: { enrollmentCount: -1 } }
    ]);

    // Get course completion rates
    const courseCompletions = await AggregatedAnalytics.aggregate([
      { $match: {
          metricName: 'course_completion_rate',
          entityType: 'course',
          'dimensions.schoolId': schoolId,
          periodStart: { $gte: start },
          periodEnd: { $lte: end }
        }
      },
      { $group: {
          _id: '$entityId',
          avgCompletionRate: { $avg: '$value' }
        }
      },
      { $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'courseDetails'
        }
      },
      { $unwind: '$courseDetails' },
      { $project: {
          _id: 1,
          title: '$courseDetails.title',
          avgCompletionRate: 1
        }
      },
      { $sort: { avgCompletionRate: -1 } }
    ]);

    // Get assessment performance by course
    const assessmentPerformance = await AnalyticsEvent.aggregate([
      { $match: {
          eventType: 'assessment_submit',
          timestamp: { $gte: start, $lte: end },
          'properties.schoolId': schoolId,
          'properties.courseId': { $exists: true },
          'properties.score': { $exists: true }
        }
      },
      { $group: {
          _id: '$properties.courseId',
          avgScore: { $avg: { $toDouble: '$properties.score' } },
          submissions: { $sum: 1 }
        }
      },
      { $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'courseDetails'
        }
      },
      { $unwind: '$courseDetails' },
      { $project: {
          _id: 1,
          title: '$courseDetails.title',
          avgScore: 1,
          submissions: 1
        }
      },
      { $sort: { avgScore: -1 } }
    ]);

    logger.info('Course analytics retrieved', {
      module: 'schoolAnalytics',
      function: 'getCourseAnalytics',
      schoolId
    });

    return res.status(200).json({
      success: true,
      courseEnrollments,
      courseCompletions,
      assessmentPerformance
    });
  } catch (error) {
    logger.error('Error retrieving course analytics', {
      error: error.message,
      stack: error.stack,
      module: 'schoolAnalytics',
      function: 'getCourseAnalytics'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get engagement analytics for a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getEngagementAnalytics = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { startDate, endDate } = req.query;

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Get daily active users
    const dailyActiveUsers = await AnalyticsEvent.aggregate([
      { $match: {
          timestamp: { $gte: start, $lte: end },
          'properties.schoolId': schoolId
        }
      },
      { $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }
          },
          uniqueUsers: { $addToSet: '$user' }
        }
      },
      { $project: {
          _id: 0,
          date: '$_id.date',
          count: { $size: '$uniqueUsers' }
        }
      },
      { $sort: { date: 1 } }
    ]);

    // Get average session duration
    const avgSessionDuration = await AggregatedAnalytics.find({
      metricName: 'avg_session_duration',
      entityType: 'school',
      entityId: mongoose.Types.ObjectId(schoolId),
      timePeriod: 'daily',
      periodStart: { $gte: start },
      periodEnd: { $lte: end }
    }).sort({ periodStart: 1 });

    // Format the session duration data
    const formattedSessionDuration = avgSessionDuration.map(item => ({
      date: item.periodStart,
      durationMinutes: (item.value / 60).toFixed(2) // Convert seconds to minutes
    }));

    // Get most engaged hours of day
    const hourlyEngagement = await AnalyticsEvent.aggregate([
      { $match: {
          timestamp: { $gte: start, $lte: end },
          'properties.schoolId': schoolId
        }
      },
      { $group: {
          _id: {
            hour: { $hour: '$timestamp' }
          },
          count: { $sum: 1 }
        }
      },
      { $project: {
          _id: 0,
          hour: '$_id.hour',
          count: 1
        }
      },
      { $sort: { hour: 1 } }
    ]);

    // Get device usage breakdown
    const deviceUsage = await AnalyticsEvent.aggregate([
      { $match: {
          timestamp: { $gte: start, $lte: end },
          'properties.schoolId': schoolId,
          'device.type': { $exists: true }
        }
      },
      { $group: {
          _id: '$device.type',
          count: { $sum: 1 }
        }
      },
      { $project: {
          _id: 0,
          deviceType: '$_id',
          count: 1
        }
      },
      { $sort: { count: -1 } }
    ]);

    logger.info('Engagement analytics retrieved', {
      module: 'schoolAnalytics',
      function: 'getEngagementAnalytics',
      schoolId
    });

    return res.status(200).json({
      success: true,
      dailyActiveUsers,
      avgSessionDuration: formattedSessionDuration,
      hourlyEngagement,
      deviceUsage
    });
  } catch (error) {
    logger.error('Error retrieving engagement analytics', {
      error: error.message,
      stack: error.stack,
      module: 'schoolAnalytics',
      function: 'getEngagementAnalytics'
    });
    return errorHandler(error, res);
  }
};

module.exports = exports;
