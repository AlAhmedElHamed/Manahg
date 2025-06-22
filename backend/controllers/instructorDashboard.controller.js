const mongoose = require('mongoose');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Order = require('../models/order.model');
const Analytics = require('../models/analytics.model');
const { caching } = require('../middleware');

/**
 * Instructor Dashboard Controller
 * Implements Phase 1 Critical Dashboard APIs for Instructors
 */
const instructorDashboardController = {

  /**
   * TASK 1.1.3.1: Teaching Overview API
   * @route GET /api/instructor/dashboard/teaching-overview
   * @desc Get comprehensive teaching metrics and student insights
   * @access Private (Instructor)
   */
  async getTeachingOverview(req, res) {
    try {
      const instructorId = req.user.id;
      const { timeRange = '30d' } = req.query;
      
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

      // Get instructor's courses
      const instructorCourses = await Course.find({ instructor: instructorId })
        .select('title description thumbnail isPublished createdAt price category')
        .lean();

      const courseIds = instructorCourses.map(course => course._id);

      if (courseIds.length === 0) {
        return res.status(200).json({
          success: true,
          data: {
            instructor: {
              id: instructorId,
              name: req.user.name,
              email: req.user.email
            },
            statistics: this._getEmptyStats(),
            courses: [],
            recentActivity: [],
            revenue: { total: 0, thisMonth: 0, growth: 0 },
            timeRange,
            lastUpdated: new Date()
          }
        });
      }

      // Get comprehensive statistics
      const [enrollmentStats, progressStats, quizStats, revenueStats, recentActivity] = await Promise.all([
        this._getEnrollmentStatistics(courseIds, startDate, endDate),
        this._getProgressStatistics(courseIds, startDate, endDate),
        this._getQuizStatistics(courseIds, startDate, endDate),
        this._getRevenueStatistics(courseIds, instructorId, startDate, endDate),
        this._getRecentActivity(courseIds, startDate, endDate)
      ]);

      // Calculate course performance metrics
      const coursesWithMetrics = await this._getCoursesWithMetrics(instructorCourses, courseIds, startDate, endDate);

      // Get student insights
      const studentInsights = await this._getStudentInsights(courseIds, startDate, endDate);

      const overview = {
        instructor: {
          id: instructorId,
          name: req.user.name,
          email: req.user.email,
          joinedAt: req.user.createdAt
        },
        statistics: {
          courses: {
            total: instructorCourses.length,
            published: instructorCourses.filter(c => c.isPublished).length,
            draft: instructorCourses.filter(c => !c.isPublished).length
          },
          students: enrollmentStats,
          engagement: progressStats,
          assessments: quizStats
        },
        courses: coursesWithMetrics,
        revenue: revenueStats,
        studentInsights,
        recentActivity,
        timeRange,
        lastUpdated: new Date()
      };

      res.status(200).json({
        success: true,
        data: overview
      });

    } catch (error) {
      console.error('Error getting instructor teaching overview:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving teaching overview',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * TASK 2.1.1.2: Course Performance Analytics API
   * @route GET /api/instructor/analytics/course-performance
   * @desc Get detailed course performance analytics
   * @access Private (Instructor)
   */
  async getCoursePerformanceAnalytics(req, res) {
    try {
      const instructorId = req.user.id;
      const { courseId, timeRange = '30d', metrics = 'all' } = req.query;
      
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
        default:
          startDate.setDate(startDate.getDate() - 30);
      }

      let courseIds;
      if (courseId) {
        // Verify instructor owns this course
        const course = await Course.findOne({ _id: courseId, instructor: instructorId });
        if (!course) {
          return res.status(403).json({
            success: false,
            message: 'Access denied: Course not found or not owned by instructor'
          });
        }
        courseIds = [courseId];
      } else {
        // Get all instructor's courses
        const courses = await Course.find({ instructor: instructorId }).select('_id');
        courseIds = courses.map(c => c._id);
      }

      const analytics = {};

      // Get different metrics based on request
      if (metrics === 'all' || metrics === 'engagement') {
        analytics.engagement = await this._getEngagementMetrics(courseIds, startDate, endDate);
      }

      if (metrics === 'all' || metrics === 'completion') {
        analytics.completion = await this._getCompletionMetrics(courseIds, startDate, endDate);
      }

      if (metrics === 'all' || metrics === 'assessment') {
        analytics.assessment = await this._getAssessmentMetrics(courseIds, startDate, endDate);
      }

      if (metrics === 'all' || metrics === 'revenue') {
        analytics.revenue = await this._getRevenueMetrics(courseIds, startDate, endDate);
      }

      if (metrics === 'all' || metrics === 'trends') {
        analytics.trends = await this._getTrendMetrics(courseIds, startDate, endDate);
      }

      res.status(200).json({
        success: true,
        data: {
          courseId: courseId || 'all',
          timeRange,
          analytics,
          generatedAt: new Date()
        }
      });

    } catch (error) {
      console.error('Error getting course performance analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving course performance analytics',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Get student management data for instructor
   * @route GET /api/instructor/students
   * @desc Get students enrolled in instructor's courses
   * @access Private (Instructor)
   */
  async getStudentManagement(req, res) {
    try {
      const instructorId = req.user.id;
      const { courseId, page = 1, limit = 20, search, sortBy = 'enrolledAt', sortOrder = 'desc' } = req.query;

      // Get instructor's courses
      let courseQuery = { instructor: instructorId };
      if (courseId) {
        courseQuery._id = courseId;
      }

      const courses = await Course.find(courseQuery).select('_id title');
      const courseIds = courses.map(c => c._id);

      if (courseIds.length === 0) {
        return res.status(200).json({
          success: true,
          data: {
            students: [],
            pagination: { currentPage: 1, totalPages: 0, totalItems: 0 }
          }
        });
      }

      // Build enrollment query
      let enrollmentQuery = { courseId: { $in: courseIds } };
      
      // Add search functionality
      let userSearchQuery = {};
      if (search) {
        userSearchQuery = {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        };
      }

      const skip = (page - 1) * limit;
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get enrollments with student details
      const enrollments = await Enrollment.find(enrollmentQuery)
        .populate({
          path: 'userId',
          match: userSearchQuery,
          select: 'name email avatar createdAt lastLoginAt'
        })
        .populate('courseId', 'title')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      // Filter out enrollments where user didn't match search
      const validEnrollments = enrollments.filter(e => e.userId);

      // Get progress data for these students
      const studentIds = validEnrollments.map(e => e.userId._id);
      const progressData = await Progress.find({
        userId: { $in: studentIds },
        courseId: { $in: courseIds }
      }).lean();

      // Format student data
      const students = validEnrollments.map(enrollment => {
        const progress = progressData.find(p => 
          p.userId.toString() === enrollment.userId._id.toString() &&
          p.courseId.toString() === enrollment.courseId._id.toString()
        );

        return {
          id: enrollment.userId._id,
          name: enrollment.userId.name,
          email: enrollment.userId.email,
          avatar: enrollment.userId.avatar,
          enrolledAt: enrollment.createdAt,
          lastLoginAt: enrollment.userId.lastLoginAt,
          course: {
            id: enrollment.courseId._id,
            title: enrollment.courseId.title
          },
          progress: {
            percentage: progress?.completionPercentage || 0,
            completedLessons: progress?.completedLessons?.length || 0,
            totalLessons: progress?.totalLessons || 0,
            lastAccessed: progress?.lastAccessed,
            timeSpent: progress?.timeSpent || 0
          }
        };
      });

      const totalStudents = await Enrollment.countDocuments(enrollmentQuery);
      const totalPages = Math.ceil(totalStudents / limit);

      res.status(200).json({
        success: true,
        data: {
          students,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalItems: totalStudents,
            itemsPerPage: parseInt(limit),
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          },
          courses: courses.map(c => ({ id: c._id, title: c.title }))
        }
      });

    } catch (error) {
      console.error('Error getting student management data:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving student data',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  // Helper Methods

  /**
   * Get enrollment statistics
   */
  async _getEnrollmentStatistics(courseIds, startDate, endDate) {
    const [totalEnrollments, newEnrollments, activeStudents] = await Promise.all([
      Enrollment.countDocuments({ courseId: { $in: courseIds } }),
      Enrollment.countDocuments({ 
        courseId: { $in: courseIds },
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      Enrollment.distinct('userId', { courseId: { $in: courseIds } })
    ]);

    return {
      total: totalEnrollments,
      new: newEnrollments,
      active: activeStudents.length,
      growth: await this._calculateEnrollmentGrowth(courseIds, startDate, endDate)
    };
  },

  /**
   * Get progress statistics
   */
  async _getProgressStatistics(courseIds, startDate, endDate) {
    const progressData = await Progress.find({ courseId: { $in: courseIds } }).lean();
    
    const completedCourses = progressData.filter(p => p.completionPercentage === 100).length;
    const averageCompletion = progressData.length > 0 
      ? progressData.reduce((sum, p) => sum + p.completionPercentage, 0) / progressData.length
      : 0;
    
    const totalTimeSpent = progressData.reduce((sum, p) => sum + (p.timeSpent || 0), 0);

    return {
      averageCompletion: Math.round(averageCompletion * 100) / 100,
      completedCourses,
      totalTimeSpent,
      averageTimePerStudent: progressData.length > 0 ? Math.round(totalTimeSpent / progressData.length) : 0
    };
  },

  /**
   * Get quiz statistics
   */
  async _getQuizStatistics(courseIds, startDate, endDate) {
    const quizzes = await Quiz.find({ courseId: { $in: courseIds } }).select('_id').lean();
    const quizIds = quizzes.map(q => q._id);

    const [totalAttempts, recentAttempts] = await Promise.all([
      QuizAttempt.countDocuments({ quizId: { $in: quizIds } }),
      QuizAttempt.find({ 
        quizId: { $in: quizIds },
        createdAt: { $gte: startDate, $lte: endDate }
      }).lean()
    ]);

    const averageScore = recentAttempts.length > 0
      ? recentAttempts.reduce((sum, attempt) => sum + (attempt.score / attempt.maxScore * 100), 0) / recentAttempts.length
      : 0;

    return {
      totalQuizzes: quizzes.length,
      totalAttempts,
      recentAttempts: recentAttempts.length,
      averageScore: Math.round(averageScore * 100) / 100
    };
  },

  /**
   * Get revenue statistics
   */
  async _getRevenueStatistics(courseIds, instructorId, startDate, endDate) {
    const [totalRevenue, recentRevenue] = await Promise.all([
      Order.aggregate([
        { $match: { courseId: { $in: courseIds }, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { 
          $match: { 
            courseId: { $in: courseIds }, 
            status: 'completed',
            createdAt: { $gte: startDate, $lte: endDate }
          } 
        },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ])
    ]);

    const total = totalRevenue[0] || { total: 0, count: 0 };
    const recent = recentRevenue[0] || { total: 0, count: 0 };

    return {
      total: total.total,
      totalOrders: total.count,
      thisPeriod: recent.total,
      ordersThisPeriod: recent.count,
      averageOrderValue: total.count > 0 ? total.total / total.count : 0,
      growth: await this._calculateRevenueGrowth(courseIds, startDate, endDate)
    };
  },

  /**
   * Get recent activity
   */
  async _getRecentActivity(courseIds, startDate, endDate) {
    const [recentEnrollments, recentQuizAttempts] = await Promise.all([
      Enrollment.find({
        courseId: { $in: courseIds },
        createdAt: { $gte: startDate, $lte: endDate }
      })
      .populate('userId', 'name email')
      .populate('courseId', 'title')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
      
      QuizAttempt.find({
        createdAt: { $gte: startDate, $lte: endDate }
      })
      .populate({
        path: 'quizId',
        match: { courseId: { $in: courseIds } },
        select: 'title courseId'
      })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean()
    ]);

    const validQuizAttempts = recentQuizAttempts.filter(attempt => attempt.quizId);

    return {
      enrollments: recentEnrollments.map(e => ({
        type: 'enrollment',
        student: { name: e.userId.name, email: e.userId.email },
        course: e.courseId.title,
        timestamp: e.createdAt
      })),
      quizAttempts: validQuizAttempts.map(attempt => ({
        type: 'quiz_attempt',
        student: { name: attempt.userId.name, email: attempt.userId.email },
        quiz: attempt.quizId.title,
        score: Math.round((attempt.score / attempt.maxScore) * 100),
        timestamp: attempt.createdAt
      }))
    };
  },

  /**
   * Get courses with performance metrics
   */
  async _getCoursesWithMetrics(courses, courseIds, startDate, endDate) {
    const metrics = await Promise.all(courseIds.map(async (courseId) => {
      const [enrollments, avgProgress, revenue] = await Promise.all([
        Enrollment.countDocuments({ courseId }),
        Progress.aggregate([
          { $match: { courseId } },
          { $group: { _id: null, avg: { $avg: '$completionPercentage' } } }
        ]),
        Order.aggregate([
          { $match: { courseId, status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ])
      ]);

      return {
        courseId,
        enrollments,
        averageProgress: avgProgress[0]?.avg || 0,
        revenue: revenue[0]?.total || 0
      };
    }));

    return courses.map(course => {
      const metric = metrics.find(m => m.courseId.toString() === course._id.toString());
      return {
        ...course,
        metrics: {
          enrollments: metric?.enrollments || 0,
          averageProgress: Math.round((metric?.averageProgress || 0) * 100) / 100,
          revenue: metric?.revenue || 0,
          rating: 4.5 // This would come from actual ratings
        }
      };
    });
  },

  /**
   * Get student insights
   */
  async _getStudentInsights(courseIds, startDate, endDate) {
    // This would implement more sophisticated student analytics
    return {
      topPerformers: [],
      strugglingStudents: [],
      engagementTrends: [],
      completionRates: []
    };
  },

  /**
   * Calculate enrollment growth
   */
  async _calculateEnrollmentGrowth(courseIds, startDate, endDate) {
    const periodDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - periodDays);

    const [currentPeriod, previousPeriod] = await Promise.all([
      Enrollment.countDocuments({ 
        courseId: { $in: courseIds },
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      Enrollment.countDocuments({ 
        courseId: { $in: courseIds },
        createdAt: { $gte: previousStartDate, $lt: startDate }
      })
    ]);

    return this._calculatePercentageChange(currentPeriod, previousPeriod);
  },

  /**
   * Calculate revenue growth
   */
  async _calculateRevenueGrowth(courseIds, startDate, endDate) {
    const periodDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - periodDays);

    const [currentRevenue, previousRevenue] = await Promise.all([
      Order.aggregate([
        { $match: { courseId: { $in: courseIds }, status: 'completed', createdAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Order.aggregate([
        { $match: { courseId: { $in: courseIds }, status: 'completed', createdAt: { $gte: previousStartDate, $lt: startDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const current = currentRevenue[0]?.total || 0;
    const previous = previousRevenue[0]?.total || 0;

    return this._calculatePercentageChange(current, previous);
  },

  /**
   * Get engagement metrics
   */
  async _getEngagementMetrics(courseIds, startDate, endDate) {
    // Implementation for detailed engagement metrics
    return {
      averageTimeSpent: 0,
      lessonCompletionRate: 0,
      videoWatchTime: 0,
      discussionParticipation: 0
    };
  },

  /**
   * Get completion metrics
   */
  async _getCompletionMetrics(courseIds, startDate, endDate) {
    // Implementation for completion metrics
    return {
      overallCompletionRate: 0,
      averageTimeToComplete: 0,
      dropoffPoints: []
    };
  },

  /**
   * Get assessment metrics
   */
  async _getAssessmentMetrics(courseIds, startDate, endDate) {
    // Implementation for assessment metrics
    return {
      averageQuizScore: 0,
      passRate: 0,
      retakeRate: 0,
      difficultQuestions: []
    };
  },

  /**
   * Get revenue metrics
   */
  async _getRevenueMetrics(courseIds, startDate, endDate) {
    // Implementation for revenue metrics
    return {
      totalRevenue: 0,
      revenuePerStudent: 0,
      conversionRate: 0
    };
  },

  /**
   * Get trend metrics
   */
  async _getTrendMetrics(courseIds, startDate, endDate) {
    // Implementation for trend analysis
    return {
      enrollmentTrend: [],
      engagementTrend: [],
      revenueTrend: []
    };
  },

  /**
   * Get empty stats structure
   */
  _getEmptyStats() {
    return {
      courses: { total: 0, published: 0, draft: 0 },
      students: { total: 0, new: 0, active: 0, growth: 0 },
      engagement: { averageCompletion: 0, completedCourses: 0, totalTimeSpent: 0, averageTimePerStudent: 0 },
      assessments: { totalQuizzes: 0, totalAttempts: 0, recentAttempts: 0, averageScore: 0 }
    };
  },

  /**
   * Calculate percentage change
   */
  _calculatePercentageChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100 * 100) / 100;
  }
};

module.exports = instructorDashboardController;