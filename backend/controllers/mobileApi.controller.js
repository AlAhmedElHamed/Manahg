/**
 * Mobile API Controller
 * Provides specialized endpoints optimized for mobile applications
 */

const School = require('../models/school.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const LearningAnalytics = require('../models/learningAnalytics.model');
const { AnalyticsEvent } = require('../models/analytics.model');
const mongoose = require('mongoose');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');

/**
 * Get optimized school data for mobile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getSchoolMobile = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Validate school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get key school statistics
    const [studentCount, teacherCount, courseCount, activeStudents] = await Promise.all([
      User.countDocuments({ 
        school: schoolId, 
        roles: { $in: ['student'] } 
      }),
      
      User.countDocuments({ 
        school: schoolId, 
        roles: { $in: ['teacher', 'school_admin'] } 
      }),
      
      Course.countDocuments({ schoolId }),
      
      AnalyticsEvent.distinct('user', {
        eventType: 'login',
        timestamp: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        'properties.schoolId': schoolId,
        'properties.userRole': 'student'
      }).then(users => users.length)
    ]);

    // Get recent courses (limited to 5)
    const recentCourses = await Course.find({ schoolId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title description instructor createdAt enrollmentCount');

    // Format response for mobile
    const mobileResponse = {
      schoolInfo: {
        id: school._id,
        name: school.name,
        logo: school.logo,
        website: school.website,
        contactEmail: school.contactEmail
      },
      stats: {
        studentCount,
        teacherCount,
        courseCount,
        activeStudents
      },
      recentCourses: recentCourses.map(course => ({
        id: course._id,
        title: course.title,
        description: course.description ? 
          (course.description.length > 100 ? course.description.substring(0, 97) + '...' : course.description) : '',
        instructor: course.instructor,
        createdAt: course.createdAt,
        enrollmentCount: course.enrollmentCount || 0
      }))
    };

    logger.info('Mobile school data retrieved', {
      module: 'mobileApi',
      function: 'getSchoolMobile',
      schoolId
    });

    return res.status(200).json({
      success: true,
      data: mobileResponse
    });
  } catch (error) {
    logger.error('Error retrieving mobile school data', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'getSchoolMobile'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get optimized course list for mobile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCoursesMobile = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { page = 1, limit = 10, search = '', category = '', sort = 'newest' } = req.query;
    
    // Build query
    const query = { schoolId };
    
    // Add search filter if provided
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Add category filter if provided
    if (category) {
      query.category = category;
    }
    
    // Determine sort order
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'popular':
        sortOption = { enrollmentCount: -1 };
        break;
      case 'alphabetical':
        sortOption = { title: 1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with pagination
    const [courses, totalCourses] = await Promise.all([
      Course.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .select('title description instructor createdAt enrollmentCount category tags thumbnail'),
      
      Course.countDocuments(query)
    ]);
    
    // Format response for mobile
    const mobileResponse = {
      pagination: {
        total: totalCourses,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCourses / parseInt(limit))
      },
      courses: courses.map(course => ({
        id: course._id,
        title: course.title,
        description: course.description ? 
          (course.description.length > 100 ? course.description.substring(0, 97) + '...' : course.description) : '',
        instructor: course.instructor,
        createdAt: course.createdAt,
        enrollmentCount: course.enrollmentCount || 0,
        category: course.category,
        tags: course.tags,
        thumbnail: course.thumbnail
      }))
    };

    logger.info('Mobile courses retrieved', {
      module: 'mobileApi',
      function: 'getCoursesMobile',
      schoolId,
      count: courses.length
    });

    return res.status(200).json({
      success: true,
      data: mobileResponse
    });
  } catch (error) {
    logger.error('Error retrieving mobile courses', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'getCoursesMobile'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get optimized course details for mobile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCourseMobile = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Get course with populated instructor
    const course = await Course.findById(courseId)
      .populate('instructor', 'firstName lastName email profileImage');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Get course modules and lessons (structure only)
    const courseStructure = await Course.aggregate([
      { $match: { _id: mongoose.Types.ObjectId(courseId) } },
      { $project: { modules: 1 } },
      { $unwind: '$modules' },
      { 
        $project: {
          moduleId: '$modules._id',
          moduleTitle: '$modules.title',
          moduleDescription: '$modules.description',
          lessons: '$modules.lessons'
        }
      },
      { 
        $project: {
          moduleId: 1,
          moduleTitle: 1,
          moduleDescription: 1,
          lessons: {
            $map: {
              input: '$lessons',
              as: 'lesson',
              in: {
                lessonId: '$$lesson._id',
                lessonTitle: '$$lesson.title',
                lessonType: '$$lesson.type',
                duration: '$$lesson.duration'
              }
            }
          }
        }
      }
    ]);
    
    // Check if user is enrolled
    let enrollment = null;
    if (req.userId) {
      enrollment = await Enrollment.findOne({
        studentId: req.userId,
        courseId
      });
    }
    
    // Format response for mobile
    const mobileResponse = {
      courseInfo: {
        id: course._id,
        title: course.title,
        description: course.description,
        category: course.category,
        tags: course.tags,
        thumbnail: course.thumbnail,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
        enrollmentCount: course.enrollmentCount || 0,
        price: course.price,
        duration: course.duration
      },
      instructor: course.instructor ? {
        id: course.instructor._id,
        name: `${course.instructor.firstName} ${course.instructor.lastName}`,
        email: course.instructor.email,
        profileImage: course.instructor.profileImage
      } : null,
      structure: courseStructure.map(module => ({
        moduleId: module.moduleId,
        title: module.moduleTitle,
        description: module.moduleDescription,
        lessonCount: module.lessons.length,
        lessons: module.lessons
      })),
      enrollment: enrollment ? {
        enrollmentId: enrollment._id,
        enrollmentDate: enrollment.createdAt,
        progress: enrollment.progress,
        lastAccessed: enrollment.updatedAt,
        currentModule: enrollment.currentModule,
        currentLesson: enrollment.currentLesson
      } : null
    };

    logger.info('Mobile course details retrieved', {
      module: 'mobileApi',
      function: 'getCourseMobile',
      courseId
    });

    return res.status(200).json({
      success: true,
      data: mobileResponse
    });
  } catch (error) {
    logger.error('Error retrieving mobile course details', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'getCourseMobile'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get optimized user profile for mobile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserProfileMobile = async (req, res) => {
  try {
    const userId = req.userId;
    
    // Get user data
    const user = await User.findById(userId)
      .select('-password -resetPasswordToken -resetPasswordExpires');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get user enrollments
    const enrollments = await Enrollment.find({ studentId: userId })
      .populate('courseId', 'title thumbnail')
      .sort({ updatedAt: -1 })
      .limit(5);
    
    // Format response for mobile
    const mobileResponse = {
      userInfo: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImage: user.profileImage,
        roles: user.roles,
        school: user.school,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      },
      enrollments: enrollments.map(enrollment => ({
        enrollmentId: enrollment._id,
        courseId: enrollment.courseId._id,
        courseTitle: enrollment.courseId.title,
        courseThumbnail: enrollment.courseId.thumbnail,
        progress: enrollment.progress,
        lastAccessed: enrollment.updatedAt
      })),
      deviceSettings: user.deviceSettings || {
        pushNotifications: true,
        emailNotifications: true,
        darkMode: false,
        offlineAccess: true
      }
    };

    logger.info('Mobile user profile retrieved', {
      module: 'mobileApi',
      function: 'getUserProfileMobile',
      userId
    });

    return res.status(200).json({
      success: true,
      data: mobileResponse
    });
  } catch (error) {
    logger.error('Error retrieving mobile user profile', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'getUserProfileMobile'
    });
    return errorHandler(error, res);
  }
};

/**
 * Update user device settings
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateDeviceSettings = async (req, res) => {
  try {
    const userId = req.userId;
    const { deviceSettings } = req.body;
    
    // Validate request
    if (!deviceSettings) {
      return res.status(400).json({
        success: false,
        message: 'Device settings are required'
      });
    }
    
    // Update user device settings
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { deviceSettings },
      { new: true, runValidators: true }
    ).select('-password -resetPasswordToken -resetPasswordExpires');
    
    logger.info('User device settings updated', {
      module: 'mobileApi',
      function: 'updateDeviceSettings',
      userId
    });

    return res.status(200).json({
      success: true,
      message: 'Device settings updated successfully',
      data: {
        deviceSettings: updatedUser.deviceSettings
      }
    });
  } catch (error) {
    logger.error('Error updating device settings', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'updateDeviceSettings'
    });
    return errorHandler(error, res);
  }
};

/**
 * Register device for push notifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.registerDevice = async (req, res) => {
  try {
    const userId = req.userId;
    const { deviceToken, deviceType, deviceName } = req.body;
    
    // Validate request
    if (!deviceToken || !deviceType) {
      return res.status(400).json({
        success: false,
        message: 'Device token and type are required'
      });
    }
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Initialize devices array if it doesn't exist
    if (!user.devices) {
      user.devices = [];
    }
    
    // Check if device already exists
    const deviceIndex = user.devices.findIndex(device => device.deviceToken === deviceToken);
    
    if (deviceIndex !== -1) {
      // Update existing device
      user.devices[deviceIndex].lastActive = new Date();
    } else {
      // Add new device
      user.devices.push({
        deviceToken,
        deviceType,
        deviceName: deviceName || deviceType,
        registeredAt: new Date(),
        lastActive: new Date()
      });
    }
    
    // Save user
    await user.save();
    
    logger.info('Device registered for push notifications', {
      module: 'mobileApi',
      function: 'registerDevice',
      userId,
      deviceType
    });

    return res.status(200).json({
      success: true,
      message: 'Device registered successfully'
    });
  } catch (error) {
    logger.error('Error registering device', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'registerDevice'
    });
    return errorHandler(error, res);
  }
};

/**
 * Unregister device from push notifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.unregisterDevice = async (req, res) => {
  try {
    const userId = req.userId;
    const { deviceToken } = req.body;
    
    // Validate request
    if (!deviceToken) {
      return res.status(400).json({
        success: false,
        message: 'Device token is required'
      });
    }
    
    // Update user by removing the device
    await User.findByIdAndUpdate(
      userId,
      { $pull: { devices: { deviceToken } } }
    );
    
    logger.info('Device unregistered from push notifications', {
      module: 'mobileApi',
      function: 'unregisterDevice',
      userId
    });

    return res.status(200).json({
      success: true,
      message: 'Device unregistered successfully'
    });
  } catch (error) {
    logger.error('Error unregistering device', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'unregisterDevice'
    });
    return errorHandler(error, res);
  }
};

/**
 * Get offline data package
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getOfflineData = async (req, res) => {
  try {
    const userId = req.userId;
    const { courseIds = [] } = req.body;
    
    // Validate request
    if (!courseIds.length) {
      return res.status(400).json({
        success: false,
        message: 'At least one course ID is required'
      });
    }
    
    // Verify user has access to these courses
    const enrollments = await Enrollment.find({
      studentId: userId,
      courseId: { $in: courseIds }
    });
    
    // Extract course IDs that the user is enrolled in
    const accessibleCourseIds = enrollments.map(enrollment => enrollment.courseId.toString());
    
    // Filter out courses that the user doesn't have access to
    const filteredCourseIds = courseIds.filter(id => accessibleCourseIds.includes(id));
    
    if (filteredCourseIds.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to any of the requested courses'
      });
    }
    
    // Get course data for offline access
    const courses = await Course.find({ _id: { $in: filteredCourseIds } })
      .select('title description modules');
    
    // Format response for offline use
    const offlineData = {
      timestamp: new Date(),
      courses: courses.map(course => ({
        id: course._id,
        title: course.title,
        description: course.description,
        modules: course.modules.map(module => ({
          id: module._id,
          title: module.title,
          description: module.description,
          lessons: module.lessons.map(lesson => ({
            id: lesson._id,
            title: lesson.title,
            type: lesson.type,
            content: lesson.content,
            resources: lesson.resources
          }))
        }))
      })),
      enrollments: enrollments.map(enrollment => ({
        courseId: enrollment.courseId,
        progress: enrollment.progress,
        currentModule: enrollment.currentModule,
        currentLesson: enrollment.currentLesson,
        completedLessons: enrollment.completedLessons
      }))
    };

    logger.info('Offline data package generated', {
      module: 'mobileApi',
      function: 'getOfflineData',
      userId,
      courseCount: filteredCourseIds.length
    });

    return res.status(200).json({
      success: true,
      data: offlineData
    });
  } catch (error) {
    logger.error('Error generating offline data package', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'getOfflineData'
    });
    return errorHandler(error, res);
  }
};

/**
 * Sync offline progress
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.syncOfflineProgress = async (req, res) => {
  try {
    const userId = req.userId;
    const { progressUpdates = [] } = req.body;
    
    // Validate request
    if (!progressUpdates.length) {
      return res.status(400).json({
        success: false,
        message: 'Progress updates are required'
      });
    }
    
    // Process each progress update
    const results = await Promise.all(progressUpdates.map(async (update) => {
      try {
        const { courseId, progress, currentModule, currentLesson, completedLessons, offlineTimestamp } = update;
        
        // Find the enrollment
        const enrollment = await Enrollment.findOne({
          studentId: userId,
          courseId
        });
        
        if (!enrollment) {
          return {
            courseId,
            success: false,
            message: 'Enrollment not found'
          };
        }
        
        // Only update if the offline timestamp is newer than the last update
        if (new Date(offlineTimestamp) > enrollment.updatedAt) {
          // Update enrollment
          await Enrollment.findByIdAndUpdate(
            enrollment._id,
            {
              progress,
              currentModule,
              currentLesson,
              completedLessons,
              updatedAt: new Date(offlineTimestamp)
            }
          );
          
          return {
            courseId,
            success: true,
            message: 'Progress synced successfully'
          };
        } else {
          return {
            courseId,
            success: false,
            message: 'Server data is newer than offline data'
          };
        }
      } catch (error) {
        return {
          courseId: update.courseId,
          success: false,
          message: error.message
        };
      }
    }));
    
    logger.info('Offline progress synced', {
      module: 'mobileApi',
      function: 'syncOfflineProgress',
      userId,
      updateCount: progressUpdates.length,
      successCount: results.filter(r => r.success).length
    });

    return res.status(200).json({
      success: true,
      results
    });
  } catch (error) {
    logger.error('Error syncing offline progress', {
      error: error.message,
      stack: error.stack,
      module: 'mobileApi',
      function: 'syncOfflineProgress'
    });
    return errorHandler(error, res);
  }
};
