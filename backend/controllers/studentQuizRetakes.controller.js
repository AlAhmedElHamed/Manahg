const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');

/**
 * Get available quiz retakes for a student
 * @route GET /api/student/quizzes/retakes
 */
exports.getAvailableRetakes = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, status } = req.query;
    const studentId = req.user.id;

    // Build filter for quizzes
    const quizFilter = {
      isActive: true,
      allowRetakes: true
    };

    if (courseId) {
      quizFilter.courseId = courseId;
    }

    // Get quizzes that allow retakes
    const quizzes = await Quiz.find(quizFilter)
      .populate('courseId', 'title')
      .lean();

    const quizIds = quizzes.map(quiz => quiz._id);

    // Get student's attempts for these quizzes
    const attempts = await QuizAttempt.find({
      quizId: { $in: quizIds },
      studentId: studentId
    })
    .sort({ attemptNumber: -1 })
    .lean();

    // Group attempts by quiz
    const attemptsByQuiz = attempts.reduce((acc, attempt) => {
      if (!acc[attempt.quizId]) {
        acc[attempt.quizId] = [];
      }
      acc[attempt.quizId].push(attempt);
      return acc;
    }, {});

    // Process retake eligibility
    let retakeData = [];
    
    for (const quiz of quizzes) {
      const quizAttempts = attemptsByQuiz[quiz._id] || [];
      const retakeInfo = await this._calculateRetakeEligibility(quiz, quizAttempts, studentId);
      
      // Apply status filter if provided
      if (status && retakeInfo.status !== status) {
        continue;
      }
      
      retakeData.push({
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          description: quiz.description,
          courseId: quiz.courseId,
          maxAttempts: quiz.maxAttempts,
          retakeDelay: quiz.retakeDelay,
          passingScore: quiz.passingScore,
          timeLimit: quiz.timeLimit
        },
        attempts: quizAttempts.length,
        lastAttempt: quizAttempts[0] || null,
        retakeEligibility: retakeInfo
      });
    }

    // Sort by eligibility and last attempt date
    retakeData.sort((a, b) => {
      if (a.retakeEligibility.canRetake !== b.retakeEligibility.canRetake) {
        return b.retakeEligibility.canRetake - a.retakeEligibility.canRetake;
      }
      
      const aDate = a.lastAttempt ? new Date(a.lastAttempt.submittedAt) : new Date(0);
      const bDate = b.lastAttempt ? new Date(b.lastAttempt.submittedAt) : new Date(0);
      return bDate - aDate;
    });

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedData = retakeData.slice(startIndex, endIndex);

    // Get statistics
    const stats = this._getRetakeStats(retakeData);

    res.json({
      success: true,
      data: {
        retakes: paginatedData,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(retakeData.length / limit),
          totalItems: retakeData.length,
          itemsPerPage: parseInt(limit)
        },
        stats
      }
    });

  } catch (error) {
    console.error('Error fetching available retakes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available retakes'
    });
  }
};

/**
 * Request a quiz retake
 * @route POST /api/student/quizzes/retakes/:quizId/request
 */
exports.requestRetake = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { quizId } = req.params;
    const { reason } = req.body;
    const studentId = req.user.id;

    // Find the quiz
    const quiz = await Quiz.findOne({
      _id: quizId,
      isActive: true,
      allowRetakes: true
    }).populate('courseId');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or retakes not allowed'
      });
    }

    // Check enrollment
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

    // Get student's attempts
    const attempts = await QuizAttempt.find({
      quizId: quizId,
      studentId: studentId
    }).sort({ attemptNumber: -1 });

    // Check retake eligibility
    const retakeInfo = await this._calculateRetakeEligibility(quiz, attempts, studentId);
    
    if (!retakeInfo.canRetake) {
      return res.status(400).json({
        success: false,
        message: retakeInfo.reason,
        details: retakeInfo
      });
    }

    // Create retake request (or directly allow if automatic)
    let retakeResponse;
    
    if (quiz.retakeApprovalRequired) {
      // Create pending retake request
      retakeResponse = await this._createRetakeRequest(quiz, studentId, reason, attempts.length + 1);
    } else {
      // Automatically approve retake
      retakeResponse = await this._approveRetake(quiz, studentId, attempts.length + 1);
    }

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'quiz_retake_requested',
      resourceType: 'Quiz',
      resourceId: quizId,
      details: {
        attemptNumber: attempts.length + 1,
        reason: reason,
        autoApproved: !quiz.retakeApprovalRequired
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: quiz.retakeApprovalRequired ? 
        'Retake request submitted for approval' : 
        'Retake approved automatically',
      data: retakeResponse
    });

  } catch (error) {
    console.error('Error requesting retake:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request retake'
    });
  }
};

/**
 * Get retake history for a student
 * @route GET /api/student/quizzes/retakes/history
 */
exports.getRetakeHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, quizId } = req.query;
    const studentId = req.user.id;

    // Build filter
    const filter = {
      studentId: studentId,
      attemptNumber: { $gt: 1 } // Only retakes (not first attempts)
    };

    if (quizId) {
      filter.quizId = quizId;
    }

    // Get retake attempts
    let query = QuizAttempt.find(filter)
      .populate({
        path: 'quizId',
        select: 'title description courseId maxAttempts passingScore',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      })
      .sort({ submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Apply course filter if provided
    if (courseId) {
      query = query.where('quizId.courseId').equals(courseId);
    }

    const retakeHistory = await query.lean();

    // Get total count
    const total = await QuizAttempt.countDocuments(filter);

    // Calculate statistics
    const stats = await this._getRetakeHistoryStats(studentId, courseId);

    res.json({
      success: true,
      data: {
        retakeHistory,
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
    console.error('Error fetching retake history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch retake history'
    });
  }
};

/**
 * Get retake status for a specific quiz
 * @route GET /api/student/quizzes/retakes/:quizId/status
 */
exports.getRetakeStatus = async (req, res) => {
  try {
    const { quizId } = req.params;
    const studentId = req.user.id;

    // Find the quiz
    const quiz = await Quiz.findById(quizId)
      .populate('courseId', 'title')
      .lean();

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Get all attempts for this quiz
    const attempts = await QuizAttempt.find({
      quizId: quizId,
      studentId: studentId
    }).sort({ attemptNumber: 1 }).lean();

    // Calculate retake eligibility
    const retakeInfo = await this._calculateRetakeEligibility(quiz, attempts, studentId);

    // Get performance analysis
    const performanceAnalysis = this._analyzePerformance(attempts, quiz.passingScore);

    res.json({
      success: true,
      data: {
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          courseId: quiz.courseId,
          maxAttempts: quiz.maxAttempts,
          allowRetakes: quiz.allowRetakes,
          retakeDelay: quiz.retakeDelay,
          passingScore: quiz.passingScore
        },
        attempts: attempts.length,
        attemptsData: attempts,
        retakeEligibility: retakeInfo,
        performanceAnalysis
      }
    });

  } catch (error) {
    console.error('Error fetching retake status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch retake status'
    });
  }
};

// Helper Methods

/**
 * Calculate retake eligibility for a quiz
 */
exports._calculateRetakeEligibility = async (quiz, attempts, studentId) => {
  const eligibility = {
    canRetake: false,
    reason: '',
    nextAvailableAt: null,
    attemptsRemaining: 0,
    status: 'not_eligible'
  };

  // Check if retakes are allowed
  if (!quiz.allowRetakes) {
    eligibility.reason = 'Retakes not allowed for this quiz';
    return eligibility;
  }

  // Check if student has attempts left
  if (quiz.maxAttempts && attempts.length >= quiz.maxAttempts) {
    eligibility.reason = 'Maximum attempts reached';
    eligibility.status = 'max_attempts_reached';
    return eligibility;
  }

  eligibility.attemptsRemaining = quiz.maxAttempts ? quiz.maxAttempts - attempts.length : Infinity;

  // If no attempts yet, can take first attempt
  if (attempts.length === 0) {
    eligibility.canRetake = true;
    eligibility.reason = 'First attempt available';
    eligibility.status = 'available';
    return eligibility;
  }

  const lastAttempt = attempts[0]; // Most recent attempt

  // Check if student has already passed
  if (lastAttempt.score >= quiz.passingScore) {
    eligibility.reason = 'Already passed this quiz';
    eligibility.status = 'passed';
    return eligibility;
  }

  // Check retake delay
  if (quiz.retakeDelay && quiz.retakeDelay > 0) {
    const lastAttemptDate = new Date(lastAttempt.submittedAt);
    const nextAvailable = new Date(lastAttemptDate.getTime() + (quiz.retakeDelay * 60 * 60 * 1000));
    
    if (new Date() < nextAvailable) {
      eligibility.reason = `Must wait ${quiz.retakeDelay} hours before retaking`;
      eligibility.nextAvailableAt = nextAvailable;
      eligibility.status = 'waiting_period';
      return eligibility;
    }
  }

  // Can retake
  eligibility.canRetake = true;
  eligibility.reason = 'Retake available';
  eligibility.status = 'available';
  
  return eligibility;
};

/**
 * Create a retake request (for manual approval)
 */
exports._createRetakeRequest = async (quiz, studentId, reason, attemptNumber) => {
  // In a real implementation, this would create a retake request record
  // For now, we'll simulate the response
  return {
    requestId: `req_${Date.now()}`,
    quizId: quiz._id,
    studentId: studentId,
    attemptNumber: attemptNumber,
    reason: reason,
    status: 'pending',
    requestedAt: new Date(),
    message: 'Retake request submitted and pending instructor approval'
  };
};

/**
 * Approve a retake automatically
 */
exports._approveRetake = async (quiz, studentId, attemptNumber) => {
  return {
    quizId: quiz._id,
    studentId: studentId,
    attemptNumber: attemptNumber,
    status: 'approved',
    approvedAt: new Date(),
    message: 'Retake approved automatically. You can now take the quiz again.'
  };
};

/**
 * Get retake statistics
 */
exports._getRetakeStats = (retakeData) => {
  const stats = {
    total: retakeData.length,
    available: 0,
    waitingPeriod: 0,
    maxAttemptsReached: 0,
    passed: 0,
    averageAttempts: 0
  };

  let totalAttempts = 0;

  retakeData.forEach(item => {
    totalAttempts += item.attempts;
    
    switch (item.retakeEligibility.status) {
      case 'available':
        stats.available++;
        break;
      case 'waiting_period':
        stats.waitingPeriod++;
        break;
      case 'max_attempts_reached':
        stats.maxAttemptsReached++;
        break;
      case 'passed':
        stats.passed++;
        break;
    }
  });

  stats.averageAttempts = retakeData.length > 0 ? 
    Math.round((totalAttempts / retakeData.length) * 100) / 100 : 0;

  return stats;
};

/**
 * Get retake history statistics
 */
exports._getRetakeHistoryStats = async (studentId, courseId) => {
  try {
    const filter = {
      studentId: studentId,
      attemptNumber: { $gt: 1 }
    };

    const pipeline = [
      { $match: filter },
      {
        $lookup: {
          from: 'quizzes',
          localField: 'quizId',
          foreignField: '_id',
          as: 'quiz'
        }
      },
      { $unwind: '$quiz' }
    ];

    if (courseId) {
      pipeline.push({
        $match: { 'quiz.courseId': courseId }
      });
    }

    pipeline.push({
      $group: {
        _id: null,
        totalRetakes: { $sum: 1 },
        averageScore: { $avg: '$score' },
        passedRetakes: {
          $sum: {
            $cond: [
              { $gte: ['$score', '$quiz.passingScore'] },
              1,
              0
            ]
          }
        },
        scoreImprovement: {
          $avg: {
            $subtract: ['$score', '$previousScore']
          }
        }
      }
    });

    const result = await QuizAttempt.aggregate(pipeline);
    
    if (result.length === 0) {
      return {
        totalRetakes: 0,
        averageScore: 0,
        passedRetakes: 0,
        passRate: 0,
        averageImprovement: 0
      };
    }

    const stats = result[0];
    
    return {
      totalRetakes: stats.totalRetakes,
      averageScore: Math.round(stats.averageScore * 100) / 100,
      passedRetakes: stats.passedRetakes,
      passRate: Math.round((stats.passedRetakes / stats.totalRetakes) * 100),
      averageImprovement: Math.round((stats.scoreImprovement || 0) * 100) / 100
    };
  } catch (error) {
    console.error('Error calculating retake history stats:', error);
    return {
      totalRetakes: 0,
      averageScore: 0,
      passedRetakes: 0,
      passRate: 0,
      averageImprovement: 0
    };
  }
};

/**
 * Analyze performance across attempts
 */
exports._analyzePerformance = (attempts, passingScore) => {
  if (attempts.length === 0) {
    return {
      trend: 'no_data',
      improvement: 0,
      bestScore: 0,
      worstScore: 0,
      consistency: 0
    };
  }

  const scores = attempts.map(attempt => attempt.score);
  const bestScore = Math.max(...scores);
  const worstScore = Math.min(...scores);
  
  let trend = 'stable';
  let improvement = 0;
  
  if (attempts.length > 1) {
    const firstScore = scores[scores.length - 1]; // First attempt
    const lastScore = scores[0]; // Most recent attempt
    improvement = lastScore - firstScore;
    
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
    improvement: Math.round(improvement * 100) / 100,
    bestScore,
    worstScore,
    consistency: Math.round(consistency),
    averageScore: Math.round(mean * 100) / 100,
    passedAttempts: scores.filter(score => score >= passingScore).length
  };
};