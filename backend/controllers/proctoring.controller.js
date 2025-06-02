const QuizAttempt = require('../models/quizAttempt.model');
const Quiz = require('../models/quiz.model');
const User = require('../models/user.model');
const ProctoringSession = require('../models/proctoringSession.model');
const ProctoringEvent = require('../models/proctoringEvent.model');

/**
 * Proctoring Controller
 * 
 * Handles proctoring and anti-cheating features for quizzes
 */

/**
 * Start a proctoring session for a quiz attempt
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.startProctoringSession = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { browserInfo, screenResolution, deviceType } = req.body;
    
    // Verify the quiz attempt exists and belongs to the current user
    const attempt = await QuizAttempt.findById(attemptId)
      .populate('quiz')
      .populate('user');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    if (attempt.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to access this quiz attempt' });
    }
    
    // Check if proctoring is enabled for this quiz
    if (!attempt.quiz.proctoring || !attempt.quiz.proctoring.enabled) {
      return res.status(400).json({ message: 'Proctoring is not enabled for this quiz' });
    }
    
    // Check if a proctoring session already exists
    const existingSession = await ProctoringSession.findOne({ attemptId });
    
    if (existingSession) {
      return res.status(400).json({ message: 'A proctoring session already exists for this attempt' });
    }
    
    // Create a new proctoring session
    const session = new ProctoringSession({
      attemptId,
      userId: req.user._id,
      quizId: attempt.quiz._id,
      startTime: new Date(),
      browserInfo,
      screenResolution,
      deviceType,
      ipAddress: req.ip,
      status: 'active',
      settings: attempt.quiz.proctoring
    });
    
    await session.save();
    
    // Update the quiz attempt with the proctoring session
    attempt.proctoringSessionId = session._id;
    await attempt.save();
    
    return res.status(201).json({
      message: 'Proctoring session started successfully',
      session: {
        _id: session._id,
        startTime: session.startTime,
        settings: session.settings
      }
    });
  } catch (error) {
    console.error('Error starting proctoring session:', error);
    return res.status(500).json({ message: 'Failed to start proctoring session' });
  }
};

/**
 * Log a proctoring event during a quiz attempt
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.logProctoringEvent = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { 
      eventType, 
      timestamp, 
      details,
      severity
    } = req.body;
    
    // Verify the proctoring session exists and belongs to the current user
    const session = await ProctoringSession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Proctoring session not found' });
    }
    
    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to access this proctoring session' });
    }
    
    // Create a new proctoring event
    const event = new ProctoringEvent({
      sessionId,
      eventType,
      timestamp: timestamp || new Date(),
      details,
      severity: severity || 'info'
    });
    
    await event.save();
    
    // If this is a high-severity event, update the session's suspiciousActivityCount
    if (severity === 'high') {
      session.suspiciousActivityCount = (session.suspiciousActivityCount || 0) + 1;
      
      // If suspicious activity count exceeds the threshold, flag the session
      if (session.suspiciousActivityCount >= session.settings.suspiciousActivityThreshold) {
        session.flagged = true;
        session.flagReason = 'Exceeded suspicious activity threshold';
      }
      
      await session.save();
    }
    
    return res.status(201).json({
      message: 'Proctoring event logged successfully',
      event: {
        _id: event._id,
        eventType,
        timestamp: event.timestamp,
        severity
      }
    });
  } catch (error) {
    console.error('Error logging proctoring event:', error);
    return res.status(500).json({ message: 'Failed to log proctoring event' });
  }
};

/**
 * End a proctoring session for a quiz attempt
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.endProctoringSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Verify the proctoring session exists and belongs to the current user
    const session = await ProctoringSession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Proctoring session not found' });
    }
    
    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to access this proctoring session' });
    }
    
    // Update the session
    session.endTime = new Date();
    session.status = 'completed';
    session.duration = (session.endTime - session.startTime) / 1000; // Duration in seconds
    
    await session.save();
    
    return res.status(200).json({
      message: 'Proctoring session ended successfully',
      session: {
        _id: session._id,
        startTime: session.startTime,
        endTime: session.endTime,
        duration: session.duration,
        flagged: session.flagged,
        flagReason: session.flagReason
      }
    });
  } catch (error) {
    console.error('Error ending proctoring session:', error);
    return res.status(500).json({ message: 'Failed to end proctoring session' });
  }
};

/**
 * Get proctoring session details (instructor only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getProctoringSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Verify the user is an instructor
    if (!req.user.roles.includes('instructor') && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to access proctoring sessions' });
    }
    
    // Get the proctoring session with events
    const session = await ProctoringSession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Proctoring session not found' });
    }
    
    // Get the quiz attempt to verify instructor access
    const attempt = await QuizAttempt.findById(session.attemptId)
      .populate('quiz');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Verify the instructor has access to this quiz
    if (attempt.quiz.instructor.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to access this proctoring session' });
    }
    
    // Get all events for this session
    const events = await ProctoringEvent.find({ sessionId })
      .sort({ timestamp: 1 });
    
    // Get user info
    const user = await User.findById(session.userId, 'firstName lastName email');
    
    return res.status(200).json({
      session: {
        ...session.toObject(),
        events,
        user
      }
    });
  } catch (error) {
    console.error('Error getting proctoring session:', error);
    return res.status(500).json({ message: 'Failed to get proctoring session' });
  }
};

/**
 * Get all proctoring sessions for a quiz (instructor only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getQuizProctoringSessions = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Verify the user is an instructor
    if (!req.user.roles.includes('instructor') && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to access proctoring sessions' });
    }
    
    // Verify the quiz exists and the instructor has access
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    if (quiz.instructor.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to access this quiz' });
    }
    
    // Get all proctoring sessions for this quiz
    const sessions = await ProctoringSession.find({ quizId })
      .sort({ startTime: -1 });
    
    // Get user info for each session
    const sessionData = await Promise.all(sessions.map(async (session) => {
      const user = await User.findById(session.userId, 'firstName lastName email');
      
      // Get high severity events count
      const highSeverityCount = await ProctoringEvent.countDocuments({ 
        sessionId: session._id,
        severity: 'high'
      });
      
      return {
        ...session.toObject(),
        user,
        highSeverityEventCount: highSeverityCount
      };
    }));
    
    return res.status(200).json({
      sessions: sessionData
    });
  } catch (error) {
    console.error('Error getting quiz proctoring sessions:', error);
    return res.status(500).json({ message: 'Failed to get quiz proctoring sessions' });
  }
};

/**
 * Flag a proctoring session for review (instructor only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.flagProctoringSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { flagReason } = req.body;
    
    // Verify the user is an instructor
    if (!req.user.roles.includes('instructor') && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to flag proctoring sessions' });
    }
    
    // Get the proctoring session
    const session = await ProctoringSession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Proctoring session not found' });
    }
    
    // Get the quiz attempt to verify instructor access
    const attempt = await QuizAttempt.findById(session.attemptId)
      .populate('quiz');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Verify the instructor has access to this quiz
    if (attempt.quiz.instructor.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to flag this proctoring session' });
    }
    
    // Update the session
    session.flagged = true;
    session.flagReason = flagReason || 'Manually flagged by instructor';
    session.flaggedBy = req.user._id;
    session.flaggedAt = new Date();
    
    await session.save();
    
    return res.status(200).json({
      message: 'Proctoring session flagged successfully',
      session: {
        _id: session._id,
        flagged: session.flagged,
        flagReason: session.flagReason,
        flaggedAt: session.flaggedAt
      }
    });
  } catch (error) {
    console.error('Error flagging proctoring session:', error);
    return res.status(500).json({ message: 'Failed to flag proctoring session' });
  }
};

/**
 * Update quiz proctoring settings (instructor only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateQuizProctoringSettings = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { 
      enabled,
      webcamRequired,
      screenSharingRequired,
      browserLockdownRequired,
      suspiciousActivityThreshold,
      aiProctoringEnabled,
      manualReviewRequired
    } = req.body;
    
    // Verify the user is an instructor
    if (!req.user.roles.includes('instructor') && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to update quiz proctoring settings' });
    }
    
    // Verify the quiz exists and the instructor has access
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    if (quiz.instructor.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to update this quiz' });
    }
    
    // Update the quiz proctoring settings
    quiz.proctoring = {
      enabled: enabled !== undefined ? enabled : (quiz.proctoring?.enabled || false),
      webcamRequired: webcamRequired !== undefined ? webcamRequired : (quiz.proctoring?.webcamRequired || false),
      screenSharingRequired: screenSharingRequired !== undefined ? screenSharingRequired : (quiz.proctoring?.screenSharingRequired || false),
      browserLockdownRequired: browserLockdownRequired !== undefined ? browserLockdownRequired : (quiz.proctoring?.browserLockdownRequired || false),
      suspiciousActivityThreshold: suspiciousActivityThreshold !== undefined ? suspiciousActivityThreshold : (quiz.proctoring?.suspiciousActivityThreshold || 3),
      aiProctoringEnabled: aiProctoringEnabled !== undefined ? aiProctoringEnabled : (quiz.proctoring?.aiProctoringEnabled || false),
      manualReviewRequired: manualReviewRequired !== undefined ? manualReviewRequired : (quiz.proctoring?.manualReviewRequired || false)
    };
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Quiz proctoring settings updated successfully',
      proctoring: quiz.proctoring
    });
  } catch (error) {
    console.error('Error updating quiz proctoring settings:', error);
    return res.status(500).json({ message: 'Failed to update quiz proctoring settings' });
  }
};
