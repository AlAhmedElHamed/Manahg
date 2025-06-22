const { validationResult } = require('express-validator');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Assignment = require('../models/assignment.model');
const AssignmentSubmission = require('../models/assignmentSubmission.model');
const Order = require('../models/order.model');
const AuditLog = require('../models/auditLog.model');

/**
 * Get student insights for instructor
 * @route GET /api/instructor/analytics/student-insights
 */
exports.getStudentInsights = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const {
      courseId,
      timeframe = '30d',
      page = 1,
      limit = 20,
      sortBy = 'engagement',
      sortOrder = 'desc',
      studentStatus = 'all'
    } = req.query;

    // Verify instructor access to course if courseId provided
    if (courseId) {
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });
      
      if (!course) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this course'
        });
      }
    }

    // Get instructor's courses
    const instructorCourses = await Course.find({ instructor: instructorId });
    const courseIds = courseId ? [courseId] : instructorCourses.map(c => c._id);

    // Calculate date range
    const dateRange = _calculateDateRange(timeframe);

    // Get student insights
    const insights = await _getStudentInsights({
      courseIds,
      dateRange,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      studentStatus
    });

    // Get summary statistics
    const summaryStats = await _getStudentSummaryStats(courseIds, dateRange);

    // Log audit trail
    await AuditLog.create({
      userId: instructorId,
      action: 'VIEW_STUDENT_INSIGHTS',
      resource: 'InstructorAnalytics',
      resourceId: courseId || 'all_courses',
      details: {
        timeframe,
        courseId,
        studentCount: insights.students.length
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        insights: insights.students,
        pagination: insights.pagination,
        summary: summaryStats,
        filters: {
          timeframe,
          courseId,
          studentStatus,
          sortBy,
          sortOrder
        }
      }
    });

  } catch (error) {
    console.error('Error getting student insights:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get student insights',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get performance metrics for instructor
 * @route GET /api/instructor/analytics/performance-metrics
 */
exports.getPerformanceMetrics = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const {
      courseId,
      timeframe = '30d',
      metricType = 'all',
      compareWith = 'previous_period'
    } = req.query;

    // Verify instructor access to course if courseId provided
    if (courseId) {
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });
      
      if (!course) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this course'
        });
      }
    }

    // Get instructor's courses
    const instructorCourses = await Course.find({ instructor: instructorId });
    const courseIds = courseId ? [courseId] : instructorCourses.map(c => c._id);

    // Calculate date ranges
    const currentPeriod = _calculateDateRange(timeframe);
    const previousPeriod = _calculatePreviousPeriod(timeframe);

    // Get performance metrics
    const currentMetrics = await _getPerformanceMetrics(courseIds, currentPeriod, metricType);
    const previousMetrics = compareWith === 'previous_period' 
      ? await _getPerformanceMetrics(courseIds, previousPeriod, metricType)
      : null;

    // Calculate trends and comparisons
    const trends = previousMetrics ? _calculateTrends(currentMetrics, previousMetrics) : null;

    // Get detailed breakdowns
    const breakdowns = await _getMetricBreakdowns(courseIds, currentPeriod, metricType);

    // Get recommendations
    const recommendations = await _getPerformanceRecommendations(currentMetrics, trends);

    // Log audit trail
    await AuditLog.create({
      userId: instructorId,
      action: 'VIEW_PERFORMANCE_METRICS',
      resource: 'InstructorAnalytics',
      resourceId: courseId || 'all_courses',
      details: {
        timeframe,
        metricType,
        compareWith,
        courseId
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        metrics: currentMetrics,
        trends,
        breakdowns,
        recommendations,
        comparison: {
          current: currentPeriod,
          previous: previousPeriod,
          enabled: !!previousMetrics
        },
        filters: {
          timeframe,
          metricType,
          compareWith,
          courseId
        }
      }
    });

  } catch (error) {
    console.error('Error getting performance metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get performance metrics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get student progress analytics
 * @route GET /api/instructor/analytics/student-progress
 */
exports.getStudentProgressAnalytics = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const {
      courseId,
      timeframe = '30d',
      progressType = 'all',
      groupBy = 'course',
      includeDetails = 'false'
    } = req.query;

    // Verify instructor access
    if (courseId) {
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });
      
      if (!course) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this course'
        });
      }
    }

    // Get instructor's courses
    const instructorCourses = await Course.find({ instructor: instructorId });
    const courseIds = courseId ? [courseId] : instructorCourses.map(c => c._id);

    // Calculate date range
    const dateRange = _calculateDateRange(timeframe);

    // Get progress analytics
    const progressAnalytics = await _getStudentProgressAnalytics({
      courseIds,
      dateRange,
      progressType,
      groupBy,
      includeDetails: includeDetails === 'true'
    });

    // Get progress trends
    const progressTrends = await _getProgressTrends(courseIds, dateRange, groupBy);

    // Get completion statistics
    const completionStats = await _getCompletionStatistics(courseIds, dateRange);

    // Log audit trail
    await AuditLog.create({
      userId: instructorId,
      action: 'VIEW_STUDENT_PROGRESS_ANALYTICS',
      resource: 'InstructorAnalytics',
      resourceId: courseId || 'all_courses',
      details: {
        timeframe,
        progressType,
        groupBy,
        courseId
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        analytics: progressAnalytics,
        trends: progressTrends,
        completionStats,
        filters: {
          timeframe,
          progressType,
          groupBy,
          courseId,
          includeDetails
        }
      }
    });

  } catch (error) {
    console.error('Error getting student progress analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get student progress analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get engagement analytics
 * @route GET /api/instructor/analytics/engagement
 */
exports.getEngagementAnalytics = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const {
      courseId,
      timeframe = '30d',
      engagementType = 'all',
      granularity = 'daily'
    } = req.query;

    // Verify instructor access
    if (courseId) {
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });
      
      if (!course) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this course'
        });
      }
    }

    // Get instructor's courses
    const instructorCourses = await Course.find({ instructor: instructorId });
    const courseIds = courseId ? [courseId] : instructorCourses.map(c => c._id);

    // Calculate date range
    const dateRange = _calculateDateRange(timeframe);

    // Get engagement analytics
    const engagementData = await _getEngagementAnalytics({
      courseIds,
      dateRange,
      engagementType,
      granularity
    });

    // Get engagement trends
    const engagementTrends = await _getEngagementTrends(courseIds, dateRange, granularity);

    // Get top performing content
    const topContent = await _getTopPerformingContent(courseIds, dateRange);

    // Get engagement insights
    const insights = await _getEngagementInsights(engagementData, engagementTrends);

    // Log audit trail
    await AuditLog.create({
      userId: instructorId,
      action: 'VIEW_ENGAGEMENT_ANALYTICS',
      resource: 'InstructorAnalytics',
      resourceId: courseId || 'all_courses',
      details: {
        timeframe,
        engagementType,
        granularity,
        courseId
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        engagement: engagementData,
        trends: engagementTrends,
        topContent,
        insights,
        filters: {
          timeframe,
          engagementType,
          granularity,
          courseId
        }
      }
    });

  } catch (error) {
    console.error('Error getting engagement analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get engagement analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get revenue analytics
 * @route GET /api/instructor/analytics/revenue
 */
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const {
      courseId,
      timeframe = '30d',
      currency = 'USD',
      granularity = 'daily',
      includeProjections = 'false'
    } = req.query;

    // Verify instructor access
    if (courseId) {
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });
      
      if (!course) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this course'
        });
      }
    }

    // Get instructor's courses
    const instructorCourses = await Course.find({ instructor: instructorId });
    const courseIds = courseId ? [courseId] : instructorCourses.map(c => c._id);

    // Calculate date range
    const dateRange = _calculateDateRange(timeframe);

    // Get revenue analytics
    const revenueData = await _getRevenueAnalytics({
      courseIds,
      dateRange,
      currency,
      granularity
    });

    // Get revenue trends
    const revenueTrends = await _getRevenueTrends(courseIds, dateRange, granularity);

    // Get revenue breakdown
    const revenueBreakdown = await _getRevenueBreakdown(courseIds, dateRange);

    // Get projections if requested
    const projections = includeProjections === 'true' 
      ? await _getRevenueProjections(revenueData, revenueTrends)
      : null;

    // Log audit trail
    await AuditLog.create({
      userId: instructorId,
      action: 'VIEW_REVENUE_ANALYTICS',
      resource: 'InstructorAnalytics',
      resourceId: courseId || 'all_courses',
      details: {
        timeframe,
        currency,
        granularity,
        courseId,
        includeProjections
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: {
        revenue: revenueData,
        trends: revenueTrends,
        breakdown: revenueBreakdown,
        projections,
        filters: {
          timeframe,
          currency,
          granularity,
          courseId,
          includeProjections
        }
      }
    });

  } catch (error) {
    console.error('Error getting revenue analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get revenue analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Helper Functions

/**
 * Calculate date range based on timeframe
 */
function _calculateDateRange(timeframe) {
  const now = new Date();
  const ranges = {
    '7d': new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    '30d': new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
    '90d': new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
    '1y': new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
  };
  
  return {
    start: ranges[timeframe] || ranges['30d'],
    end: now
  };
}

/**
 * Calculate previous period for comparison
 */
function _calculatePreviousPeriod(timeframe) {
  const current = _calculateDateRange(timeframe);
  const duration = current.end.getTime() - current.start.getTime();
  
  return {
    start: new Date(current.start.getTime() - duration),
    end: current.start
  };
}

/**
 * Get student insights with pagination
 */
async function _getStudentInsights(options) {
  const { courseIds, dateRange, page, limit, sortBy, sortOrder, studentStatus } = options;
  
  // This would typically involve complex aggregation queries
  // For now, returning simulated data structure
  return {
    students: [
      {
        studentId: '507f1f77bcf86cd799439011',
        name: 'John Doe',
        email: 'john@example.com',
        enrollmentDate: new Date('2024-01-15'),
        coursesEnrolled: 3,
        completionRate: 75,
        engagementScore: 85,
        lastActivity: new Date('2024-01-20'),
        averageGrade: 88,
        timeSpent: 45.5, // hours
        status: 'active',
        riskLevel: 'low',
        achievements: 12,
        discussionPosts: 8,
        assignmentsSubmitted: 15,
        quizzesCompleted: 22
      }
    ],
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(100 / limit),
      totalItems: 100,
      itemsPerPage: limit
    }
  };
}

/**
 * Get student summary statistics
 */
async function _getStudentSummaryStats(courseIds, dateRange) {
  // Simulated summary statistics
  return {
    totalStudents: 150,
    activeStudents: 120,
    newStudents: 25,
    completedStudents: 45,
    averageEngagement: 78,
    averageCompletion: 65,
    riskDistribution: {
      low: 80,
      medium: 50,
      high: 20
    },
    topPerformers: 15,
    strugglingStudents: 20
  };
}

/**
 * Get performance metrics
 */
async function _getPerformanceMetrics(courseIds, dateRange, metricType) {
  // Simulated performance metrics
  return {
    overview: {
      totalEnrollments: 150,
      completionRate: 68,
      averageGrade: 82,
      studentSatisfaction: 4.3,
      engagementRate: 75
    },
    teaching: {
      coursesActive: 5,
      lessonsDelivered: 120,
      assignmentsGraded: 450,
      feedbackProvided: 380,
      responseTime: 2.5 // hours
    },
    content: {
      videosWatched: 2500,
      documentsDownloaded: 800,
      quizzesCompleted: 1200,
      discussionPosts: 350
    },
    financial: {
      totalRevenue: 15000,
      averageOrderValue: 120,
      conversionRate: 12,
      refundRate: 3
    }
  };
}

/**
 * Calculate trends between current and previous metrics
 */
function _calculateTrends(current, previous) {
  const calculateChange = (curr, prev) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };

  return {
    enrollments: calculateChange(current.overview.totalEnrollments, previous.overview.totalEnrollments),
    completion: calculateChange(current.overview.completionRate, previous.overview.completionRate),
    satisfaction: calculateChange(current.overview.studentSatisfaction, previous.overview.studentSatisfaction),
    engagement: calculateChange(current.overview.engagementRate, previous.overview.engagementRate),
    revenue: calculateChange(current.financial.totalRevenue, previous.financial.totalRevenue)
  };
}

/**
 * Get metric breakdowns
 */
async function _getMetricBreakdowns(courseIds, dateRange, metricType) {
  // Simulated breakdown data
  return {
    byCourse: [
      { courseId: '507f1f77bcf86cd799439011', courseName: 'JavaScript Fundamentals', enrollments: 50, completion: 70 },
      { courseId: '507f1f77bcf86cd799439012', courseName: 'React Advanced', enrollments: 35, completion: 65 }
    ],
    byTimeOfDay: [
      { hour: 9, activity: 25 },
      { hour: 14, activity: 40 },
      { hour: 19, activity: 35 }
    ],
    byDayOfWeek: [
      { day: 'Monday', activity: 85 },
      { day: 'Tuesday', activity: 90 },
      { day: 'Wednesday', activity: 88 }
    ]
  };
}

/**
 * Get performance recommendations
 */
async function _getPerformanceRecommendations(metrics, trends) {
  const recommendations = [];
  
  if (metrics.overview.completionRate < 70) {
    recommendations.push({
      type: 'completion',
      priority: 'high',
      title: 'Improve Course Completion Rate',
      description: 'Your completion rate is below average. Consider adding more engaging content or reducing course length.',
      actionItems: [
        'Review course structure and pacing',
        'Add interactive elements',
        'Provide more frequent feedback'
      ]
    });
  }
  
  if (trends && trends.engagement < -10) {
    recommendations.push({
      type: 'engagement',
      priority: 'medium',
      title: 'Boost Student Engagement',
      description: 'Student engagement has decreased. Try implementing gamification or discussion forums.',
      actionItems: [
        'Add gamification elements',
        'Create discussion prompts',
        'Host live Q&A sessions'
      ]
    });
  }
  
  return recommendations;
}

/**
 * Get student progress analytics
 */
async function _getStudentProgressAnalytics(options) {
  // Simulated progress analytics
  return {
    overall: {
      averageProgress: 65,
      completedLessons: 1250,
      totalLessons: 2000,
      studentsOnTrack: 85,
      studentsBehind: 35,
      studentsAhead: 30
    },
    byModule: [
      { moduleId: '1', moduleName: 'Introduction', averageProgress: 95, completionRate: 90 },
      { moduleId: '2', moduleName: 'Fundamentals', averageProgress: 75, completionRate: 70 },
      { moduleId: '3', moduleName: 'Advanced Topics', averageProgress: 45, completionRate: 40 }
    ],
    progressDistribution: {
      '0-25%': 20,
      '26-50%': 35,
      '51-75%': 45,
      '76-100%': 50
    }
  };
}

/**
 * Get progress trends
 */
async function _getProgressTrends(courseIds, dateRange, groupBy) {
  // Simulated trend data
  return {
    daily: [
      { date: '2024-01-15', progress: 60 },
      { date: '2024-01-16', progress: 62 },
      { date: '2024-01-17', progress: 65 }
    ],
    weekly: [
      { week: 'Week 1', progress: 58 },
      { week: 'Week 2', progress: 65 },
      { week: 'Week 3', progress: 70 }
    ]
  };
}

/**
 * Get completion statistics
 */
async function _getCompletionStatistics(courseIds, dateRange) {
  return {
    totalCompletions: 45,
    averageTimeToComplete: 28, // days
    completionsByMonth: [
      { month: 'January', completions: 15 },
      { month: 'February', completions: 18 },
      { month: 'March', completions: 12 }
    ],
    dropoffPoints: [
      { lesson: 'Module 2 - Lesson 3', dropoffRate: 25 },
      { lesson: 'Module 3 - Lesson 1', dropoffRate: 30 }
    ]
  };
}

/**
 * Get engagement analytics
 */
async function _getEngagementAnalytics(options) {
  // Simulated engagement data
  return {
    overview: {
      totalSessions: 2500,
      averageSessionDuration: 25, // minutes
      totalTimeSpent: 1250, // hours
      activeUsers: 120,
      engagementRate: 75
    },
    activities: {
      videoViews: 1800,
      documentDownloads: 450,
      quizAttempts: 680,
      discussionPosts: 220,
      assignmentSubmissions: 340
    },
    timeDistribution: {
      morning: 30,
      afternoon: 45,
      evening: 25
    }
  };
}

/**
 * Get engagement trends
 */
async function _getEngagementTrends(courseIds, dateRange, granularity) {
  // Simulated trend data
  return {
    sessions: [
      { date: '2024-01-15', sessions: 85 },
      { date: '2024-01-16', sessions: 92 },
      { date: '2024-01-17', sessions: 88 }
    ],
    duration: [
      { date: '2024-01-15', avgDuration: 23 },
      { date: '2024-01-16', avgDuration: 26 },
      { date: '2024-01-17', avgDuration: 25 }
    ]
  };
}

/**
 * Get top performing content
 */
async function _getTopPerformingContent(courseIds, dateRange) {
  return {
    videos: [
      { id: '1', title: 'Introduction to JavaScript', views: 450, engagement: 85 },
      { id: '2', title: 'Variables and Data Types', views: 420, engagement: 82 }
    ],
    quizzes: [
      { id: '1', title: 'JavaScript Basics Quiz', attempts: 280, avgScore: 88 },
      { id: '2', title: 'Functions Quiz', attempts: 250, avgScore: 85 }
    ],
    assignments: [
      { id: '1', title: 'Build a Calculator', submissions: 180, avgGrade: 90 },
      { id: '2', title: 'Todo App Project', submissions: 165, avgGrade: 87 }
    ]
  };
}

/**
 * Get engagement insights
 */
async function _getEngagementInsights(engagementData, trends) {
  const insights = [];
  
  if (engagementData.overview.averageSessionDuration < 20) {
    insights.push({
      type: 'session_duration',
      message: 'Average session duration is below optimal. Consider breaking content into smaller chunks.',
      impact: 'medium'
    });
  }
  
  if (engagementData.activities.discussionPosts < 200) {
    insights.push({
      type: 'discussion',
      message: 'Low discussion activity. Try adding discussion prompts or incentives.',
      impact: 'high'
    });
  }
  
  return insights;
}

/**
 * Get revenue analytics
 */
async function _getRevenueAnalytics(options) {
  // Simulated revenue data
  return {
    overview: {
      totalRevenue: 15000,
      monthlyRecurring: 8500,
      oneTimePayments: 6500,
      averageOrderValue: 120,
      totalOrders: 125
    },
    trends: {
      daily: [
        { date: '2024-01-15', revenue: 450 },
        { date: '2024-01-16', revenue: 520 },
        { date: '2024-01-17', revenue: 380 }
      ],
      monthly: [
        { month: 'January', revenue: 12000 },
        { month: 'February', revenue: 15000 },
        { month: 'March', revenue: 18000 }
      ]
    }
  };
}

/**
 * Get revenue trends
 */
async function _getRevenueTrends(courseIds, dateRange, granularity) {
  // Simulated revenue trends
  return {
    growth: 15.5, // percentage
    forecast: 'positive',
    seasonality: {
      peak: 'March',
      low: 'August'
    },
    trends: [
      { period: 'Q1', revenue: 45000, growth: 12 },
      { period: 'Q2', revenue: 52000, growth: 15.5 },
      { period: 'Q3', revenue: 48000, growth: 6.7 }
    ]
  };
}

/**
 * Get revenue breakdown
 */
async function _getRevenueBreakdown(courseIds, dateRange) {
  return {
    byCourse: [
      { courseId: '1', courseName: 'JavaScript Fundamentals', revenue: 8500, enrollments: 50 },
      { courseId: '2', courseName: 'React Advanced', revenue: 6500, enrollments: 35 }
    ],
    byPaymentMethod: {
      creditCard: 12000,
      paypal: 2500,
      bankTransfer: 500
    },
    byRegion: {
      'North America': 8500,
      'Europe': 4500,
      'Asia': 2000
    }
  };
}

/**
 * Get revenue projections
 */
async function _getRevenueProjections(revenueData, trends) {
  // Simulated projections based on current trends
  return {
    nextMonth: {
      projected: 17500,
      confidence: 85,
      factors: ['seasonal growth', 'new course launch']
    },
    nextQuarter: {
      projected: 55000,
      confidence: 75,
      factors: ['market expansion', 'pricing optimization']
    },
    recommendations: [
      'Consider launching premium tier',
      'Expand to new markets',
      'Optimize pricing strategy'
    ]
  };
}