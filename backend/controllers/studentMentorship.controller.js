const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');

/**
 * Get available mentors for a student
 * @route GET /api/student/community/mentorship
 */
exports.getAvailableMentors = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, expertise, availability, rating } = req.query;
    const studentId = req.user.id;

    // Build filter for mentors
    const filter = {
      role: { $in: ['instructor', 'mentor'] },
      isActive: true,
      'mentorProfile.isAvailable': true
    };

    // Get student's enrolled courses for context
    const studentEnrollments = await Enrollment.find({
      studentId: studentId,
      status: 'active'
    }).populate('courseId', 'title');

    const studentCourseIds = studentEnrollments.map(enrollment => enrollment.courseId._id);

    // Filter by course if specified
    if (courseId) {
      filter['mentorProfile.courses'] = courseId;
    } else {
      // Show mentors for student's enrolled courses
      filter['mentorProfile.courses'] = { $in: studentCourseIds };
    }

    // Filter by expertise if specified
    if (expertise) {
      filter['mentorProfile.expertise'] = { $in: [expertise] };
    }

    // Filter by availability if specified
    if (availability) {
      filter['mentorProfile.availability'] = { $in: [availability] };
    }

    // Filter by minimum rating if specified
    if (rating) {
      filter['mentorProfile.rating'] = { $gte: parseFloat(rating) };
    }

    // Get available mentors
    const mentors = await User.find(filter)
      .select('firstName lastName email mentorProfile avatar bio')
      .sort({ 'mentorProfile.rating': -1, 'mentorProfile.totalSessions': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Enhance mentor data with additional information
    const enhancedMentors = await Promise.all(
      mentors.map(async (mentor) => {
        const mentorshipStats = await this._getMentorStats(mentor._id);
        const upcomingSessions = await this._getUpcomingSessions(mentor._id);
        
        return {
          ...mentor,
          stats: mentorshipStats,
          nextAvailableSlot: upcomingSessions.nextAvailable,
          isRecommended: this._isRecommendedMentor(mentor, studentCourseIds)
        };
      })
    );

    // Get total count
    const total = await User.countDocuments(filter);

    // Get mentorship recommendations
    const recommendations = await this._getMentorshipRecommendations(studentId, studentCourseIds);

    res.json({
      success: true,
      data: {
        mentors: enhancedMentors,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        recommendations,
        studentCourses: studentEnrollments.map(e => ({
          _id: e.courseId._id,
          title: e.courseId.title
        }))
      }
    });

  } catch (error) {
    console.error('Error fetching available mentors:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available mentors'
    });
  }
};

/**
 * Request mentorship from a mentor
 * @route POST /api/student/community/mentorship/:mentorId/request
 */
exports.requestMentorship = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { mentorId } = req.params;
    const { 
      courseId, 
      message, 
      goals, 
      preferredSchedule, 
      sessionType = 'one-time',
      duration = 60 
    } = req.body;
    const studentId = req.user.id;

    // Find the mentor
    const mentor = await User.findOne({
      _id: mentorId,
      role: { $in: ['instructor', 'mentor'] },
      isActive: true,
      'mentorProfile.isAvailable': true
    });

    if (!mentor) {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found or not available'
      });
    }

    // Check if student is enrolled in the course (if courseId provided)
    if (courseId) {
      const enrollment = await Enrollment.findOne({
        studentId: studentId,
        courseId: courseId,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in the specified course'
        });
      }
    }

    // Check for existing pending requests
    const existingRequest = await this._findExistingRequest(studentId, mentorId);
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request with this mentor'
      });
    }

    // Create mentorship request
    const mentorshipRequest = await this._createMentorshipRequest({
      studentId,
      mentorId,
      courseId,
      message,
      goals,
      preferredSchedule,
      sessionType,
      duration
    });

    // Send notification to mentor (simulated)
    await this._notifyMentor(mentor, mentorshipRequest);

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'mentorship_requested',
      resourceType: 'MentorshipRequest',
      resourceId: mentorshipRequest._id,
      details: {
        mentorId,
        courseId,
        sessionType,
        duration
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Mentorship request sent successfully',
      data: {
        requestId: mentorshipRequest._id,
        status: mentorshipRequest.status,
        mentor: {
          _id: mentor._id,
          firstName: mentor.firstName,
          lastName: mentor.lastName
        },
        estimatedResponseTime: '24-48 hours'
      }
    });

  } catch (error) {
    console.error('Error requesting mentorship:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request mentorship'
    });
  }
};

/**
 * Get student's mentorship requests and sessions
 * @route GET /api/student/community/mentorship/my-sessions
 */
exports.getMySessions = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const studentId = req.user.id;

    // Build filter
    const filter = {
      studentId: studentId
    };

    if (status) {
      filter.status = status;
    }

    if (type) {
      filter.sessionType = type;
    }

    // Get mentorship sessions
    const sessions = await this._getMentorshipSessions(filter, page, limit);

    // Get total count
    const total = await this._countMentorshipSessions(filter);

    // Get session statistics
    const stats = await this._getSessionStats(studentId);

    // Get upcoming sessions
    const upcomingSessions = await this._getUpcomingStudentSessions(studentId);

    res.json({
      success: true,
      data: {
        sessions,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        stats,
        upcomingSessions
      }
    });

  } catch (error) {
    console.error('Error fetching mentorship sessions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch mentorship sessions'
    });
  }
};

/**
 * Cancel a mentorship request
 * @route DELETE /api/student/community/mentorship/requests/:requestId
 */
exports.cancelMentorshipRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const studentId = req.user.id;

    // Find the mentorship request
    const request = await this._findMentorshipRequest(requestId, studentId);
    
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Mentorship request not found'
      });
    }

    // Check if request can be cancelled
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending requests can be cancelled'
      });
    }

    // Cancel the request
    await this._cancelMentorshipRequest(requestId);

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'mentorship_request_cancelled',
      resourceType: 'MentorshipRequest',
      resourceId: requestId,
      details: {
        mentorId: request.mentorId,
        originalStatus: request.status
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Mentorship request cancelled successfully'
    });

  } catch (error) {
    console.error('Error cancelling mentorship request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel mentorship request'
    });
  }
};

/**
 * Rate and review a completed mentorship session
 * @route POST /api/student/community/mentorship/sessions/:sessionId/review
 */
exports.reviewMentorshipSession = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { sessionId } = req.params;
    const { rating, review, tags } = req.body;
    const studentId = req.user.id;

    // Find the session
    const session = await this._findMentorshipSession(sessionId, studentId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Mentorship session not found'
      });
    }

    // Check if session is completed
    if (session.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Only completed sessions can be reviewed'
      });
    }

    // Check if already reviewed
    if (session.studentReview) {
      return res.status(400).json({
        success: false,
        message: 'Session already reviewed'
      });
    }

    // Add review to session
    await this._addSessionReview(sessionId, {
      rating,
      review,
      tags,
      reviewedAt: new Date()
    });

    // Update mentor's overall rating
    await this._updateMentorRating(session.mentorId, rating);

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'mentorship_session_reviewed',
      resourceType: 'MentorshipSession',
      resourceId: sessionId,
      details: {
        mentorId: session.mentorId,
        rating,
        tags
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Session review submitted successfully',
      data: {
        sessionId,
        rating,
        reviewedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Error reviewing mentorship session:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to review mentorship session'
    });
  }
};

/**
 * Get mentorship program statistics and progress
 * @route GET /api/student/community/mentorship/progress
 */
exports.getMentorshipProgress = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get comprehensive mentorship data
    const progress = await this._getMentorshipProgress(studentId);
    const achievements = await this._getMentorshipAchievements(studentId);
    const recommendations = await this._getProgressRecommendations(studentId);

    res.json({
      success: true,
      data: {
        progress,
        achievements,
        recommendations,
        nextMilestones: this._getNextMilestones(progress)
      }
    });

  } catch (error) {
    console.error('Error fetching mentorship progress:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch mentorship progress'
    });
  }
};

// Helper Methods

/**
 * Get mentor statistics
 */
exports._getMentorStats = async (mentorId) => {
  // Simulated mentor stats - in real implementation, query actual data
  return {
    totalSessions: Math.floor(Math.random() * 100) + 20,
    averageRating: (Math.random() * 2 + 3).toFixed(1), // 3.0 - 5.0
    responseTime: Math.floor(Math.random() * 24) + 1, // 1-24 hours
    completionRate: Math.floor(Math.random() * 20) + 80, // 80-100%
    specializations: ['Career Guidance', 'Technical Skills', 'Academic Support'],
    languages: ['English', 'Spanish'],
    yearsOfExperience: Math.floor(Math.random() * 10) + 3
  };
};

/**
 * Get upcoming sessions for a mentor
 */
exports._getUpcomingSessions = async (mentorId) => {
  // Simulated upcoming sessions
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  
  return {
    nextAvailable: nextWeek,
    availableSlots: [
      { date: nextWeek, time: '10:00 AM' },
      { date: nextWeek, time: '2:00 PM' },
      { date: nextWeek, time: '4:00 PM' }
    ]
  };
};

/**
 * Check if mentor is recommended for student
 */
exports._isRecommendedMentor = (mentor, studentCourseIds) => {
  // Simple recommendation logic - mentor teaches student's courses
  if (!mentor.mentorProfile || !mentor.mentorProfile.courses) {
    return false;
  }
  
  return mentor.mentorProfile.courses.some(courseId => 
    studentCourseIds.some(studentCourseId => 
      studentCourseId.toString() === courseId.toString()
    )
  );
};

/**
 * Get mentorship recommendations
 */
exports._getMentorshipRecommendations = async (studentId, courseIds) => {
  return {
    suggestedMentors: [],
    recommendedTopics: ['Time Management', 'Study Strategies', 'Career Planning'],
    upcomingEvents: [
      {
        title: 'Group Mentorship Session: Study Skills',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        type: 'group_session'
      }
    ]
  };
};

/**
 * Find existing mentorship request
 */
exports._findExistingRequest = async (studentId, mentorId) => {
  // Simulated check - in real implementation, query database
  return null; // No existing request
};

/**
 * Create mentorship request
 */
exports._createMentorshipRequest = async (requestData) => {
  // Simulated request creation
  return {
    _id: `req_${Date.now()}`,
    ...requestData,
    status: 'pending',
    createdAt: new Date()
  };
};

/**
 * Notify mentor about new request
 */
exports._notifyMentor = async (mentor, request) => {
  // Simulated notification - in real implementation, send email/push notification
  console.log(`Notifying mentor ${mentor.email} about new mentorship request`);
};

/**
 * Get mentorship sessions
 */
exports._getMentorshipSessions = async (filter, page, limit) => {
  // Simulated sessions data
  return [
    {
      _id: 'session_1',
      mentorId: {
        _id: 'mentor_1',
        firstName: 'John',
        lastName: 'Doe'
      },
      courseId: {
        _id: 'course_1',
        title: 'JavaScript Fundamentals'
      },
      status: 'completed',
      sessionType: 'one-time',
      scheduledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      duration: 60,
      topic: 'Debugging Techniques',
      studentReview: {
        rating: 5,
        review: 'Very helpful session!'
      }
    }
  ];
};

/**
 * Count mentorship sessions
 */
exports._countMentorshipSessions = async (filter) => {
  return 1; // Simulated count
};

/**
 * Get session statistics
 */
exports._getSessionStats = async (studentId) => {
  return {
    totalSessions: 5,
    completedSessions: 4,
    upcomingSessions: 1,
    averageRating: 4.8,
    totalHours: 20,
    favoriteTopics: ['Debugging', 'Career Advice', 'Project Planning']
  };
};

/**
 * Get upcoming student sessions
 */
exports._getUpcomingStudentSessions = async (studentId) => {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 3);
  
  return [
    {
      _id: 'session_upcoming',
      mentorId: {
        firstName: 'Jane',
        lastName: 'Smith'
      },
      scheduledAt: nextWeek,
      topic: 'React Best Practices',
      duration: 60
    }
  ];
};

/**
 * Find mentorship request
 */
exports._findMentorshipRequest = async (requestId, studentId) => {
  // Simulated request data
  return {
    _id: requestId,
    studentId: studentId,
    mentorId: 'mentor_1',
    status: 'pending'
  };
};

/**
 * Cancel mentorship request
 */
exports._cancelMentorshipRequest = async (requestId) => {
  // Simulated cancellation
  console.log(`Cancelling mentorship request ${requestId}`);
};

/**
 * Find mentorship session
 */
exports._findMentorshipSession = async (sessionId, studentId) => {
  // Simulated session data
  return {
    _id: sessionId,
    studentId: studentId,
    mentorId: 'mentor_1',
    status: 'completed',
    studentReview: null
  };
};

/**
 * Add session review
 */
exports._addSessionReview = async (sessionId, reviewData) => {
  // Simulated review addition
  console.log(`Adding review to session ${sessionId}:`, reviewData);
};

/**
 * Update mentor rating
 */
exports._updateMentorRating = async (mentorId, newRating) => {
  // Simulated rating update
  console.log(`Updating mentor ${mentorId} rating with ${newRating}`);
};

/**
 * Get mentorship progress
 */
exports._getMentorshipProgress = async (studentId) => {
  return {
    totalSessions: 5,
    hoursCompleted: 20,
    skillsImproved: ['JavaScript', 'Problem Solving', 'Communication'],
    goalsAchieved: 3,
    goalsInProgress: 2,
    mentorshipLevel: 'Intermediate',
    progressPercentage: 65
  };
};

/**
 * Get mentorship achievements
 */
exports._getMentorshipAchievements = async (studentId) => {
  return [
    {
      title: 'First Session Complete',
      description: 'Completed your first mentorship session',
      earnedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      icon: 'first-session'
    },
    {
      title: 'Consistent Learner',
      description: 'Attended 5 mentorship sessions',
      earnedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      icon: 'consistent-learner'
    }
  ];
};

/**
 * Get progress recommendations
 */
exports._getProgressRecommendations = async (studentId) => {
  return [
    {
      type: 'schedule_session',
      title: 'Schedule Your Next Session',
      description: 'Book a follow-up session to maintain momentum',
      priority: 'high'
    },
    {
      type: 'explore_topics',
      title: 'Explore New Topics',
      description: 'Consider mentorship in areas like career planning or advanced technical skills',
      priority: 'medium'
    }
  ];
};

/**
 * Get next milestones
 */
exports._getNextMilestones = (progress) => {
  return [
    {
      title: 'Complete 10 Sessions',
      description: 'Reach the Advanced mentorship level',
      progress: (progress.totalSessions / 10) * 100,
      target: 10
    },
    {
      title: 'Master 5 Skills',
      description: 'Demonstrate proficiency in 5 different skill areas',
      progress: (progress.skillsImproved.length / 5) * 100,
      target: 5
    }
  ];
};