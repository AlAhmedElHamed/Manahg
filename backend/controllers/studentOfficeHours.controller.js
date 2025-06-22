const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');

/**
 * Get available office hours for a student
 * @route GET /api/student/support/office-hours
 */
exports.getAvailableOfficeHours = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, instructorId, date, timeSlot } = req.query;
    const studentId = req.user.id;

    // Get student's enrolled courses
    const studentEnrollments = await Enrollment.find({
      studentId: studentId,
      status: 'active'
    }).populate('courseId', 'title instructorId');

    if (studentEnrollments.length === 0) {
      return res.json({
        success: true,
        data: {
          officeHours: [],
          pagination: {
            currentPage: parseInt(page),
            totalPages: 0,
            totalItems: 0,
            itemsPerPage: parseInt(limit)
          },
          studentCourses: []
        }
      });
    }

    const studentCourseIds = studentEnrollments.map(enrollment => enrollment.courseId._id);
    const instructorIds = [...new Set(studentEnrollments.map(enrollment => enrollment.courseId.instructorId))];

    // Build filter for office hours
    const filter = {
      instructorId: { $in: instructorIds },
      isActive: true,
      'officeHours.isAvailable': true
    };

    // Filter by course if specified
    if (courseId) {
      const enrollment = studentEnrollments.find(e => e.courseId._id.toString() === courseId);
      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in the specified course'
        });
      }
      filter.instructorId = enrollment.courseId.instructorId;
    }

    // Filter by instructor if specified
    if (instructorId) {
      if (!instructorIds.some(id => id.toString() === instructorId)) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in courses taught by this instructor'
        });
      }
      filter.instructorId = instructorId;
    }

    // Get available office hours
    const officeHours = await this._getOfficeHoursSlots(filter, {
      date,
      timeSlot,
      page: parseInt(page),
      limit: parseInt(limit)
    });

    // Enhance office hours data
    const enhancedOfficeHours = await Promise.all(
      officeHours.map(async (slot) => {
        const bookingStats = await this._getSlotBookingStats(slot._id);
        const instructorInfo = await this._getInstructorInfo(slot.instructorId);
        
        return {
          ...slot,
          instructor: instructorInfo,
          bookingStats,
          isBookable: this._isSlotBookable(slot),
          timeUntilSlot: this._calculateTimeUntilSlot(slot.dateTime)
        };
      })
    );

    // Get total count
    const total = await this._countOfficeHoursSlots(filter, { date, timeSlot });

    // Get upcoming booked sessions for student
    const upcomingBookings = await this._getUpcomingBookings(studentId);

    res.json({
      success: true,
      data: {
        officeHours: enhancedOfficeHours,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        upcomingBookings,
        studentCourses: studentEnrollments.map(e => ({
          _id: e.courseId._id,
          title: e.courseId.title,
          instructorId: e.courseId.instructorId
        })),
        availableTimeSlots: this._getAvailableTimeSlots()
      }
    });

  } catch (error) {
    console.error('Error fetching available office hours:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available office hours'
    });
  }
};

/**
 * Book an office hours slot
 * @route POST /api/student/support/office-hours/:slotId/book
 */
exports.bookOfficeHours = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { slotId } = req.params;
    const { 
      topic, 
      description, 
      priority = 'medium',
      courseId,
      preparationNotes 
    } = req.body;
    const studentId = req.user.id;

    // Find the office hours slot
    const slot = await this._findOfficeHoursSlot(slotId);
    
    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Office hours slot not found'
      });
    }

    // Check if slot is available
    if (!slot.isAvailable || slot.isBooked) {
      return res.status(400).json({
        success: false,
        message: 'Office hours slot is not available'
      });
    }

    // Check if slot is in the future
    if (new Date(slot.dateTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book past office hours slots'
      });
    }

    // Verify student enrollment with instructor
    const isEnrolled = await this._verifyStudentInstructorRelation(studentId, slot.instructorId, courseId);
    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: 'Not enrolled in courses taught by this instructor'
      });
    }

    // Check for booking conflicts
    const hasConflict = await this._checkBookingConflicts(studentId, slot.dateTime, slot.duration);
    if (hasConflict) {
      return res.status(400).json({
        success: false,
        message: 'You have a conflicting booking at this time'
      });
    }

    // Check booking limits
    const bookingLimitCheck = await this._checkBookingLimits(studentId, slot.instructorId);
    if (!bookingLimitCheck.allowed) {
      return res.status(400).json({
        success: false,
        message: bookingLimitCheck.message
      });
    }

    // Create the booking
    const booking = await this._createOfficeHoursBooking({
      slotId,
      studentId,
      instructorId: slot.instructorId,
      courseId,
      topic,
      description,
      priority,
      preparationNotes,
      dateTime: slot.dateTime,
      duration: slot.duration
    });

    // Update slot availability
    await this._markSlotAsBooked(slotId, booking._id);

    // Send notifications
    await this._sendBookingNotifications(booking, slot);

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'office_hours_booked',
      resourceType: 'OfficeHoursBooking',
      resourceId: booking._id,
      details: {
        slotId,
        instructorId: slot.instructorId,
        courseId,
        topic,
        priority,
        dateTime: slot.dateTime
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Office hours booked successfully',
      data: {
        bookingId: booking._id,
        slotId,
        dateTime: slot.dateTime,
        duration: slot.duration,
        instructor: {
          _id: slot.instructorId,
          name: slot.instructorName
        },
        meetingDetails: {
          location: slot.location || 'Virtual Meeting',
          meetingLink: slot.meetingLink,
          instructions: slot.instructions
        },
        reminderScheduled: true
      }
    });

  } catch (error) {
    console.error('Error booking office hours:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book office hours'
    });
  }
};

/**
 * Get student's office hours bookings
 * @route GET /api/student/support/office-hours/my-bookings
 */
exports.getMyBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, courseId, upcoming } = req.query;
    const studentId = req.user.id;

    // Build filter
    const filter = {
      studentId: studentId
    };

    if (status) {
      filter.status = status;
    }

    if (courseId) {
      filter.courseId = courseId;
    }

    if (upcoming === 'true') {
      filter.dateTime = { $gte: new Date() };
    }

    // Get bookings
    const bookings = await this._getOfficeHoursBookings(filter, page, limit);

    // Get total count
    const total = await this._countOfficeHoursBookings(filter);

    // Get booking statistics
    const stats = await this._getBookingStats(studentId);

    // Get next upcoming booking
    const nextBooking = await this._getNextBooking(studentId);

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        stats,
        nextBooking
      }
    });

  } catch (error) {
    console.error('Error fetching office hours bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch office hours bookings'
    });
  }
};

/**
 * Cancel an office hours booking
 * @route DELETE /api/student/support/office-hours/bookings/:bookingId
 */
exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const studentId = req.user.id;

    // Find the booking
    const booking = await this._findOfficeHoursBooking(bookingId, studentId);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Office hours booking not found'
      });
    }

    // Check if booking can be cancelled
    const cancellationCheck = this._checkCancellationPolicy(booking);
    if (!cancellationCheck.allowed) {
      return res.status(400).json({
        success: false,
        message: cancellationCheck.message
      });
    }

    // Cancel the booking
    await this._cancelOfficeHoursBooking(bookingId);

    // Free up the slot
    await this._freeUpSlot(booking.slotId);

    // Send cancellation notifications
    await this._sendCancellationNotifications(booking);

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'office_hours_cancelled',
      resourceType: 'OfficeHoursBooking',
      resourceId: bookingId,
      details: {
        slotId: booking.slotId,
        instructorId: booking.instructorId,
        originalDateTime: booking.dateTime,
        cancellationReason: 'student_request'
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Office hours booking cancelled successfully',
      data: {
        bookingId,
        refundInfo: cancellationCheck.refundInfo
      }
    });

  } catch (error) {
    console.error('Error cancelling office hours booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel office hours booking'
    });
  }
};

/**
 * Reschedule an office hours booking
 * @route PUT /api/student/support/office-hours/bookings/:bookingId/reschedule
 */
exports.rescheduleBooking = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { bookingId } = req.params;
    const { newSlotId, reason } = req.body;
    const studentId = req.user.id;

    // Find the original booking
    const originalBooking = await this._findOfficeHoursBooking(bookingId, studentId);
    
    if (!originalBooking) {
      return res.status(404).json({
        success: false,
        message: 'Office hours booking not found'
      });
    }

    // Check if booking can be rescheduled
    const rescheduleCheck = this._checkReschedulePolicy(originalBooking);
    if (!rescheduleCheck.allowed) {
      return res.status(400).json({
        success: false,
        message: rescheduleCheck.message
      });
    }

    // Find the new slot
    const newSlot = await this._findOfficeHoursSlot(newSlotId);
    
    if (!newSlot || !newSlot.isAvailable || newSlot.isBooked) {
      return res.status(400).json({
        success: false,
        message: 'New slot is not available'
      });
    }

    // Verify the new slot is with the same instructor
    if (newSlot.instructorId.toString() !== originalBooking.instructorId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Can only reschedule with the same instructor'
      });
    }

    // Check for conflicts with new slot
    const hasConflict = await this._checkBookingConflicts(
      studentId, 
      newSlot.dateTime, 
      newSlot.duration,
      bookingId // Exclude current booking
    );
    
    if (hasConflict) {
      return res.status(400).json({
        success: false,
        message: 'You have a conflicting booking at the new time'
      });
    }

    // Perform the reschedule
    await this._rescheduleOfficeHoursBooking(bookingId, newSlotId, {
      newDateTime: newSlot.dateTime,
      newDuration: newSlot.duration,
      reason
    });

    // Update slot availabilities
    await this._freeUpSlot(originalBooking.slotId);
    await this._markSlotAsBooked(newSlotId, bookingId);

    // Send reschedule notifications
    await this._sendRescheduleNotifications(originalBooking, newSlot, reason);

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'office_hours_rescheduled',
      resourceType: 'OfficeHoursBooking',
      resourceId: bookingId,
      details: {
        originalSlotId: originalBooking.slotId,
        newSlotId,
        originalDateTime: originalBooking.dateTime,
        newDateTime: newSlot.dateTime,
        reason
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Office hours booking rescheduled successfully',
      data: {
        bookingId,
        newDateTime: newSlot.dateTime,
        newDuration: newSlot.duration,
        instructor: {
          _id: newSlot.instructorId,
          name: newSlot.instructorName
        }
      }
    });

  } catch (error) {
    console.error('Error rescheduling office hours booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reschedule office hours booking'
    });
  }
};

/**
 * Get office hours booking history and analytics
 * @route GET /api/student/support/office-hours/analytics
 */
exports.getOfficeHoursAnalytics = async (req, res) => {
  try {
    const { timeframe = '3months' } = req.query;
    const studentId = req.user.id;

    // Get comprehensive analytics
    const analytics = await this._getOfficeHoursAnalytics(studentId, timeframe);
    const trends = await this._getBookingTrends(studentId, timeframe);
    const recommendations = await this._getOfficeHoursRecommendations(studentId);

    res.json({
      success: true,
      data: {
        analytics,
        trends,
        recommendations,
        timeframe
      }
    });

  } catch (error) {
    console.error('Error fetching office hours analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch office hours analytics'
    });
  }
};

// Helper Methods

/**
 * Get office hours slots
 */
exports._getOfficeHoursSlots = async (filter, options) => {
  // Simulated office hours slots
  const baseSlots = [
    {
      _id: 'slot_1',
      instructorId: 'instructor_1',
      instructorName: 'Dr. John Smith',
      dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      duration: 30,
      isAvailable: true,
      isBooked: false,
      location: 'Virtual Meeting',
      meetingLink: 'https://zoom.us/j/123456789',
      maxStudents: 1,
      currentBookings: 0
    },
    {
      _id: 'slot_2',
      instructorId: 'instructor_1',
      instructorName: 'Dr. John Smith',
      dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      duration: 30,
      isAvailable: true,
      isBooked: false,
      location: 'Room 205',
      maxStudents: 1,
      currentBookings: 0
    }
  ];

  // Apply date filter if specified
  let filteredSlots = baseSlots;
  if (options.date) {
    const targetDate = new Date(options.date);
    filteredSlots = baseSlots.filter(slot => {
      const slotDate = new Date(slot.dateTime);
      return slotDate.toDateString() === targetDate.toDateString();
    });
  }

  // Apply pagination
  const startIndex = (options.page - 1) * options.limit;
  return filteredSlots.slice(startIndex, startIndex + options.limit);
};

/**
 * Count office hours slots
 */
exports._countOfficeHoursSlots = async (filter, options) => {
  return 2; // Simulated count
};

/**
 * Get slot booking statistics
 */
exports._getSlotBookingStats = async (slotId) => {
  return {
    totalBookings: 0,
    averageRating: 0,
    popularTopics: []
  };
};

/**
 * Get instructor information
 */
exports._getInstructorInfo = async (instructorId) => {
  return {
    _id: instructorId,
    firstName: 'John',
    lastName: 'Smith',
    title: 'Dr.',
    department: 'Computer Science',
    officeLocation: 'Room 301',
    email: 'john.smith@university.edu',
    rating: 4.8,
    responseTime: '2 hours'
  };
};

/**
 * Check if slot is bookable
 */
exports._isSlotBookable = (slot) => {
  return slot.isAvailable && !slot.isBooked && new Date(slot.dateTime) > new Date();
};

/**
 * Calculate time until slot
 */
exports._calculateTimeUntilSlot = (dateTime) => {
  const now = new Date();
  const slotTime = new Date(dateTime);
  const diffMs = slotTime - now;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
  } else if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
  } else {
    return 'Less than 1 hour';
  }
};

/**
 * Get upcoming bookings for student
 */
exports._getUpcomingBookings = async (studentId) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return [
    {
      _id: 'booking_1',
      dateTime: tomorrow,
      duration: 30,
      instructor: {
        firstName: 'Jane',
        lastName: 'Doe'
      },
      topic: 'Assignment Help',
      status: 'confirmed'
    }
  ];
};

/**
 * Get available time slots
 */
exports._getAvailableTimeSlots = () => {
  return [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];
};

/**
 * Find office hours slot
 */
exports._findOfficeHoursSlot = async (slotId) => {
  // Simulated slot data
  return {
    _id: slotId,
    instructorId: 'instructor_1',
    instructorName: 'Dr. John Smith',
    dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    duration: 30,
    isAvailable: true,
    isBooked: false,
    location: 'Virtual Meeting',
    meetingLink: 'https://zoom.us/j/123456789'
  };
};

/**
 * Verify student-instructor relationship
 */
exports._verifyStudentInstructorRelation = async (studentId, instructorId, courseId) => {
  // Simulated verification - in real implementation, check enrollments
  return true;
};

/**
 * Check booking conflicts
 */
exports._checkBookingConflicts = async (studentId, dateTime, duration, excludeBookingId = null) => {
  // Simulated conflict check
  return false; // No conflicts
};

/**
 * Check booking limits
 */
exports._checkBookingLimits = async (studentId, instructorId) => {
  // Simulated limit check
  return {
    allowed: true,
    message: null,
    currentBookings: 1,
    maxBookings: 3
  };
};

/**
 * Create office hours booking
 */
exports._createOfficeHoursBooking = async (bookingData) => {
  // Simulated booking creation
  return {
    _id: `booking_${Date.now()}`,
    ...bookingData,
    status: 'confirmed',
    createdAt: new Date()
  };
};

/**
 * Mark slot as booked
 */
exports._markSlotAsBooked = async (slotId, bookingId) => {
  // Simulated slot update
  console.log(`Marking slot ${slotId} as booked with booking ${bookingId}`);
};

/**
 * Send booking notifications
 */
exports._sendBookingNotifications = async (booking, slot) => {
  // Simulated notification sending
  console.log(`Sending booking notifications for booking ${booking._id}`);
};

/**
 * Get office hours bookings
 */
exports._getOfficeHoursBookings = async (filter, page, limit) => {
  // Simulated bookings data
  return [
    {
      _id: 'booking_1',
      slotId: 'slot_1',
      instructor: {
        _id: 'instructor_1',
        firstName: 'John',
        lastName: 'Smith'
      },
      course: {
        _id: 'course_1',
        title: 'JavaScript Fundamentals'
      },
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      duration: 30,
      topic: 'Assignment Help',
      status: 'confirmed',
      location: 'Virtual Meeting',
      meetingLink: 'https://zoom.us/j/123456789'
    }
  ];
};

/**
 * Count office hours bookings
 */
exports._countOfficeHoursBookings = async (filter) => {
  return 1; // Simulated count
};

/**
 * Get booking statistics
 */
exports._getBookingStats = async (studentId) => {
  return {
    totalBookings: 5,
    completedBookings: 4,
    upcomingBookings: 1,
    cancelledBookings: 0,
    averageRating: 4.8,
    totalHours: 2.5,
    favoriteInstructors: ['Dr. John Smith', 'Prof. Jane Doe'],
    commonTopics: ['Assignment Help', 'Exam Preparation', 'Project Guidance']
  };
};

/**
 * Get next booking
 */
exports._getNextBooking = async (studentId) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return {
    _id: 'booking_next',
    dateTime: tomorrow,
    duration: 30,
    instructor: {
      firstName: 'John',
      lastName: 'Smith'
    },
    topic: 'Assignment Help',
    location: 'Virtual Meeting'
  };
};

/**
 * Find office hours booking
 */
exports._findOfficeHoursBooking = async (bookingId, studentId) => {
  // Simulated booking data
  return {
    _id: bookingId,
    studentId: studentId,
    slotId: 'slot_1',
    instructorId: 'instructor_1',
    dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    duration: 30,
    status: 'confirmed'
  };
};

/**
 * Check cancellation policy
 */
exports._checkCancellationPolicy = (booking) => {
  const now = new Date();
  const bookingTime = new Date(booking.dateTime);
  const hoursUntilBooking = (bookingTime - now) / (1000 * 60 * 60);
  
  if (hoursUntilBooking < 2) {
    return {
      allowed: false,
      message: 'Cannot cancel bookings less than 2 hours before the scheduled time'
    };
  }
  
  return {
    allowed: true,
    refundInfo: {
      eligible: true,
      amount: 0 // Free service
    }
  };
};

/**
 * Cancel office hours booking
 */
exports._cancelOfficeHoursBooking = async (bookingId) => {
  // Simulated cancellation
  console.log(`Cancelling booking ${bookingId}`);
};

/**
 * Free up slot
 */
exports._freeUpSlot = async (slotId) => {
  // Simulated slot freeing
  console.log(`Freeing up slot ${slotId}`);
};

/**
 * Send cancellation notifications
 */
exports._sendCancellationNotifications = async (booking) => {
  // Simulated notification sending
  console.log(`Sending cancellation notifications for booking ${booking._id}`);
};

/**
 * Check reschedule policy
 */
exports._checkReschedulePolicy = (booking) => {
  const now = new Date();
  const bookingTime = new Date(booking.dateTime);
  const hoursUntilBooking = (bookingTime - now) / (1000 * 60 * 60);
  
  if (hoursUntilBooking < 4) {
    return {
      allowed: false,
      message: 'Cannot reschedule bookings less than 4 hours before the scheduled time'
    };
  }
  
  return {
    allowed: true
  };
};

/**
 * Reschedule office hours booking
 */
exports._rescheduleOfficeHoursBooking = async (bookingId, newSlotId, updateData) => {
  // Simulated rescheduling
  console.log(`Rescheduling booking ${bookingId} to slot ${newSlotId}`);
};

/**
 * Send reschedule notifications
 */
exports._sendRescheduleNotifications = async (originalBooking, newSlot, reason) => {
  // Simulated notification sending
  console.log(`Sending reschedule notifications for booking ${originalBooking._id}`);
};

/**
 * Get office hours analytics
 */
exports._getOfficeHoursAnalytics = async (studentId, timeframe) => {
  return {
    totalBookings: 8,
    completedSessions: 7,
    averageSessionDuration: 28,
    mostActiveInstructor: 'Dr. John Smith',
    mostCommonTopic: 'Assignment Help',
    satisfactionScore: 4.7,
    timeDistribution: {
      morning: 30,
      afternoon: 50,
      evening: 20
    },
    monthlyTrend: [
      { month: 'Jan', bookings: 2 },
      { month: 'Feb', bookings: 3 },
      { month: 'Mar', bookings: 3 }
    ]
  };
};

/**
 * Get booking trends
 */
exports._getBookingTrends = async (studentId, timeframe) => {
  return {
    peakDays: ['Tuesday', 'Thursday'],
    peakTimes: ['10:00 AM', '2:00 PM'],
    seasonalPatterns: {
      examPeriods: 'Increased bookings during exam weeks',
      projectDeadlines: 'Higher demand before project due dates'
    },
    improvementAreas: ['Time management', 'Study strategies']
  };
};

/**
 * Get office hours recommendations
 */
exports._getOfficeHoursRecommendations = async (studentId) => {
  return [
    {
      type: 'schedule_regular',
      title: 'Schedule Regular Check-ins',
      description: 'Consider booking weekly office hours for consistent support',
      priority: 'medium'
    },
    {
      type: 'prepare_questions',
      title: 'Prepare Specific Questions',
      description: 'Come with prepared questions to maximize your office hours time',
      priority: 'high'
    },
    {
      type: 'explore_instructors',
      title: 'Try Different Instructors',
      description: 'Get diverse perspectives by booking with different instructors',
      priority: 'low'
    }
  ];
};