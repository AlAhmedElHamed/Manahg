/**
 * Cross-School Analytics Controller
 * Provides endpoints for comparing analytics data across multiple schools
 */

const { AnalyticsEvent, AggregatedAnalytics } = require('../models/analytics.model');
const School = require('../models/school.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const SchoolSubscriptionTier = require('../models/schoolSubscriptionTier.model');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const mongoose = require('mongoose');

/**
 * Get comparative overview metrics for multiple schools
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getComparativeOverview = async (req, res) => {
  try {
    const { schoolIds, startDate, endDate } = req.body;

    // Validate school IDs
    if (!schoolIds || !Array.isArray(schoolIds) || schoolIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one school ID is required'
      });
    }

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Verify schools exist and user has access to them
    const schools = await School.find({ _id: { $in: schoolIds } });
    
    if (schools.length !== schoolIds.length) {
      return res.status(404).json({
        success: false,
        message: 'One or more schools not found'
      });
    }

    // Get comparative metrics for all schools
    const schoolMetrics = await Promise.all(
      schools.map(async (school) => {
        const [
          totalStudents,
          totalTeachers,
          totalCourses,
          activeStudents,
          avgCourseCompletionRate,
          avgAssessmentScore,
          retentionRate
        ] = await Promise.all([
          // Total students count
          User.countDocuments({ 
            school: school._id, 
            roles: { $in: ['student'] } 
          }),
          
          // Total teachers count
          User.countDocuments({ 
            school: school._id, 
            roles: { $in: ['teacher', 'school_admin'] } 
          }),
          
          // Total courses count
          Course.countDocuments({ schoolId: school._id }),
          
          // Active students (logged in during date range)
          AnalyticsEvent.distinct('user', {
            eventType: 'login',
            timestamp: { $gte: start, $lte: end },
            'properties.schoolId': school._id.toString(),
            'properties.userRole': 'student'
          }).then(users => users.length),
          
          // Average course completion rate
          AggregatedAnalytics.aggregate([
            { $match: {
                metricName: 'course_completion_rate',
                entityType: 'school',
                entityId: mongoose.Types.ObjectId(school._id),
                periodStart: { $gte: start },
                periodEnd: { $lte: end }
              }
            },
            { $group: {
                _id: null,
                avgValue: { $avg: '$value' }
              }
            }
          ]).then(result => result.length > 0 ? result[0].avgValue : 0),
          
          // Average assessment score
          AnalyticsEvent.aggregate([
            { $match: {
                eventType: 'assessment_submit',
                timestamp: { $gte: start, $lte: end },
                'properties.schoolId': school._id.toString(),
                'properties.score': { $exists: true }
              }
            },
            { $group: {
                _id: null,
                avgScore: { $avg: { $toDouble: '$properties.score' } }
              }
            }
          ]).then(result => result.length > 0 ? result[0].avgScore : 0),
          
          // Get subscription tier
          SchoolSubscriptionTier.findOne({ _id: school.subscriptionTier })
            .then(tier => tier ? tier.name : 'Free')
        ]);

        // Calculate retention rate
        const calculatedRetentionRate = totalStudents > 0 ? (activeStudents / totalStudents * 100).toFixed(2) : 0;

        return {
          schoolId: school._id,
          schoolName: school.name,
          metrics: {
            totalStudents,
            totalTeachers,
            totalCourses,
            activeStudents,
            retentionRate: calculatedRetentionRate,
            avgCourseCompletionRate: avgCourseCompletionRate.toFixed(2),
            avgAssessmentScore: avgAssessmentScore.toFixed(2),
            subscriptionTier: retentionRate
          }
        };
      })
    );

    // Calculate averages across all schools for benchmarking
    const calculateAverage = (metrics, field) => {
      const sum = metrics.reduce((acc, school) => acc + parseFloat(school.metrics[field]), 0);
      return (sum / metrics.length).toFixed(2);
    };

    const benchmarks = {
      avgStudentsPerSchool: calculateAverage(schoolMetrics, 'totalStudents'),
      avgTeachersPerSchool: calculateAverage(schoolMetrics, 'totalTeachers'),
      avgCoursesPerSchool: calculateAverage(schoolMetrics, 'totalCourses'),
      avgRetentionRate: calculateAverage(schoolMetrics, 'retentionRate'),
      avgCourseCompletionRate: calculateAverage(schoolMetrics, 'avgCourseCompletionRate'),
      avgAssessmentScore: calculateAverage(schoolMetrics, 'avgAssessmentScore')
    };

    logger.info('Cross-school comparative overview retrieved', {
      module: 'crossSchoolAnalytics',
      function: 'getComparativeOverview',
      schoolCount: schools.length
    });

    return res.status(200).json({
      success: true,
      schoolMetrics,
      benchmarks
    });
  } catch (error) {
    logger.error('Error retrieving cross-school comparative overview', {
      error: error.message,
      stack: error.stack,
      module: 'crossSchoolAnalytics',
      function: 'getComparativeOverview'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get engagement comparison across schools
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getEngagementComparison = async (req, res) => {
  try {
    const { schoolIds, startDate, endDate } = req.body;

    // Validate school IDs
    if (!schoolIds || !Array.isArray(schoolIds) || schoolIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one school ID is required'
      });
    }

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Get daily active users for each school
    const dailyActiveUsersBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const dailyData = await AnalyticsEvent.aggregate([
          { $match: {
              timestamp: { $gte: start, $lte: end },
              'properties.schoolId': schoolId
            }
          },
          { $group: {
              _id: {
                date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
                schoolId: '$properties.schoolId'
              },
              uniqueUsers: { $addToSet: '$user' }
            }
          },
          { $project: {
              _id: 0,
              date: '$_id.date',
              schoolId: '$_id.schoolId',
              activeUsers: { $size: '$uniqueUsers' }
            }
          },
          { $sort: { date: 1 } }
        ]);

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          dailyActiveUsers: dailyData
        };
      })
    );

    // Get average session duration for each school
    const sessionDurationBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const durationData = await AggregatedAnalytics.find({
          metricName: 'avg_session_duration',
          entityType: 'school',
          entityId: mongoose.Types.ObjectId(schoolId),
          timePeriod: 'daily',
          periodStart: { $gte: start },
          periodEnd: { $lte: end }
        }).sort({ periodStart: 1 });

        // Format the session duration data
        const formattedData = durationData.map(item => ({
          date: item.periodStart,
          durationMinutes: (item.value / 60).toFixed(2) // Convert seconds to minutes
        }));

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          avgSessionDuration: formattedData
        };
      })
    );

    // Get device usage breakdown for each school
    const deviceUsageBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const deviceData = await AnalyticsEvent.aggregate([
          { $match: {
              timestamp: { $gte: start, $lte: end },
              'properties.schoolId': schoolId,
              'device.type': { $exists: true }
            }
          },
          { $group: {
              _id: {
                deviceType: '$device.type',
                schoolId: '$properties.schoolId'
              },
              count: { $sum: 1 }
            }
          },
          { $project: {
              _id: 0,
              deviceType: '$_id.deviceType',
              schoolId: '$_id.schoolId',
              count: 1
            }
          },
          { $sort: { count: -1 } }
        ]);

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          deviceUsage: deviceData
        };
      })
    );

    logger.info('Cross-school engagement comparison retrieved', {
      module: 'crossSchoolAnalytics',
      function: 'getEngagementComparison',
      schoolCount: schoolIds.length
    });

    return res.status(200).json({
      success: true,
      dailyActiveUsersBySchool,
      sessionDurationBySchool,
      deviceUsageBySchool
    });
  } catch (error) {
    logger.error('Error retrieving cross-school engagement comparison', {
      error: error.message,
      stack: error.stack,
      module: 'crossSchoolAnalytics',
      function: 'getEngagementComparison'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get course performance comparison across schools
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCoursePerformanceComparison = async (req, res) => {
  try {
    const { schoolIds, startDate, endDate } = req.body;

    // Validate school IDs
    if (!schoolIds || !Array.isArray(schoolIds) || schoolIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one school ID is required'
      });
    }

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Get course completion rates by school
    const courseCompletionBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const completionData = await AggregatedAnalytics.aggregate([
          { $match: {
              metricName: 'course_completion_rate',
              'dimensions.schoolId': schoolId,
              periodStart: { $gte: start },
              periodEnd: { $lte: end }
            }
          },
          { $group: {
              _id: {
                courseId: '$entityId',
                schoolId: '$dimensions.schoolId'
              },
              avgCompletionRate: { $avg: '$value' }
            }
          },
          { $lookup: {
              from: 'courses',
              localField: '_id.courseId',
              foreignField: '_id',
              as: 'courseDetails'
            }
          },
          { $unwind: '$courseDetails' },
          { $project: {
              _id: 0,
              courseId: '$_id.courseId',
              schoolId: '$_id.schoolId',
              courseName: '$courseDetails.title',
              avgCompletionRate: 1
            }
          },
          { $sort: { avgCompletionRate: -1 } },
          { $limit: 10 }
        ]);

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          courseCompletionRates: completionData
        };
      })
    );

    // Get assessment performance by school
    const assessmentPerformanceBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const assessmentData = await AnalyticsEvent.aggregate([
          { $match: {
              eventType: 'assessment_submit',
              timestamp: { $gte: start, $lte: end },
              'properties.schoolId': schoolId,
              'properties.courseId': { $exists: true },
              'properties.score': { $exists: true }
            }
          },
          { $group: {
              _id: {
                courseId: '$properties.courseId',
                schoolId: '$properties.schoolId'
              },
              avgScore: { $avg: { $toDouble: '$properties.score' } },
              submissions: { $sum: 1 }
            }
          },
          { $lookup: {
              from: 'courses',
              localField: '_id.courseId',
              foreignField: '_id',
              as: 'courseDetails'
            }
          },
          { $unwind: '$courseDetails' },
          { $project: {
              _id: 0,
              courseId: '$_id.courseId',
              schoolId: '$_id.schoolId',
              courseName: '$courseDetails.title',
              avgScore: 1,
              submissions: 1
            }
          },
          { $sort: { avgScore: -1 } },
          { $limit: 10 }
        ]);

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          assessmentPerformance: assessmentData
        };
      })
    );

    // Calculate cross-school averages for benchmarking
    const calculateCourseAverages = () => {
      // Collect all course data across schools
      const allCourseData = [];
      courseCompletionBySchool.forEach(school => {
        school.courseCompletionRates.forEach(course => {
          allCourseData.push({
            completionRate: course.avgCompletionRate
          });
        });
      });

      // Calculate averages
      const avgCompletionRate = allCourseData.length > 0 
        ? (allCourseData.reduce((acc, course) => acc + course.completionRate, 0) / allCourseData.length).toFixed(2)
        : 0;

      return { avgCompletionRate };
    };

    const calculateAssessmentAverages = () => {
      // Collect all assessment data across schools
      const allAssessmentData = [];
      assessmentPerformanceBySchool.forEach(school => {
        school.assessmentPerformance.forEach(course => {
          allAssessmentData.push({
            score: course.avgScore
          });
        });
      });

      // Calculate averages
      const avgScore = allAssessmentData.length > 0 
        ? (allAssessmentData.reduce((acc, assessment) => acc + assessment.score, 0) / allAssessmentData.length).toFixed(2)
        : 0;

      return { avgScore };
    };

    const benchmarks = {
      courses: calculateCourseAverages(),
      assessments: calculateAssessmentAverages()
    };

    logger.info('Cross-school course performance comparison retrieved', {
      module: 'crossSchoolAnalytics',
      function: 'getCoursePerformanceComparison',
      schoolCount: schoolIds.length
    });

    return res.status(200).json({
      success: true,
      courseCompletionBySchool,
      assessmentPerformanceBySchool,
      benchmarks
    });
  } catch (error) {
    logger.error('Error retrieving cross-school course performance comparison', {
      error: error.message,
      stack: error.stack,
      module: 'crossSchoolAnalytics',
      function: 'getCoursePerformanceComparison'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get growth trends comparison across schools
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getGrowthTrendsComparison = async (req, res) => {
  try {
    const { schoolIds, startDate, endDate, interval } = req.body;

    // Validate school IDs
    if (!schoolIds || !Array.isArray(schoolIds) || schoolIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one school ID is required'
      });
    }

    // Validate date range
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); // Default to last 90 days
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date range'
      });
    }

    // Determine the time interval format
    const timeInterval = interval || 'weekly';
    let dateFormat;
    let groupByInterval;

    switch (timeInterval) {
      case 'daily':
        dateFormat = '%Y-%m-%d';
        groupByInterval = { $dateToString: { format: dateFormat, date: '$createdAt' } };
        break;
      case 'weekly':
        dateFormat = '%G-W%V'; // ISO week format
        groupByInterval = { $dateToString: { format: dateFormat, date: '$createdAt' } };
        break;
      case 'monthly':
        dateFormat = '%Y-%m';
        groupByInterval = { $dateToString: { format: dateFormat, date: '$createdAt' } };
        break;
      default:
        dateFormat = '%Y-%m-%d';
        groupByInterval = { $dateToString: { format: dateFormat, date: '$createdAt' } };
    }

    // Get student growth trends by school
    const studentGrowthBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const studentData = await User.aggregate([
          { $match: {
              school: mongoose.Types.ObjectId(schoolId),
              roles: { $in: ['student'] },
              createdAt: { $gte: start, $lte: end }
            }
          },
          { $group: {
              _id: groupByInterval,
              count: { $sum: 1 }
            }
          },
          { $project: {
              _id: 0,
              period: '$_id',
              count: 1
            }
          },
          { $sort: { period: 1 } }
        ]);

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          studentGrowth: studentData
        };
      })
    );

    // Get course growth trends by school
    const courseGrowthBySchool = await Promise.all(
      schoolIds.map(async (schoolId) => {
        const courseData = await Course.aggregate([
          { $match: {
              schoolId: mongoose.Types.ObjectId(schoolId),
              createdAt: { $gte: start, $lte: end }
            }
          },
          { $group: {
              _id: groupByInterval,
              count: { $sum: 1 }
            }
          },
          { $project: {
              _id: 0,
              period: '$_id',
              count: 1
            }
          },
          { $sort: { period: 1 } }
        ]);

        // Get school name
        const school = await School.findById(schoolId, 'name');
        const schoolName = school ? school.name : 'Unknown School';

        return {
          schoolId,
          schoolName,
          courseGrowth: courseData
        };
      })
    );

    // Calculate growth rates
    const calculateGrowthRate = (data) => {
      if (!data || data.length < 2) return 0;
      
      const firstPeriod = data[0].count;
      const lastPeriod = data[data.length - 1].count;
      const totalPeriods = data.length;
      
      // Calculate compound growth rate
      if (firstPeriod === 0) return 0;
      const growthRate = (Math.pow(lastPeriod / firstPeriod, 1 / (totalPeriods - 1)) - 1) * 100;
      
      return growthRate.toFixed(2);
    };

    // Calculate growth rates for each school
    const growthRates = schoolIds.map(schoolId => {
      const studentData = studentGrowthBySchool.find(s => s.schoolId === schoolId);
      const courseData = courseGrowthBySchool.find(s => s.schoolId === schoolId);
      
      return {
        schoolId,
        schoolName: studentData ? studentData.schoolName : 'Unknown School',
        studentGrowthRate: calculateGrowthRate(studentData ? studentData.studentGrowth : []),
        courseGrowthRate: calculateGrowthRate(courseData ? courseData.courseGrowth : [])
      };
    });

    logger.info('Cross-school growth trends comparison retrieved', {
      module: 'crossSchoolAnalytics',
      function: 'getGrowthTrendsComparison',
      schoolCount: schoolIds.length,
      interval: timeInterval
    });

    return res.status(200).json({
      success: true,
      interval: timeInterval,
      studentGrowthBySchool,
      courseGrowthBySchool,
      growthRates
    });
  } catch (error) {
    logger.error('Error retrieving cross-school growth trends comparison', {
      error: error.message,
      stack: error.stack,
      module: 'crossSchoolAnalytics',
      function: 'getGrowthTrendsComparison'
    });
    return errorHandler(error, res);
  }
};

module.exports = exports;
