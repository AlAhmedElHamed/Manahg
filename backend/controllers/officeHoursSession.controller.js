const { OfficeHoursSession, OfficeHoursSchedule, SessionBooking } = require('../models/officeHours.model');
const User = require('../models/user.model');
const mongoose = require('mongoose');
const moment = require('moment-timezone');

/**
 * Get all sessions for an instructor
 */
exports.getInstructorSessions = async (req, res) => {
  try {
    const instructorId = req.user._id;
    const { 
      scheduleId, 
      status, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    // Build query
    const query = { instructorId };
    
    if (scheduleId) {
      query.scheduleId = scheduleId;
    }
    
    if (status) {
      query.status = status;
    }
    
    // Date filtering
    if (startDate || endDate) {
      query.startTime = {};
      
      if (startDate) {
        query.startTime.$gte = new Date(startDate);
      }
      
      if (endDate) {
        query.startTime.$lte = new Date(endDate);
      }
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get sessions
    const sessions = await OfficeHoursSession.find(query)
      .sort({ startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('scheduleId', 'title courseId')
      .populate({
        path: 'scheduleId',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      });
    
    // Get booking counts for each session
    const sessionIds = sessions.map(session => session._id);
    const bookingCounts = await SessionBooking.aggregate([
      { $match: { sessionId: { $in: sessionIds } } },
      { $group: { _id: '$sessionId', count: { $sum: 1 } } }
    ]);
    
    // Create a map of session ID to booking count
    const bookingCountMap = {};
    bookingCounts.forEach(item => {
      bookingCountMap[item._id] = item.count;
    });
    
    // Add booking count to each session
    const sessionsWithBookingCount = sessions.map(session => {
      const sessionObj = session.toObject();
      sessionObj.bookingCount = bookingCountMap[session._id] || 0;
      return sessionObj;
    });
    
    // Get total count
    const totalCount = await OfficeHoursSession.countDocuments(query);
    
    res.status(200).json({
      sessions: sessionsWithBookingCount,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching instructor sessions:', error);
    res.status(500).json({ message: 'Failed to fetch sessions', error: error.message });
  }
};

/**
 * Get all sessions for a schedule
 */
exports.getScheduleSessions = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const { status, startDate, endDate, page = 1, limit = 10 } = req.query;
    
    // Check if schedule exists
    const schedule = await OfficeHoursSchedule.findById(scheduleId);
    if (!schedule) {
      return res.status(404).json({ message: 'Office hours schedule not found' });
    }
    
    // Build query
    const query = { scheduleId };
    
    if (status) {
      query.status = status;
    }
    
    // Date filtering
    if (startDate || endDate) {
      query.startTime = {};
      
      if (startDate) {
        query.startTime.$gte = new Date(startDate);
      }
      
      if (endDate) {
        query.startTime.$lte = new Date(endDate);
      }
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get sessions
    const sessions = await OfficeHoursSession.find(query)
      .sort({ startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('instructorId', 'firstName lastName email profileImage');
    
    // Get booking counts for each session
    const sessionIds = sessions.map(session => session._id);
    const bookingCounts = await SessionBooking.aggregate([
      { $match: { sessionId: { $in: sessionIds } } },
      { $group: { _id: '$sessionId', count: { $sum: 1 } } }
    ]);
    
    // Create a map of session ID to booking count
    const bookingCountMap = {};
    bookingCounts.forEach(item => {
      bookingCountMap[item._id] = item.count;
    });
    
    // Add booking count to each session
    const sessionsWithBookingCount = sessions.map(session => {
      const sessionObj = session.toObject();
      sessionObj.bookingCount = bookingCountMap[session._id] || 0;
      return sessionObj;
    });
    
    // Get total count
    const totalCount = await OfficeHoursSession.countDocuments(query);
    
    res.status(200).json({
      sessions: sessionsWithBookingCount,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching schedule sessions:', error);
    res.status(500).json({ message: 'Failed to fetch sessions', error: error.message });
  }
};

/**
 * Get a session by ID
 */
exports.getSessionById = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Find session
    const session = await OfficeHoursSession.findById(sessionId)
      .populate('scheduleId', 'title description courseId location isGroupSession maxParticipants sessionDuration')
      .populate('instructorId', 'firstName lastName email profileImage');
    
    if (!session) {
      return res.status(404).json({ message: 'Office hours session not found' });
    }
    
    // Get bookings for this session
    const bookings = await SessionBooking.find({ sessionId })
      .populate('studentId', 'firstName lastName email profileImage');
    
    res.status(200).json({
      session,
      bookings
    });
  } catch (error) {
    console.error('Error fetching office hours session:', error);
    res.status(500).json({ message: 'Failed to fetch office hours session', error: error.message });
  }
};

/**
 * Update a session
 */
exports.updateSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const instructorId = req.user._id;
    const { startTime, endTime, status, notes } = req.body;
    
    // Find session
    const session = await OfficeHoursSession.findOne({ _id: sessionId, instructorId });
    
    if (!session) {
      return res.status(404).json({ message: 'Office hours session not found or you do not have permission to update it' });
    }
    
    // Update fields
    if (startTime) session.startTime = new Date(startTime);
    if (endTime) session.endTime = new Date(endTime);
    if (status) session.status = status;
    if (notes !== undefined) session.notes = notes;
    
    await session.save();
    
    // If session status changed to cancelled, update all bookings
    if (status === 'cancelled' && session.status !== 'cancelled') {
      session.isCancelled = true;
      session.cancellationReason = 'Session cancelled by instructor';
      session.cancelledBy = instructorId;
      session.cancelledAt = new Date();
      
      await session.save();
      
      // Update all bookings for this session
      await SessionBooking.updateMany(
        { sessionId: session._id },
        { 
          status: 'cancelled',
          isCancelled: true,
          cancellationReason: 'Session cancelled by instructor'
        }
      );
      
      // TODO: Send notifications to students
    }
    
    res.status(200).json(session);
  } catch (error) {
    console.error('Error updating office hours session:', error);
    res.status(500).json({ message: 'Failed to update office hours session', error: error.message });
  }
};

/**
 * Cancel a session
 */
exports.cancelSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const instructorId = req.user._id;
    const { cancellationReason } = req.body;
    
    // Find session
    const session = await OfficeHoursSession.findOne({ _id: sessionId, instructorId });
    
    if (!session) {
      return res.status(404).json({ message: 'Office hours session not found or you do not have permission to cancel it' });
    }
    
    // Check if session is already cancelled
    if (session.status === 'cancelled' || session.isCancelled) {
      return res.status(400).json({ message: 'Session is already cancelled' });
    }
    
    // Update session
    session.status = 'cancelled';
    session.isCancelled = true;
    session.cancellationReason = cancellationReason || 'Session cancelled by instructor';
    session.cancelledBy = instructorId;
    session.cancelledAt = new Date();
    
    await session.save();
    
    // Update all bookings for this session
    await SessionBooking.updateMany(
      { sessionId: session._id },
      { 
        status: 'cancelled',
        isCancelled: true,
        cancellationReason: 'Session cancelled by instructor'
      }
    );
    
    // TODO: Send notifications to students
    
    res.status(200).json({ message: 'Session cancelled successfully', session });
  } catch (error) {
    console.error('Error cancelling office hours session:', error);
    res.status(500).json({ message: 'Failed to cancel office hours session', error: error.message });
  }
};

/**
 * Get available sessions for students
 */
exports.getAvailableSessions = async (req, res) => {
  try {
    const { courseId, instructorId, startDate, endDate, page = 1, limit = 10 } = req.query;
    
    // Build query to find schedules
    const scheduleQuery = {};
    
    if (courseId) {
      scheduleQuery.courseId = courseId;
    }
    
    if (instructorId) {
      scheduleQuery.instructorId = instructorId;
    }
    
    scheduleQuery.isActive = true;
    
    // Find active schedules
    const schedules = await OfficeHoursSchedule.find(scheduleQuery);
    const scheduleIds = schedules.map(schedule => schedule._id);
    
    // Build query to find sessions
    const sessionQuery = {
      scheduleId: { $in: scheduleIds },
      status: 'scheduled',
      isCancelled: { $ne: true },
      startTime: { $gt: new Date() }
    };
    
    // Date filtering
    if (startDate) {
      sessionQuery.startTime.$gte = new Date(startDate);
    }
    
    if (endDate) {
      sessionQuery.startTime.$lte = new Date(endDate);
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get sessions
    const sessions = await OfficeHoursSession.find(sessionQuery)
      .sort({ startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('scheduleId', 'title description courseId location isGroupSession maxParticipants sessionDuration')
      .populate('instructorId', 'firstName lastName email profileImage');
    
    // Get booking counts for each session
    const sessionIds = sessions.map(session => session._id);
    const bookingCounts = await SessionBooking.aggregate([
      { $match: { sessionId: { $in: sessionIds } } },
      { $group: { _id: '$sessionId', count: { $sum: 1 } } }
    ]);
    
    // Create a map of session ID to booking count
    const bookingCountMap = {};
    bookingCounts.forEach(item => {
      bookingCountMap[item._id] = item.count;
    });
    
    // Filter out sessions that are fully booked
    const availableSessions = sessions.filter(session => {
      const schedule = session.scheduleId;
      const bookingCount = bookingCountMap[session._id] || 0;
      return bookingCount < schedule.maxParticipants;
    });
    
    // Add availability info to each session
    const sessionsWithAvailability = availableSessions.map(session => {
      const sessionObj = session.toObject();
      const schedule = session.scheduleId;
      const bookingCount = bookingCountMap[session._id] || 0;
      
      sessionObj.bookingCount = bookingCount;
      sessionObj.availableSlots = schedule.maxParticipants - bookingCount;
      
      return sessionObj;
    });
    
    // Get total count
    const totalCount = await OfficeHoursSession.countDocuments(sessionQuery);
    
    res.status(200).json({
      sessions: sessionsWithAvailability,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching available sessions:', error);
    res.status(500).json({ message: 'Failed to fetch available sessions', error: error.message });
  }
};
