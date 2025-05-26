const Course = require('../models/course.model');
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

/**
 * Update module schedule settings
 */
exports.updateModuleSchedule = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const { visibility, visibleFrom, visibleUntil, prerequisiteModules } = req.body;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Find the module index
    const moduleIndex = course.modules.findIndex(module => module._id.toString() === moduleId);
    
    if (moduleIndex === -1) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update module schedule settings
    course.modules[moduleIndex].visibility = visibility;
    
    if (visibility === 'scheduled') {
      course.modules[moduleIndex].visibleFrom = visibleFrom || null;
      course.modules[moduleIndex].visibleUntil = visibleUntil || null;
    }
    
    // Update prerequisites if provided
    if (prerequisiteModules) {
      // Convert string IDs to ObjectId if necessary
      const prerequisites = prerequisiteModules.map(id => {
        if (typeof id === 'string') {
          return new ObjectId(id);
        }
        return id;
      });
      
      course.modules[moduleIndex].prerequisiteModules = prerequisites;
    }
    
    // Save the changes
    await course.save();
    
    return res.status(200).json({
      message: 'Module schedule updated successfully',
      module: course.modules[moduleIndex]
    });
    
  } catch (error) {
    console.error('Error updating module schedule:', error);
    return res.status(500).json({ message: 'Failed to update module schedule', error: error.message });
  }
};

/**
 * Update lesson schedule settings
 */
exports.updateLessonSchedule = async (req, res) => {
  try {
    const { courseId, moduleId, lessonId } = req.params;
    const { visibility, visibleFrom, visibleUntil, prerequisiteLessons } = req.body;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Find the module
    const moduleIndex = course.modules.findIndex(module => module._id.toString() === moduleId);
    
    if (moduleIndex === -1) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Find the lesson
    const lessonIndex = course.modules[moduleIndex].lessons.findIndex(
      lesson => lesson._id.toString() === lessonId
    );
    
    if (lessonIndex === -1) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Update lesson schedule settings
    course.modules[moduleIndex].lessons[lessonIndex].visibility = visibility;
    
    if (visibility === 'scheduled') {
      course.modules[moduleIndex].lessons[lessonIndex].visibleFrom = visibleFrom || null;
      course.modules[moduleIndex].lessons[lessonIndex].visibleUntil = visibleUntil || null;
    }
    
    // Update prerequisites if provided
    if (prerequisiteLessons) {
      // Convert string IDs to ObjectId if necessary
      const prerequisites = prerequisiteLessons.map(id => {
        if (typeof id === 'string') {
          return new ObjectId(id);
        }
        return id;
      });
      
      course.modules[moduleIndex].lessons[lessonIndex].prerequisiteLessons = prerequisites;
    }
    
    // Save the changes
    await course.save();
    
    return res.status(200).json({
      message: 'Lesson schedule updated successfully',
      lesson: course.modules[moduleIndex].lessons[lessonIndex]
    });
    
  } catch (error) {
    console.error('Error updating lesson schedule:', error);
    return res.status(500).json({ message: 'Failed to update lesson schedule', error: error.message });
  }
};

/**
 * Schedule content notifications for students
 */
exports.scheduleContentNotifications = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { 
      notificationType, 
      moduleId, 
      lessonId, 
      message, 
      scheduledDate 
    } = req.body;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Initialize notifications array if it doesn't exist
    if (!course.notifications) {
      course.notifications = [];
    }
    
    // Create new notification
    const newNotification = {
      _id: new ObjectId(),
      notificationType,
      moduleId: moduleId ? new ObjectId(moduleId) : null,
      lessonId: lessonId ? new ObjectId(lessonId) : null,
      message,
      scheduledDate: new Date(scheduledDate),
      createdAt: new Date(),
      status: 'scheduled'
    };
    
    // Add notification to course
    course.notifications.push(newNotification);
    
    // Save the changes
    await course.save();
    
    return res.status(201).json({
      message: 'Notification scheduled successfully',
      notification: newNotification
    });
    
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return res.status(500).json({ message: 'Failed to schedule notification', error: error.message });
  }
};

/**
 * Get scheduled notifications for a course
 */
exports.getScheduledNotifications = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Return notifications if they exist
    const notifications = course.notifications || [];
    
    return res.status(200).json(notifications);
    
  } catch (error) {
    console.error('Error getting notifications:', error);
    return res.status(500).json({ message: 'Failed to get notifications', error: error.message });
  }
};

/**
 * Delete a scheduled notification
 */
exports.deleteScheduledNotification = async (req, res) => {
  try {
    const { courseId, notificationId } = req.params;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Find notification index
    const notificationIndex = course.notifications?.findIndex(
      notification => notification._id.toString() === notificationId
    );
    
    if (notificationIndex === -1 || notificationIndex === undefined) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    // Remove notification
    course.notifications.splice(notificationIndex, 1);
    
    // Save the changes
    await course.save();
    
    return res.status(200).json({
      message: 'Notification deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting notification:', error);
    return res.status(500).json({ message: 'Failed to delete notification', error: error.message });
  }
};
