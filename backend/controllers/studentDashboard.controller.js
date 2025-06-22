const mongoose = require('mongoose');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Certificate = require('../models/certificate.model');
const { caching } = require('../middleware');

/**
 * Student Dashboard Controller
 * Implements Phase 1 Critical Dashboard APIs for Students
 */
const studentDashboardController = {

  /**
   * TASK 1.1.2.1: Student Dashboard Overview API
   * @route GET /api/student/dashboard/overview
   * @desc Get personalized student dashboard overview
   * @access Private (Student)
   */
  async getDashboardOverview(req, res) {
    try {
      const userId = req.user.id;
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
        default:
          startDate.setDate(startDate.getDate() - 30);
      }

      // Get student's enrolled courses with progress
      const enrollments = await Enrollment.find({ userId })
        .populate({
          path: 'courseId',
          select: 'title description thumbnail instructor duration difficulty level'
        })
        .lean();

      const courseIds = enrollments.map(e => e.courseId._id);

      // Get progress for all enrolled courses
      const progressData = await Progress.find({
        userId,
        courseId: { $in: courseIds }
      }).lean();

      // Get recent quiz attempts
      const recentQuizAttempts = await QuizAttempt.find({
        userId,
        createdAt: { $gte: startDate, $lte: endDate }
      })
      .populate('quizId', 'title courseId')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

      // Get certificates earned
      const certificates = await Certificate.find({
        userId,
        issuedAt: { $gte: startDate, $lte: endDate }
      })
      .populate('courseId', 'title')
      .lean();

      // Calculate overview statistics
      const stats = await this._calculateStudentStats(userId, courseIds, progressData, startDate, endDate);

      // Get upcoming deadlines
      const upcomingDeadlines = await this._getUpcomingDeadlines(userId, courseIds);

      // Get continue learning recommendations
      const continuelearning = await this._getContinueLearningRecommendations(userId, progressData);

      // Format enrolled courses with progress
      const coursesWithProgress = enrollments.map(enrollment => {
        const progress = progressData.find(p => 
          p.courseId.toString() === enrollment.courseId._id.toString()
        );
        
        return {
          id: enrollment.courseId._id,
          title: enrollment.courseId.title,
          description: enrollment.courseId.description,
          thumbnail: enrollment.courseId.thumbnail,
          instructor: enrollment.courseId.instructor,
          duration: enrollment.courseId.duration,
          difficulty: enrollment.courseId.difficulty,
          level: enrollment.courseId.level,
          enrolledAt: enrollment.createdAt,
          progress: {
            percentage: progress?.completionPercentage || 0,
            completedLessons: progress?.completedLessons?.length || 0,
            totalLessons: progress?.totalLessons || 0,
            lastAccessed: progress?.lastAccessed,
            timeSpent: progress?.timeSpent || 0
          }
        };
      });

      const overview = {
        student: {
          id: userId,
          name: req.user.name,
          email: req.user.email,
          joinedAt: req.user.createdAt
        },
        statistics: stats,
        enrolledCourses: {
          total: coursesWithProgress.length,
          courses: coursesWithProgress
        },
        recentActivity: {
          quizAttempts: recentQuizAttempts.map(attempt => ({
            id: attempt._id,
            quizTitle: attempt.quizId.title,
            courseId: attempt.quizId.courseId,
            score: attempt.score,
            maxScore: attempt.maxScore,
            percentage: Math.round((attempt.score / attempt.maxScore) * 100),
            completedAt: attempt.createdAt,
            timeSpent: attempt.timeSpent
          })),
          certificates: certificates.map(cert => ({
            id: cert._id,
            courseTitle: cert.courseId.title,
            issuedAt: cert.issuedAt,
            certificateUrl: cert.certificateUrl
          }))
        },
        upcomingDeadlines,
        continuelearning,
        timeRange,
        lastUpdated: new Date()
      };

      res.status(200).json({
        success: true,
        data: overview
      });

    } catch (error) {
      console.error('Error getting student dashboard overview:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving dashboard overview',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * TASK 1.1.2.2: Personalized Recommendations API
   * @route GET /api/student/dashboard/recommendations
   * @desc Get personalized course and content recommendations
   * @access Private (Student)
   */
  async getPersonalizedRecommendations(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10, type = 'all' } = req.query;

      // Get user's learning history and preferences
      const userProfile = await this._buildUserLearningProfile(userId);
      
      // Get different types of recommendations
      const recommendations = {
        courses: [],
        lessons: [],
        quizzes: [],
        paths: []
      };

      if (type === 'all' || type === 'courses') {
        recommendations.courses = await this._getRecommendedCourses(userId, userProfile, limit);
      }

      if (type === 'all' || type === 'lessons') {
        recommendations.lessons = await this._getRecommendedLessons(userId, userProfile, limit);
      }

      if (type === 'all' || type === 'quizzes') {
        recommendations.quizzes = await this._getRecommendedQuizzes(userId, userProfile, limit);
      }

      if (type === 'all' || type === 'paths') {
        recommendations.paths = await this._getRecommendedLearningPaths(userId, userProfile, limit);
      }

      // Add recommendation metadata
      const response = {
        userId,
        recommendations,
        profile: {
          interests: userProfile.interests,
          skillLevel: userProfile.skillLevel,
          learningStyle: userProfile.learningStyle,
          completedCourses: userProfile.completedCourses
        },
        generatedAt: new Date(),
        algorithm: 'collaborative_content_hybrid_v1.0'
      };

      res.status(200).json({
        success: true,
        data: response
      });

    } catch (error) {
      console.error('Error getting personalized recommendations:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving recommendations',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * TASK 2.1.2.1: Continue Learning API
   * @route GET /api/student/courses/continue-learning
   * @desc Get courses and lessons to continue learning
   * @access Private (Student)
   */
  async getContinueLearning(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 5 } = req.query;

      // Get in-progress courses
      const progressData = await Progress.find({
        userId,
        completionPercentage: { $gt: 0, $lt: 100 }
      })
      .populate({
        path: 'courseId',
        select: 'title description thumbnail instructor duration'
      })
      .sort({ lastAccessed: -1 })
      .limit(parseInt(limit))
      .lean();

      const continuelearning = progressData.map(progress => ({
        courseId: progress.courseId._id,
        title: progress.courseId.title,
        description: progress.courseId.description,
        thumbnail: progress.courseId.thumbnail,
        instructor: progress.courseId.instructor,
        duration: progress.courseId.duration,
        progress: {
          percentage: progress.completionPercentage,
          completedLessons: progress.completedLessons?.length || 0,
          totalLessons: progress.totalLessons || 0,
          lastAccessed: progress.lastAccessed,
          timeSpent: progress.timeSpent || 0,
          nextLesson: progress.nextLesson
        },
        resumeUrl: `/courses/${progress.courseId._id}/lessons/${progress.nextLesson || 'next'}`,
        estimatedTimeToComplete: this._estimateTimeToComplete(progress)
      }));

      res.status(200).json({
        success: true,
        data: {
          courses: continuelearning,
          totalInProgress: continuelearning.length,
          lastUpdated: new Date()
        }
      });

    } catch (error) {
      console.error('Error getting continue learning data:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving continue learning data',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  // Helper Methods

  /**
   * Calculate comprehensive student statistics
   */
  async _calculateStudentStats(userId, courseIds, progressData, startDate, endDate) {
    const [quizAttempts, totalTimeSpent, certificates] = await Promise.all([
      QuizAttempt.find({
        userId,
        createdAt: { $gte: startDate, $lte: endDate }
      }).lean(),
      
      Progress.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, totalTime: { $sum: '$timeSpent' } } }
      ]),
      
      Certificate.countDocuments({
        userId,
        issuedAt: { $gte: startDate, $lte: endDate }
      })
    ]);

    const completedCourses = progressData.filter(p => p.completionPercentage === 100).length;
    const inProgressCourses = progressData.filter(p => p.completionPercentage > 0 && p.completionPercentage < 100).length;
    const averageScore = quizAttempts.length > 0 
      ? quizAttempts.reduce((sum, attempt) => sum + (attempt.score / attempt.maxScore * 100), 0) / quizAttempts.length
      : 0;

    return {
      enrolledCourses: courseIds.length,
      completedCourses,
      inProgressCourses,
      certificatesEarned: certificates,
      quizzesTaken: quizAttempts.length,
      averageQuizScore: Math.round(averageScore * 100) / 100,
      totalTimeSpent: totalTimeSpent[0]?.totalTime || 0,
      learningStreak: await this._calculateLearningStreak(userId)
    };
  },

  /**
   * Get upcoming deadlines for assignments and quizzes
   */
  async _getUpcomingDeadlines(userId, courseIds) {
    // This would typically query assignments and quizzes with deadlines
    // For now, returning mock data structure
    return [
      {
        type: 'assignment',
        title: 'Final Project Submission',
        courseId: courseIds[0],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        priority: 'high'
      }
    ];
  },

  /**
   * Get continue learning recommendations based on progress
   */
  async _getContinueLearningRecommendations(userId, progressData) {
    const inProgress = progressData
      .filter(p => p.completionPercentage > 0 && p.completionPercentage < 100)
      .sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed))
      .slice(0, 3);

    return inProgress.map(progress => ({
      courseId: progress.courseId,
      lastAccessed: progress.lastAccessed,
      completionPercentage: progress.completionPercentage,
      nextLesson: progress.nextLesson,
      estimatedTimeToComplete: this._estimateTimeToComplete(progress)
    }));
  },

  /**
   * Build user learning profile for recommendations
   */
  async _buildUserLearningProfile(userId) {
    const [enrollments, completedCourses, quizAttempts] = await Promise.all([
      Enrollment.find({ userId }).populate('courseId', 'category tags difficulty').lean(),
      Progress.find({ userId, completionPercentage: 100 }).populate('courseId', 'category tags').lean(),
      QuizAttempt.find({ userId }).lean()
    ]);

    // Extract interests from enrolled and completed courses
    const interests = [...new Set([
      ...enrollments.flatMap(e => e.courseId.tags || []),
      ...completedCourses.flatMap(c => c.courseId.tags || [])
    ])];

    // Calculate skill level based on completed courses and quiz performance
    const averageQuizScore = quizAttempts.length > 0
      ? quizAttempts.reduce((sum, attempt) => sum + (attempt.score / attempt.maxScore), 0) / quizAttempts.length
      : 0;

    const skillLevel = this._determineSkillLevel(completedCourses.length, averageQuizScore);

    return {
      interests,
      skillLevel,
      learningStyle: 'mixed', // This could be determined through user behavior analysis
      completedCourses: completedCourses.length,
      averagePerformance: averageQuizScore
    };
  },

  /**
   * Get recommended courses based on user profile
   */
  async _getRecommendedCourses(userId, userProfile, limit) {
    // Simple recommendation based on interests and skill level
    const query = {
      isPublished: true,
      _id: { $nin: await this._getEnrolledCourseIds(userId) }
    };

    if (userProfile.interests.length > 0) {
      query.tags = { $in: userProfile.interests };
    }

    const courses = await Course.find(query)
      .select('title description thumbnail instructor rating difficulty tags')
      .limit(parseInt(limit))
      .lean();

    return courses.map(course => ({
      ...course,
      recommendationScore: this._calculateRecommendationScore(course, userProfile),
      reason: 'Based on your interests and learning history'
    }));
  },

  /**
   * Get recommended lessons
   */
  async _getRecommendedLessons(userId, userProfile, limit) {
    // This would implement lesson-level recommendations
    return [];
  },

  /**
   * Get recommended quizzes
   */
  async _getRecommendedQuizzes(userId, userProfile, limit) {
    // This would implement quiz recommendations
    return [];
  },

  /**
   * Get recommended learning paths
   */
  async _getRecommendedLearningPaths(userId, userProfile, limit) {
    // This would implement learning path recommendations
    return [];
  },

  /**
   * Calculate learning streak
   */
  async _calculateLearningStreak(userId) {
    // This would calculate consecutive days of learning activity
    return 5; // Mock value
  },

  /**
   * Estimate time to complete based on progress
   */
  _estimateTimeToComplete(progress) {
    const remainingPercentage = 100 - progress.completionPercentage;
    const timePerPercentage = progress.timeSpent / progress.completionPercentage;
    return Math.round(remainingPercentage * timePerPercentage);
  },

  /**
   * Determine skill level based on performance metrics
   */
  _determineSkillLevel(completedCourses, averageScore) {
    if (completedCourses >= 10 && averageScore >= 0.8) return 'advanced';
    if (completedCourses >= 5 && averageScore >= 0.6) return 'intermediate';
    return 'beginner';
  },

  /**
   * Get enrolled course IDs for a user
   */
  async _getEnrolledCourseIds(userId) {
    const enrollments = await Enrollment.find({ userId }).select('courseId').lean();
    return enrollments.map(e => e.courseId);
  },

  /**
   * Calculate recommendation score for a course
   */
  _calculateRecommendationScore(course, userProfile) {
    let score = 0.5; // Base score
    
    // Interest match
    const interestMatch = course.tags?.filter(tag => userProfile.interests.includes(tag)).length || 0;
    score += interestMatch * 0.1;
    
    // Difficulty match
    if (course.difficulty === userProfile.skillLevel) {
      score += 0.2;
    }
    
    // Rating boost
    if (course.rating) {
      score += (course.rating - 3) * 0.1; // Boost for ratings above 3
    }
    
    return Math.min(1, Math.max(0, score));
  }
};

module.exports = studentDashboardController;