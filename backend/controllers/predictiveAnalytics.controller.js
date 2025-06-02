const LearningAnalytics = require('../models/learningAnalytics.model');
const Enrollment = require('../models/enrollment.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const School = require('../models/school.model');
const Transaction = require('../models/transaction.model');
const { AnalyticsEvent, AggregatedAnalytics } = require('../models/analytics.model');
const mongoose = require('mongoose');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const { 
  generateEnrollmentPredictions,
  generateRevenuePredictions,
  calculateGrowthRate,
  analyzeEnrollmentFactors,
  analyzeRevenueStreams,
  analyzeRevenueFactors,
  analyzeCourseSuccessFactors,
  generateLearningPathRecommendations,
  generateSchoolPerformancePredictions
} = require('../utils/predictiveAnalyticsHelpers');

// ML libraries would be imported here in a real implementation
// For this demo, we'll use our helper functions to simulate ML predictions

/**
 * Get dropout risk assessment for a course
 */
exports.getCourseDropoutRisk = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { riskThreshold = 50, limit = 20 } = req.query;

    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Get students at risk
    const studentsAtRisk = await LearningAnalytics.find({
      courseId,
      'riskAssessment.dropoutRiskScore': { $gte: parseInt(riskThreshold) }
    })
    .sort({ 'riskAssessment.dropoutRiskScore': -1 })
    .limit(parseInt(limit))
    .populate('studentId', 'firstName lastName email profileImage')
    .select('studentId riskAssessment progressMetrics engagementMetrics');

    // Get course-wide risk statistics
    const riskStats = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { 
        $group: {
          _id: null,
          avgRiskScore: { $avg: '$riskAssessment.dropoutRiskScore' },
          highRiskCount: { 
            $sum: { 
              $cond: [{ $gte: ['$riskAssessment.dropoutRiskScore', 70] }, 1, 0] 
            } 
          },
          mediumRiskCount: { 
            $sum: { 
              $cond: [
                { 
                  $and: [
                    { $gte: ['$riskAssessment.dropoutRiskScore', 40] },
                    { $lt: ['$riskAssessment.dropoutRiskScore', 70] }
                  ] 
                }, 
                1, 
                0
              ] 
            } 
          },
          lowRiskCount: { 
            $sum: { 
              $cond: [{ $lt: ['$riskAssessment.dropoutRiskScore', 40] }, 1, 0] 
            } 
          },
          totalStudents: { $sum: 1 }
        }
      }
    ]);

    const stats = riskStats.length > 0 ? riskStats[0] : {
      avgRiskScore: 0,
      highRiskCount: 0,
      mediumRiskCount: 0,
      lowRiskCount: 0,
      totalStudents: 0
    };

    res.status(200).json({
      studentsAtRisk,
      stats
    });
  } catch (error) {
    console.error('Error getting dropout risk assessment:', error);
    res.status(500).json({ message: 'Failed to get dropout risk assessment', error: error.message });
  }
};

/**
 * Get detailed risk assessment for a student in a course
 */
exports.getStudentRiskAssessment = async (req, res) => {
  try {
    const { courseId, studentId } = req.params;

    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor, admin, or the student themselves
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isSelf = studentId === req.user._id.toString();

    if (!isInstructor && !isAdmin && !isSelf) {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Get student analytics
    const analytics = await LearningAnalytics.findOne({
      courseId,
      studentId
    })
    .populate('studentId', 'firstName lastName email profileImage')
    .populate('courseId', 'title');

    if (!analytics) {
      return res.status(404).json({ message: 'Analytics data not found for this student' });
    }

    // Get cohort averages for comparison
    const cohortAverages = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { 
        $group: {
          _id: null,
          avgEngagementTime: { $avg: '$engagementMetrics.totalTimeSpent' },
          avgCompletionPercentage: { $avg: '$progressMetrics.completionPercentage' },
          avgQuizScore: { $avg: '$performanceMetrics.avgQuizScore' },
          avgAssignmentScore: { $avg: '$performanceMetrics.avgAssignmentScore' },
          avgDiscussionPosts: { $avg: '$interactionMetrics.discussionPosts' },
          avgRiskScore: { $avg: '$riskAssessment.dropoutRiskScore' }
        }
      }
    ]);

    // Get intervention recommendations
    const interventionRecommendations = generateInterventionRecommendations(analytics);

    res.status(200).json({
      analytics,
      cohortAverages: cohortAverages.length > 0 ? cohortAverages[0] : {},
      interventionRecommendations
    });
  } catch (error) {
    console.error('Error getting student risk assessment:', error);
    res.status(500).json({ message: 'Failed to get student risk assessment', error: error.message });
  }
};

/**
 * Get course completion predictions
 */
exports.getCourseCompletionPredictions = async (req, res) => {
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

    // Get completion predictions
    const completionPredictions = await LearningAnalytics.find({
      courseId,
      'progressMetrics.estimatedCompletionDate': { $exists: true }
    })
    .sort({ 'progressMetrics.estimatedCompletionDate': 1 })
    .populate('studentId', 'firstName lastName email profileImage')
    .select('studentId progressMetrics');

    // Get completion statistics
    const completionStats = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { 
        $group: {
          _id: null,
          avgCompletionPercentage: { $avg: '$progressMetrics.completionPercentage' },
          completedCount: { 
            $sum: { 
              $cond: [{ $gte: ['$progressMetrics.completionPercentage', 100] }, 1, 0] 
            } 
          },
          nearCompletionCount: { 
            $sum: { 
              $cond: [
                { 
                  $and: [
                    { $gte: ['$progressMetrics.completionPercentage', 75] },
                    { $lt: ['$progressMetrics.completionPercentage', 100] }
                  ] 
                }, 
                1, 
                0
              ] 
            } 
          },
          midwayCount: { 
            $sum: { 
              $cond: [
                { 
                  $and: [
                    { $gte: ['$progressMetrics.completionPercentage', 25] },
                    { $lt: ['$progressMetrics.completionPercentage', 75] }
                  ] 
                }, 
                1, 
                0
              ] 
            } 
          },
          justStartedCount: { 
            $sum: { 
              $cond: [{ $lt: ['$progressMetrics.completionPercentage', 25] }, 1, 0] 
            } 
          },
          totalStudents: { $sum: 1 }
        }
      }
    ]);

    const stats = completionStats.length > 0 ? completionStats[0] : {
      avgCompletionPercentage: 0,
      completedCount: 0,
      nearCompletionCount: 0,
      midwayCount: 0,
      justStartedCount: 0,
      totalStudents: 0
    };

    res.status(200).json({
      completionPredictions,
      stats
    });
  } catch (error) {
    console.error('Error getting course completion predictions:', error);
    res.status(500).json({ message: 'Failed to get course completion predictions', error: error.message });
  }
};

/**
 * Get school enrollment predictions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getSchoolEnrollmentPredictions = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { months = 6 } = req.query;
    
    // Validate school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get historical enrollment data
    const historicalEnrollments = await Enrollment.aggregate([
      { $match: { schoolId: mongoose.Types.ObjectId(schoolId) } },
      { $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format historical data
    const historicalData = historicalEnrollments.map(item => ({
      date: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}`,
      enrollments: item.count
    }));

    // In a real implementation, we would use a time series forecasting model
    // For this demo, we'll use a simple linear regression simulation
    const predictedData = generateEnrollmentPredictions(historicalData, parseInt(months));

    // Calculate growth rate
    const growthRate = calculateGrowthRate(historicalData, predictedData);

    // Get factors affecting enrollment
    const enrollmentFactors = await analyzeEnrollmentFactors(schoolId);

    logger.info('School enrollment predictions generated', {
      module: 'predictiveAnalytics',
      function: 'getSchoolEnrollmentPredictions',
      schoolId
    });

    return res.status(200).json({
      success: true,
      historicalData,
      predictedData,
      growthRate,
      enrollmentFactors
    });
  } catch (error) {
    logger.error('Error generating school enrollment predictions', {
      error: error.message,
      stack: error.stack,
      module: 'predictiveAnalytics',
      function: 'getSchoolEnrollmentPredictions'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get school revenue predictions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getSchoolRevenuePredictions = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { months = 6 } = req.query;
    
    // Validate school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get historical revenue data
    const historicalRevenue = await Transaction.aggregate([
      { $match: { 
          schoolId: mongoose.Types.ObjectId(schoolId),
          status: 'completed',
          type: 'payment'
        } 
      },
      { $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format historical data
    const historicalData = historicalRevenue.map(item => ({
      date: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}`,
      revenue: item.revenue
    }));

    // In a real implementation, we would use a time series forecasting model
    // For this demo, we'll use a simple linear regression simulation
    const predictedData = generateRevenuePredictions(historicalData, parseInt(months));

    // Calculate growth rate
    const growthRate = calculateGrowthRate(historicalData, predictedData, 'revenue');

    // Get revenue streams breakdown
    const revenueStreams = await analyzeRevenueStreams(schoolId);

    // Get factors affecting revenue
    const revenueFactors = await analyzeRevenueFactors(schoolId);

    logger.info('School revenue predictions generated', {
      module: 'predictiveAnalytics',
      function: 'getSchoolRevenuePredictions',
      schoolId
    });

    return res.status(200).json({
      success: true,
      historicalData,
      predictedData,
      growthRate,
      revenueStreams,
      revenueFactors
    });
  } catch (error) {
    logger.error('Error generating school revenue predictions', {
      error: error.message,
      stack: error.stack,
      module: 'predictiveAnalytics',
      function: 'getSchoolRevenuePredictions'
    });
    return errorHandler(error, res);
  }
};

/**
 * Generate intervention recommendations based on analytics
 */
/**
 * Get course success factors
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCourseSuccessFactors = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Get success factors analysis
    const successFactors = await analyzeCourseSuccessFactors(courseId);

    // Get course statistics
    const courseStats = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { 
        $group: {
          _id: null,
          avgCompletionRate: { $avg: '$progressMetrics.completionPercentage' },
          avgEngagementTime: { $avg: '$engagementMetrics.totalTimeSpent' },
          avgQuizScore: { $avg: '$performanceMetrics.avgQuizScore' },
          studentCount: { $sum: 1 }
        }
      }
    ]);

    const stats = courseStats.length > 0 ? courseStats[0] : {
      avgCompletionRate: 0,
      avgEngagementTime: 0,
      avgQuizScore: 0,
      studentCount: 0
    };

    logger.info('Course success factors analysis generated', {
      module: 'predictiveAnalytics',
      function: 'getCourseSuccessFactors',
      courseId
    });

    return res.status(200).json({
      success: true,
      courseInfo: {
        title: course.title,
        instructor: course.instructor,
        createdAt: course.createdAt
      },
      stats,
      successFactors
    });
  } catch (error) {
    logger.error('Error generating course success factors analysis', {
      error: error.message,
      stack: error.stack,
      module: 'predictiveAnalytics',
      function: 'getCourseSuccessFactors'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get student learning path recommendations
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getStudentLearningPathRecommendations = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    // Validate student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check if user is requesting their own recommendations or has appropriate permissions
    if (studentId !== req.userId && req.userRole !== 'teacher' && req.userRole !== 'school_admin' && req.userRole !== 'platform_admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this data'
      });
    }

    // Get learning path recommendations
    const recommendations = await generateLearningPathRecommendations(studentId);

    // Get student's current courses and progress
    const currentEnrollments = await Enrollment.find({ studentId })
      .populate('courseId', 'title description category tags')
      .sort({ updatedAt: -1 });

    logger.info('Student learning path recommendations generated', {
      module: 'predictiveAnalytics',
      function: 'getStudentLearningPathRecommendations',
      studentId
    });

    return res.status(200).json({
      success: true,
      studentInfo: {
        name: `${student.firstName} ${student.lastName}`,
        email: student.email,
        enrolledCourses: currentEnrollments.length
      },
      currentCourses: currentEnrollments.map(enrollment => ({
        courseId: enrollment.courseId._id,
        title: enrollment.courseId.title,
        progress: enrollment.progress,
        lastAccessed: enrollment.updatedAt
      })),
      recommendations
    });
  } catch (error) {
    logger.error('Error generating student learning path recommendations', {
      error: error.message,
      stack: error.stack,
      module: 'predictiveAnalytics',
      function: 'getStudentLearningPathRecommendations'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get school performance predictions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getSchoolPerformancePredictions = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Validate school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get performance predictions
    const performancePredictions = await generateSchoolPerformancePredictions(schoolId);

    // Get current school statistics
    const [studentCount, teacherCount, courseCount, activeStudents] = await Promise.all([
      User.countDocuments({ 
        school: schoolId, 
        roles: { $in: ['student'] } 
      }),
      
      User.countDocuments({ 
        school: schoolId, 
        roles: { $in: ['teacher', 'school_admin'] } 
      }),
      
      Course.countDocuments({ schoolId }),
      
      AnalyticsEvent.distinct('user', {
        eventType: 'login',
        timestamp: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        'properties.schoolId': schoolId,
        'properties.userRole': 'student'
      }).then(users => users.length)
    ]);

    logger.info('School performance predictions generated', {
      module: 'predictiveAnalytics',
      function: 'getSchoolPerformancePredictions',
      schoolId
    });

    return res.status(200).json({
      success: true,
      schoolInfo: {
        name: school.name,
        studentCount,
        teacherCount,
        courseCount,
        activeStudents
      },
      performancePredictions
    });
  } catch (error) {
    logger.error('Error generating school performance predictions', {
      error: error.message,
      stack: error.stack,
      module: 'predictiveAnalytics',
      function: 'getSchoolPerformancePredictions'
    });
    return errorHandler(error, res);
  }
};

/**
 * Generate intervention recommendations based on analytics
 */
const generateInterventionRecommendations = (analytics) => {
  const recommendations = [];
  const riskScore = analytics.riskAssessment?.dropoutRiskScore || 0;
  
  // High risk interventions
  if (riskScore >= 70) {
    recommendations.push({
      type: 'instructor_contact',
      priority: 'high',
      message: 'Schedule a one-on-one meeting with this student to discuss their challenges and provide support.'
    });
    
    recommendations.push({
      type: 'email',
      priority: 'high',
      message: 'Send a personalized email offering assistance and resources to help them get back on track.'
    });
  }
  
  // Medium risk interventions
  if (riskScore >= 40 && riskScore < 70) {
    recommendations.push({
      type: 'resource_recommendation',
      priority: 'medium',
      message: 'Recommend additional resources tailored to areas where the student is struggling.'
    });
    
    recommendations.push({
      type: 'peer_connection',
      priority: 'medium',
      message: 'Connect this student with a peer mentor or study group to increase engagement.'
    });
  }
  
  // Engagement-based interventions
  if (analytics.engagementMetrics?.daysSinceProgress > 7) {
    recommendations.push({
      type: 'notification',
      priority: 'medium',
      message: 'Send a reminder notification to encourage the student to return to the course.'
    });
  }
  
  // Performance-based interventions
  if (analytics.performanceMetrics?.avgQuizScore < 70) {
    recommendations.push({
      type: 'resource_recommendation',
      priority: 'medium',
      message: 'Provide supplementary materials for topics where quiz performance is low.'
    });
  }
  
  // Learning pattern interventions
  if (analytics.learningPatterns?.preferredStudyTimes?.length > 0) {
    recommendations.push({
      type: 'schedule_adjustment',
      priority: 'low',
      message: 'Suggest optimal study times based on the student\'s past learning patterns.'
    });
  }
  
  return recommendations;
};
