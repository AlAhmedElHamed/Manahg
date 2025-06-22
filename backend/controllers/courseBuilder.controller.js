const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Course Builder Controller
 * Handles advanced course creation, editing, and management
 * Part of Phase 2: Learning Experience APIs
 */
class CourseBuilderController {

  /**
   * Get course builder data for editing
   * @route GET /api/instructor/courses/builder/:courseId
   */
  async getCourseBuilder(req, res) {
    try {
      const { courseId } = req.params;
      const instructorId = req.user._id;

      // Validate course ID
      if (!mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid course ID format'
        });
      }

      // Find course and verify ownership
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      }).populate('modules.lessons');

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Get course statistics
      const stats = await this._getCourseBuilderStats(courseId);

      res.json({
        success: true,
        data: {
          course: {
            id: course._id,
            title: course.title,
            description: course.description,
            category: course.category,
            level: course.level,
            language: course.language,
            price: course.price,
            thumbnail: course.thumbnail,
            status: course.status,
            modules: course.modules,
            settings: course.settings || {},
            createdAt: course.createdAt,
            updatedAt: course.updatedAt
          },
          stats,
          permissions: {
            canEdit: true,
            canPublish: course.status === 'draft',
            canDelete: stats.enrollmentCount === 0
          }
        }
      });

    } catch (error) {
      console.error('Error in getCourseBuilder:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course builder data',
        error: error.message
      });
    }
  }

  /**
   * Create a new course in builder mode
   * @route POST /api/instructor/courses/builder
   */
  async createCourse(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        title,
        description,
        category,
        level = 'beginner',
        language = 'en',
        price = 0,
        settings = {}
      } = req.body;

      const instructorId = req.user._id;

      // Create new course
      const course = new Course({
        title,
        description,
        category,
        level,
        language,
        price,
        instructor: instructorId,
        school: req.user.school,
        status: 'draft',
        modules: [],
        settings: {
          allowComments: true,
          allowDownloads: false,
          certificateEnabled: true,
          dripContent: false,
          ...settings
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await course.save();

      // Log course creation
      await this._logCourseAction(instructorId, course._id, 'course_created', {
        title: course.title,
        category: course.category
      });

      res.status(201).json({
        success: true,
        message: 'Course created successfully',
        data: {
          courseId: course._id,
          title: course.title,
          status: course.status,
          createdAt: course.createdAt
        }
      });

    } catch (error) {
      console.error('Error in createCourse:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create course',
        error: error.message
      });
    }
  }

  /**
   * Update course basic information
   * @route PUT /api/instructor/courses/builder/:courseId
   */
  async updateCourse(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { courseId } = req.params;
      const instructorId = req.user._id;
      const updateData = req.body;

      // Find and verify course ownership
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Prevent updates to published courses without proper permissions
      if (course.status === 'published' && !req.user.permissions.includes('course_management')) {
        const allowedFields = ['description', 'settings'];
        const updateFields = Object.keys(updateData);
        const hasRestrictedFields = updateFields.some(field => !allowedFields.includes(field));
        
        if (hasRestrictedFields) {
          return res.status(403).json({
            success: false,
            message: 'Cannot modify core course details after publication'
          });
        }
      }

      // Update course
      Object.assign(course, updateData);
      course.updatedAt = new Date();
      await course.save();

      // Log course update
      await this._logCourseAction(instructorId, course._id, 'course_updated', {
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Course updated successfully',
        data: {
          courseId: course._id,
          updatedAt: course.updatedAt
        }
      });

    } catch (error) {
      console.error('Error in updateCourse:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update course',
        error: error.message
      });
    }
  }

  /**
   * Add a new module to the course
   * @route POST /api/instructor/courses/builder/:courseId/modules
   */
  async addModule(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { courseId } = req.params;
      const { title, description, position } = req.body;
      const instructorId = req.user._id;

      // Find course
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Create new module
      const newModule = {
        _id: new mongoose.Types.ObjectId(),
        title,
        description: description || '',
        position: position || course.modules.length + 1,
        lessons: [],
        isPublished: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Insert module at specified position
      if (position && position <= course.modules.length) {
        course.modules.splice(position - 1, 0, newModule);
        // Update positions of subsequent modules
        for (let i = position; i < course.modules.length; i++) {
          course.modules[i].position = i + 1;
        }
      } else {
        course.modules.push(newModule);
      }

      course.updatedAt = new Date();
      await course.save();

      // Log module creation
      await this._logCourseAction(instructorId, course._id, 'module_added', {
        moduleId: newModule._id,
        moduleTitle: newModule.title,
        position: newModule.position
      });

      res.status(201).json({
        success: true,
        message: 'Module added successfully',
        data: {
          module: newModule,
          totalModules: course.modules.length
        }
      });

    } catch (error) {
      console.error('Error in addModule:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to add module',
        error: error.message
      });
    }
  }

  /**
   * Update a module
   * @route PUT /api/instructor/courses/builder/:courseId/modules/:moduleId
   */
  async updateModule(req, res) {
    try {
      const { courseId, moduleId } = req.params;
      const updateData = req.body;
      const instructorId = req.user._id;

      // Find course
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Find module
      const moduleIndex = course.modules.findIndex(m => m._id.toString() === moduleId);
      if (moduleIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'Module not found'
        });
      }

      // Update module
      Object.assign(course.modules[moduleIndex], updateData);
      course.modules[moduleIndex].updatedAt = new Date();
      course.updatedAt = new Date();
      
      await course.save();

      // Log module update
      await this._logCourseAction(instructorId, course._id, 'module_updated', {
        moduleId,
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Module updated successfully',
        data: {
          module: course.modules[moduleIndex]
        }
      });

    } catch (error) {
      console.error('Error in updateModule:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update module',
        error: error.message
      });
    }
  }

  /**
   * Delete a module
   * @route DELETE /api/instructor/courses/builder/:courseId/modules/:moduleId
   */
  async deleteModule(req, res) {
    try {
      const { courseId, moduleId } = req.params;
      const instructorId = req.user._id;

      // Find course
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Find module
      const moduleIndex = course.modules.findIndex(m => m._id.toString() === moduleId);
      if (moduleIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'Module not found'
        });
      }

      const moduleTitle = course.modules[moduleIndex].title;
      
      // Remove module
      course.modules.splice(moduleIndex, 1);
      
      // Update positions of remaining modules
      course.modules.forEach((module, index) => {
        module.position = index + 1;
      });

      course.updatedAt = new Date();
      await course.save();

      // Log module deletion
      await this._logCourseAction(instructorId, course._id, 'module_deleted', {
        moduleId,
        moduleTitle
      });

      res.json({
        success: true,
        message: 'Module deleted successfully',
        data: {
          totalModules: course.modules.length
        }
      });

    } catch (error) {
      console.error('Error in deleteModule:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete module',
        error: error.message
      });
    }
  }

  /**
   * Reorder modules
   * @route PUT /api/instructor/courses/builder/:courseId/modules/reorder
   */
  async reorderModules(req, res) {
    try {
      const { courseId } = req.params;
      const { moduleOrder } = req.body; // Array of module IDs in new order
      const instructorId = req.user._id;

      if (!Array.isArray(moduleOrder)) {
        return res.status(400).json({
          success: false,
          message: 'Module order must be an array'
        });
      }

      // Find course
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Validate all module IDs exist
      const existingModuleIds = course.modules.map(m => m._id.toString());
      const validOrder = moduleOrder.every(id => existingModuleIds.includes(id));
      
      if (!validOrder || moduleOrder.length !== course.modules.length) {
        return res.status(400).json({
          success: false,
          message: 'Invalid module order provided'
        });
      }

      // Reorder modules
      const reorderedModules = moduleOrder.map((moduleId, index) => {
        const module = course.modules.find(m => m._id.toString() === moduleId);
        module.position = index + 1;
        return module;
      });

      course.modules = reorderedModules;
      course.updatedAt = new Date();
      await course.save();

      // Log module reordering
      await this._logCourseAction(instructorId, course._id, 'modules_reordered', {
        newOrder: moduleOrder
      });

      res.json({
        success: true,
        message: 'Modules reordered successfully',
        data: {
          modules: course.modules
        }
      });

    } catch (error) {
      console.error('Error in reorderModules:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to reorder modules',
        error: error.message
      });
    }
  }

  /**
   * Duplicate a course
   * @route POST /api/instructor/courses/builder/:courseId/duplicate
   */
  async duplicateCourse(req, res) {
    try {
      const { courseId } = req.params;
      const { title } = req.body;
      const instructorId = req.user._id;

      // Find original course
      const originalCourse = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      });

      if (!originalCourse) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Create duplicate
      const duplicateData = originalCourse.toObject();
      delete duplicateData._id;
      delete duplicateData.createdAt;
      delete duplicateData.updatedAt;
      
      duplicateData.title = title || `${originalCourse.title} (Copy)`;
      duplicateData.status = 'draft';
      duplicateData.enrollmentCount = 0;
      duplicateData.createdAt = new Date();
      duplicateData.updatedAt = new Date();

      // Generate new IDs for modules and lessons
      duplicateData.modules = duplicateData.modules.map(module => ({
        ...module,
        _id: new mongoose.Types.ObjectId(),
        lessons: module.lessons.map(lesson => ({
          ...lesson,
          _id: new mongoose.Types.ObjectId()
        }))
      }));

      const duplicatedCourse = new Course(duplicateData);
      await duplicatedCourse.save();

      // Log course duplication
      await this._logCourseAction(instructorId, duplicatedCourse._id, 'course_duplicated', {
        originalCourseId: courseId,
        originalTitle: originalCourse.title
      });

      res.status(201).json({
        success: true,
        message: 'Course duplicated successfully',
        data: {
          courseId: duplicatedCourse._id,
          title: duplicatedCourse.title,
          originalCourseId: courseId
        }
      });

    } catch (error) {
      console.error('Error in duplicateCourse:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to duplicate course',
        error: error.message
      });
    }
  }

  /**
   * Get course preview data
   * @route GET /api/instructor/courses/builder/:courseId/preview
   */
  async getCoursePreview(req, res) {
    try {
      const { courseId } = req.params;
      const instructorId = req.user._id;

      // Find course
      const course = await Course.findOne({
        _id: courseId,
        instructor: instructorId
      }).populate('instructor', 'name email profilePicture');

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or access denied'
        });
      }

      // Calculate course statistics
      const stats = await this._getCoursePreviewStats(course);

      res.json({
        success: true,
        data: {
          course: {
            id: course._id,
            title: course.title,
            description: course.description,
            category: course.category,
            level: course.level,
            language: course.language,
            price: course.price,
            thumbnail: course.thumbnail,
            instructor: course.instructor,
            modules: course.modules,
            settings: course.settings
          },
          stats,
          readinessCheck: this._checkCourseReadiness(course)
        }
      });

    } catch (error) {
      console.error('Error in getCoursePreview:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get course preview',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Get course builder statistics
   */
  async _getCourseBuilderStats(courseId) {
    try {
      const [enrollmentCount, completionCount] = await Promise.all([
        Enrollment.countDocuments({ course: courseId }),
        Enrollment.countDocuments({ course: courseId, status: 'completed' })
      ]);

      return {
        enrollmentCount,
        completionCount,
        completionRate: enrollmentCount > 0 ? (completionCount / enrollmentCount) * 100 : 0
      };
    } catch (error) {
      console.error('Error getting course builder stats:', error);
      return {
        enrollmentCount: 0,
        completionCount: 0,
        completionRate: 0
      };
    }
  }

  /**
   * Get course preview statistics
   */
  _getCoursePreviewStats(course) {
    const totalModules = course.modules.length;
    const totalLessons = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
    const estimatedDuration = course.modules.reduce((sum, module) => {
      return sum + module.lessons.reduce((lessonSum, lesson) => {
        return lessonSum + (lesson.duration || 0);
      }, 0);
    }, 0);

    return {
      totalModules,
      totalLessons,
      estimatedDuration, // in minutes
      hasContent: totalLessons > 0,
      hasDescription: !!course.description,
      hasThumbnail: !!course.thumbnail
    };
  }

  /**
   * Check course readiness for publication
   */
  _checkCourseReadiness(course) {
    const checks = {
      hasTitle: !!course.title,
      hasDescription: !!course.description && course.description.length >= 50,
      hasThumbnail: !!course.thumbnail,
      hasModules: course.modules.length > 0,
      hasLessons: course.modules.some(module => module.lessons.length > 0),
      hasCategory: !!course.category,
      hasPrice: course.price !== undefined
    };

    const passedChecks = Object.values(checks).filter(Boolean).length;
    const totalChecks = Object.keys(checks).length;
    const readinessScore = (passedChecks / totalChecks) * 100;

    return {
      checks,
      readinessScore,
      isReady: readinessScore >= 80,
      missingRequirements: Object.entries(checks)
        .filter(([key, value]) => !value)
        .map(([key]) => key)
    };
  }

  /**
   * Log course-related actions
   */
  async _logCourseAction(userId, courseId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'Course',
        targetId: courseId,
        details,
        ipAddress: '127.0.0.1', // This should come from request in real implementation
        userAgent: 'Course Builder API'
      });
    } catch (error) {
      console.error('Error logging course action:', error);
    }
  }
}

module.exports = new CourseBuilderController();