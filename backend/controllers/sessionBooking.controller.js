const { SessionBooking, OfficeHoursSession, OfficeHoursSchedule } = require('../models/officeHours.model');
const User = require('../models/user.model');
const mongoose = require('mongoose');
const moment = require('moment-timezone');

/**
 * Book a session
 */
exports.bookSession = async (req, res) => {
  try {
    const { sessionId, topic, description } = req.body;
    const studentId = req.user._id;
    
    // Validate input
    if (!sessionId || !topic) {
      return res.status(400).json({ message: 'Session ID and topic are required' });
    }
    
    // Check if user exists and is a student
    const user = await User.findById(studentId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Find session
    const session = await OfficeHoursSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    // Check if session is available
    if (session.status !== 'scheduled' || session.isCancelled) {
      return res.status(400).json({ message: 'Session is not available for booking' });
    }
    
    // Check if session is in the future
    if (new Date(session.startTime) < new Date()) {
      return res.status(400).json({ message: 'Cannot book a session that has already started or ended' });
    }
    
    // Find schedule
    const schedule = await OfficeHoursSchedule.findById(session.scheduleId);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    
    // Check if session is already booked by this student
    const existingBooking = await SessionBooking.findOne({ sessionId, studentId });
    if (existingBooking) {
      return res.status(400).json({ message: 'You have already booked this session' });
    }
    
    // Check if session is fully booked
    const bookingCount = await SessionBooking.countDocuments({ sessionId });
    if (bookingCount >= schedule.maxParticipants) {
      return res.status(400).json({ message: 'Session is fully booked' });
    }
    
    // Create booking
    const booking = new SessionBooking({
      sessionId,
      studentId,
      topic,
      description,
      status: 'confirmed'
    });
    
    await booking.save();
    
    // If this is a 1:1 session and it's now booked, update session status
    if (!schedule.isGroupSession || bookingCount + 1 >= schedule.maxParticipants) {
      session.status = 'booked';
      await session.save();
    }
    
    // TODO: Send notification to instructor
    
    res.status(201).json(booking);
  } catch (error) {
    console.error('Error booking session:', error);
    res.status(500).json({ message: 'Failed to book session', error: error.message });
  }
};

/**
 * Get all bookings for a student
 */
exports.getStudentBookings = async (req, res) => {
  try {
    const studentId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = { studentId };
    
    if (status) {
      query.status = status;
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get bookings
    const bookings = await SessionBooking.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate({
        path: 'sessionId',
        populate: [
          {
            path: 'instructorId',
            select: 'firstName lastName email profileImage'
          },
          {
            path: 'scheduleId',
            select: 'title description courseId location'
          }
        ]
      });
    
    // Get total count
    const totalCount = await SessionBooking.countDocuments(query);
    
    res.status(200).json({
      bookings,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching student bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

/**
 * Get all bookings for an instructor
 */
exports.getInstructorBookings = async (req, res) => {
  try {
    const instructorId = req.user._id;
    const { sessionId, status, page = 1, limit = 10 } = req.query;
    
    // Find all sessions for this instructor
    const sessionQuery = { instructorId };
    
    if (sessionId) {
      sessionQuery._id = sessionId;
    }
    
    const sessions = await OfficeHoursSession.find(sessionQuery);
    const sessionIds = sessions.map(session => session._id);
    
    // Build query for bookings
    const bookingQuery = { sessionId: { $in: sessionIds } };
    
    if (status) {
      bookingQuery.status = status;
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get bookings
    const bookings = await SessionBooking.find(bookingQuery)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('studentId', 'firstName lastName email profileImage')
      .populate({
        path: 'sessionId',
        select: 'startTime endTime status',
        populate: {
          path: 'scheduleId',
          select: 'title courseId'
        }
      });
    
    // Get total count
    const totalCount = await SessionBooking.countDocuments(bookingQuery);
    
    res.status(200).json({
      bookings,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching instructor bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

/**
 * Get a booking by ID
 */
exports.getBookingById = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user._id;
    
    // Find booking
    const booking = await SessionBooking.findById(bookingId)
      .populate('studentId', 'firstName lastName email profileImage')
      .populate({
        path: 'sessionId',
        populate: [
          {
            path: 'instructorId',
            select: 'firstName lastName email profileImage'
          },
          {
            path: 'scheduleId',
            select: 'title description courseId location'
          }
        ]
      });
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user is the student or instructor
    const isStudent = booking.studentId._id.toString() === userId.toString();
    const isInstructor = booking.sessionId.instructorId._id.toString() === userId.toString();
    
    if (!isStudent && !isInstructor && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to view this booking' });
    }
    
    res.status(200).json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ message: 'Failed to fetch booking', error: error.message });
  }
};

/**
 * Cancel a booking
 */
exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user._id;
    const { cancellationReason } = req.body;
    
    // Find booking
    const booking = await SessionBooking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if booking is already cancelled
    if (booking.status === 'cancelled' || booking.isCancelled) {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }
    
    // Check if user is the student or instructor
    const isStudent = booking.studentId.toString() === userId.toString();
    const session = await OfficeHoursSession.findById(booking.sessionId);
    const isInstructor = session.instructorId.toString() === userId.toString();
    
    if (!isStudent && !isInstructor && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to cancel this booking' });
    }
    
    // Update booking
    booking.status = 'cancelled';
    booking.isCancelled = true;
    booking.cancellationReason = cancellationReason || `Booking cancelled by ${isStudent ? 'student' : 'instructor'}`;
    booking.cancelledAt = new Date();
    
    await booking.save();
    
    // If this was a 1:1 session, update session status back to scheduled
    const schedule = await OfficeHoursSchedule.findById(session.scheduleId);
    if (!schedule.isGroupSession) {
      session.status = 'scheduled';
      await session.save();
    }
    
    // TODO: Send notification to the other party
    
    res.status(200).json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Failed to cancel booking', error: error.message });
  }
};

/**
 * Provide feedback for a booking
 */
exports.provideFeedback = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user._id;
    const { rating, comments } = req.body;
    
    // Validate input
    if (!rating) {
      return res.status(400).json({ message: 'Rating is required' });
    }
    
    // Find booking
    const booking = await SessionBooking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user is the student
    if (booking.studentId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Only the student can provide feedback for a booking' });
    }
    
    // Check if session is completed
    const session = await OfficeHoursSession.findById(booking.sessionId);
    if (session.status !== 'completed') {
      return res.status(400).json({ message: 'Feedback can only be provided for completed sessions' });
    }
    
    // Update booking
    booking.feedback = { rating, comments };
    booking.feedbackProvided = true;
    booking.feedbackProvidedAt = new Date();
    
    await booking.save();
    
    res.status(200).json({ message: 'Feedback provided successfully', booking });
  } catch (error) {
    console.error('Error providing feedback:', error);
    res.status(500).json({ message: 'Failed to provide feedback', error: error.message });
  }
};
