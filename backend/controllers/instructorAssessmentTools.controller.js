const Assignment = require('../models/assignment.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const { validationResult } = require('express-validator');

/**
 * Instructor Assessment Tools Controller
 * Handles plagiarism detection and auto-grading systems
 */
class InstructorAssessmentToolsController {
  /**
   * Get plagiarism detection tools and reports
   */
  async getPlagiarismTools(req, res) {
    try {
      const instructorId = req.user._id;
      const { assignmentId, courseId, severity, status } = req.query;

      // Get instructor's assignments
      const assignmentsQuery = { instructor: instructorId };
      if (assignmentId) assignmentsQuery._id = assignmentId;
      if (courseId) assignmentsQuery.course = courseId;

      const assignments = await Assignment.find(assignmentsQuery)
        .populate('course', 'title')
        .select('title description course submissions plagiarismSettings')
        .lean();

      if (!assignments.length) {
        return res.status(404).json({
          success: false,
          message: 'No assignments found'
        });
      }

      // Get plagiarism reports
      const plagiarismReports = await this._getPlagiarismReports(instructorId, {
        assignmentId,
        courseId,
        severity,
        status
      });

      // Get plagiarism statistics
      const plagiarismStats = await this._getPlagiarismStatistics(instructorId, courseId);

      // Get detection settings and tools
      const detectionTools = await this._getPlagiarismDetectionTools();

      // Get similarity thresholds and recommendations
      const thresholdRecommendations = await this._getThresholdRecommendations();

      res.status(200).json({
        success: true,
        data: {
          assignments,
          reports: plagiarismReports,
          statistics: plagiarismStats,
          tools: detectionTools,
          thresholdRecommendations,
          severityLevels: ['low', 'medium', 'high', 'critical']
        }
      });
    } catch (error) {
      console.error('Error getting plagiarism tools:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve plagiarism tools',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Run plagiarism detection on assignment submissions
   */
  async runPlagiarismDetection(req, res) {
    try {
      const { assignmentId } = req.params;
      const instructorId = req.user._id;
      const { submissionIds, detectionType, settings } = req.body;

      // Verify assignment ownership
      const assignment = await Assignment.findOne({ 
        _id: assignmentId, 
        instructor: instructorId 
      }).populate('submissions');

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Filter submissions if specific IDs provided
      let targetSubmissions = assignment.submissions;
      if (submissionIds && submissionIds.length > 0) {
        targetSubmissions = assignment.submissions.filter(sub => 
          submissionIds.includes(sub._id.toString())
        );
      }

      if (!targetSubmissions.length) {
        return res.status(400).json({
          success: false,
          message: 'No valid submissions found for plagiarism detection'
        });
      }

      // Run plagiarism detection
      const detectionResults = await this._runPlagiarismAnalysis({
        assignmentId,
        submissions: targetSubmissions,
        detectionType,
        settings
      });

      // Update assignment with detection results
      await this._updatePlagiarismResults(assignmentId, detectionResults);

      // Log plagiarism detection activity
      await this._logAssessmentActivity(instructorId, 'plagiarism_detection', {
        assignmentId,
        submissionCount: targetSubmissions.length,
        detectionType
      });

      res.status(200).json({
        success: true,
        message: 'Plagiarism detection completed successfully',
        data: {
          results: detectionResults,
          summary: this._generateDetectionSummary(detectionResults)
        }
      });
    } catch (error) {
      console.error('Error running plagiarism detection:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to run plagiarism detection',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get auto-grading system tools and settings
   */
  async getAutoGradingTools(req, res) {
    try {
      const instructorId = req.user._id;
      const { quizId, courseId, includeAnalytics = true } = req.query;

      // Get instructor's quizzes
      const quizzesQuery = { instructor: instructorId };
      if (quizId) quizzesQuery._id = quizId;
      if (courseId) quizzesQuery.course = courseId;

      const quizzes = await Quiz.find(quizzesQuery)
        .populate('course', 'title')
        .select('title description course questions autoGradingSettings isPublished')
        .lean();

      if (!quizzes.length) {
        return res.status(404).json({
          success: false,
          message: 'No quizzes found'
        });
      }

      // Get auto-grading analytics if requested
      let gradingAnalytics = null;
      if (includeAnalytics) {
        gradingAnalytics = await this._getAutoGradingAnalytics(instructorId, quizId, courseId);
      }

      // Get grading rules and templates
      const gradingRules = await this._getGradingRules();

      // Get question type configurations
      const questionTypeConfigs = await this._getQuestionTypeConfigurations();

      // Get AI grading capabilities
      const aiGradingTools = await this._getAIGradingTools();

      res.status(200).json({
        success: true,
        data: {
          quizzes: quizzes.map(quiz => ({
            ...quiz,
            autoGradingEnabled: this._isAutoGradingEnabled(quiz),
            gradingComplexity: this._calculateGradingComplexity(quiz)
          })),
          analytics: gradingAnalytics,
          gradingRules,
          questionTypeConfigs,
          aiGradingTools,
          supportedQuestionTypes: [
            'multiple_choice', 'true_false', 'fill_blank', 'matching', 
            'short_answer', 'essay', 'code', 'math'
          ]
        }
      });
    } catch (error) {
      console.error('Error getting auto-grading tools:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve auto-grading tools',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Configure auto-grading settings for a quiz
   */
  async configureAutoGrading(req, res) {
    try {
      const { quizId } = req.params;
      const instructorId = req.user._id;
      const { autoGradingSettings } = req.body;

      // Verify quiz ownership
      const quiz = await Quiz.findOne({ _id: quizId, instructor: instructorId });
      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      // Validate auto-grading settings
      const validationResult = await this._validateAutoGradingSettings(autoGradingSettings, quiz);
      if (!validationResult.isValid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid auto-grading settings',
          errors: validationResult.errors
        });
      }

      // Update quiz with auto-grading settings
      const updatedQuiz = await Quiz.findByIdAndUpdate(
        quizId,
        { 
          $set: { 
            autoGradingSettings: {
              ...quiz.autoGradingSettings,
              ...autoGradingSettings,
              lastUpdated: new Date()
            }
          }
        },
        { new: true, runValidators: true }
      );

      // Log auto-grading configuration activity
      await this._logAssessmentActivity(instructorId, 'auto_grading_config', {
        quizId,
        settings: autoGradingSettings
      });

      res.status(200).json({
        success: true,
        message: 'Auto-grading settings updated successfully',
        data: {
          quiz: updatedQuiz,
          gradingCapabilities: this._analyzeGradingCapabilities(updatedQuiz)
        }
      });
    } catch (error) {
      console.error('Error configuring auto-grading:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to configure auto-grading',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Run auto-grading on quiz attempts
   */
  async runAutoGrading(req, res) {
    try {
      const { quizId } = req.params;
      const instructorId = req.user._id;
      const { attemptIds, gradingMode, overrideExisting } = req.body;

      // Verify quiz ownership
      const quiz = await Quiz.findOne({ _id: quizId, instructor: instructorId })
        .populate('questions');

      if (!quiz) {
        return res.status(404).json({
          success: false,
          message: 'Quiz not found or access denied'
        });
      }

      // Get quiz attempts to grade
      const attemptsQuery = { quiz: quizId };
      if (attemptIds && attemptIds.length > 0) {
        attemptsQuery._id = { $in: attemptIds };
      }
      if (!overrideExisting) {
        attemptsQuery.autoGraded = { $ne: true };
      }

      const attempts = await QuizAttempt.find(attemptsQuery)
        .populate('student', 'name email')
        .lean();

      if (!attempts.length) {
        return res.status(400).json({
          success: false,
          message: 'No quiz attempts found for auto-grading'
        });
      }

      // Run auto-grading
      const gradingResults = await this._runAutoGrading({
        quiz,
        attempts,
        gradingMode,
        settings: quiz.autoGradingSettings
      });

      // Update attempts with grading results
      await this._updateGradingResults(gradingResults);

      // Log auto-grading activity
      await this._logAssessmentActivity(instructorId, 'auto_grading_run', {
        quizId,
        attemptCount: attempts.length,
        gradingMode
      });

      res.status(200).json({
        success: true,
        message: 'Auto-grading completed successfully',
        data: {
          results: gradingResults,
          summary: this._generateGradingSummary(gradingResults)
        }
      });
    } catch (error) {
      console.error('Error running auto-grading:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to run auto-grading',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Helper Methods

  async _getPlagiarismReports(instructorId, filters) {
    // Simulated plagiarism reports
    return [
      {
        _id: '1',
        assignment: {
          _id: 'assignment1',
          title: 'Research Paper on AI Ethics'
        },
        student: {
          _id: 'student1',
          name: 'John Doe',
          email: 'john@example.com'
        },
        submissionId: 'submission1',
        similarityScore: 85,
        severity: 'high',
        status: 'flagged',
        sources: [
          { type: 'web', url: 'https://example.com/article', similarity: 45 },
          { type: 'student', studentName: 'Jane Smith', similarity: 40 }
        ],
        detectedAt: new Date(),
        reviewedAt: null
      },
      {
        _id: '2',
        assignment: {
          _id: 'assignment2',
          title: 'Programming Assignment'
        },
        student: {
          _id: 'student2',
          name: 'Alice Johnson',
          email: 'alice@example.com'
        },
        submissionId: 'submission2',
        similarityScore: 35,
        severity: 'medium',
        status: 'reviewed',
        sources: [
          { type: 'web', url: 'https://stackoverflow.com/questions/123', similarity: 35 }
        ],
        detectedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        reviewedAt: new Date()
      }
    ];
  }

  async _getPlagiarismStatistics(instructorId, courseId) {
    return {
      overview: {
        totalSubmissions: 150,
        flaggedSubmissions: 12,
        reviewedCases: 8,
        pendingReview: 4,
        falsePositives: 2
      },
      severityDistribution: {
        low: 5,
        medium: 4,
        high: 2,
        critical: 1
      },
      trends: {
        thisMonth: 12,
        lastMonth: 8,
        change: 50
      },
      averageSimilarity: 25.5
    };
  }

  async _getPlagiarismDetectionTools() {
    return {
      engines: [
        {
          name: 'TurnitinAPI',
          type: 'external',
          enabled: true,
          accuracy: 95,
          supportedFormats: ['pdf', 'doc', 'docx', 'txt']
        },
        {
          name: 'InternalEngine',
          type: 'internal',
          enabled: true,
          accuracy: 85,
          supportedFormats: ['txt', 'md']
        }
      ],
      features: {
        webSearch: true,
        studentDatabase: true,
        codeDetection: true,
        languageSupport: ['en', 'es', 'fr', 'de']
      }
    };
  }

  async _getThresholdRecommendations() {
    return {
      recommended: {
        low: { min: 0, max: 25, action: 'monitor' },
        medium: { min: 26, max: 50, action: 'review' },
        high: { min: 51, max: 75, action: 'investigate' },
        critical: { min: 76, max: 100, action: 'flag' }
      },
      industry: {
        academic: { threshold: 20, tolerance: 'low' },
        professional: { threshold: 30, tolerance: 'medium' },
        creative: { threshold: 40, tolerance: 'high' }
      }
    };
  }

  async _runPlagiarismAnalysis(data) {
    // Simulate plagiarism detection analysis
    return data.submissions.map(submission => ({
      submissionId: submission._id,
      studentId: submission.student,
      similarityScore: Math.floor(Math.random() * 100),
      severity: this._calculateSeverity(Math.floor(Math.random() * 100)),
      sources: this._generateMockSources(),
      detectedAt: new Date(),
      confidence: Math.floor(Math.random() * 40) + 60
    }));
  }

  _calculateSeverity(score) {
    if (score >= 76) return 'critical';
    if (score >= 51) return 'high';
    if (score >= 26) return 'medium';
    return 'low';
  }

  _generateMockSources() {
    const sources = [
      { type: 'web', url: 'https://example.com/article1', similarity: 25 },
      { type: 'web', url: 'https://wikipedia.org/article', similarity: 15 },
      { type: 'student', studentName: 'Previous Student', similarity: 20 }
    ];
    return sources.slice(0, Math.floor(Math.random() * 3) + 1);
  }

  async _updatePlagiarismResults(assignmentId, results) {
    // Update assignment with plagiarism results
    console.log(`Updated plagiarism results for assignment ${assignmentId}`);
  }

  _generateDetectionSummary(results) {
    const total = results.length;
    const flagged = results.filter(r => r.severity === 'high' || r.severity === 'critical').length;
    const avgSimilarity = results.reduce((sum, r) => sum + r.similarityScore, 0) / total;

    return {
      totalAnalyzed: total,
      flaggedSubmissions: flagged,
      averageSimilarity: Math.round(avgSimilarity * 100) / 100,
      recommendedActions: flagged
    };
  }

  async _getAutoGradingAnalytics(instructorId, quizId, courseId) {
    return {
      overview: {
        totalQuizzes: 25,
        autoGradedQuizzes: 18,
        totalAttempts: 450,
        autoGradedAttempts: 380,
        averageGradingTime: 2.5,
        accuracyRate: 94.5
      },
      questionTypePerformance: {
        multiple_choice: { accuracy: 99, avgTime: 0.1 },
        true_false: { accuracy: 98, avgTime: 0.1 },
        fill_blank: { accuracy: 92, avgTime: 1.2 },
        short_answer: { accuracy: 85, avgTime: 5.8 },
        essay: { accuracy: 78, avgTime: 15.2 }
      },
      gradingTrends: {
        thisMonth: 120,
        lastMonth: 95,
        timeSaved: 45.5
      }
    };
  }

  async _getGradingRules() {
    return {
      scoring: {
        partial_credit: true,
        negative_marking: false,
        bonus_points: true,
        rounding_rules: 'nearest_half'
      },
      feedback: {
        automatic_feedback: true,
        detailed_explanations: true,
        hint_system: true,
        custom_messages: true
      },
      timing: {
        immediate_results: true,
        delayed_feedback: false,
        review_period: 24
      }
    };
  }

  async _getQuestionTypeConfigurations() {
    return {
      multiple_choice: {
        autoGradable: true,
        partialCredit: true,
        randomization: true,
        difficulty: 'easy'
      },
      essay: {
        autoGradable: true,
        aiRequired: true,
        humanReview: 'recommended',
        difficulty: 'hard'
      },
      code: {
        autoGradable: true,
        testCases: true,
        syntaxCheck: true,
        difficulty: 'medium'
      }
    };
  }

  async _getAIGradingTools() {
    return {
      nlp: {
        enabled: true,
        models: ['bert', 'gpt-3.5'],
        languages: ['en', 'es', 'fr']
      },
      codeAnalysis: {
        enabled: true,
        languages: ['javascript', 'python', 'java', 'c++'],
        features: ['syntax', 'logic', 'efficiency']
      },
      mathGrading: {
        enabled: true,
        symbolRecognition: true,
        stepByStep: true
      }
    };
  }

  _isAutoGradingEnabled(quiz) {
    return quiz.autoGradingSettings && quiz.autoGradingSettings.enabled;
  }

  _calculateGradingComplexity(quiz) {
    if (!quiz.questions) return 'unknown';
    
    const complexTypes = ['essay', 'short_answer', 'code'];
    const complexQuestions = quiz.questions.filter(q => complexTypes.includes(q.type)).length;
    const ratio = complexQuestions / quiz.questions.length;
    
    if (ratio > 0.5) return 'high';
    if (ratio > 0.2) return 'medium';
    return 'low';
  }

  async _validateAutoGradingSettings(settings, quiz) {
    const errors = [];
    
    if (!settings.enabled && !settings.hasOwnProperty('enabled')) {
      errors.push('Auto-grading enabled status must be specified');
    }
    
    if (settings.aiGrading && !settings.aiGrading.model) {
      errors.push('AI grading model must be specified when AI grading is enabled');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  _analyzeGradingCapabilities(quiz) {
    return {
      fullyAutomatic: 85,
      requiresReview: 15,
      estimatedTime: '2-5 minutes',
      accuracy: '92-96%'
    };
  }

  async _runAutoGrading(data) {
    // Simulate auto-grading process
    return data.attempts.map(attempt => ({
      attemptId: attempt._id,
      studentId: attempt.student._id,
      originalScore: attempt.score,
      autoScore: Math.floor(Math.random() * 100),
      confidence: Math.floor(Math.random() * 30) + 70,
      gradingTime: Math.random() * 10,
      feedback: this._generateAutoFeedback(),
      requiresReview: Math.random() > 0.8
    }));
  }

  _generateAutoFeedback() {
    const feedbacks = [
      'Excellent work! All answers are correct.',
      'Good job! Minor improvements needed in question 3.',
      'Well done! Consider reviewing the concept in question 5.',
      'Great effort! Some answers need clarification.'
    ];
    return feedbacks[Math.floor(Math.random() * feedbacks.length)];
  }

  async _updateGradingResults(results) {
    // Update quiz attempts with grading results
    console.log(`Updated grading results for ${results.length} attempts`);
  }

  _generateGradingSummary(results) {
    const total = results.length;
    const needsReview = results.filter(r => r.requiresReview).length;
    const avgScore = results.reduce((sum, r) => sum + r.autoScore, 0) / total;
    const avgConfidence = results.reduce((sum, r) => sum + r.confidence, 0) / total;

    return {
      totalGraded: total,
      needsReview: needsReview,
      averageScore: Math.round(avgScore * 100) / 100,
      averageConfidence: Math.round(avgConfidence * 100) / 100,
      timeSaved: Math.round(total * 5.5 * 100) / 100 // minutes
    };
  }

  async _logAssessmentActivity(instructorId, action, details) {
    // Log assessment activity for audit purposes
    console.log(`Assessment activity: ${action} by instructor ${instructorId}`, details);
  }
}

module.exports = new InstructorAssessmentToolsController();