const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const QuestionBank = require('../models/questionBank.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');

/**
 * Get available practice quizzes for a student
 * @route GET /api/student/quizzes/practice
 */
exports.getAvailablePracticeQuizzes = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, difficulty, topic } = req.query;
    const studentId = req.user.id;

    // Build filter for practice quizzes
    const filter = {
      isActive: true,
      isPractice: true
    };

    if (courseId) {
      filter.courseId = courseId;
    }

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    if (topic) {
      filter.topics = { $in: [topic] };
    }

    // Get practice quizzes
    const practiceQuizzes = await Quiz.find(filter)
      .populate('courseId', 'title description')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Get student's practice attempts for these quizzes
    const quizIds = practiceQuizzes.map(quiz => quiz._id);
    const attempts = await QuizAttempt.find({
      quizId: { $in: quizIds },
      studentId: studentId,
      isPractice: true
    })
    .sort({ submittedAt: -1 })
    .lean();

    // Group attempts by quiz
    const attemptsByQuiz = attempts.reduce((acc, attempt) => {
      if (!acc[attempt.quizId]) {
        acc[attempt.quizId] = [];
      }
      acc[attempt.quizId].push(attempt);
      return acc;
    }, {});

    // Enhance quiz data with attempt information
    const enhancedQuizzes = practiceQuizzes.map(quiz => {
      const quizAttempts = attemptsByQuiz[quiz._id] || [];
      const bestAttempt = quizAttempts.length > 0 ? 
        quizAttempts.reduce((best, current) => 
          current.score > best.score ? current : best
        ) : null;

      return {
        ...quiz,
        attemptCount: quizAttempts.length,
        bestScore: bestAttempt ? bestAttempt.score : null,
        lastAttemptDate: quizAttempts.length > 0 ? quizAttempts[0].submittedAt : null,
        averageScore: quizAttempts.length > 0 ? 
          Math.round((quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / quizAttempts.length) * 100) / 100 : null
      };
    });

    // Get total count
    const total = await Quiz.countDocuments(filter);

    // Get practice statistics
    const stats = await this._getPracticeStats(studentId, courseId);

    res.json({
      success: true,
      data: {
        practiceQuizzes: enhancedQuizzes,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        stats
      }
    });

  } catch (error) {
    console.error('Error fetching practice quizzes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch practice quizzes'
    });
  }
};

/**
 * Generate a custom practice quiz
 * @route POST /api/student/quizzes/practice/generate
 */
exports.generateCustomPracticeQuiz = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { 
      courseId, 
      topics, 
      difficulty, 
      questionCount = 10, 
      timeLimit,
      questionTypes 
    } = req.body;
    const studentId = req.user.id;

    // Check enrollment if courseId is provided
    if (courseId) {
      const enrollment = await Enrollment.findOne({
        studentId: studentId,
        courseId: courseId,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in this course'
        });
      }
    }

    // Build question filter
    const questionFilter = {
      isActive: true
    };

    if (courseId) {
      questionFilter.courseId = courseId;
    }

    if (topics && topics.length > 0) {
      questionFilter.topics = { $in: topics };
    }

    if (difficulty) {
      questionFilter.difficulty = difficulty;
    }

    if (questionTypes && questionTypes.length > 0) {
      questionFilter.type = { $in: questionTypes };
    }

    // Get available questions
    const availableQuestions = await QuestionBank.find(questionFilter)
      .lean();

    if (availableQuestions.length < questionCount) {
      return res.status(400).json({
        success: false,
        message: `Not enough questions available. Found ${availableQuestions.length}, requested ${questionCount}`
      });
    }

    // Randomly select questions
    const selectedQuestions = this._selectRandomQuestions(availableQuestions, questionCount);

    // Create practice quiz
    const practiceQuiz = await this._createPracticeQuiz({
      courseId,
      topics,
      difficulty,
      timeLimit,
      questions: selectedQuestions,
      createdBy: studentId
    });

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'practice_quiz_generated',
      resourceType: 'Quiz',
      resourceId: practiceQuiz._id,
      details: {
        courseId,
        topics,
        difficulty,
        questionCount: selectedQuestions.length
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Custom practice quiz generated successfully',
      data: {
        quizId: practiceQuiz._id,
        title: practiceQuiz.title,
        questionCount: selectedQuestions.length,
        timeLimit: practiceQuiz.timeLimit,
        difficulty: practiceQuiz.difficulty,
        topics: practiceQuiz.topics
      }
    });

  } catch (error) {
    console.error('Error generating custom practice quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate custom practice quiz'
    });
  }
};

/**
 * Start a practice quiz attempt
 * @route POST /api/student/quizzes/practice/:quizId/start
 */
exports.startPracticeQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const studentId = req.user.id;

    // Find the practice quiz
    const quiz = await Quiz.findOne({
      _id: quizId,
      isActive: true,
      isPractice: true
    }).populate('courseId');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Practice quiz not found'
      });
    }

    // Check enrollment if quiz belongs to a course
    if (quiz.courseId) {
      const enrollment = await Enrollment.findOne({
        studentId: studentId,
        courseId: quiz.courseId._id,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in this course'
        });
      }
    }

    // Check for existing active attempt
    const existingAttempt = await QuizAttempt.findOne({
      quizId: quizId,
      studentId: studentId,
      status: 'in_progress',
      isPractice: true
    });

    if (existingAttempt) {
      return res.json({
        success: true,
        message: 'Resuming existing practice attempt',
        data: {
          attemptId: existingAttempt._id,
          startedAt: existingAttempt.startedAt,
          timeRemaining: this._calculateTimeRemaining(existingAttempt, quiz.timeLimit)
        }
      });
    }

    // Get next attempt number
    const attemptCount = await QuizAttempt.countDocuments({
      quizId: quizId,
      studentId: studentId,
      isPractice: true
    });

    // Create new practice attempt
    const attempt = new QuizAttempt({
      quizId: quizId,
      studentId: studentId,
      attemptNumber: attemptCount + 1,
      status: 'in_progress',
      startedAt: new Date(),
      isPractice: true,
      answers: [],
      timeSpent: 0
    });

    await attempt.save();

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'practice_quiz_started',
      resourceType: 'QuizAttempt',
      resourceId: attempt._id,
      details: {
        quizId: quizId,
        attemptNumber: attempt.attemptNumber
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Practice quiz started successfully',
      data: {
        attemptId: attempt._id,
        startedAt: attempt.startedAt,
        timeLimit: quiz.timeLimit,
        questionCount: quiz.questions.length
      }
    });

  } catch (error) {
    console.error('Error starting practice quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start practice quiz'
    });
  }
};

/**
 * Get practice quiz performance analytics
 * @route GET /api/student/quizzes/practice/analytics
 */
exports.getPracticeAnalytics = async (req, res) => {
  try {
    const { courseId, timeframe = '30d' } = req.query;
    const studentId = req.user.id;

    // Calculate date range based on timeframe
    const dateRange = this._getDateRange(timeframe);

    // Build filter
    const filter = {
      studentId: studentId,
      isPractice: true,
      status: 'completed',
      submittedAt: { $gte: dateRange.start, $lte: dateRange.end }
    };

    // Get practice attempts with quiz details
    const attempts = await QuizAttempt.find(filter)
      .populate({
        path: 'quizId',
        select: 'title courseId difficulty topics',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      })
      .sort({ submittedAt: -1 })
      .lean();

    // Filter by course if specified
    const filteredAttempts = courseId ? 
      attempts.filter(attempt => 
        attempt.quizId.courseId && 
        attempt.quizId.courseId._id.toString() === courseId
      ) : attempts;

    // Calculate analytics
    const analytics = {
      overview: this._calculateOverviewStats(filteredAttempts),
      performance: this._calculatePerformanceStats(filteredAttempts),
      topics: this._calculateTopicStats(filteredAttempts),
      difficulty: this._calculateDifficultyStats(filteredAttempts),
      timeline: this._calculateTimelineStats(filteredAttempts, timeframe),
      recommendations: this._generateRecommendations(filteredAttempts)
    };

    res.json({
      success: true,
      data: {
        analytics,
        timeframe,
        totalAttempts: filteredAttempts.length,
        dateRange: {
          start: dateRange.start,
          end: dateRange.end
        }
      }
    });

  } catch (error) {
    console.error('Error fetching practice analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch practice analytics'
    });
  }
};

/**
 * Get practice quiz history
 * @route GET /api/student/quizzes/practice/history
 */
exports.getPracticeHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, quizId } = req.query;
    const studentId = req.user.id;

    // Build filter
    const filter = {
      studentId: studentId,
      isPractice: true,
      status: 'completed'
    };

    if (quizId) {
      filter.quizId = quizId;
    }

    // Get practice history
    let query = QuizAttempt.find(filter)
      .populate({
        path: 'quizId',
        select: 'title description courseId difficulty topics',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      })
      .sort({ submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const practiceHistory = await query.lean();

    // Filter by course if specified
    const filteredHistory = courseId ? 
      practiceHistory.filter(attempt => 
        attempt.quizId.courseId && 
        attempt.quizId.courseId._id.toString() === courseId
      ) : practiceHistory;

    // Get total count
    const total = await QuizAttempt.countDocuments(filter);

    res.json({
      success: true,
      data: {
        practiceHistory: filteredHistory,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching practice history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch practice history'
    });
  }
};

// Helper Methods

/**
 * Select random questions from available pool
 */
exports._selectRandomQuestions = (questions, count) => {
  const shuffled = [...questions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Create a practice quiz
 */
exports._createPracticeQuiz = async (options) => {
  const quiz = new Quiz({
    title: `Custom Practice Quiz - ${new Date().toLocaleDateString()}`,
    description: 'Auto-generated practice quiz',
    courseId: options.courseId,
    isPractice: true,
    isActive: true,
    difficulty: options.difficulty,
    topics: options.topics,
    timeLimit: options.timeLimit,
    questions: options.questions.map(q => q._id),
    maxAttempts: null, // Unlimited for practice
    allowRetakes: true,
    createdBy: options.createdBy,
    isAutoGenerated: true
  });

  return await quiz.save();
};

/**
 * Calculate remaining time for an attempt
 */
exports._calculateTimeRemaining = (attempt, timeLimit) => {
  if (!timeLimit) return null;
  
  const elapsed = Math.floor((new Date() - new Date(attempt.startedAt)) / 1000 / 60);
  const remaining = timeLimit - elapsed;
  
  return Math.max(0, remaining);
};

/**
 * Get date range based on timeframe
 */
exports._getDateRange = (timeframe) => {
  const end = new Date();
  const start = new Date();
  
  switch (timeframe) {
    case '7d':
      start.setDate(start.getDate() - 7);
      break;
    case '30d':
      start.setDate(start.getDate() - 30);
      break;
    case '90d':
      start.setDate(start.getDate() - 90);
      break;
    case '1y':
      start.setFullYear(start.getFullYear() - 1);
      break;
    default:
      start.setDate(start.getDate() - 30);
  }
  
  return { start, end };
};

/**
 * Get practice statistics
 */
exports._getPracticeStats = async (studentId, courseId) => {
  try {
    const filter = {
      studentId: studentId,
      isPractice: true,
      status: 'completed'
    };

    const attempts = await QuizAttempt.find(filter)
      .populate('quizId', 'courseId difficulty')
      .lean();

    const filteredAttempts = courseId ? 
      attempts.filter(attempt => 
        attempt.quizId.courseId && 
        attempt.quizId.courseId.toString() === courseId
      ) : attempts;

    if (filteredAttempts.length === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        timeSpent: 0,
        improvementRate: 0
      };
    }

    const scores = filteredAttempts.map(attempt => attempt.score);
    const totalTime = filteredAttempts.reduce((sum, attempt) => sum + (attempt.timeSpent || 0), 0);
    
    // Calculate improvement rate (comparing first and last 5 attempts)
    let improvementRate = 0;
    if (filteredAttempts.length >= 10) {
      const firstFive = filteredAttempts.slice(-5).map(a => a.score);
      const lastFive = filteredAttempts.slice(0, 5).map(a => a.score);
      const firstAvg = firstFive.reduce((sum, score) => sum + score, 0) / firstFive.length;
      const lastAvg = lastFive.reduce((sum, score) => sum + score, 0) / lastFive.length;
      improvementRate = ((lastAvg - firstAvg) / firstAvg) * 100;
    }

    return {
      totalAttempts: filteredAttempts.length,
      averageScore: Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 100) / 100,
      bestScore: Math.max(...scores),
      timeSpent: Math.round(totalTime),
      improvementRate: Math.round(improvementRate * 100) / 100
    };
  } catch (error) {
    console.error('Error calculating practice stats:', error);
    return {
      totalAttempts: 0,
      averageScore: 0,
      bestScore: 0,
      timeSpent: 0,
      improvementRate: 0
    };
  }
};

/**
 * Calculate overview statistics
 */
exports._calculateOverviewStats = (attempts) => {
  if (attempts.length === 0) {
    return {
      totalAttempts: 0,
      averageScore: 0,
      bestScore: 0,
      totalTimeSpent: 0,
      uniqueQuizzes: 0
    };
  }

  const scores = attempts.map(attempt => attempt.score);
  const uniqueQuizzes = new Set(attempts.map(attempt => attempt.quizId._id.toString())).size;
  const totalTime = attempts.reduce((sum, attempt) => sum + (attempt.timeSpent || 0), 0);

  return {
    totalAttempts: attempts.length,
    averageScore: Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 100) / 100,
    bestScore: Math.max(...scores),
    totalTimeSpent: Math.round(totalTime),
    uniqueQuizzes
  };
};

/**
 * Calculate performance statistics
 */
exports._calculatePerformanceStats = (attempts) => {
  if (attempts.length === 0) {
    return {
      trend: 'no_data',
      consistency: 0,
      improvement: 0
    };
  }

  const scores = attempts.map(attempt => attempt.score);
  
  // Calculate trend (comparing first half vs second half)
  let trend = 'stable';
  let improvement = 0;
  
  if (attempts.length >= 4) {
    const midPoint = Math.floor(attempts.length / 2);
    const firstHalf = scores.slice(midPoint);
    const secondHalf = scores.slice(0, midPoint);
    
    const firstAvg = firstHalf.reduce((sum, score) => sum + score, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, score) => sum + score, 0) / secondHalf.length;
    
    improvement = secondAvg - firstAvg;
    
    if (improvement > 5) {
      trend = 'improving';
    } else if (improvement < -5) {
      trend = 'declining';
    }
  }
  
  // Calculate consistency (lower standard deviation = more consistent)
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
  const consistency = Math.max(0, 100 - Math.sqrt(variance));
  
  return {
    trend,
    consistency: Math.round(consistency),
    improvement: Math.round(improvement * 100) / 100
  };
};

/**
 * Calculate topic-wise statistics
 */
exports._calculateTopicStats = (attempts) => {
  const topicStats = {};
  
  attempts.forEach(attempt => {
    if (attempt.quizId.topics) {
      attempt.quizId.topics.forEach(topic => {
        if (!topicStats[topic]) {
          topicStats[topic] = {
            attempts: 0,
            totalScore: 0,
            averageScore: 0
          };
        }
        
        topicStats[topic].attempts++;
        topicStats[topic].totalScore += attempt.score;
        topicStats[topic].averageScore = Math.round((topicStats[topic].totalScore / topicStats[topic].attempts) * 100) / 100;
      });
    }
  });
  
  return topicStats;
};

/**
 * Calculate difficulty-wise statistics
 */
exports._calculateDifficultyStats = (attempts) => {
  const difficultyStats = {
    easy: { attempts: 0, totalScore: 0, averageScore: 0 },
    medium: { attempts: 0, totalScore: 0, averageScore: 0 },
    hard: { attempts: 0, totalScore: 0, averageScore: 0 }
  };
  
  attempts.forEach(attempt => {
    const difficulty = attempt.quizId.difficulty || 'medium';
    
    if (difficultyStats[difficulty]) {
      difficultyStats[difficulty].attempts++;
      difficultyStats[difficulty].totalScore += attempt.score;
      difficultyStats[difficulty].averageScore = Math.round(
        (difficultyStats[difficulty].totalScore / difficultyStats[difficulty].attempts) * 100
      ) / 100;
    }
  });
  
  return difficultyStats;
};

/**
 * Calculate timeline statistics
 */
exports._calculateTimelineStats = (attempts, timeframe) => {
  // Group attempts by date
  const timeline = {};
  
  attempts.forEach(attempt => {
    const date = new Date(attempt.submittedAt).toISOString().split('T')[0];
    
    if (!timeline[date]) {
      timeline[date] = {
        attempts: 0,
        totalScore: 0,
        averageScore: 0
      };
    }
    
    timeline[date].attempts++;
    timeline[date].totalScore += attempt.score;
    timeline[date].averageScore = Math.round((timeline[date].totalScore / timeline[date].attempts) * 100) / 100;
  });
  
  return timeline;
};

/**
 * Generate personalized recommendations
 */
exports._generateRecommendations = (attempts) => {
  const recommendations = [];
  
  if (attempts.length === 0) {
    recommendations.push({
      type: 'start_practicing',
      message: 'Start taking practice quizzes to improve your knowledge and test-taking skills.',
      priority: 'high'
    });
    return recommendations;
  }
  
  const recentAttempts = attempts.slice(0, 5);
  const averageScore = recentAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / recentAttempts.length;
  
  if (averageScore < 60) {
    recommendations.push({
      type: 'focus_on_fundamentals',
      message: 'Focus on fundamental concepts. Your recent scores suggest you need to strengthen your foundation.',
      priority: 'high'
    });
  } else if (averageScore < 80) {
    recommendations.push({
      type: 'practice_more',
      message: 'Good progress! Continue practicing to reach mastery level.',
      priority: 'medium'
    });
  } else {
    recommendations.push({
      type: 'challenge_yourself',
      message: 'Excellent work! Try harder difficulty levels to challenge yourself further.',
      priority: 'low'
    });
  }
  
  // Check for topic weaknesses
  const topicStats = this._calculateTopicStats(attempts);
  const weakTopics = Object.entries(topicStats)
    .filter(([topic, stats]) => stats.averageScore < 70)
    .map(([topic]) => topic);
  
  if (weakTopics.length > 0) {
    recommendations.push({
      type: 'focus_on_topics',
      message: `Consider focusing on these topics: ${weakTopics.join(', ')}`,
      priority: 'medium',
      topics: weakTopics
    });
  }
  
  return recommendations;
};