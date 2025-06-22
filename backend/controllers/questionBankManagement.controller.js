const QuestionBank = require('../models/questionBank.model');
const Question = require('../models/question.model');
const Course = require('../models/course.model');
const Quiz = require('../models/quiz.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Question Bank Management Controller
 * Handles instructor question bank and question management
 * Part of Phase 2: Assessment Systems
 */
class QuestionBankManagementController {

  /**
   * Get all question banks for instructor
   * @route GET /api/instructor/question-bank
   */
  async getQuestionBanks(req, res) {
    try {
      const {
        courseId,
        category,
        difficulty,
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
      if (category) filter.category = category;
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get question banks with pagination
      const [questionBanks, totalCount] = await Promise.all([
        QuestionBank.find(filter)
          .populate('course', 'title')
          .populate('questions', 'type difficulty points')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        QuestionBank.countDocuments(filter)
      ]);

      // Add statistics to each question bank
      const questionBanksWithStats = questionBanks.map(bank => {
        const questions = bank.questions || [];
        const stats = {
          totalQuestions: questions.length,
          byType: this._getQuestionTypeStats(questions),
          byDifficulty: this._getQuestionDifficultyStats(questions),
          totalPoints: questions.reduce((sum, q) => sum + (q.points || 0), 0)
        };

        return {
          ...bank.toObject(),
          stats
        };
      });

      res.json({
        success: true,
        data: {
          questionBanks: questionBanksWithStats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error fetching question banks:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch question banks',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get question bank by ID
   * @route GET /api/instructor/question-bank/:bankId
   */
  async getQuestionBankById(req, res) {
    try {
      const { bankId } = req.params;
      const instructorId = req.user._id;

      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      })
        .populate('course', 'title')
        .populate({
          path: 'questions',
          populate: {
            path: 'tags',
            select: 'name color'
          }
        });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found'
        });
      }

      // Get detailed statistics
      const stats = this._getDetailedQuestionBankStats(questionBank.questions);

      res.json({
        success: true,
        data: {
          questionBank: {
            ...questionBank.toObject(),
            stats
          }
        }
      });

    } catch (error) {
      console.error('Error fetching question bank:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch question bank',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create a new question bank
   * @route POST /api/instructor/question-bank
   */
  async createQuestionBank(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        name,
        description,
        courseId,
        category,
        tags = [],
        isPublic = false,
        settings = {}
      } = req.body;

      const instructorId = req.user._id;

      // Validate course ownership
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

      // Create question bank
      const questionBank = new QuestionBank({
        name,
        description,
        instructor: instructorId,
        course: courseId,
        category,
        tags,
        isPublic,
        settings: {
          allowRandomOrder: settings.allowRandomOrder || false,
          showCorrectAnswers: settings.showCorrectAnswers || false,
          timeLimit: settings.timeLimit || null,
          ...settings
        }
      });

      await questionBank.save();

      // Populate for response
      await questionBank.populate('course', 'title');

      // Log action
      await this._logQuestionBankAction(instructorId, questionBank._id, 'create_question_bank', {
        name,
        courseId,
        category
      });

      res.status(201).json({
        success: true,
        message: 'Question bank created successfully',
        data: { questionBank }
      });

    } catch (error) {
      console.error('Error creating question bank:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create question bank',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update a question bank
   * @route PUT /api/instructor/question-bank/:bankId
   */
  async updateQuestionBank(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { bankId } = req.params;
      const updateData = req.body;
      const instructorId = req.user._id;

      // Find question bank
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      // Update question bank
      Object.assign(questionBank, updateData);
      questionBank.updatedAt = new Date();

      await questionBank.save();

      // Populate for response
      await questionBank.populate('course', 'title');

      // Log action
      await this._logQuestionBankAction(instructorId, bankId, 'update_question_bank', {
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Question bank updated successfully',
        data: { questionBank }
      });

    } catch (error) {
      console.error('Error updating question bank:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update question bank',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Delete a question bank
   * @route DELETE /api/instructor/question-bank/:bankId
   */
  async deleteQuestionBank(req, res) {
    try {
      const { bankId } = req.params;
      const instructorId = req.user._id;

      // Find question bank
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      // Check if question bank is being used in any quizzes
      const quizzesUsingBank = await Quiz.find({
        'questions.questionBank': bankId
      }).countDocuments();

      if (quizzesUsingBank > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete question bank. It is being used in ${quizzesUsingBank} quiz(es).`
        });
      }

      // Delete all questions in the bank first
      await Question.deleteMany({ questionBank: bankId });

      // Delete the question bank
      await QuestionBank.findByIdAndDelete(bankId);

      // Log action
      await this._logQuestionBankAction(instructorId, bankId, 'delete_question_bank', {
        name: questionBank.name,
        questionCount: questionBank.questions.length
      });

      res.json({
        success: true,
        message: 'Question bank deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting question bank:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete question bank',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get questions in a question bank
   * @route GET /api/instructor/question-bank/:bankId/questions
   */
  async getQuestions(req, res) {
    try {
      const { bankId } = req.params;
      const {
        type,
        difficulty,
        tags,
        page = 1,
        limit = 20,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Verify question bank ownership
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      // Build filter
      const filter = { questionBank: bankId };
      if (type) filter.type = type;
      if (difficulty) filter.difficulty = difficulty;
      if (tags) {
        const tagArray = Array.isArray(tags) ? tags : [tags];
        filter.tags = { $in: tagArray };
      }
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
          .populate('tags', 'name color')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        Question.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: {
          questions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          },
          questionBank: {
            _id: questionBank._id,
            name: questionBank.name
          }
        }
      });

    } catch (error) {
      console.error('Error fetching questions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch questions',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create a new question in a question bank
   * @route POST /api/instructor/question-bank/:bankId/questions
   */
  async createQuestion(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { bankId } = req.params;
      const {
        type,
        question,
        options = [],
        correctAnswer,
        explanation,
        difficulty = 'medium',
        points = 1,
        tags = [],
        timeLimit,
        hints = [],
        media = []
      } = req.body;

      const instructorId = req.user._id;

      // Verify question bank ownership
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      // Validate question data based on type
      const validationError = this._validateQuestionData(type, { options, correctAnswer });
      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError
        });
      }

      // Create question
      const newQuestion = new Question({
        type,
        question,
        options,
        correctAnswer,
        explanation,
        difficulty,
        points,
        tags,
        timeLimit,
        hints,
        media,
        questionBank: bankId,
        instructor: instructorId
      });

      await newQuestion.save();

      // Add question to question bank
      questionBank.questions.push(newQuestion._id);
      await questionBank.save();

      // Populate for response
      await newQuestion.populate('tags', 'name color');

      // Log action
      await this._logQuestionBankAction(instructorId, bankId, 'create_question', {
        questionId: newQuestion._id,
        type,
        difficulty,
        points
      });

      res.status(201).json({
        success: true,
        message: 'Question created successfully',
        data: { question: newQuestion }
      });

    } catch (error) {
      console.error('Error creating question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create question',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update a question
   * @route PUT /api/instructor/question-bank/:bankId/questions/:questionId
   */
  async updateQuestion(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { bankId, questionId } = req.params;
      const updateData = req.body;
      const instructorId = req.user._id;

      // Verify question bank ownership
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      // Find question
      const question = await Question.findOne({
        _id: questionId,
        questionBank: bankId
      });

      if (!question) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      // Validate question data if type or options are being updated
      if (updateData.type || updateData.options || updateData.correctAnswer) {
        const type = updateData.type || question.type;
        const options = updateData.options || question.options;
        const correctAnswer = updateData.correctAnswer || question.correctAnswer;
        
        const validationError = this._validateQuestionData(type, { options, correctAnswer });
        if (validationError) {
          return res.status(400).json({
            success: false,
            message: validationError
          });
        }
      }

      // Update question
      Object.assign(question, updateData);
      question.updatedAt = new Date();

      await question.save();

      // Populate for response
      await question.populate('tags', 'name color');

      // Log action
      await this._logQuestionBankAction(instructorId, bankId, 'update_question', {
        questionId,
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Question updated successfully',
        data: { question }
      });

    } catch (error) {
      console.error('Error updating question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update question',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Delete a question
   * @route DELETE /api/instructor/question-bank/:bankId/questions/:questionId
   */
  async deleteQuestion(req, res) {
    try {
      const { bankId, questionId } = req.params;
      const instructorId = req.user._id;

      // Verify question bank ownership
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      // Find question
      const question = await Question.findOne({
        _id: questionId,
        questionBank: bankId
      });

      if (!question) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      // Check if question is being used in any active quizzes
      const quizzesUsingQuestion = await Quiz.find({
        'questions.question': questionId,
        status: { $in: ['active', 'scheduled'] }
      }).countDocuments();

      if (quizzesUsingQuestion > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete question. It is being used in ${quizzesUsingQuestion} active quiz(es).`
        });
      }

      // Remove question from question bank
      questionBank.questions.pull(questionId);
      await questionBank.save();

      // Delete the question
      await Question.findByIdAndDelete(questionId);

      // Log action
      await this._logQuestionBankAction(instructorId, bankId, 'delete_question', {
        questionId,
        questionText: question.question.substring(0, 100)
      });

      res.json({
        success: true,
        message: 'Question deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete question',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Bulk import questions
   * @route POST /api/instructor/question-bank/:bankId/questions/bulk-import
   */
  async bulkImportQuestions(req, res) {
    try {
      const { bankId } = req.params;
      const { questions } = req.body;
      const instructorId = req.user._id;

      // Verify question bank ownership
      const questionBank = await QuestionBank.findOne({
        _id: bankId,
        instructor: instructorId
      });

      if (!questionBank) {
        return res.status(404).json({
          success: false,
          message: 'Question bank not found or access denied'
        });
      }

      if (!Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Questions array is required and must not be empty'
        });
      }

      const results = {
        successful: [],
        failed: [],
        total: questions.length
      };

      // Process each question
      for (let i = 0; i < questions.length; i++) {
        try {
          const questionData = questions[i];
          
          // Validate question data
          const validationError = this._validateQuestionData(questionData.type, questionData);
          if (validationError) {
            results.failed.push({
              index: i,
              error: validationError,
              question: questionData.question?.substring(0, 50) + '...'
            });
            continue;
          }

          // Create question
          const newQuestion = new Question({
            ...questionData,
            questionBank: bankId,
            instructor: instructorId
          });

          await newQuestion.save();
          
          // Add to question bank
          questionBank.questions.push(newQuestion._id);
          
          results.successful.push({
            index: i,
            questionId: newQuestion._id,
            question: questionData.question?.substring(0, 50) + '...'
          });

        } catch (error) {
          results.failed.push({
            index: i,
            error: error.message,
            question: questions[i].question?.substring(0, 50) + '...'
          });
        }
      }

      // Save question bank with new questions
      await questionBank.save();

      // Log action
      await this._logQuestionBankAction(instructorId, bankId, 'bulk_import_questions', {
        totalQuestions: results.total,
        successfulImports: results.successful.length,
        failedImports: results.failed.length
      });

      res.json({
        success: true,
        message: `Bulk import completed. ${results.successful.length} questions imported successfully, ${results.failed.length} failed.`,
        data: results
      });

    } catch (error) {
      console.error('Error bulk importing questions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to bulk import questions',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Helper methods

  _getQuestionTypeStats(questions) {
    const stats = {};
    questions.forEach(question => {
      const type = question.type || 'unknown';
      stats[type] = (stats[type] || 0) + 1;
    });
    return stats;
  }

  _getQuestionDifficultyStats(questions) {
    const stats = { easy: 0, medium: 0, hard: 0 };
    questions.forEach(question => {
      const difficulty = question.difficulty || 'medium';
      stats[difficulty] = (stats[difficulty] || 0) + 1;
    });
    return stats;
  }

  _getDetailedQuestionBankStats(questions) {
    return {
      totalQuestions: questions.length,
      byType: this._getQuestionTypeStats(questions),
      byDifficulty: this._getQuestionDifficultyStats(questions),
      totalPoints: questions.reduce((sum, q) => sum + (q.points || 0), 0),
      averagePoints: questions.length > 0 ? 
        questions.reduce((sum, q) => sum + (q.points || 0), 0) / questions.length : 0,
      withMedia: questions.filter(q => q.media && q.media.length > 0).length,
      withHints: questions.filter(q => q.hints && q.hints.length > 0).length,
      withExplanation: questions.filter(q => q.explanation && q.explanation.trim()).length
    };
  }

  _validateQuestionData(type, { options, correctAnswer }) {
    switch (type) {
      case 'multiple-choice':
        if (!Array.isArray(options) || options.length < 2) {
          return 'Multiple choice questions must have at least 2 options';
        }
        if (!correctAnswer || !options.some(opt => opt.text === correctAnswer)) {
          return 'Correct answer must match one of the provided options';
        }
        break;

      case 'true-false':
        if (!['true', 'false'].includes(correctAnswer)) {
          return 'True/false questions must have correct answer as "true" or "false"';
        }
        break;

      case 'short-answer':
      case 'essay':
        if (!correctAnswer || correctAnswer.trim().length === 0) {
          return 'Short answer and essay questions must have a sample correct answer';
        }
        break;

      case 'fill-in-the-blank':
        if (!correctAnswer || !Array.isArray(correctAnswer) || correctAnswer.length === 0) {
          return 'Fill-in-the-blank questions must have an array of correct answers';
        }
        break;

      default:
        return 'Invalid question type';
    }

    return null; // No validation errors
  }

  async _logQuestionBankAction(userId, bankId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action: `question_bank_${action}`,
        targetType: 'QuestionBank',
        targetId: bankId,
        details,
        ipAddress: '127.0.0.1', // This should come from request in real implementation
        userAgent: 'Question Bank API'
      });
    } catch (error) {
      console.error('Error logging question bank action:', error);
    }
  }
}

module.exports = new QuestionBankManagementController();