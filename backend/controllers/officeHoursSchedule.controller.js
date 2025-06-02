const { OfficeHoursSchedule, OfficeHoursSession } = require('../models/officeHours.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
const moment = require('moment-timezone');

/**
 * Create a new office hours schedule
 */
exports.createSchedule = async (req, res) => {
  try {
    const {
      title,
      description,
      courseId,
      location,
      recurrence,
      sessionDuration,
      bufferTime,
      maxParticipants,
      isGroupSession
    } = req.body;
    
    const instructorId = req.user._id;
    
    // Validate input
    if (!title || !recurrence || !recurrence.startDate || !recurrence.startTime || !recurrence.endTime) {
      return res.status(400).json({ message: 'Title, start date, start time, and end time are required' });
    }
    
    // Check if user exists and is an instructor
    const user = await User.findById(instructorId);
    if (!user || user.role !== 'instructor') {
      return res.status(403).json({ message: 'Only instructors can create office hours schedules' });
    }
    
    // If courseId is provided, check if the course exists and user has access
    if (courseId) {
      const course = await Course.findOne({ _id: courseId, instructor: instructorId });
      if (!course) {
        return res.status(404).json({ message: 'Course not found or you do not have permission' });
      }
    }
    
    // Create office hours schedule
    const officeHoursSchedule = new OfficeHoursSchedule({
      instructorId,
      title,
      description,
      courseId,
      location,
      recurrence,
      sessionDuration: sessionDuration || 30,
      bufferTime: bufferTime || 0,
      maxParticipants: maxParticipants || 1,
      isGroupSession: isGroupSession || false
    });
    
    await officeHoursSchedule.save();
    
    // Generate initial sessions based on recurrence
    await generateSessions(officeHoursSchedule);
    
    res.status(201).json(officeHoursSchedule);
  } catch (error) {
    console.error('Error creating office hours schedule:', error);
    res.status(500).json({ message: 'Failed to create office hours schedule', error: error.message });
  }
};

/**
 * Get all office hours schedules for instructor
 */
exports.getInstructorSchedules = async (req, res) => {
  try {
    const instructorId = req.user._id;
    const { courseId, isActive, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = { instructorId };
    
    if (courseId) {
      query.courseId = courseId;
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get schedules
    const schedules = await OfficeHoursSchedule.find(query)
      .sort({ 'recurrence.startDate': -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('courseId', 'title');
    
    // Get total count
    const totalCount = await OfficeHoursSchedule.countDocuments(query);
    
    res.status(200).json({
      schedules,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching office hours schedules:', error);
    res.status(500).json({ message: 'Failed to fetch office hours schedules', error: error.message });
  }
};

/**
 * Get all office hours schedules for a course
 */
exports.getCourseSchedules = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { isActive, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = { courseId };
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get schedules
    const schedules = await OfficeHoursSchedule.find(query)
      .sort({ 'recurrence.startDate': -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('instructorId', 'firstName lastName email profileImage');
    
    // Get total count
    const totalCount = await OfficeHoursSchedule.countDocuments(query);
    
    res.status(200).json({
      schedules,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching course office hours schedules:', error);
    res.status(500).json({ message: 'Failed to fetch course office hours schedules', error: error.message });
  }
};

/**
 * Get a schedule by ID
 */
exports.getScheduleById = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    
    // Find schedule
    const schedule = await OfficeHoursSchedule.findById(scheduleId)
      .populate('instructorId', 'firstName lastName email profileImage')
      .populate('courseId', 'title');
    
    if (!schedule) {
      return res.status(404).json({ message: 'Office hours schedule not found' });
    }
    
    res.status(200).json(schedule);
  } catch (error) {
    console.error('Error fetching office hours schedule:', error);
    res.status(500).json({ message: 'Failed to fetch office hours schedule', error: error.message });
  }
};

/**
 * Update a schedule
 */
exports.updateSchedule = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const instructorId = req.user._id;
    const {
      title,
      description,
      courseId,
      location,
      recurrence,
      sessionDuration,
      bufferTime,
      maxParticipants,
      isGroupSession,
      isActive
    } = req.body;
    
    // Find schedule
    const schedule = await OfficeHoursSchedule.findOne({ _id: scheduleId, instructorId });
    
    if (!schedule) {
      return res.status(404).json({ message: 'Office hours schedule not found or you do not have permission to update it' });
    }
    
    // If courseId is provided, check if the course exists and user has access
    if (courseId && courseId !== schedule.courseId?.toString()) {
      const course = await Course.findOne({ _id: courseId, instructor: instructorId });
      if (!course) {
        return res.status(404).json({ message: 'Course not found or you do not have permission' });
      }
    }
    
    // Update fields
    if (title) schedule.title = title;
    if (description !== undefined) schedule.description = description;
    if (courseId !== undefined) schedule.courseId = courseId || null;
    if (location) schedule.location = { ...schedule.location, ...location };
    if (recurrence) {
      // Check if recurrence pattern has changed
      const recurrenceChanged = 
        schedule.recurrence.type !== recurrence.type ||
        schedule.recurrence.startDate?.toString() !== new Date(recurrence.startDate)?.toString() ||
        schedule.recurrence.endDate?.toString() !== new Date(recurrence.endDate)?.toString() ||
        schedule.recurrence.startTime !== recurrence.startTime ||
        schedule.recurrence.endTime !== recurrence.endTime ||
        JSON.stringify(schedule.recurrence.daysOfWeek) !== JSON.stringify(recurrence.daysOfWeek);
      
      schedule.recurrence = { ...schedule.recurrence, ...recurrence };
      
      // If recurrence pattern has changed, regenerate future sessions
      if (recurrenceChanged) {
        // Delete future sessions
        await OfficeHoursSession.deleteMany({
          scheduleId: schedule._id,
          startTime: { $gt: new Date() }
        });
        
        // Regenerate sessions
        await generateSessions(schedule);
      }
    }
    if (sessionDuration !== undefined) schedule.sessionDuration = sessionDuration;
    if (bufferTime !== undefined) schedule.bufferTime = bufferTime;
    if (maxParticipants !== undefined) schedule.maxParticipants = maxParticipants;
    if (isGroupSession !== undefined) schedule.isGroupSession = isGroupSession;
    if (isActive !== undefined) schedule.isActive = isActive;
    
    await schedule.save();
    
    res.status(200).json(schedule);
  } catch (error) {
    console.error('Error updating office hours schedule:', error);
    res.status(500).json({ message: 'Failed to update office hours schedule', error: error.message });
  }
};

/**
 * Delete a schedule
 */
exports.deleteSchedule = async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const instructorId = req.user._id;
    
    // Find and delete schedule
    const result = await OfficeHoursSchedule.findOneAndDelete({ _id: scheduleId, instructorId });
    
    if (!result) {
      return res.status(404).json({ message: 'Office hours schedule not found or you do not have permission to delete it' });
    }
    
    // Delete all associated sessions
    await OfficeHoursSession.deleteMany({ scheduleId });
    
    res.status(200).json({ message: 'Office hours schedule deleted successfully' });
  } catch (error) {
    console.error('Error deleting office hours schedule:', error);
    res.status(500).json({ message: 'Failed to delete office hours schedule', error: error.message });
  }
};

/**
 * Generate sessions based on recurrence pattern
 */
const generateSessions = async (schedule) => {
  try {
    const { _id, instructorId, recurrence, sessionDuration } = schedule;
    
    // Parse dates and times
    const startDate = moment(recurrence.startDate).tz(recurrence.timeZone || 'UTC');
    const endDate = recurrence.endDate ? moment(recurrence.endDate).tz(recurrence.timeZone || 'UTC') : moment().add(3, 'months').tz(recurrence.timeZone || 'UTC');
    
    // Parse start and end times
    const [startHour, startMinute] = recurrence.startTime.split(':').map(Number);
    const [endHour, endMinute] = recurrence.endTime.split(':').map(Number);
    
    // Generate dates based on recurrence type
    const dates = [];
    let currentDate = startDate.clone();
    
    while (currentDate.isSameOrBefore(endDate)) {
      // Check if the current day is in the selected days of week
      if (recurrence.daysOfWeek && recurrence.daysOfWeek.length > 0) {
        if (recurrence.daysOfWeek.includes(currentDate.day())) {
          dates.push(currentDate.clone());
        }
      } else {
        // If no specific days are selected, include all days
        dates.push(currentDate.clone());
      }
      
      // Increment date based on recurrence type
      switch (recurrence.type) {
        case 'one-time':
          // For one-time, we only add the start date
          currentDate = endDate.clone().add(1, 'day');
          break;
        case 'weekly':
          currentDate.add(1, 'day');
          break;
        case 'biweekly':
          if (dates.length > 0 && dates.length % 7 === 0) {
            currentDate.add(7, 'days');
          } else {
            currentDate.add(1, 'day');
          }
          break;
        case 'monthly':
          if (dates.length > 0 && currentDate.date() === startDate.date()) {
            currentDate.add(1, 'month').date(startDate.date());
          } else {
            currentDate.add(1, 'day');
          }
          break;
        default:
          currentDate.add(1, 'day');
      }
    }
    
    // Create sessions for each date
    const sessions = [];
    
    for (const date of dates) {
      // Set start and end times
      const sessionStart = date.clone().hour(startHour).minute(startMinute).second(0);
      const sessionEnd = date.clone().hour(endHour).minute(endMinute).second(0);
      
      // Skip dates in the past
      if (sessionStart.isBefore(moment())) {
        continue;
      }
      
      // Create session
      const session = new OfficeHoursSession({
        scheduleId: _id,
        instructorId,
        startTime: sessionStart.toDate(),
        endTime: sessionEnd.toDate(),
        status: 'scheduled'
      });
      
      sessions.push(session);
    }
    
    // Save all sessions
    if (sessions.length > 0) {
      await OfficeHoursSession.insertMany(sessions);
    }
    
    return sessions;
  } catch (error) {
    console.error('Error generating sessions:', error);
    throw error;
  }
};
