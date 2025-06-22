const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Question = require('../models/question.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Quiz Management Controller
 * Handles quiz creation, management, and question bank
 * Part of Phase 2: Assessment Systems
 */
class QuizController {

  /**
   * Get all quizzes for instructor
   * @route GET /api/instructor/quizzes
   */
  async getQuizzes(req, res) {
    try {
      const {
        courseId,
        page = 1,
        limit = 20,
        status = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter
      const filter = { instructor: instructorId };
      if (courseId) filter.course = courseId;
      if (status) filter.status = status;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get quizzes with pagination
      const [quizzes, totalCount] = await Promise.all([
        Quiz.find(filter)
          .populate('course', 'title')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Quiz.countDocuments(filter)
      ]);

      // Get statistics for each quiz
      const quizzesWithStats = await Promise.all(
        quizzes.map(async (quiz) => {
          const stats = await this._getQuizStats(quiz._id);
          return {
            ...quiz,
            stats
          };
        })
      );

      res.json({
        success: true,
        data: {
          quizzes: quizzesWithStats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getQuizzes:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve quizzes',
        error: error.message
      });
    }
  }

  /**
   * Get quiz by ID
   * @route GET /api/instructor/quizzes/:quizId
   */
  async getQuizById(req, res) {
    try {
      const { quizId } = req.params;
      const instructorId = req.user._id;

      const quiz = await Quiz.findOne({
        _id: quizId,
        instructor: instructorId
      })
        .populate('course', 'title')
        .populate('questions')
        .lean();

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      // Get detailed statistics
      const stats = await this._getDetailedQuizStats(quizId);
      const recentAttempts = await this._getRecentAttempts(quizId, 5);

      res.json({
        success: true,
        data: {
          quiz,
          stats,
          recentAttempts
        }
      });

    } catch (error) {
      console.error('Error in getQuizById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve quiz',
        error: error.message
      });
    }
  }

  /**
   * Create a new quiz
   * @route POST /api/instructor/quizzes
   */
  async createQuiz(req, res) {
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
        title,
        description,
        courseId,
        instructions,
        timeLimit = 60, // minutes
        maxAttempts = 1,
        passingScore = 70, // percentage
        shuffleQuestions = false,
        shuffleAnswers = false,
        showResults = 'after_submission',
        allowReview = true,
        settings = {}
      } = req.body;

      const instructorId = req.user._id;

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

      // Create quiz
      const quiz = new Quiz({
        title,
        description,
        course: courseId,
        instructor: instructorId,
        instructions,
        timeLimit,
        maxAttempts,
        passingScore,
        shuffleQuestions,
        shuffleAnswers,
        showResults,
        allowReview,
        settings: {
          randomizeQuestions: false,
          showCorrectAnswers: true,
          allowBacktrack: true,
          requireProctoring: false,
          ...settings
        },
        questions: [],
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await quiz.save();

      // Log quiz creation
      await this._logQuizAction(instructorId, quiz._id, 'quiz_created', {
        title: quiz.title,
        courseId,
        timeLimit: quiz.timeLimit
      });

      res.status(201).json({
        success: true,
        message: 'Quiz created successfully',
        data: {
          quizId: quiz._id,
          title: quiz.title,
          status: quiz.status,
          timeLimit: quiz.timeLimit
        }
      });

    } catch (error) {
      console.error('Error in createQuiz:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create quiz',
        error: error.message
      });
    }
  }

  /**
   * Update a quiz
   * @route PUT /api/instructor/quizzes/:quizId
   */
  async updateQuiz(req, res) {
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
      const updateData = req.body;
      const instructorId = req.user._id;

      // Find quiz
      const quiz = await Quiz.findOne({
        _id: quizId,
        instructor: instructorId
      });

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      // Check if quiz has attempts
      const hasAttempts = await QuizAttempt.exists({ quiz: quizId });
      
      if (hasAttempts && quiz.status === 'published') {
        // Restrict updates if quiz is published and has attempts
        const allowedFields = ['description', 'instructions', 'settings'];
        const updateFields = Object.keys(updateData);
        const hasRestrictedFields = updateFields.some(field => !allowedFields.includes(field));
        
        if (hasRestrictedFields) {
          return res.status(403).json({
            success: false,
            message: 'Cannot modify core quiz details after students have attempted'
          });
        }
      }

      // Update quiz
      Object.assign(quiz, updateData);
      quiz.updatedAt = new Date();
      await quiz.save();

      // Log quiz update
      await this._logQuizAction(instructorId, quiz._id, 'quiz_updated', {
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Quiz updated successfully',
        data: {
          quizId: quiz._id,
          updatedAt: quiz.updatedAt
        }
      });

    } catch (error) {
      console.error('Error in updateQuiz:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update quiz',
        error: error.message
      });
    }
  }

  /**
   * Delete a quiz
   * @route DELETE /api/instructor/quizzes/:quizId
   */
  async deleteQuiz(req, res) {
    try {
      const { quizId } = req.params;
      const instructorId = req.user._id;

      // Find quiz
      const quiz = await Quiz.findOne({
        _id: quizId,
        instructor: instructorId
      });

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      // Check if quiz has attempts
      const attemptCount = await QuizAttempt.countDocuments({ quiz: quizId });
      
      if (attemptCount > 0) {
        return res.status(403).json({
          success: false,
          message: 'Cannot delete quiz with existing attempts'
        });
      }

      // Delete quiz and associated questions
      await Promise.all([
        Quiz.findByIdAndDelete(quizId),
        Question.deleteMany({ quiz: quizId })
      ]);

      // Log quiz deletion
      await this._logQuizAction(instructorId, quizId, 'quiz_deleted', {
        title: quiz.title
      });

      res.json({
        success: true,
        message: 'Quiz deleted successfully'
      });

    } catch (error) {
      console.error('Error in deleteQuiz:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete quiz',
        error: error.message
      });
    }
  }

  /**
   * Publish a quiz
   * @route POST /api/instructor/quizzes/:quizId/publish
   */
  async publishQuiz(req, res) {
    try {
      const { quizId } = req.params;
      const instructorId = req.user._id;

      // Find quiz
      const quiz = await Quiz.findOne({
        _id: quizId,
        instructor: instructorId
      }).populate('questions');

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      if (quiz.status === 'published') {
        return res.status(400).json({
          success: false,
          message: 'Quiz is already published'
        });
      }

      // Validate quiz readiness
      const readinessCheck = this._checkQuizReadiness(quiz);
      if (!readinessCheck.isReady) {
        return res.status(400).json({
          success: false,
          message: 'Quiz is not ready for publication',
          missingRequirements: readinessCheck.missingRequirements
        });
      }

      // Publish quiz
      quiz.status = 'published';
      quiz.publishedAt = new Date();
      quiz.updatedAt = new Date();
      await quiz.save();

      // Log quiz publication
      await this._logQuizAction(instructorId, quiz._id, 'quiz_published', {
        title: quiz.title,
        questionCount: quiz.questions.length
      });

      res.json({
        success: true,
        message: 'Quiz published successfully',
        data: {
          quizId: quiz._id,
          status: quiz.status,
          publishedAt: quiz.publishedAt
        }
      });

    } catch (error) {
      console.error('Error in publishQuiz:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to publish quiz',
        error: error.message
      });
    }
  }

  /**
   * Get quiz attempts for grading
   * @route GET /api/instructor/quizzes/:quizId/attempts
   */
  async getQuizAttempts(req, res) {
    try {
      const { quizId } = req.params;
      const {
        page = 1,
        limit = 20,
        status = '',
        sortBy = 'submittedAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Verify quiz ownership
      const quiz = await Quiz.findOne({
        _id: quizId,
        instructor: instructorId
      });

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      // Build filter
      const filter = { quiz: quizId };
      if (status) filter.status = status;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get attempts with pagination
      const [attempts, totalCount] = await Promise.all([
        QuizAttempt.find(filter)
          .populate('student', 'name email profilePicture')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        QuizAttempt.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: {
          quiz: {
            id: quiz._id,
            title: quiz.title,
            maxScore: quiz.questions.length,
            passingScore: quiz.passingScore
          },
          attempts,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getQuizAttempts:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve quiz attempts',
        error: error.message
      });
    }
  }

  /**
   * Get question bank
   * @route GET /api/instructor/quizzes/question-bank
   */
  async getQuestionBank(req, res) {
    try {
      const {
        courseId,
        type = '',
        difficulty = '',
        page = 1,
        limit = 20,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter
      const filter = { instructor: instructorId };
      if (courseId) filter.course = courseId;
      if (type) filter.type = type;
      if (difficulty) filter.difficulty = difficulty;
      if (search) {
        filter.$or = [
          { question: { $regex: search, $options: 'i' } },
          { explanation: { $regex: search, $options: 'i' } }
        ];
      }

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get questions with pagination
      const [questions, totalCount] = await Promise.all([
        Question.find(filter)
          .populate('course', 'title')
          .populate('quiz', 'title')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Question.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: {
          questions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getQuestionBank:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve question bank',
        error: error.message
      });
    }
  }

  /**
   * Add question to quiz
   * @route POST /api/instructor/quizzes/:quizId/questions
   */
  async addQuestion(req, res) {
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
      const {
        question,
        type,
        options = [],
        correctAnswers = [],
        points = 1,
        difficulty = 'medium',
        explanation = '',
        timeLimit = 0
      } = req.body;

      const instructorId = req.user._id;

      // Find quiz
      const quiz = await Quiz.findOne({
        _id: quizId,
        instructor: instructorId
      });

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      if (quiz.status === 'published') {
        return res.status(403).json({
          success: false,
          message: 'Cannot add questions to published quiz'
        });
      }

      // Create question
      const newQuestion = new Question({
        question,
        type,
        options,
        correctAnswers,
        points,
        difficulty,
        explanation,
        timeLimit,
        quiz: quizId,
        course: quiz.course,
        instructor: instructorId,
        order: quiz.questions.length + 1,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await newQuestion.save();

      // Add question to quiz
      quiz.questions.push(newQuestion._id);
      quiz.updatedAt = new Date();
      await quiz.save();

      // Log question addition
      await this._logQuizAction(instructorId, quizId, 'question_added', {
        questionId: newQuestion._id,
        questionType: type,
        points
      });

      res.status(201).json({
        success: true,
        message: 'Question added successfully',
        data: {
          questionId: newQuestion._id,
          order: newQuestion.order,
          type: newQuestion.type,
          points: newQuestion.points
        }
      });

    } catch (error) {
      console.error('Error in addQuestion:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to add question',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Get quiz statistics
   */
  async _getQuizStats(quizId) {
    try {
      const [totalAttempts, completedAttempts, avgScore] = await Promise.all([
        QuizAttempt.countDocuments({ quiz: quizId }),
        QuizAttempt.countDocuments({ quiz: quizId, status: 'completed' }),
        QuizAttempt.aggregate([
          { $match: { quiz: new mongoose.Types.ObjectId(quizId), status: 'completed' } },
          { $group: { _id: null, avgScore: { $avg: '$score' } } }
        ])
      ]);

      return {
        totalAttempts,
        completedAttempts,
        inProgress: totalAttempts - completedAttempts,
        averageScore: avgScore.length > 0 ? Math.round(avgScore[0].avgScore * 100) / 100 : 0
      };
    } catch (error) {
      console.error('Error getting quiz stats:', error);
      return {
        totalAttempts: 0,
        completedAttempts: 0,
        inProgress: 0,
        averageScore: 0
      };
    }
  }

  /**
   * Get detailed quiz statistics
   */
  async _getDetailedQuizStats(quizId) {
    try {
      const stats = await this._getQuizStats(quizId);
      
      // Get score distribution
      const scoreDistribution = await QuizAttempt.aggregate([
        { $match: { quiz: new mongoose.Types.ObjectId(quizId), status: 'completed' } },
        {
          $bucket: {
            groupBy: '$scorePercentage',
            boundaries: [0, 60, 70, 80, 90, 100],
            default: 'other',
            output: { count: { $sum: 1 } }
          }
        }
      ]);

      // Get attempt timeline
      const attemptTimeline = await QuizAttempt.aggregate([
        { $match: { quiz: new mongoose.Types.ObjectId(quizId) } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      return {
        ...stats,
        scoreDistribution,
        attemptTimeline
      };
    } catch (error) {
      console.error('Error getting detailed quiz stats:', error);
      return this._getQuizStats(quizId);
    }
  }

  /**
   * Get recent attempts
   */
  async _getRecentAttempts(quizId, limit = 5) {
    try {
      return await QuizAttempt.find({ quiz: quizId })
        .populate('student', 'name email')
        .sort({ startedAt: -1 })
        .limit(limit)
        .lean();
    } catch (error) {
      console.error('Error getting recent attempts:', error);
      return [];
    }
  }

  /**
   * Check quiz readiness for publication
   */
  _checkQuizReadiness(quiz) {
    const checks = {
      hasTitle: !!quiz.title,
      hasDescription: !!quiz.description,
      hasInstructions: !!quiz.instructions,
      hasQuestions: quiz.questions && quiz.questions.length > 0,
      hasTimeLimit: quiz.timeLimit > 0,
      hasPassingScore: quiz.passingScore >= 0 && quiz.passingScore <= 100
    };

    const passedChecks = Object.values(checks).filter(Boolean).length;
    const totalChecks = Object.keys(checks).length;
    const readinessScore = (passedChecks / totalChecks) * 100;

    return {
      checks,
      readinessScore,
      isReady: readinessScore >= 85,
      missingRequirements: Object.entries(checks)
        .filter(([key, value]) => !value)
        .map(([key]) => key)
    };
  }

  /**
   * Log quiz-related actions
   */
  async _logQuizAction(userId, quizId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'Quiz',
        targetId: quizId,
        details,
        ipAddress: '127.0.0.1',
        userAgent: 'Quiz API'
      });
    } catch (error) {
      console.error('Error logging quiz action:', error);
    }
  }
}

module.exports = new QuizController();
