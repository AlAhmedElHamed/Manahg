const aiEssayGradingService = require('../services/aiEssayGrading.service');
const QuizAttempt = require('../models/quizAttempt.model');
const Quiz = require('../models/quiz.model');
const Course = require('../models/course.model');

/**
 * AI Essay Grading Controller
 * 
 * Handles AI-powered grading of essay and short answer questions
 */

/**
 * Grade a quiz attempt's essay questions using AI
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.gradeQuizAttemptEssays = async (req, res) => {
  try {
    const { attemptId } = req.params;
    
    // Verify the quiz attempt exists
    const attempt = await QuizAttempt.findById(attemptId)
      .populate('quiz')
      .populate('user');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(attempt.quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to grade this quiz attempt' });
    }
    
    // Grade the essay questions
    const gradingResults = await aiEssayGradingService.gradeQuizAttemptEssays(attemptId);
    
    return res.status(200).json(gradingResults);
  } catch (error) {
    console.error('Error grading quiz attempt essays:', error);
    return res.status(500).json({ message: 'Failed to grade quiz attempt essays' });
  }
};

/**
 * Accept or reject AI grading for a specific question
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.processAIGradingResult = async (req, res) => {
  try {
    const { attemptId, questionId } = req.params;
    const { accept, score, feedback } = req.body;
    
    // Verify the quiz attempt exists
    const attempt = await QuizAttempt.findById(attemptId)
      .populate('quiz');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(attempt.quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to process AI grading results' });
    }
    
    // Process the AI grading result
    const updatedAttempt = await aiEssayGradingService.processAIGradingResult(
      attemptId,
      questionId,
      accept,
      { score, feedback }
    );
    
    return res.status(200).json({
      message: accept ? 'AI grading accepted' : 'AI grading rejected',
      attempt: {
        _id: updatedAttempt._id,
        score: updatedAttempt.score,
        earnedPoints: updatedAttempt.earnedPoints,
        totalPoints: updatedAttempt.totalPoints,
        passed: updatedAttempt.passed
      }
    });
  } catch (error) {
    console.error('Error processing AI grading result:', error);
    return res.status(500).json({ message: 'Failed to process AI grading result' });
  }
};

/**
 * Get AI grading suggestions for an essay answer
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getGradingSuggestions = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { text } = req.body;
    
    if (!text || text.trim() === '') {
      return res.status(400).json({ message: 'Essay text is required' });
    }
    
    // Get the question
    const quiz = await Quiz.findOne({ 'questions._id': questionId });
    
    if (!quiz) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    const question = quiz.questions.find(q => q._id.toString() === questionId);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to get grading suggestions' });
    }
    
    // Get AI grading suggestions
    const suggestions = await aiEssayGradingService.getGradingSuggestions(text, question);
    
    return res.status(200).json(suggestions);
  } catch (error) {
    console.error('Error getting AI grading suggestions:', error);
    return res.status(500).json({ message: 'Failed to get AI grading suggestions' });
  }
};

/**
 * Update AI grading settings for a quiz
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateAIGradingSettings = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { 
      enabled,
      autoGradeEssays,
      autoAcceptGrades,
      confidenceThreshold,
      notifyStudents,
      allowStudentAppeals
    } = req.body;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to update AI grading settings' });
    }
    
    // Update AI grading settings
    quiz.aiGradingSettings = {
      enabled: enabled !== undefined ? enabled : (quiz.aiGradingSettings?.enabled || false),
      autoGradeEssays: autoGradeEssays !== undefined ? autoGradeEssays : (quiz.aiGradingSettings?.autoGradeEssays || false),
      autoAcceptGrades: autoAcceptGrades !== undefined ? autoAcceptGrades : (quiz.aiGradingSettings?.autoAcceptGrades || false),
      confidenceThreshold: confidenceThreshold !== undefined ? confidenceThreshold : (quiz.aiGradingSettings?.confidenceThreshold || 0.8),
      notifyStudents: notifyStudents !== undefined ? notifyStudents : (quiz.aiGradingSettings?.notifyStudents || false),
      allowStudentAppeals: allowStudentAppeals !== undefined ? allowStudentAppeals : (quiz.aiGradingSettings?.allowStudentAppeals || false)
    };
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'AI grading settings updated successfully',
      aiGradingSettings: quiz.aiGradingSettings
    });
  } catch (error) {
    console.error('Error updating AI grading settings:', error);
    return res.status(500).json({ message: 'Failed to update AI grading settings' });
  }
};

/**
 * Submit an appeal for an AI-graded question (student)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.submitAppeal = async (req, res) => {
  try {
    const { attemptId, questionId } = req.params;
    const { appealReason } = req.body;
    
    if (!appealReason || appealReason.trim() === '') {
      return res.status(400).json({ message: 'Appeal reason is required' });
    }
    
    // Find the quiz attempt
    const attempt = await QuizAttempt.findById(attemptId);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Verify the attempt belongs to the current user
    if (attempt.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to appeal this quiz attempt' });
    }
    
    // Find the answer for this question
    const answer = attempt.answers.find(a => a.questionId.toString() === questionId);
    
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found for this question' });
    }
    
    // Check if the question was AI-graded
    if (!answer.gradedBy || !['ai', 'ai_approved'].includes(answer.gradedBy)) {
      return res.status(400).json({ message: 'This question was not graded by AI' });
    }
    
    // Check if appeals are allowed
    const quiz = await Quiz.findById(attempt.quiz);
    
    if (!quiz || !quiz.aiGradingSettings || !quiz.aiGradingSettings.allowStudentAppeals) {
      return res.status(400).json({ message: 'Appeals are not allowed for this quiz' });
    }
    
    // Add appeal to the answer
    answer.appeal = {
      reason: appealReason,
      status: 'pending',
      submittedAt: new Date()
    };
    
    await attempt.save();
    
    return res.status(200).json({
      message: 'Appeal submitted successfully',
      appeal: answer.appeal
    });
  } catch (error) {
    console.error('Error submitting appeal:', error);
    return res.status(500).json({ message: 'Failed to submit appeal' });
  }
};

/**
 * Process a student appeal (instructor)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.processAppeal = async (req, res) => {
  try {
    const { attemptId, questionId } = req.params;
    const { approved, score, feedback, response } = req.body;
    
    // Find the quiz attempt
    const attempt = await QuizAttempt.findById(attemptId)
      .populate('quiz');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(attempt.quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to process appeals' });
    }
    
    // Find the answer for this question
    const answer = attempt.answers.find(a => a.questionId.toString() === questionId);
    
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found for this question' });
    }
    
    // Check if there is a pending appeal
    if (!answer.appeal || answer.appeal.status !== 'pending') {
      return res.status(400).json({ message: 'No pending appeal found for this question' });
    }
    
    // Update the appeal
    answer.appeal.status = approved ? 'approved' : 'rejected';
    answer.appeal.processedAt = new Date();
    answer.appeal.processedBy = req.user._id;
    answer.appeal.response = response || '';
    
    // If approved, update the score and feedback
    if (approved) {
      answer.score = score !== undefined ? score : answer.score;
      answer.feedback = feedback || answer.feedback;
      answer.gradedBy = 'instructor';
      answer.gradedAt = new Date();
    }
    
    await attempt.save();
    
    // If approved, recalculate quiz score
    if (approved) {
      await aiEssayGradingService.recalculateQuizScore(attempt);
    }
    
    return res.status(200).json({
      message: `Appeal ${approved ? 'approved' : 'rejected'} successfully`,
      answer: {
        questionId: answer.questionId,
        score: answer.score,
        appeal: answer.appeal
      }
    });
  } catch (error) {
    console.error('Error processing appeal:', error);
    return res.status(500).json({ message: 'Failed to process appeal' });
  }
};
