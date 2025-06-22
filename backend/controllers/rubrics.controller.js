const Assignment = require('../models/assignment.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Rubrics Management Controller
 * Handles rubric creation, management, and templates
 * Part of Phase 2: Assessment Systems
 */
class RubricsController {

  /**
   * Get all rubrics for instructor
   * @route GET /api/instructor/assignments/rubrics
   */
  async getRubrics(req, res) {
    try {
      const {
        courseId,
        page = 1,
        limit = 20,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter for assignments with rubrics
      const filter = { 
        instructor: instructorId,
        'rubric.criteria': { $exists: true, $ne: [] }
      };
      
      if (courseId) filter.course = courseId;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { 'rubric.title': { $regex: search, $options: 'i' } }
        ];
      }

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get assignments with rubrics
      const [assignments, totalCount] = await Promise.all([
        Assignment.find(filter)
          .populate('course', 'title')
          .select('title rubric course createdAt updatedAt')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        Assignment.countDocuments(filter)
      ]);

      // Transform to rubrics format
      const rubrics = assignments.map(assignment => ({
        _id: assignment._id,
        title: assignment.rubric.title || assignment.title + ' Rubric',
        description: assignment.rubric.description,
        criteria: assignment.rubric.criteria,
        totalPoints: assignment.rubric.totalPoints,
        course: assignment.course,
        assignmentId: assignment._id,
        createdAt: assignment.createdAt,
        updatedAt: assignment.updatedAt
      }));

      res.json({
        success: true,
        data: {
          rubrics,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error fetching rubrics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch rubrics',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get rubric by ID
   * @route GET /api/instructor/assignments/rubrics/:rubricId
   */
  async getRubricById(req, res) {
    try {
      const { rubricId } = req.params;
      const instructorId = req.user._id;

      // Find assignment with rubric
      const assignment = await Assignment.findOne({
        _id: rubricId,
        instructor: instructorId
      }).populate('course', 'title');

      if (!assignment || !assignment.rubric || !assignment.rubric.criteria) {
        return res.status(404).json({
          success: false,
          message: 'Rubric not found'
        });
      }

      const rubric = {
        _id: assignment._id,
        title: assignment.rubric.title || assignment.title + ' Rubric',
        description: assignment.rubric.description,
        criteria: assignment.rubric.criteria,
        totalPoints: assignment.rubric.totalPoints,
        course: assignment.course,
        assignmentId: assignment._id,
        createdAt: assignment.createdAt,
        updatedAt: assignment.updatedAt
      };

      res.json({
        success: true,
        data: { rubric }
      });

    } catch (error) {
      console.error('Error fetching rubric:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch rubric',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create a new rubric template
   * @route POST /api/instructor/assignments/rubrics
   */
  async createRubric(req, res) {
    try {
      // Validate request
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
        criteria,
        courseId,
        isTemplate = false
      } = req.body;

      const instructorId = req.user._id;

      // Validate course ownership if courseId provided
      if (courseId) {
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
      }

      // Calculate total points
      const totalPoints = criteria.reduce((sum, criterion) => {
        return sum + (criterion.maxPoints || 0);
      }, 0);

      // Create rubric object
      const rubricData = {
        title,
        description,
        criteria,
        totalPoints,
        isTemplate
      };

      // If it's a template, create a standalone rubric template
      if (isTemplate) {
        // For now, we'll store templates as assignments with a special flag
        const rubricTemplate = new Assignment({
          title: `${title} (Template)`,
          description: `Rubric template: ${description}`,
          instructor: instructorId,
          course: courseId,
          rubric: rubricData,
          isRubricTemplate: true,
          status: 'template',
          dueDate: new Date('2099-12-31'), // Far future date for templates
          instructions: 'This is a rubric template',
          maxPoints: totalPoints
        });

        await rubricTemplate.save();

        // Log action
        await this._logRubricAction(instructorId, rubricTemplate._id, 'create_template', {
          title,
          criteriaCount: criteria.length,
          totalPoints
        });

        res.status(201).json({
          success: true,
          message: 'Rubric template created successfully',
          data: {
            rubric: {
              _id: rubricTemplate._id,
              title: rubricData.title,
              description: rubricData.description,
              criteria: rubricData.criteria,
              totalPoints: rubricData.totalPoints,
              isTemplate: true,
              createdAt: rubricTemplate.createdAt
            }
          }
        });
      } else {
        // Return rubric data for assignment creation
        res.status(201).json({
          success: true,
          message: 'Rubric created successfully',
          data: { rubric: rubricData }
        });
      }

    } catch (error) {
      console.error('Error creating rubric:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create rubric',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update an existing rubric
   * @route PUT /api/instructor/assignments/rubrics/:rubricId
   */
  async updateRubric(req, res) {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { rubricId } = req.params;
      const {
        title,
        description,
        criteria
      } = req.body;

      const instructorId = req.user._id;

      // Find assignment with rubric
      const assignment = await Assignment.findOne({
        _id: rubricId,
        instructor: instructorId
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment/Rubric not found or access denied'
        });
      }

      // Calculate total points
      const totalPoints = criteria.reduce((sum, criterion) => {
        return sum + (criterion.maxPoints || 0);
      }, 0);

      // Update rubric
      assignment.rubric = {
        title,
        description,
        criteria,
        totalPoints
      };

      assignment.maxPoints = totalPoints;
      assignment.updatedAt = new Date();

      await assignment.save();

      // Log action
      await this._logRubricAction(instructorId, rubricId, 'update', {
        title,
        criteriaCount: criteria.length,
        totalPoints
      });

      const rubric = {
        _id: assignment._id,
        title: assignment.rubric.title,
        description: assignment.rubric.description,
        criteria: assignment.rubric.criteria,
        totalPoints: assignment.rubric.totalPoints,
        assignmentId: assignment._id,
        updatedAt: assignment.updatedAt
      };

      res.json({
        success: true,
        message: 'Rubric updated successfully',
        data: { rubric }
      });

    } catch (error) {
      console.error('Error updating rubric:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update rubric',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Delete a rubric
   * @route DELETE /api/instructor/assignments/rubrics/:rubricId
   */
  async deleteRubric(req, res) {
    try {
      const { rubricId } = req.params;
      const instructorId = req.user._id;

      // Find assignment
      const assignment = await Assignment.findOne({
        _id: rubricId,
        instructor: instructorId
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment/Rubric not found or access denied'
        });
      }

      // Check if assignment has submissions
      const hasSubmissions = assignment.submissions && assignment.submissions.length > 0;
      
      if (hasSubmissions) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete rubric for assignment with submissions'
        });
      }

      // Remove rubric from assignment
      assignment.rubric = undefined;
      assignment.maxPoints = 0;
      await assignment.save();

      // Log action
      await this._logRubricAction(instructorId, rubricId, 'delete', {
        assignmentTitle: assignment.title
      });

      res.json({
        success: true,
        message: 'Rubric deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting rubric:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete rubric',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get rubric templates
   * @route GET /api/instructor/assignments/rubrics/templates
   */
  async getRubricTemplates(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search = ''
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter for rubric templates
      const filter = {
        instructor: instructorId,
        isRubricTemplate: true,
        status: 'template'
      };

      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { 'rubric.title': { $regex: search, $options: 'i' } }
        ];
      }

      // Get templates
      const [templates, totalCount] = await Promise.all([
        Assignment.find(filter)
          .select('title rubric createdAt updatedAt')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        Assignment.countDocuments(filter)
      ]);

      // Transform to rubric format
      const rubricTemplates = templates.map(template => ({
        _id: template._id,
        title: template.rubric.title,
        description: template.rubric.description,
        criteria: template.rubric.criteria,
        totalPoints: template.rubric.totalPoints,
        createdAt: template.createdAt,
        updatedAt: template.updatedAt
      }));

      res.json({
        success: true,
        data: {
          templates: rubricTemplates,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error fetching rubric templates:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch rubric templates',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Duplicate a rubric template
   * @route POST /api/instructor/assignments/rubrics/:rubricId/duplicate
   */
  async duplicateRubric(req, res) {
    try {
      const { rubricId } = req.params;
      const { title, courseId } = req.body;
      const instructorId = req.user._id;

      // Find original rubric
      const originalAssignment = await Assignment.findOne({
        _id: rubricId,
        instructor: instructorId
      });

      if (!originalAssignment || !originalAssignment.rubric) {
        return res.status(404).json({
          success: false,
          message: 'Rubric not found'
        });
      }

      // Validate course if provided
      if (courseId) {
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
      }

      // Create duplicate rubric
      const duplicateRubric = {
        title: title || `${originalAssignment.rubric.title} (Copy)`,
        description: originalAssignment.rubric.description,
        criteria: originalAssignment.rubric.criteria.map(criterion => ({ ...criterion })),
        totalPoints: originalAssignment.rubric.totalPoints,
        isTemplate: true
      };

      // Create new template
      const newTemplate = new Assignment({
        title: `${duplicateRubric.title} (Template)`,
        description: `Rubric template: ${duplicateRubric.description}`,
        instructor: instructorId,
        course: courseId,
        rubric: duplicateRubric,
        isRubricTemplate: true,
        status: 'template',
        dueDate: new Date('2099-12-31'),
        instructions: 'This is a rubric template',
        maxPoints: duplicateRubric.totalPoints
      });

      await newTemplate.save();

      // Log action
      await this._logRubricAction(instructorId, newTemplate._id, 'duplicate', {
        originalRubricId: rubricId,
        title: duplicateRubric.title
      });

      res.status(201).json({
        success: true,
        message: 'Rubric duplicated successfully',
        data: {
          rubric: {
            _id: newTemplate._id,
            title: duplicateRubric.title,
            description: duplicateRubric.description,
            criteria: duplicateRubric.criteria,
            totalPoints: duplicateRubric.totalPoints,
            isTemplate: true,
            createdAt: newTemplate.createdAt
          }
        }
      });

    } catch (error) {
      console.error('Error duplicating rubric:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to duplicate rubric',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Log rubric-related actions
   */
  async _logRubricAction(userId, rubricId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action: `rubric_${action}`,
        targetType: 'Rubric',
        targetId: rubricId,
        details,
        ipAddress: '127.0.0.1', // This should come from request in real implementation
        userAgent: 'Rubrics API'
      });
    } catch (error) {
      console.error('Error logging rubric action:', error);
    }
  }
}

module.exports = new RubricsController();