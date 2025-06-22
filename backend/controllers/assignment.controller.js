const Assignment = require('../models/assignment.model');
const AssignmentSubmission = require('../models/assignmentSubmission.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Assignment Management Controller
 * Handles assignment creation, submission, and grading
 * Part of Phase 2: Assessment Systems
 */
class AssignmentController {

  /**
   * Get all assignments for a course
   * @route GET /api/instructor/assignments
   */
  async getAssignments(req, res) {
    try {
      const {
        courseId,
        page = 1,
        limit = 20,
        status = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Build filter
      const filter = { instructor: instructorId };
      if (courseId) filter.course = courseId;
      if (status) filter.status = status;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get assignments with pagination
      const [assignments, totalCount] = await Promise.all([
        Assignment.find(filter)
          .populate('course', 'title')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Assignment.countDocuments(filter)
      ]);

      // Get submission statistics for each assignment
      const assignmentsWithStats = await Promise.all(
        assignments.map(async (assignment) => {
          const stats = await this._getAssignmentStats(assignment._id);
          return {
            ...assignment,
            stats
          };
        })
      );

      res.json({
        success: true,
        data: {
          assignments: assignmentsWithStats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getAssignments:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve assignments',
        error: error.message
      });
    }
  }

  /**
   * Get assignment by ID
   * @route GET /api/instructor/assignments/:assignmentId
   */
  async getAssignmentById(req, res) {
    try {
      const { assignmentId } = req.params;
      const instructorId = req.user._id;

      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      })
        .populate('course', 'title')
        .populate('instructor', 'name email')
        .lean();

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Get detailed statistics
      const stats = await this._getDetailedAssignmentStats(assignmentId);
      const submissions = await this._getRecentSubmissions(assignmentId, 5);

      res.json({
        success: true,
        data: {
          assignment,
          stats,
          recentSubmissions: submissions
        }
      });

    } catch (error) {
      console.error('Error in getAssignmentById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve assignment',
        error: error.message
      });
    }
  }

  /**
   * Create a new assignment
   * @route POST /api/instructor/assignments
   */
  async createAssignment(req, res) {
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
        courseId,
        instructions,
        dueDate,
        maxPoints = 100,
        submissionType = 'file',
        allowedFileTypes = [],
        maxFileSize = 10, // MB
        rubric = {},
        settings = {}
      } = req.body;

      const instructorId = req.user._id;

      // Verify course ownership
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

      // Create assignment
      const assignment = new Assignment({
        title,
        description,
        course: courseId,
        instructor: instructorId,
        instructions,
        dueDate: new Date(dueDate),
        maxPoints,
        submissionType,
        allowedFileTypes,
        maxFileSize,
        rubric,
        settings: {
          allowLateSubmissions: true,
          latePenalty: 10, // percentage
          maxAttempts: 1,
          showGradeImmediately: false,
          plagiarismCheck: false,
          ...settings
        },
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await assignment.save();

      // Log assignment creation
      await this._logAssignmentAction(instructorId, assignment._id, 'assignment_created', {
        title: assignment.title,
        courseId,
        dueDate: assignment.dueDate
      });

      res.status(201).json({
        success: true,
        message: 'Assignment created successfully',
        data: {
          assignmentId: assignment._id,
          title: assignment.title,
          status: assignment.status,
          dueDate: assignment.dueDate
        }
      });

    } catch (error) {
      console.error('Error in createAssignment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create assignment',
        error: error.message
      });
    }
  }

  /**
   * Update an assignment
   * @route PUT /api/instructor/assignments/:assignmentId
   */
  async updateAssignment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { assignmentId } = req.params;
      const updateData = req.body;
      const instructorId = req.user._id;

      // Find assignment
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Check if assignment has submissions
      const hasSubmissions = await AssignmentSubmission.exists({ assignment: assignmentId });
      
      if (hasSubmissions && assignment.status === 'published') {
        // Restrict updates if assignment is published and has submissions
        const allowedFields = ['description', 'instructions', 'settings'];
        const updateFields = Object.keys(updateData);
        const hasRestrictedFields = updateFields.some(field => !allowedFields.includes(field));
        
        if (hasRestrictedFields) {
          return res.status(403).json({
            success: false,
            message: 'Cannot modify core assignment details after students have submitted'
          });
        }
      }

      // Update assignment
      Object.assign(assignment, updateData);
      assignment.updatedAt = new Date();
      await assignment.save();

      // Log assignment update
      await this._logAssignmentAction(instructorId, assignment._id, 'assignment_updated', {
        updatedFields: Object.keys(updateData)
      });

      res.json({
        success: true,
        message: 'Assignment updated successfully',
        data: {
          assignmentId: assignment._id,
          updatedAt: assignment.updatedAt
        }
      });

    } catch (error) {
      console.error('Error in updateAssignment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update assignment',
        error: error.message
      });
    }
  }

  /**
   * Delete an assignment
   * @route DELETE /api/instructor/assignments/:assignmentId
   */
  async deleteAssignment(req, res) {
    try {
      const { assignmentId } = req.params;
      const instructorId = req.user._id;

      // Find assignment
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Check if assignment has submissions
      const submissionCount = await AssignmentSubmission.countDocuments({ assignment: assignmentId });
      
      if (submissionCount > 0) {
        return res.status(403).json({
          success: false,
          message: 'Cannot delete assignment with existing submissions'
        });
      }

      // Delete assignment
      await Assignment.findByIdAndDelete(assignmentId);

      // Log assignment deletion
      await this._logAssignmentAction(instructorId, assignmentId, 'assignment_deleted', {
        title: assignment.title
      });

      res.json({
        success: true,
        message: 'Assignment deleted successfully'
      });

    } catch (error) {
      console.error('Error in deleteAssignment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete assignment',
        error: error.message
      });
    }
  }

  /**
   * Publish an assignment
   * @route POST /api/instructor/assignments/:assignmentId/publish
   */
  async publishAssignment(req, res) {
    try {
      const { assignmentId } = req.params;
      const instructorId = req.user._id;

      // Find assignment
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      if (assignment.status === 'published') {
        return res.status(400).json({
          success: false,
          message: 'Assignment is already published'
        });
      }

      // Validate assignment readiness
      const readinessCheck = this._checkAssignmentReadiness(assignment);
      if (!readinessCheck.isReady) {
        return res.status(400).json({
          success: false,
          message: 'Assignment is not ready for publication',
          missingRequirements: readinessCheck.missingRequirements
        });
      }

      // Publish assignment
      assignment.status = 'published';
      assignment.publishedAt = new Date();
      assignment.updatedAt = new Date();
      await assignment.save();

      // Log assignment publication
      await this._logAssignmentAction(instructorId, assignment._id, 'assignment_published', {
        title: assignment.title,
        dueDate: assignment.dueDate
      });

      res.json({
        success: true,
        message: 'Assignment published successfully',
        data: {
          assignmentId: assignment._id,
          status: assignment.status,
          publishedAt: assignment.publishedAt
        }
      });

    } catch (error) {
      console.error('Error in publishAssignment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to publish assignment',
        error: error.message
      });
    }
  }

  /**
   * Get assignment submissions for grading
   * @route GET /api/instructor/assignments/:assignmentId/submissions
   */
  async getSubmissions(req, res) {
    try {
      const { assignmentId } = req.params;
      const {
        page = 1,
        limit = 20,
        status = '',
        sortBy = 'submittedAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Verify assignment ownership
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Build filter
      const filter = { assignment: assignmentId };
      if (status) filter.status = status;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get submissions with pagination
      const [submissions, totalCount] = await Promise.all([
        AssignmentSubmission.find(filter)
          .populate('student', 'name email profilePicture')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        AssignmentSubmission.countDocuments(filter)
      ]);

      res.json({
        success: true,
        data: {
          assignment: {
            id: assignment._id,
            title: assignment.title,
            maxPoints: assignment.maxPoints,
            dueDate: assignment.dueDate
          },
          submissions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalItems: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error in getSubmissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve submissions',
        error: error.message
      });
    }
  }

  /**
   * Grade a submission
   * @route PUT /api/instructor/assignments/submissions/:submissionId/grade
   */
  async gradeSubmission(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { submissionId } = req.params;
      const { grade, feedback, rubricScores = {} } = req.body;
      const instructorId = req.user._id;

      // Find submission and verify assignment ownership
      const submission = await AssignmentSubmission.findById(submissionId)
        .populate({
          path: 'assignment',
          match: { instructor: instructorId }
        });

      if (!submission || !submission.assignment) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found or access denied'
        });
      }

      // Validate grade
      if (grade > submission.assignment.maxPoints) {
        return res.status(400).json({
          success: false,
          message: `Grade cannot exceed maximum points (${submission.assignment.maxPoints})`
        });
      }

      // Update submission
      submission.grade = grade;
      submission.feedback = feedback;
      submission.rubricScores = rubricScores;
      submission.status = 'graded';
      submission.gradedAt = new Date();
      submission.gradedBy = instructorId;
      submission.updatedAt = new Date();

      await submission.save();

      // Log grading action
      await this._logAssignmentAction(instructorId, submission.assignment._id, 'submission_graded', {
        submissionId,
        studentId: submission.student,
        grade,
        maxPoints: submission.assignment.maxPoints
      });

      res.json({
        success: true,
        message: 'Submission graded successfully',
        data: {
          submissionId: submission._id,
          grade: submission.grade,
          status: submission.status,
          gradedAt: submission.gradedAt
        }
      });

    } catch (error) {
      console.error('Error in gradeSubmission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to grade submission',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Get assignment statistics
   */
  async _getAssignmentStats(assignmentId) {
    try {
      const [totalSubmissions, gradedSubmissions, avgGrade] = await Promise.all([
        AssignmentSubmission.countDocuments({ assignment: assignmentId }),
        AssignmentSubmission.countDocuments({ assignment: assignmentId, status: 'graded' }),
        AssignmentSubmission.aggregate([
          { $match: { assignment: new mongoose.Types.ObjectId(assignmentId), status: 'graded' } },
          { $group: { _id: null, avgGrade: { $avg: '$grade' } } }
        ])
      ]);

      return {
        totalSubmissions,
        gradedSubmissions,
        pendingGrading: totalSubmissions - gradedSubmissions,
        averageGrade: avgGrade.length > 0 ? Math.round(avgGrade[0].avgGrade * 100) / 100 : 0
      };
    } catch (error) {
      console.error('Error getting assignment stats:', error);
      return {
        totalSubmissions: 0,
        gradedSubmissions: 0,
        pendingGrading: 0,
        averageGrade: 0
      };
    }
  }

  /**
   * Get detailed assignment statistics
   */
  async _getDetailedAssignmentStats(assignmentId) {
    try {
      const stats = await this._getAssignmentStats(assignmentId);
      
      // Get grade distribution
      const gradeDistribution = await AssignmentSubmission.aggregate([
        { $match: { assignment: new mongoose.Types.ObjectId(assignmentId), status: 'graded' } },
        {
          $bucket: {
            groupBy: '$grade',
            boundaries: [0, 60, 70, 80, 90, 100],
            default: 'other',
            output: { count: { $sum: 1 } }
          }
        }
      ]);

      // Get submission timeline
      const submissionTimeline = await AssignmentSubmission.aggregate([
        { $match: { assignment: new mongoose.Types.ObjectId(assignmentId) } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$submittedAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      return {
        ...stats,
        gradeDistribution,
        submissionTimeline
      };
    } catch (error) {
      console.error('Error getting detailed assignment stats:', error);
      return this._getAssignmentStats(assignmentId);
    }
  }

  /**
   * Get recent submissions
   */
  async _getRecentSubmissions(assignmentId, limit = 5) {
    try {
      return await AssignmentSubmission.find({ assignment: assignmentId })
        .populate('student', 'name email')
        .sort({ submittedAt: -1 })
        .limit(limit)
        .lean();
    } catch (error) {
      console.error('Error getting recent submissions:', error);
      return [];
    }
  }

  /**
   * Check assignment readiness for publication
   */
  _checkAssignmentReadiness(assignment) {
    const checks = {
      hasTitle: !!assignment.title,
      hasDescription: !!assignment.description,
      hasInstructions: !!assignment.instructions,
      hasDueDate: !!assignment.dueDate,
      hasMaxPoints: assignment.maxPoints > 0,
      hasSubmissionType: !!assignment.submissionType
    };

    const passedChecks = Object.values(checks).filter(Boolean).length;
    const totalChecks = Object.keys(checks).length;
    const readinessScore = (passedChecks / totalChecks) * 100;

    return {
      checks,
      readinessScore,
      isReady: readinessScore >= 85,
      missingRequirements: Object.entries(checks)
        .filter(([key, value]) => !value)
        .map(([key]) => key)
    };
  }

  /**
   * Log assignment-related actions
   */
  async _logAssignmentAction(userId, assignmentId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'Assignment',
        targetId: assignmentId,
        details,
        ipAddress: '127.0.0.1',
        userAgent: 'Assignment API'
      });
    } catch (error) {
      console.error('Error logging assignment action:', error);
    }
  }
}

module.exports = new AssignmentController();