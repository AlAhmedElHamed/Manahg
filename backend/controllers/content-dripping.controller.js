const ContentDrippingService = require('../services/content-dripping.service');
const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');
const { validationResult } = require('express-validator');

/**
 * Content Dripping Controller
 * 
 * Handles API requests related to content dripping schedules
 * and content availability.
 */
class ContentDrippingController {
  /**
   * Get the content drip schedule for a course
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with schedule data
   */
  async getSchedule(req, res) {
    try {
      const { courseId } = req.params;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to view this course's schedule
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to view this schedule' });
      }
      
      // Get the schedule
      const schedule = await ContentDrippingService.getSchedule(courseId);
      
      return res.json(schedule || { course: courseId, enabled: false, rules: [] });
    } catch (error) {
      console.error('Error getting drip schedule:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Create or update a content drip schedule
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with the created/updated schedule
   */
  async createOrUpdateSchedule(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      
      const { courseId } = req.params;
      const scheduleData = req.body;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to update this course's schedule
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this schedule' });
      }
      
      // Ensure courseId is set in the schedule data
      scheduleData.course = courseId;
      
      // Create or update the schedule
      const schedule = await ContentDrippingService.createOrUpdateSchedule(scheduleData);
      
      return res.json(schedule);
    } catch (error) {
      console.error('Error creating/updating drip schedule:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Add a drip rule to a course schedule
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with the updated schedule
   */
  async addRule(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      
      const { courseId } = req.params;
      const ruleData = req.body;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to update this course's schedule
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this schedule' });
      }
      
      // Validate content exists
      if (ruleData.contentType === 'module') {
        const module = await Module.findById(ruleData.contentId);
        if (!module || module.course.toString() !== courseId) {
          return res.status(404).json({ message: 'Module not found in this course' });
        }
        
        // Set content name if not provided
        if (!ruleData.contentName) {
          ruleData.contentName = module.title;
        }
      } else if (ruleData.contentType === 'lesson') {
        const lesson = await Lesson.findById(ruleData.contentId);
        if (!lesson) {
          return res.status(404).json({ message: 'Lesson not found' });
        }
        
        // Verify lesson belongs to this course
        const module = await Module.findOne({
          course: courseId,
          lessons: ruleData.contentId
        });
        
        if (!module) {
          return res.status(404).json({ message: 'Lesson not found in this course' });
        }
        
        // Set content name if not provided
        if (!ruleData.contentName) {
          ruleData.contentName = lesson.title;
        }
      }
      
      // Add the rule
      const schedule = await ContentDrippingService.addRule(courseId, ruleData);
      
      return res.json(schedule);
    } catch (error) {
      console.error('Error adding drip rule:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Update a drip rule
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with the updated schedule
   */
  async updateRule(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      
      const { courseId, ruleId } = req.params;
      const ruleData = req.body;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to update this course's schedule
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this schedule' });
      }
      
      // Update the rule
      const schedule = await ContentDrippingService.updateRule(courseId, ruleId, ruleData);
      
      return res.json(schedule);
    } catch (error) {
      console.error('Error updating drip rule:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Delete a drip rule
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with the updated schedule
   */
  async deleteRule(req, res) {
    try {
      const { courseId, ruleId } = req.params;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to update this course's schedule
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this schedule' });
      }
      
      // Delete the rule
      const schedule = await ContentDrippingService.deleteRule(courseId, ruleId);
      
      return res.json(schedule);
    } catch (error) {
      console.error('Error deleting drip rule:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Get available content for a student in a course
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with available content
   */
  async getAvailableContent(req, res) {
    try {
      const { courseId } = req.params;
      const studentId = req.user.id;
      
      // Validate course enrollment
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Get available content
      const availableContent = await ContentDrippingService.getAvailableContent(courseId, studentId);
      
      return res.json(availableContent);
    } catch (error) {
      console.error('Error getting available content:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Check if specific content is available to a student
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with availability status
   */
  async isContentAvailable(req, res) {
    try {
      const { courseId, contentId, contentType } = req.params;
      const studentId = req.user.id;
      
      // Validate content type
      if (!['module', 'lesson'].includes(contentType)) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Validate course enrollment
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check content availability
      const isAvailable = await ContentDrippingService.isContentAvailable(
        courseId, contentId, contentType, studentId
      );
      
      return res.json({ isAvailable });
    } catch (error) {
      console.error('Error checking content availability:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Manually release content to students
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with release results
   */
  async manuallyReleaseContent(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      
      const { courseId } = req.params;
      const { contentType, contentId, studentIds, sendNotification } = req.body;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to update this course's content
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to release content for this course' });
      }
      
      // Validate content exists
      let contentName = '';
      
      if (contentType === 'module') {
        const module = await Module.findById(contentId);
        if (!module || module.course.toString() !== courseId) {
          return res.status(404).json({ message: 'Module not found in this course' });
        }
        contentName = module.title;
      } else if (contentType === 'lesson') {
        const lesson = await Lesson.findById(contentId);
        if (!lesson) {
          return res.status(404).json({ message: 'Lesson not found' });
        }
        
        // Verify lesson belongs to this course
        const module = await Module.findOne({
          course: courseId,
          lessons: contentId
        });
        
        if (!module) {
          return res.status(404).json({ message: 'Lesson not found in this course' });
        }
        contentName = lesson.title;
      } else {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      // Get the schedule
      let schedule = await ContentDrippingService.getSchedule(courseId);
      
      if (!schedule) {
        // Create a basic schedule if none exists
        schedule = await ContentDrippingService.createOrUpdateSchedule({
          course: courseId,
          enabled: true,
          defaultReleaseType: 'enrollment'
        });
      }
      
      // Create a temporary rule for manual release
      const tempRule = {
        contentType,
        contentId,
        contentName,
        releaseType: 'fixed-date',
        releaseDate: new Date(),
        sendNotification: !!sendNotification,
        active: true
      };
      
      // Get students
      const students = await User.find({
        _id: { $in: studentIds },
        'enrollments.course': courseId
      });
      
      // Release content to each student
      const results = {
        total: studentIds.length,
        released: 0,
        notFound: studentIds.length - students.length,
        notifications: 0
      };
      
      for (const student of students) {
        try {
          // Release content
          await ContentDrippingService.releaseContentToStudent(tempRule, student, course, schedule);
          results.released++;
          
          // Send notification if enabled
          if (sendNotification) {
            await ContentDrippingService.sendContentReleaseNotification(tempRule, student, course, schedule);
            results.notifications++;
          }
          
          // Add to drip history
          ContentDrippingService.addToDripHistory(schedule, tempRule, student);
        } catch (error) {
          console.error(`Error releasing content to student ${student._id}:`, error);
        }
      }
      
      await schedule.save();
      
      return res.json(results);
    } catch (error) {
      console.error('Error manually releasing content:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
  
  /**
   * Process content dripping for a specific course
   * 
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Response with processing results
   */
  async processCourseContentDripping(req, res) {
    try {
      const { courseId } = req.params;
      
      // Validate course ownership or permissions
      const course = await Course.findById(courseId);
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user has permission to process this course's dripping
      if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to process dripping for this course' });
      }
      
      // Process dripping
      const results = await ContentDrippingService.processCourseContentDripping(courseId);
      
      return res.json(results);
    } catch (error) {
      console.error('Error processing course content dripping:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

module.exports = new ContentDrippingController();
