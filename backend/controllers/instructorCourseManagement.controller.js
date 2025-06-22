const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Get course creation tools and templates
 * @route GET /api/instructor/courses/creation-tools
 * @access Private (Instructor only)
 */
exports.getCourseCreationTools = async (req, res) => {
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
    const { category, difficulty, includeTemplates } = req.query;

    // Get course templates
    const templates = await _getCourseTemplates(category, difficulty);
    
    // Get instructor's existing courses for reference
    const existingCourses = await Course.find({ 
      instructor: instructorId,
      status: { $in: ['published', 'draft'] }
    })
    .select('title category difficulty studentCount rating')
    .limit(10)
    .sort({ createdAt: -1 });

    // Get creation guidelines and best practices
    const guidelines = await _getCourseCreationGuidelines();
    
    // Get available categories and tags
    const categories = await _getAvailableCategories();
    const tags = await _getPopularTags();
    
    // Get pricing recommendations
    const pricingRecommendations = await _getPricingRecommendations(category, difficulty);

    const response = {
      success: true,
      data: {
        templates: includeTemplates === 'true' ? templates : [],
        existingCourses,
        guidelines,
        categories,
        tags,
        pricingRecommendations,
        creationStats: {
          totalCourses: existingCourses.length,
          averageRating: existingCourses.reduce((acc, course) => acc + (course.rating || 0), 0) / existingCourses.length || 0,
          totalStudents: existingCourses.reduce((acc, course) => acc + (course.studentCount || 0), 0)
        }
      }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Get course creation tools error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get course creation tools',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create new course
 * @route POST /api/instructor/courses
 * @access Private (Instructor only)
 */
exports.createCourse = async (req, res) => {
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
      title,
      description,
      category,
      subcategory,
      difficulty,
      price,
      currency,
      tags,
      learningObjectives,
      prerequisites,
      targetAudience,
      estimatedDuration,
      language,
      thumbnail,
      previewVideo,
      isDraft
    } = req.body;

    // Check if instructor has reached course creation limit
    const courseCount = await Course.countDocuments({ instructor: instructorId });
    const maxCourses = await _getInstructorCourseLimit(instructorId);
    
    if (courseCount >= maxCourses) {
      return res.status(403).json({
        success: false,
        message: `Course creation limit reached. Maximum allowed: ${maxCourses}`
      });
    }

    // Validate pricing
    if (price && price < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price cannot be negative'
      });
    }

    // Create course
    const courseData = {
      title,
      description,
      instructor: instructorId,
      category,
      subcategory,
      difficulty: difficulty || 'beginner',
      price: price || 0,
      currency: currency || 'USD',
      tags: tags || [],
      learningObjectives: learningObjectives || [],
      prerequisites: prerequisites || [],
      targetAudience,
      estimatedDuration,
      language: language || 'en',
      thumbnail,
      previewVideo,
      status: isDraft ? 'draft' : 'pending_review',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const course = new Course(courseData);
    await course.save();

    // Populate instructor information
    await course.populate('instructor', 'name email profile.avatar');

    // Log course creation
    await _logCourseActivity(course._id, instructorId, 'course_created', {
      title,
      status: courseData.status
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: {
        course,
        nextSteps: [
          'Add course content (lessons, assignments, quizzes)',
          'Upload course materials',
          'Set up course structure',
          'Review and publish course'
        ]
      }
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create course',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get content management tools
 * @route GET /api/instructor/courses/:courseId/content
 * @access Private (Instructor only)
 */
exports.getContentManagement = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { courseId } = req.params;
    const instructorId = req.user.id;
    const { includeAnalytics, contentType } = req.query;

    // Verify course ownership
    const course = await Course.findOne({
      _id: courseId,
      instructor: instructorId
    }).select('title status totalLessons totalDuration');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }

    // Get course content based on type filter
    const contentFilter = { course: courseId };
    if (contentType && contentType !== 'all') {
      contentFilter.type = contentType;
    }

    // Get lessons
    const lessons = await Lesson.find(contentFilter)
      .select('title type duration order status videoUrl materials')
      .sort({ order: 1 });

    // Get assignments
    const assignments = await Assignment.find({ course: courseId })
      .select('title type dueDate status submissions maxScore')
      .sort({ createdAt: -1 });

    // Get quizzes
    const quizzes = await Quiz.find({ course: courseId })
      .select('title questionCount timeLimit attempts status')
      .sort({ createdAt: -1 });

    // Get content analytics if requested
    let analytics = null;
    if (includeAnalytics === 'true') {
      analytics = await _getContentAnalytics(courseId);
    }

    // Get content organization suggestions
    const suggestions = await _getContentSuggestions(courseId, lessons, assignments, quizzes);

    const response = {
      success: true,
      data: {
        course: {
          id: course._id,
          title: course.title,
          status: course.status,
          totalLessons: course.totalLessons || lessons.length,
          totalDuration: course.totalDuration
        },
        content: {
          lessons,
          assignments,
          quizzes
        },
        analytics,
        suggestions,
        contentStats: {
          totalLessons: lessons.length,
          totalAssignments: assignments.length,
          totalQuizzes: quizzes.length,
          publishedLessons: lessons.filter(l => l.status === 'published').length,
          draftLessons: lessons.filter(l => l.status === 'draft').length,
          totalDuration: lessons.reduce((acc, lesson) => acc + (lesson.duration || 0), 0)
        }
      }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Get content management error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get content management data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update course content
 * @route PUT /api/instructor/courses/:courseId/content
 * @access Private (Instructor only)
 */
exports.updateCourseContent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { courseId } = req.params;
    const instructorId = req.user.id;
    const { action, contentType, contentId, data, bulkActions } = req.body;

    // Verify course ownership
    const course = await Course.findOne({
      _id: courseId,
      instructor: instructorId
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }

    let result;

    // Handle bulk actions
    if (bulkActions && Array.isArray(bulkActions)) {
      result = await _processBulkContentActions(courseId, bulkActions);
    } else {
      // Handle single action
      switch (action) {
        case 'create':
          result = await _createContent(courseId, contentType, data);
          break;
        case 'update':
          result = await _updateContent(contentType, contentId, data);
          break;
        case 'delete':
          result = await _deleteContent(contentType, contentId);
          break;
        case 'reorder':
          result = await _reorderContent(courseId, contentType, data.items);
          break;
        case 'duplicate':
          result = await _duplicateContent(contentType, contentId, data);
          break;
        case 'publish':
          result = await _publishContent(contentType, contentId);
          break;
        case 'unpublish':
          result = await _unpublishContent(contentType, contentId);
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid action specified'
          });
      }
    }

    // Update course modification timestamp
    await Course.findByIdAndUpdate(courseId, {
      updatedAt: new Date(),
      lastContentUpdate: new Date()
    });

    // Log content activity
    await _logCourseActivity(courseId, instructorId, `content_${action}`, {
      contentType,
      contentId,
      action
    });

    res.status(200).json({
      success: true,
      message: `Content ${action} completed successfully`,
      data: result
    });
  } catch (error) {
    console.error('Update course content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update course content',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get course analytics
 * @route GET /api/instructor/courses/:courseId/analytics
 * @access Private (Instructor only)
 */
exports.getCourseAnalytics = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { courseId } = req.params;
    const instructorId = req.user.id;
    const { timeframe, metricType, includeComparisons } = req.query;

    // Verify course ownership
    const course = await Course.findOne({
      _id: courseId,
      instructor: instructorId
    }).select('title createdAt status');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }

    // Calculate date range
    const dateRange = _calculateDateRange(timeframe);

    // Get course analytics based on metric type
    let analytics;
    switch (metricType) {
      case 'enrollment':
        analytics = await _getEnrollmentAnalytics(courseId, dateRange);
        break;
      case 'engagement':
        analytics = await _getEngagementAnalytics(courseId, dateRange);
        break;
      case 'performance':
        analytics = await _getPerformanceAnalytics(courseId, dateRange);
        break;
      case 'revenue':
        analytics = await _getRevenueAnalytics(courseId, dateRange);
        break;
      case 'content':
        analytics = await _getContentAnalytics(courseId, dateRange);
        break;
      default:
        analytics = await _getOverallAnalytics(courseId, dateRange);
    }

    // Get comparisons if requested
    let comparisons = null;
    if (includeComparisons === 'true') {
      const previousPeriod = _calculatePreviousPeriod(dateRange);
      comparisons = await _getAnalyticsComparisons(courseId, dateRange, previousPeriod, metricType);
    }

    // Get insights and recommendations
    const insights = await _generateAnalyticsInsights(courseId, analytics, comparisons);
    const recommendations = await _generateRecommendations(courseId, analytics);

    const response = {
      success: true,
      data: {
        course: {
          id: course._id,
          title: course.title,
          status: course.status,
          createdAt: course.createdAt
        },
        analytics,
        comparisons,
        insights,
        recommendations,
        timeframe: {
          current: dateRange,
          previous: comparisons ? _calculatePreviousPeriod(dateRange) : null
        }
      }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Get course analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get course analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Helper functions
const _getCourseTemplates = async (category, difficulty) => {
  // Simulated course templates - in real implementation, fetch from database
  const templates = [
    {
      id: 'template_1',
      name: 'Complete Beginner Course',
      description: 'Perfect for creating comprehensive beginner-friendly courses',
      category: 'programming',
      difficulty: 'beginner',
      structure: {
        modules: 8,
        lessonsPerModule: 4,
        assignments: 6,
        quizzes: 8
      },
      estimatedDuration: '40 hours'
    },
    {
      id: 'template_2',
      name: 'Intensive Bootcamp',
      description: 'High-intensity course structure for rapid skill development',
      category: 'programming',
      difficulty: 'intermediate',
      structure: {
        modules: 12,
        lessonsPerModule: 6,
        assignments: 12,
        quizzes: 15
      },
      estimatedDuration: '80 hours'
    }
  ];

  return templates.filter(template => {
    if (category && template.category !== category) return false;
    if (difficulty && template.difficulty !== difficulty) return false;
    return true;
  });
};

const _getCourseCreationGuidelines = async () => {
  return {
    bestPractices: [
      'Start with clear learning objectives',
      'Structure content in logical progression',
      'Include practical exercises and projects',
      'Provide regular assessments',
      'Use multimedia content for engagement'
    ],
    requirements: {
      minimumLessons: 5,
      minimumDuration: '2 hours',
      requiredSections: ['Introduction', 'Main Content', 'Conclusion'],
      videoQuality: 'HD (720p minimum)',
      audioQuality: 'Clear and professional'
    },
    tips: [
      'Keep lessons between 5-15 minutes',
      'Use consistent naming conventions',
      'Provide downloadable resources',
      'Include captions for accessibility',
      'Test all content before publishing'
    ]
  };
};

const _getAvailableCategories = async () => {
  return [
    { id: 'programming', name: 'Programming', subcategories: ['Web Development', 'Mobile Development', 'Data Science'] },
    { id: 'design', name: 'Design', subcategories: ['UI/UX', 'Graphic Design', 'Web Design'] },
    { id: 'business', name: 'Business', subcategories: ['Marketing', 'Management', 'Entrepreneurship'] },
    { id: 'language', name: 'Language', subcategories: ['English', 'Spanish', 'French'] }
  ];
};

const _getPopularTags = async () => {
  return [
    'beginner-friendly', 'hands-on', 'project-based', 'certification',
    'practical', 'advanced', 'fundamentals', 'career-focused'
  ];
};

const _getPricingRecommendations = async (category, difficulty) => {
  // Simulated pricing data
  const basePrices = {
    programming: { beginner: 49, intermediate: 79, advanced: 129 },
    design: { beginner: 39, intermediate: 69, advanced: 99 },
    business: { beginner: 59, intermediate: 89, advanced: 149 }
  };

  const categoryPrices = basePrices[category] || basePrices.programming;
  const recommendedPrice = categoryPrices[difficulty] || categoryPrices.beginner;

  return {
    recommended: recommendedPrice,
    range: {
      min: Math.floor(recommendedPrice * 0.7),
      max: Math.floor(recommendedPrice * 1.5)
    },
    factors: [
      'Course length and depth',
      'Instructor experience',
      'Market competition',
      'Target audience budget'
    ]
  };
};

const _getInstructorCourseLimit = async (instructorId) => {
  // In real implementation, check instructor tier/subscription
  return 50; // Default limit
};

const _logCourseActivity = async (courseId, instructorId, action, metadata) => {
  // In real implementation, log to activity/audit table
  console.log(`Course Activity: ${action}`, { courseId, instructorId, metadata });
};

const _getContentAnalytics = async (courseId, dateRange) => {
  // Simulated content analytics
  return {
    viewsByContent: [
      { contentId: 'lesson_1', title: 'Introduction', views: 245, avgWatchTime: '8:30' },
      { contentId: 'lesson_2', title: 'Basics', views: 198, avgWatchTime: '12:15' }
    ],
    completionRates: {
      lessons: 78,
      assignments: 65,
      quizzes: 82
    },
    engagementMetrics: {
      averageWatchTime: '10:45',
      dropOffPoints: ['3:20', '7:45', '15:30'],
      mostRewatched: ['lesson_3', 'lesson_7']
    }
  };
};

const _getContentSuggestions = async (courseId, lessons, assignments, quizzes) => {
  const suggestions = [];

  if (lessons.length < 5) {
    suggestions.push({
      type: 'content_gap',
      message: 'Consider adding more lessons for comprehensive coverage',
      priority: 'medium'
    });
  }

  if (assignments.length === 0) {
    suggestions.push({
      type: 'missing_assessments',
      message: 'Add assignments to reinforce learning',
      priority: 'high'
    });
  }

  return suggestions;
};

const _processBulkContentActions = async (courseId, bulkActions) => {
  const results = [];
  
  for (const action of bulkActions) {
    try {
      let result;
      switch (action.type) {
        case 'publish':
          result = await _publishContent(action.contentType, action.contentId);
          break;
        case 'delete':
          result = await _deleteContent(action.contentType, action.contentId);
          break;
        default:
          result = { success: false, message: 'Unknown action type' };
      }
      results.push({ ...action, result });
    } catch (error) {
      results.push({ ...action, result: { success: false, error: error.message } });
    }
  }
  
  return results;
};

const _createContent = async (courseId, contentType, data) => {
  // Simulated content creation
  return {
    success: true,
    contentId: new mongoose.Types.ObjectId(),
    message: `${contentType} created successfully`
  };
};

const _updateContent = async (contentType, contentId, data) => {
  // Simulated content update
  return {
    success: true,
    message: `${contentType} updated successfully`
  };
};

const _deleteContent = async (contentType, contentId) => {
  // Simulated content deletion
  return {
    success: true,
    message: `${contentType} deleted successfully`
  };
};

const _reorderContent = async (courseId, contentType, items) => {
  // Simulated content reordering
  return {
    success: true,
    message: `${contentType} reordered successfully`
  };
};

const _duplicateContent = async (contentType, contentId, data) => {
  // Simulated content duplication
  return {
    success: true,
    newContentId: new mongoose.Types.ObjectId(),
    message: `${contentType} duplicated successfully`
  };
};

const _publishContent = async (contentType, contentId) => {
  // Simulated content publishing
  return {
    success: true,
    message: `${contentType} published successfully`
  };
};

const _unpublishContent = async (contentType, contentId) => {
  // Simulated content unpublishing
  return {
    success: true,
    message: `${contentType} unpublished successfully`
  };
};

const _calculateDateRange = (timeframe) => {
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
};

const _calculatePreviousPeriod = (dateRange) => {
  const duration = dateRange.end.getTime() - dateRange.start.getTime();
  return {
    start: new Date(dateRange.start.getTime() - duration),
    end: dateRange.start
  };
};

const _getEnrollmentAnalytics = async (courseId, dateRange) => {
  // Simulated enrollment analytics
  return {
    totalEnrollments: 1250,
    newEnrollments: 45,
    enrollmentTrend: [
      { date: '2024-01-01', enrollments: 12 },
      { date: '2024-01-02', enrollments: 8 },
      { date: '2024-01-03', enrollments: 15 }
    ],
    conversionRate: 3.2,
    refundRate: 1.8
  };
};

const _getEngagementAnalytics = async (courseId, dateRange) => {
  // Simulated engagement analytics
  return {
    averageCompletionRate: 68,
    averageTimeSpent: '2.5 hours',
    activeStudents: 892,
    engagementScore: 7.8,
    contentInteractions: 15420
  };
};

const _getPerformanceAnalytics = async (courseId, dateRange) => {
  // Simulated performance analytics
  return {
    averageGrade: 82.5,
    passRate: 89,
    assignmentSubmissionRate: 76,
    quizAverageScore: 78.3,
    improvementRate: 12.5
  };
};

const _getRevenueAnalytics = async (courseId, dateRange) => {
  // Simulated revenue analytics
  return {
    totalRevenue: 62500,
    averageOrderValue: 79,
    revenueGrowth: 15.2,
    refunds: 1125,
    netRevenue: 61375
  };
};

const _getOverallAnalytics = async (courseId, dateRange) => {
  // Combine all analytics for overview
  const enrollment = await _getEnrollmentAnalytics(courseId, dateRange);
  const engagement = await _getEngagementAnalytics(courseId, dateRange);
  const performance = await _getPerformanceAnalytics(courseId, dateRange);
  const revenue = await _getRevenueAnalytics(courseId, dateRange);
  
  return {
    overview: {
      totalStudents: enrollment.totalEnrollments,
      completionRate: engagement.averageCompletionRate,
      averageRating: 4.6,
      totalRevenue: revenue.totalRevenue
    },
    enrollment,
    engagement,
    performance,
    revenue
  };
};

const _getAnalyticsComparisons = async (courseId, currentPeriod, previousPeriod, metricType) => {
  // Simulated comparison data
  return {
    enrollmentChange: 12.5,
    engagementChange: -3.2,
    revenueChange: 18.7,
    completionRateChange: 5.1
  };
};

const _generateAnalyticsInsights = async (courseId, analytics, comparisons) => {
  const insights = [];
  
  if (analytics.overview && analytics.overview.completionRate < 60) {
    insights.push({
      type: 'warning',
      title: 'Low Completion Rate',
      message: 'Course completion rate is below average. Consider reviewing content difficulty and engagement.',
      priority: 'high'
    });
  }
  
  if (comparisons && comparisons.enrollmentChange > 20) {
    insights.push({
      type: 'success',
      title: 'Strong Enrollment Growth',
      message: 'Enrollments have increased significantly compared to the previous period.',
      priority: 'medium'
    });
  }
  
  return insights;
};

const _generateRecommendations = async (courseId, analytics) => {
  const recommendations = [];
  
  if (analytics.engagement && analytics.engagement.averageTimeSpent < 2) {
    recommendations.push({
      category: 'engagement',
      title: 'Improve Content Engagement',
      description: 'Add interactive elements, quizzes, and hands-on exercises to increase student engagement.',
      impact: 'high',
      effort: 'medium'
    });
  }
  
  if (analytics.performance && analytics.performance.assignmentSubmissionRate < 70) {
    recommendations.push({
      category: 'assessment',
      title: 'Optimize Assignment Structure',
      description: 'Review assignment difficulty and provide clearer instructions to improve submission rates.',
      impact: 'medium',
      effort: 'low'
    });
  }
  
  return recommendations;
};

module.exports = exports;