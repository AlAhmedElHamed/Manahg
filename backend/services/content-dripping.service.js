const ContentDripSchedule = require('../models/content-drip-schedule.model');
const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');
const StudentProgress = require('../models/student-progress.model');
const User = require('../models/user.model');
const NotificationService = require('./notification.service');

/**
 * Content Dripping Service
 * 
 * Handles the scheduling and release of course content based on flexible criteria
 * including time-based, sequential, and completion-based dripping.
 */
class ContentDrippingService {
  /**
   * Create or update a content drip schedule for a course
   * 
   * @param {Object} scheduleData - The drip schedule data
   * @returns {Promise<Object>} The created or updated schedule
   */
  async createOrUpdateSchedule(scheduleData) {
    try {
      // Check if a schedule already exists for this course
      let schedule = await ContentDripSchedule.findOne({ course: scheduleData.course });
      
      if (schedule) {
        // Update existing schedule
        Object.assign(schedule, scheduleData);
        await schedule.save();
      } else {
        // Create new schedule
        schedule = new ContentDripSchedule(scheduleData);
        await schedule.save();
      }
      
      return schedule;
    } catch (error) {
      console.error('Error creating/updating drip schedule:', error);
      throw error;
    }
  }
  
  /**
   * Get the content drip schedule for a course
   * 
   * @param {string} courseId - The course ID
   * @returns {Promise<Object>} The drip schedule
   */
  async getSchedule(courseId) {
    try {
      const schedule = await ContentDripSchedule.findOne({ course: courseId });
      return schedule || null;
    } catch (error) {
      console.error('Error getting drip schedule:', error);
      throw error;
    }
  }
  
  /**
   * Add a drip rule to a course schedule
   * 
   * @param {string} courseId - The course ID
   * @param {Object} rule - The drip rule to add
   * @returns {Promise<Object>} The updated schedule
   */
  async addRule(courseId, rule) {
    try {
      let schedule = await ContentDripSchedule.findOne({ course: courseId });
      
      if (!schedule) {
        // Create a new schedule if one doesn't exist
        schedule = new ContentDripSchedule({
          course: courseId,
          enabled: true,
          rules: [rule]
        });
      } else {
        // Add the rule to the existing schedule
        schedule.rules.push(rule);
      }
      
      await schedule.save();
      return schedule;
    } catch (error) {
      console.error('Error adding drip rule:', error);
      throw error;
    }
  }
  
  /**
   * Update a drip rule
   * 
   * @param {string} courseId - The course ID
   * @param {string} ruleId - The rule ID
   * @param {Object} updatedRule - The updated rule data
   * @returns {Promise<Object>} The updated schedule
   */
  async updateRule(courseId, ruleId, updatedRule) {
    try {
      const schedule = await ContentDripSchedule.findOne({ course: courseId });
      
      if (!schedule) {
        throw new Error('Schedule not found');
      }
      
      // Find the rule index
      const ruleIndex = schedule.rules.findIndex(rule => rule._id.toString() === ruleId);
      
      if (ruleIndex === -1) {
        throw new Error('Rule not found');
      }
      
      // Update the rule
      schedule.rules[ruleIndex] = {
        ...schedule.rules[ruleIndex].toObject(),
        ...updatedRule
      };
      
      await schedule.save();
      return schedule;
    } catch (error) {
      console.error('Error updating drip rule:', error);
      throw error;
    }
  }
  
  /**
   * Delete a drip rule
   * 
   * @param {string} courseId - The course ID
   * @param {string} ruleId - The rule ID
   * @returns {Promise<Object>} The updated schedule
   */
  async deleteRule(courseId, ruleId) {
    try {
      const schedule = await ContentDripSchedule.findOne({ course: courseId });
      
      if (!schedule) {
        throw new Error('Schedule not found');
      }
      
      // Filter out the rule to delete
      schedule.rules = schedule.rules.filter(rule => rule._id.toString() !== ruleId);
      
      await schedule.save();
      return schedule;
    } catch (error) {
      console.error('Error deleting drip rule:', error);
      throw error;
    }
  }
  
  /**
   * Process content dripping for all courses
   * This would typically be run by a scheduled job
   * 
   * @returns {Promise<Object>} Results of the dripping process
   */
  async processAllContentDripping() {
    try {
      const results = {
        processed: 0,
        released: 0,
        errors: 0
      };
      
      // Get all enabled drip schedules
      const schedules = await ContentDripSchedule.find({ enabled: true });
      
      // Process each schedule
      for (const schedule of schedules) {
        try {
          const courseResult = await this.processCourseContentDripping(schedule.course);
          results.processed++;
          results.released += courseResult.released;
        } catch (error) {
          console.error(`Error processing dripping for course ${schedule.course}:`, error);
          results.errors++;
        }
      }
      
      return results;
    } catch (error) {
      console.error('Error processing all content dripping:', error);
      throw error;
    }
  }
  
  /**
   * Process content dripping for a specific course
   * 
   * @param {string} courseId - The course ID
   * @returns {Promise<Object>} Results of the dripping process for this course
   */
  async processCourseContentDripping(courseId) {
    try {
      const results = {
        courseId,
        released: 0,
        notifications: 0
      };
      
      // Get the course schedule
      const schedule = await ContentDripSchedule.findOne({ course: courseId });
      
      if (!schedule || !schedule.enabled) {
        return results;
      }
      
      // Get the course details
      const course = await Course.findById(courseId);
      
      if (!course) {
        throw new Error('Course not found');
      }
      
      // Get all students enrolled in the course
      const enrolledStudents = await User.find({
        'enrollments.course': courseId
      });
      
      // Process each rule
      for (const rule of schedule.rules) {
        if (!rule.active) continue;
        
        // Process the rule for each student
        for (const student of enrolledStudents) {
          const shouldRelease = await this.shouldReleaseContent(rule, student, course, schedule);
          
          if (shouldRelease) {
            // Release the content to the student
            await this.releaseContentToStudent(rule, student, course, schedule);
            results.released++;
            
            // Send notification if enabled
            if (rule.sendNotification) {
              await this.sendContentReleaseNotification(rule, student, course, schedule);
              results.notifications++;
            }
            
            // Add to drip history
            this.addToDripHistory(schedule, rule, student);
          }
        }
      }
      
      await schedule.save();
      return results;
    } catch (error) {
      console.error(`Error processing dripping for course ${courseId}:`, error);
      throw error;
    }
  }
  
  /**
   * Determine if content should be released to a student based on the rule
   * 
   * @param {Object} rule - The drip rule
   * @param {Object} student - The student user
   * @param {Object} course - The course
   * @param {Object} schedule - The drip schedule
   * @returns {Promise<boolean>} Whether the content should be released
   */
  async shouldReleaseContent(rule, student, course, schedule) {
    try {
      // Get the student's enrollment in this course
      const enrollment = student.enrollments.find(
        e => e.course.toString() === course._id.toString()
      );
      
      if (!enrollment) {
        return false;
      }
      
      // Get student progress
      const progress = await StudentProgress.findOne({
        student: student._id,
        course: course._id
      });
      
      // Check if content is already available to the student
      if (progress) {
        if (rule.contentType === 'module') {
          if (progress.availableModules.includes(rule.contentId)) {
            return false; // Already available
          }
        } else if (rule.contentType === 'lesson') {
          if (progress.availableLessons.includes(rule.contentId)) {
            return false; // Already available
          }
        }
      }
      
      // Check based on release type
      switch (rule.releaseType) {
        case 'enrollment':
          return this.checkEnrollmentBasedRelease(rule, enrollment);
          
        case 'fixed-date':
          return this.checkFixedDateRelease(rule);
          
        case 'sequential':
          return this.checkSequentialRelease(rule, enrollment, progress);
          
        case 'day-of-week':
          return this.checkDayOfWeekRelease(rule);
          
        case 'completion':
          return this.checkCompletionBasedRelease(rule, progress);
          
        default:
          return false;
      }
    } catch (error) {
      console.error('Error checking if content should be released:', error);
      return false;
    }
  }
  
  /**
   * Check if content should be released based on enrollment date
   * 
   * @param {Object} rule - The drip rule
   * @param {Object} enrollment - The student's enrollment
   * @returns {boolean} Whether the content should be released
   */
  checkEnrollmentBasedRelease(rule, enrollment) {
    const enrollmentDate = new Date(enrollment.enrolledAt);
    const now = new Date();
    
    // Calculate days since enrollment
    const daysSinceEnrollment = Math.floor(
      (now - enrollmentDate) / (1000 * 60 * 60 * 24)
    );
    
    // Check if enough days have passed
    return daysSinceEnrollment >= (rule.daysAfter || 0);
  }
  
  /**
   * Check if content should be released based on fixed date
   * 
   * @param {Object} rule - The drip rule
   * @returns {boolean} Whether the content should be released
   */
  checkFixedDateRelease(rule) {
    if (!rule.releaseDate) {
      return false;
    }
    
    const releaseDate = new Date(rule.releaseDate);
    const now = new Date();
    
    // Check if release date has passed
    return now >= releaseDate;
  }
  
  /**
   * Check if content should be released based on sequential order
   * 
   * @param {Object} rule - The drip rule
   * @param {Object} enrollment - The student's enrollment
   * @param {Object} progress - The student's progress
   * @returns {Promise<boolean>} Whether the content should be released
   */
  async checkSequentialRelease(rule, enrollment, progress) {
    if (!rule.previousContent || !rule.previousContent.contentId) {
      // If no previous content specified, use enrollment date
      return this.checkEnrollmentBasedRelease(rule, enrollment);
    }
    
    // Check if previous content is completed or available
    if (rule.previousContent.contentType === 'module') {
      // Check if previous module is completed
      const moduleCompleted = progress?.completedModules.includes(rule.previousContent.contentId);
      
      if (!moduleCompleted) {
        return false;
      }
      
      // Get completion date of previous module
      const moduleProgress = progress?.moduleProgress.find(
        mp => mp.module.toString() === rule.previousContent.contentId.toString()
      );
      
      if (!moduleProgress || !moduleProgress.completedAt) {
        return false;
      }
      
      const completionDate = new Date(moduleProgress.completedAt);
      const now = new Date();
      
      // Calculate days since completion
      const daysSinceCompletion = Math.floor(
        (now - completionDate) / (1000 * 60 * 60 * 24)
      );
      
      // Check if enough days have passed
      return daysSinceCompletion >= (rule.daysAfter || 0);
    } else if (rule.previousContent.contentType === 'lesson') {
      // Check if previous lesson is completed
      const lessonCompleted = progress?.completedLessons.includes(rule.previousContent.contentId);
      
      if (!lessonCompleted) {
        return false;
      }
      
      // Get completion date of previous lesson
      const lessonProgress = progress?.lessonProgress.find(
        lp => lp.lesson.toString() === rule.previousContent.contentId.toString()
      );
      
      if (!lessonProgress || !lessonProgress.completedAt) {
        return false;
      }
      
      const completionDate = new Date(lessonProgress.completedAt);
      const now = new Date();
      
      // Calculate days since completion
      const daysSinceCompletion = Math.floor(
        (now - completionDate) / (1000 * 60 * 60 * 24)
      );
      
      // Check if enough days have passed
      return daysSinceCompletion >= (rule.daysAfter || 0);
    }
    
    return false;
  }
  
  /**
   * Check if content should be released based on day of week
   * 
   * @param {Object} rule - The drip rule
   * @returns {boolean} Whether the content should be released
   */
  checkDayOfWeekRelease(rule) {
    if (rule.dayOfWeek === undefined || rule.dayOfWeek === null) {
      return false;
    }
    
    const now = new Date();
    const currentDayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Check if today is the specified day of week
    return currentDayOfWeek === rule.dayOfWeek;
  }
  
  /**
   * Check if content should be released based on completion of other content
   * 
   * @param {Object} rule - The drip rule
   * @param {Object} progress - The student's progress
   * @returns {Promise<boolean>} Whether the content should be released
   */
  async checkCompletionBasedRelease(rule, progress) {
    if (!rule.requiredCompletion || !rule.requiredCompletion.contentId) {
      return false;
    }
    
    // Check if required content is completed
    if (rule.requiredCompletion.contentType === 'module') {
      // Check if required module is completed
      return progress?.completedModules.includes(rule.requiredCompletion.contentId);
    } else if (rule.requiredCompletion.contentType === 'lesson') {
      // Check if required lesson is completed
      return progress?.completedLessons.includes(rule.requiredCompletion.contentId);
    } else if (rule.requiredCompletion.contentType === 'quiz') {
      // Check if required quiz is completed with minimum score
      const quizProgress = progress?.quizProgress.find(
        qp => qp.quiz.toString() === rule.requiredCompletion.contentId.toString()
      );
      
      if (!quizProgress || !quizProgress.completed) {
        return false;
      }
      
      // Check minimum score if specified
      if (rule.requiredCompletion.minimumScore !== undefined) {
        return quizProgress.score >= rule.requiredCompletion.minimumScore;
      }
      
      return true;
    }
    
    return false;
  }
  
  /**
   * Release content to a student
   * 
   * @param {Object} rule - The drip rule
   * @param {Object} student - The student user
   * @param {Object} course - The course
   * @param {Object} schedule - The drip schedule
   * @returns {Promise<void>}
   */
  async releaseContentToStudent(rule, student, course, schedule) {
    try {
      // Get or create student progress
      let progress = await StudentProgress.findOne({
        student: student._id,
        course: course._id
      });
      
      if (!progress) {
        progress = new StudentProgress({
          student: student._id,
          course: course._id,
          availableModules: [],
          availableLessons: [],
          completedModules: [],
          completedLessons: [],
          moduleProgress: [],
          lessonProgress: [],
          quizProgress: []
        });
      }
      
      // Make content available to student
      if (rule.contentType === 'module') {
        if (!progress.availableModules.includes(rule.contentId)) {
          progress.availableModules.push(rule.contentId);
          
          // Also make all lessons in this module available
          const module = await Module.findById(rule.contentId);
          if (module && module.lessons) {
            for (const lessonId of module.lessons) {
              if (!progress.availableLessons.includes(lessonId)) {
                progress.availableLessons.push(lessonId);
              }
            }
          }
        }
      } else if (rule.contentType === 'lesson') {
        if (!progress.availableLessons.includes(rule.contentId)) {
          progress.availableLessons.push(rule.contentId);
        }
      }
      
      await progress.save();
    } catch (error) {
      console.error('Error releasing content to student:', error);
      throw error;
    }
  }
  
  /**
   * Send notification about content release
   * 
   * @param {Object} rule - The drip rule
   * @param {Object} student - The student user
   * @param {Object} course - The course
   * @param {Object} schedule - The drip schedule
   * @returns {Promise<void>}
   */
  async sendContentReleaseNotification(rule, student, course, schedule) {
    try {
      // Get content details
      let contentName = rule.contentName;
      let moduleName = '';
      
      if (rule.contentType === 'lesson') {
        const lesson = await Lesson.findById(rule.contentId);
        if (lesson) {
          contentName = lesson.title;
          
          // Get module name if available
          const module = await Module.findOne({ lessons: rule.contentId });
          if (module) {
            moduleName = module.title;
          }
        }
      } else if (rule.contentType === 'module') {
        const module = await Module.findById(rule.contentId);
        if (module) {
          contentName = module.title;
        }
      }
      
      // Prepare notification message
      let message = rule.notificationMessage;
      
      if (!message) {
        // Use template based on content type
        if (rule.contentType === 'module') {
          message = schedule.notificationTemplates.module;
        } else if (rule.contentType === 'lesson') {
          message = schedule.notificationTemplates.lesson;
        } else {
          message = schedule.notificationTemplates.default;
        }
        
        // Replace placeholders
        message = message
          .replace('{{courseName}}', course.title)
          .replace('{{moduleName}}', moduleName)
          .replace('{{lessonName}}', contentName);
      }
      
      // Send notifications through enabled channels
      const notificationService = new NotificationService();
      
      if (schedule.notificationChannels.email) {
        await notificationService.sendEmail(
          student.email,
          `New Content Available: ${course.title}`,
          message
        );
      }
      
      if (schedule.notificationChannels.inApp) {
        await notificationService.sendInAppNotification(
          student._id,
          message,
          {
            type: 'content_release',
            course: course._id,
            contentType: rule.contentType,
            contentId: rule.contentId
          }
        );
      }
      
      if (schedule.notificationChannels.sms && student.phone) {
        await notificationService.sendSMS(
          student.phone,
          message
        );
      }
      
      if (schedule.notificationChannels.push) {
        await notificationService.sendPushNotification(
          student._id,
          'New Content Available',
          message,
          {
            type: 'content_release',
            course: course._id,
            contentType: rule.contentType,
            contentId: rule.contentId
          }
        );
      }
    } catch (error) {
      console.error('Error sending content release notification:', error);
      // Don't throw the error to prevent blocking the release process
    }
  }
  
  /**
   * Add an entry to the drip history
   * 
   * @param {Object} schedule - The drip schedule
   * @param {Object} rule - The drip rule
   * @param {Object} student - The student user
   */
  addToDripHistory(schedule, rule, student) {
    // Check if there's already a history entry for this content
    const historyEntry = schedule.dripHistory.find(
      entry => 
        entry.contentType === rule.contentType && 
        entry.contentId.toString() === rule.contentId.toString()
    );
    
    if (historyEntry) {
      // Check if student is already in the released to list
      const studentEntry = historyEntry.releasedTo.find(
        entry => entry.student.toString() === student._id.toString()
      );
      
      if (!studentEntry) {
        // Add student to the released to list
        historyEntry.releasedTo.push({
          student: student._id,
          notificationSent: rule.sendNotification,
          notificationChannels: {
            email: schedule.notificationChannels.email,
            inApp: schedule.notificationChannels.inApp,
            sms: schedule.notificationChannels.sms,
            push: schedule.notificationChannels.push
          }
        });
      }
    } else {
      // Create a new history entry
      schedule.dripHistory.push({
        contentType: rule.contentType,
        contentId: rule.contentId,
        contentName: rule.contentName,
        releasedAt: new Date(),
        releasedTo: [{
          student: student._id,
          notificationSent: rule.sendNotification,
          notificationChannels: {
            email: schedule.notificationChannels.email,
            inApp: schedule.notificationChannels.inApp,
            sms: schedule.notificationChannels.sms,
            push: schedule.notificationChannels.push
          }
        }]
      });
    }
  }
  
  /**
   * Get available content for a student in a course
   * 
   * @param {string} courseId - The course ID
   * @param {string} studentId - The student ID
   * @returns {Promise<Object>} Available content IDs
   */
  async getAvailableContent(courseId, studentId) {
    try {
      // Get student progress
      const progress = await StudentProgress.findOne({
        student: studentId,
        course: courseId
      });
      
      if (!progress) {
        return {
          availableModules: [],
          availableLessons: []
        };
      }
      
      return {
        availableModules: progress.availableModules,
        availableLessons: progress.availableLessons
      };
    } catch (error) {
      console.error('Error getting available content:', error);
      throw error;
    }
  }
  
  /**
   * Check if specific content is available to a student
   * 
   * @param {string} courseId - The course ID
   * @param {string} contentId - The content ID
   * @param {string} contentType - The content type ('module' or 'lesson')
   * @param {string} studentId - The student ID
   * @returns {Promise<boolean>} Whether the content is available
   */
  async isContentAvailable(courseId, contentId, contentType, studentId) {
    try {
      // Get student progress
      const progress = await StudentProgress.findOne({
        student: studentId,
        course: courseId
      });
      
      if (!progress) {
        return false;
      }
      
      if (contentType === 'module') {
        return progress.availableModules.includes(contentId);
      } else if (contentType === 'lesson') {
        return progress.availableLessons.includes(contentId);
      }
      
      return false;
    } catch (error) {
      console.error('Error checking if content is available:', error);
      throw error;
    }
  }
}

module.exports = new ContentDrippingService();
