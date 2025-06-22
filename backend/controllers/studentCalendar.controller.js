const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const OfficeHours = require('../models/officeHours.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Student Calendar Controller
 * Handles calendar events, study schedules, deadlines, and time management
 */
class StudentCalendarController {

  // ==================== CALENDAR EVENTS ====================

  /**
   * Get calendar events
   * @route GET /api/student/calendar/events
   * @desc Get calendar events for student
   * @access Private (Student)
   */
  async getCalendarEvents(req, res) {
    try {
      const userId = req.user.id;
      const { 
        startDate, 
        endDate, 
        type = 'all',
        courseId,
        view = 'month' // month, week, day
      } = req.query;

      // Parse dates
      const start = startDate ? new Date(startDate) : new Date();
      const end = endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      // Get user's enrolled courses
      const enrollments = await Enrollment.find({ userId, status: 'active' })
        .populate('courseId', 'title instructor startDate endDate')
        .lean();

      // Get calendar events from multiple sources
      const events = [];

      // 1. Course-related events
      if (type === 'all' || type === 'course') {
        const courseEvents = await this._getCourseEvents(userId, enrollments, start, end, courseId);
        events.push(...courseEvents);
      }

      // 2. Assignment deadlines
      if (type === 'all' || type === 'assignment') {
        const assignmentEvents = await this._getAssignmentDeadlines(userId, enrollments, start, end, courseId);
        events.push(...assignmentEvents);
      }

      // 3. Quiz deadlines
      if (type === 'all' || type === 'quiz') {
        const quizEvents = await this._getQuizDeadlines(userId, enrollments, start, end, courseId);
        events.push(...quizEvents);
      }

      // 4. Office hours
      if (type === 'all' || type === 'office-hours') {
        const officeHoursEvents = await this._getOfficeHoursEvents(userId, enrollments, start, end, courseId);
        events.push(...officeHoursEvents);
      }

      // 5. Personal study sessions
      if (type === 'all' || type === 'study-session') {
        const studySessionEvents = await this._getStudySessionEvents(userId, start, end, courseId);
        events.push(...studySessionEvents);
      }

      // 6. Study group meetings
      if (type === 'all' || type === 'study-group') {
        const studyGroupEvents = await this._getStudyGroupEvents(userId, start, end, courseId);
        events.push(...studyGroupEvents);
      }

      // Sort events by date
      events.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

      // Calculate statistics
      const stats = {
        totalEvents: events.length,
        upcomingDeadlines: events.filter(e => 
          e.type === 'assignment' || e.type === 'quiz' && 
          new Date(e.startDate) > new Date() &&
          new Date(e.startDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        ).length,
        todayEvents: events.filter(e => {
          const eventDate = new Date(e.startDate);
          const today = new Date();
          return eventDate.toDateString() === today.toDateString();
        }).length,
        thisWeekEvents: events.filter(e => {
          const eventDate = new Date(e.startDate);
          const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          return eventDate >= new Date() && eventDate <= weekFromNow;
        }).length
      };

      res.status(200).json({
        success: true,
        data: {
          events,
          statistics: stats,
          dateRange: {
            start: start.toISOString(),
            end: end.toISOString()
          },
          view
        }
      });

    } catch (error) {
      console.error('Error getting calendar events:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving calendar events',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create study session
   * @route POST /api/student/calendar/study-sessions
   * @desc Create a personal study session
   * @access Private (Student)
   */
  async createStudySession(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { 
        title, 
        description, 
        courseId, 
        startDate, 
        endDate, 
        location,
        type = 'personal', // personal, group, review
        goals = [],
        resources = [],
        reminders = []
      } = req.body;

      // Validate dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (start >= end) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }

      if (start < new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Study session cannot be scheduled in the past'
        });
      }

      // Check for conflicts
      const conflicts = await this._checkScheduleConflicts(userId, start, end);
      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Schedule conflict detected',
          conflicts
        });
      }

      // Create study session
      const studySession = {
        id: new mongoose.Types.ObjectId(),
        userId,
        title,
        description,
        courseId,
        startDate: start,
        endDate: end,
        location,
        type,
        goals,
        resources,
        reminders,
        status: 'scheduled',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'study_session_created',
        resourceType: 'study_session',
        resourceId: studySession.id,
        details: { title, courseId, startDate, endDate },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Study session created successfully',
        data: studySession
      });

    } catch (error) {
      console.error('Error creating study session:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating study session',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update study session
   * @route PUT /api/student/calendar/study-sessions/:sessionId
   * @desc Update a study session
   * @access Private (Student)
   */
  async updateStudySession(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { sessionId } = req.params;
      const updateData = req.body;

      // Get existing study session (simulated)
      const existingSession = await this._getStudySessionById(sessionId, userId);
      if (!existingSession) {
        return res.status(404).json({
          success: false,
          message: 'Study session not found'
        });
      }

      // Validate dates if provided
      if (updateData.startDate || updateData.endDate) {
        const start = new Date(updateData.startDate || existingSession.startDate);
        const end = new Date(updateData.endDate || existingSession.endDate);
        
        if (start >= end) {
          return res.status(400).json({
            success: false,
            message: 'End date must be after start date'
          });
        }

        // Check for conflicts (excluding current session)
        const conflicts = await this._checkScheduleConflicts(userId, start, end, sessionId);
        if (conflicts.length > 0) {
          return res.status(409).json({
            success: false,
            message: 'Schedule conflict detected',
            conflicts
          });
        }
      }

      // Update study session
      const updatedSession = {
        ...existingSession,
        ...updateData,
        updatedAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'study_session_updated',
        resourceType: 'study_session',
        resourceId: sessionId,
        details: { changes: Object.keys(updateData) },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Study session updated successfully',
        data: updatedSession
      });

    } catch (error) {
      console.error('Error updating study session:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating study session',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Delete study session
   * @route DELETE /api/student/calendar/study-sessions/:sessionId
   * @desc Delete a study session
   * @access Private (Student)
   */
  async deleteStudySession(req, res) {
    try {
      const userId = req.user.id;
      const { sessionId } = req.params;

      // Get existing study session (simulated)
      const existingSession = await this._getStudySessionById(sessionId, userId);
      if (!existingSession) {
        return res.status(404).json({
          success: false,
          message: 'Study session not found'
        });
      }

      // Log the action
      await AuditLog.create({
        userId,
        action: 'study_session_deleted',
        resourceType: 'study_session',
        resourceId: sessionId,
        details: { title: existingSession.title },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Study session deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting study session:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting study session',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get upcoming deadlines
   * @route GET /api/student/calendar/deadlines
   * @desc Get upcoming assignment and quiz deadlines
   * @access Private (Student)
   */
  async getUpcomingDeadlines(req, res) {
    try {
      const userId = req.user.id;
      const { days = 7, courseId, type = 'all' } = req.query;
      
      const endDate = new Date(Date.now() + parseInt(days) * 24 * 60 * 60 * 1000);
      const startDate = new Date();

      // Get user's enrolled courses
      const enrollments = await Enrollment.find({ userId, status: 'active' })
        .populate('courseId', 'title instructor')
        .lean();

      const deadlines = [];

      // Get assignment deadlines
      if (type === 'all' || type === 'assignment') {
        const assignmentDeadlines = await this._getAssignmentDeadlines(userId, enrollments, startDate, endDate, courseId);
        deadlines.push(...assignmentDeadlines);
      }

      // Get quiz deadlines
      if (type === 'all' || type === 'quiz') {
        const quizDeadlines = await this._getQuizDeadlines(userId, enrollments, startDate, endDate, courseId);
        deadlines.push(...quizDeadlines);
      }

      // Sort by urgency (closest deadline first)
      deadlines.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

      // Categorize deadlines by urgency
      const now = new Date();
      const categorized = {
        overdue: deadlines.filter(d => new Date(d.dueDate) < now),
        today: deadlines.filter(d => {
          const dueDate = new Date(d.dueDate);
          return dueDate.toDateString() === now.toDateString();
        }),
        thisWeek: deadlines.filter(d => {
          const dueDate = new Date(d.dueDate);
          const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          return dueDate > now && dueDate <= weekFromNow;
        }),
        later: deadlines.filter(d => {
          const dueDate = new Date(d.dueDate);
          const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          return dueDate > weekFromNow;
        })
      };

      res.status(200).json({
        success: true,
        data: {
          deadlines,
          categorized,
          summary: {
            total: deadlines.length,
            overdue: categorized.overdue.length,
            today: categorized.today.length,
            thisWeek: categorized.thisWeek.length,
            later: categorized.later.length
          }
        }
      });

    } catch (error) {
      console.error('Error getting upcoming deadlines:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving upcoming deadlines',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get study schedule
   * @route GET /api/student/calendar/study-schedule
   * @desc Get personalized study schedule recommendations
   * @access Private (Student)
   */
  async getStudySchedule(req, res) {
    try {
      const userId = req.user.id;
      const { startDate, endDate, includeRecommendations = true } = req.query;

      const start = startDate ? new Date(startDate) : new Date();
      const end = endDate ? new Date(endDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 2 weeks

      // Get user's study sessions
      const studySessions = await this._getStudySessionEvents(userId, start, end);

      // Get upcoming deadlines
      const deadlines = await this._getUpcomingDeadlinesForSchedule(userId, start, end);

      // Generate study recommendations if requested
      let recommendations = [];
      if (includeRecommendations === 'true') {
        recommendations = await this._generateStudyRecommendations(userId, deadlines, studySessions, start, end);
      }

      // Calculate study statistics
      const stats = {
        totalStudyHours: studySessions.reduce((total, session) => {
          const duration = (new Date(session.endDate) - new Date(session.startDate)) / (1000 * 60 * 60);
          return total + duration;
        }, 0),
        scheduledSessions: studySessions.length,
        upcomingDeadlines: deadlines.length,
        recommendedSessions: recommendations.length
      };

      res.status(200).json({
        success: true,
        data: {
          studySessions,
          deadlines,
          recommendations,
          statistics: stats,
          dateRange: {
            start: start.toISOString(),
            end: end.toISOString()
          }
        }
      });

    } catch (error) {
      console.error('Error getting study schedule:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving study schedule',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Get course events (simulated)
   */
  async _getCourseEvents(userId, enrollments, startDate, endDate, courseId) {
    const events = [];
    
    for (const enrollment of enrollments) {
      if (courseId && enrollment.courseId._id.toString() !== courseId) continue;
      
      // Simulate course events
      events.push({
        id: new mongoose.Types.ObjectId(),
        type: 'course',
        title: `${enrollment.courseId.title} - Class`,
        description: 'Regular class session',
        startDate: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        courseId: enrollment.courseId._id,
        courseName: enrollment.courseId.title,
        instructor: enrollment.courseId.instructor,
        location: 'Online',
        isRecurring: true,
        color: '#3498db'
      });
    }
    
    return events;
  }

  /**
   * Get assignment deadlines (simulated)
   */
  async _getAssignmentDeadlines(userId, enrollments, startDate, endDate, courseId) {
    const deadlines = [];
    
    for (const enrollment of enrollments) {
      if (courseId && enrollment.courseId._id.toString() !== courseId) continue;
      
      // Simulate assignment deadlines
      deadlines.push({
        id: new mongoose.Types.ObjectId(),
        type: 'assignment',
        title: 'Project Submission',
        description: 'Final project submission deadline',
        dueDate: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000),
        courseId: enrollment.courseId._id,
        courseName: enrollment.courseId.title,
        status: 'pending',
        priority: 'high',
        estimatedHours: 8,
        color: '#e74c3c'
      });
    }
    
    return deadlines;
  }

  /**
   * Get quiz deadlines (simulated)
   */
  async _getQuizDeadlines(userId, enrollments, startDate, endDate, courseId) {
    const deadlines = [];
    
    for (const enrollment of enrollments) {
      if (courseId && enrollment.courseId._id.toString() !== courseId) continue;
      
      // Simulate quiz deadlines
      deadlines.push({
        id: new mongoose.Types.ObjectId(),
        type: 'quiz',
        title: 'Chapter 5 Quiz',
        description: 'Quiz on advanced concepts',
        dueDate: new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000),
        courseId: enrollment.courseId._id,
        courseName: enrollment.courseId.title,
        status: 'pending',
        priority: 'medium',
        estimatedHours: 1,
        color: '#f39c12'
      });
    }
    
    return deadlines;
  }

  /**
   * Get office hours events
   */
  async _getOfficeHoursEvents(userId, enrollments, startDate, endDate, courseId) {
    const events = [];
    
    // Get office hours from database
    const filter = {
      startDate: { $gte: startDate },
      endDate: { $lte: endDate }
    };
    
    if (courseId) {
      filter.courseId = courseId;
    } else {
      const courseIds = enrollments.map(e => e.courseId._id);
      filter.courseId = { $in: courseIds };
    }
    
    const officeHours = await OfficeHours.find(filter)
      .populate('instructorId', 'firstName lastName')
      .populate('courseId', 'title')
      .lean();
    
    for (const oh of officeHours) {
      events.push({
        id: oh._id,
        type: 'office-hours',
        title: `Office Hours - ${oh.courseId.title}`,
        description: oh.description,
        startDate: oh.startDate,
        endDate: oh.endDate,
        courseId: oh.courseId._id,
        courseName: oh.courseId.title,
        instructor: `${oh.instructorId.firstName} ${oh.instructorId.lastName}`,
        location: oh.location,
        color: '#9b59b6'
      });
    }
    
    return events;
  }

  /**
   * Get study session events (simulated)
   */
  async _getStudySessionEvents(userId, startDate, endDate, courseId) {
    // Simulate study sessions
    const sessions = [
      {
        id: new mongoose.Types.ObjectId(),
        type: 'study-session',
        title: 'React Hooks Study Session',
        description: 'Deep dive into React hooks',
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        courseId: new mongoose.Types.ObjectId(),
        courseName: 'React Development',
        location: 'Home',
        goals: ['Understand useEffect', 'Practice custom hooks'],
        color: '#27ae60'
      }
    ];
    
    return sessions.filter(s => 
      new Date(s.startDate) >= startDate && 
      new Date(s.endDate) <= endDate &&
      (!courseId || s.courseId.toString() === courseId)
    );
  }

  /**
   * Get study group events (simulated)
   */
  async _getStudyGroupEvents(userId, startDate, endDate, courseId) {
    // Simulate study group meetings
    return [
      {
        id: new mongoose.Types.ObjectId(),
        type: 'study-group',
        title: 'JavaScript Study Group',
        description: 'Weekly JavaScript study group meeting',
        startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000),
        courseId: new mongoose.Types.ObjectId(),
        courseName: 'JavaScript Fundamentals',
        location: 'Online',
        participants: 5,
        color: '#34495e'
      }
    ];
  }

  /**
   * Check schedule conflicts (simulated)
   */
  async _checkScheduleConflicts(userId, startDate, endDate, excludeSessionId = null) {
    // Simulate conflict checking
    return []; // No conflicts for now
  }

  /**
   * Get study session by ID (simulated)
   */
  async _getStudySessionById(sessionId, userId) {
    // Simulate getting study session
    return {
      id: sessionId,
      userId,
      title: 'Sample Study Session',
      startDate: new Date(),
      endDate: new Date(Date.now() + 2 * 60 * 60 * 1000)
    };
  }

  /**
   * Get upcoming deadlines for schedule (simulated)
   */
  async _getUpcomingDeadlinesForSchedule(userId, startDate, endDate) {
    // Simulate getting deadlines
    return [
      {
        id: new mongoose.Types.ObjectId(),
        type: 'assignment',
        title: 'Final Project',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        estimatedHours: 10,
        priority: 'high'
      }
    ];
  }

  /**
   * Generate study recommendations (simulated)
   */
  async _generateStudyRecommendations(userId, deadlines, studySessions, startDate, endDate) {
    // Simulate study recommendations
    return [
      {
        id: new mongoose.Types.ObjectId(),
        type: 'recommendation',
        title: 'Recommended Study Time for Final Project',
        description: 'Based on your deadline, we recommend 2 hours of study time',
        suggestedDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        duration: 2,
        priority: 'high',
        reason: 'Upcoming deadline in 5 days'
      }
    ];
  }
}

module.exports = new StudentCalendarController();