const AssignmentSubmission = require('../models/assignmentSubmission.model');
const Assignment = require('../models/assignment.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const User = require('../models/user.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

/**
 * Assignment Submission Controller
 * Handles student assignment submissions and viewing
 * Part of Phase 2: Assessment Systems
 */
class AssignmentSubmissionController {

  /**
   * Get student's assignments for a course
   * @route GET /api/student/assignments
   */
  async getStudentAssignments(req, res) {
    try {
      const {
        courseId,
        status = '',
        page = 1,
        limit = 20,
        sortBy = 'dueDate',
        sortOrder = 'asc'
      } = req.query;

      const studentId = req.user._id;
      const skip = (page - 1) * limit;

      // Verify enrollment if courseId is provided
      if (courseId) {
        const enrollment = await Enrollment.findOne({
          student: studentId,
          course: courseId,
          status: 'active'
        });

        if (!enrollment) {
          return res.status(403).json({
            success: false,
            message: 'Not enrolled in this course'
          });
        }
      }

      // Build assignment filter
      const assignmentFilter = {
        status: 'published'
      };
      if (courseId) assignmentFilter.course = courseId;

      // Get published assignments
      const assignments = await Assignment.find(assignmentFilter)
        .populate('course', 'title')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      // Get student's submissions for these assignments
      const assignmentIds = assignments.map(a => a._id);
      const submissions = await AssignmentSubmission.find({
        assignment: { $in: assignmentIds },
        student: studentId
      }).lean();

      // Create submission lookup
      const submissionLookup = {};
      submissions.forEach(sub => {
        submissionLookup[sub.assignment.toString()] = sub;
      });

      // Combine assignments with submission status
      const assignmentsWithStatus = assignments.map(assignment => {
        const submission = submissionLookup[assignment._id.toString()];
        const now = new Date();
        const isOverdue = assignment.dueDate < now;
        
        let submissionStatus = 'not_submitted';
        if (submission) {
          submissionStatus = submission.status;
        } else if (isOverdue) {
          submissionStatus = 'overdue';
        }

        return {
          ...assignment,
          submission: submission || null,
          submissionStatus,
          isOverdue,
          canSubmit: !isOverdue || assignment.settings?.allowLateSubmissions
        };
      });

      // Filter by status if provided
      let filteredAssignments = assignmentsWithStatus;
      if (status) {
        filteredAssignments = assignmentsWithStatus.filter(a => a.submissionStatus === status);
      }

      const totalCount = filteredAssignments.length;

      res.json({
        success: true,
        data: {
          assignments: filteredAssignments,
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
      console.error('Error in getStudentAssignments:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve assignments',
        error: error.message
      });
    }
  }

  /**
   * Get assignment details for student
   * @route GET /api/student/assignments/:assignmentId
   */
  async getAssignmentDetails(req, res) {
    try {
      const { assignmentId } = req.params;
      const studentId = req.user._id;

      // Get assignment
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        status: 'published'
      })
        .populate('course', 'title')
        .populate('instructor', 'name email')
        .lean();

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or not published'
        });
      }

      // Verify enrollment
      const enrollment = await Enrollment.findOne({
        student: studentId,
        course: assignment.course._id,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in this course'
        });
      }

      // Get student's submission if exists
      const submission = await AssignmentSubmission.findOne({
        assignment: assignmentId,
        student: studentId
      }).lean();

      // Calculate submission status
      const now = new Date();
      const isOverdue = assignment.dueDate < now;
      let submissionStatus = 'not_submitted';
      
      if (submission) {
        submissionStatus = submission.status;
      } else if (isOverdue) {
        submissionStatus = 'overdue';
      }

      const canSubmit = !submission || 
        (submission.status === 'draft') || 
        (!isOverdue || assignment.settings?.allowLateSubmissions);

      res.json({
        success: true,
        data: {
          assignment,
          submission,
          submissionStatus,
          isOverdue,
          canSubmit,
          timeRemaining: isOverdue ? 0 : assignment.dueDate - now
        }
      });

    } catch (error) {
      console.error('Error in getAssignmentDetails:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve assignment details',
        error: error.message
      });
    }
  }

  /**
   * Submit an assignment
   * @route POST /api/student/assignments/:assignmentId/submit
   */
  async submitAssignment(req, res) {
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
      const { textSubmission, urlSubmission, comments = '' } = req.body;
      const studentId = req.user._id;

      // Get assignment
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        status: 'published'
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or not published'
        });
      }

      // Verify enrollment
      const enrollment = await Enrollment.findOne({
        student: studentId,
        course: assignment.course,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in this course'
        });
      }

      // Check if submission is allowed
      const now = new Date();
      const isOverdue = assignment.dueDate < now;
      
      if (isOverdue && !assignment.settings?.allowLateSubmissions) {
        return res.status(403).json({
          success: false,
          message: 'Assignment deadline has passed and late submissions are not allowed'
        });
      }

      // Check existing submission
      let submission = await AssignmentSubmission.findOne({
        assignment: assignmentId,
        student: studentId
      });

      // Check attempt limits
      if (submission && submission.status === 'submitted') {
        const maxAttempts = assignment.settings?.maxAttempts || 1;
        if (submission.attemptNumber >= maxAttempts) {
          return res.status(403).json({
            success: false,
            message: `Maximum attempts (${maxAttempts}) reached for this assignment`
          });
        }
      }

      // Prepare submission data
      const submissionData = {
        textSubmission,
        urlSubmission,
        comments,
        submittedAt: new Date(),
        status: 'submitted',
        isLate: isOverdue,
        updatedAt: new Date()
      };

      // Handle file uploads if present
      if (req.files && req.files.length > 0) {
        submissionData.fileSubmissions = req.files.map(file => ({
          filename: file.filename,
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          path: file.path
        }));
      }

      if (submission) {
        // Update existing submission
        submissionData.attemptNumber = (submission.attemptNumber || 1) + 1;
        Object.assign(submission, submissionData);
        await submission.save();
      } else {
        // Create new submission
        submissionData.assignment = assignmentId;
        submissionData.student = studentId;
        submissionData.attemptNumber = 1;
        submission = new AssignmentSubmission(submissionData);
        await submission.save();
      }

      // Log submission
      await this._logSubmissionAction(studentId, assignmentId, 'assignment_submitted', {
        submissionId: submission._id,
        attemptNumber: submission.attemptNumber,
        isLate: submission.isLate
      });

      res.json({
        success: true,
        message: 'Assignment submitted successfully',
        data: {
          submissionId: submission._id,
          submittedAt: submission.submittedAt,
          attemptNumber: submission.attemptNumber,
          status: submission.status,
          isLate: submission.isLate
        }
      });

    } catch (error) {
      console.error('Error in submitAssignment:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit assignment',
        error: error.message
      });
    }
  }

  /**
   * Save assignment as draft
   * @route POST /api/student/assignments/:assignmentId/draft
   */
  async saveDraft(req, res) {
    try {
      const { assignmentId } = req.params;
      const { textSubmission, urlSubmission, comments = '' } = req.body;
      const studentId = req.user._id;

      // Get assignment
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        status: 'published'
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or not published'
        });
      }

      // Verify enrollment
      const enrollment = await Enrollment.findOne({
        student: studentId,
        course: assignment.course,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in this course'
        });
      }

      // Find or create draft submission
      let submission = await AssignmentSubmission.findOne({
        assignment: assignmentId,
        student: studentId
      });

      const draftData = {
        textSubmission,
        urlSubmission,
        comments,
        status: 'draft',
        updatedAt: new Date()
      };

      if (submission && submission.status === 'submitted') {
        return res.status(400).json({
          success: false,
          message: 'Cannot save draft for already submitted assignment'
        });
      }

      if (submission) {
        // Update existing draft
        Object.assign(submission, draftData);
        await submission.save();
      } else {
        // Create new draft
        draftData.assignment = assignmentId;
        draftData.student = studentId;
        submission = new AssignmentSubmission(draftData);
        await submission.save();
      }

      res.json({
        success: true,
        message: 'Draft saved successfully',
        data: {
          submissionId: submission._id,
          status: submission.status,
          updatedAt: submission.updatedAt
        }
      });

    } catch (error) {
      console.error('Error in saveDraft:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to save draft',
        error: error.message
      });
    }
  }

  /**
   * Get submission details
   * @route GET /api/student/assignments/submissions/:submissionId
   */
  async getSubmissionDetails(req, res) {
    try {
      const { submissionId } = req.params;
      const studentId = req.user._id;

      const submission = await AssignmentSubmission.findOne({
        _id: submissionId,
        student: studentId
      })
        .populate({
          path: 'assignment',
          populate: {
            path: 'course',
            select: 'title'
          }
        })
        .lean();

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found or access denied'
        });
      }

      res.json({
        success: true,
        data: {
          submission
        }
      });

    } catch (error) {
      console.error('Error in getSubmissionDetails:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve submission details',
        error: error.message
      });
    }
  }

  /**
   * Get student's submission history for an assignment
   * @route GET /api/student/assignments/:assignmentId/history
   */
  async getSubmissionHistory(req, res) {
    try {
      const { assignmentId } = req.params;
      const studentId = req.user._id;

      // Verify assignment access
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        status: 'published'
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found'
        });
      }

      // Verify enrollment
      const enrollment = await Enrollment.findOne({
        student: studentId,
        course: assignment.course,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in this course'
        });
      }

      // Get submission history
      const submissions = await AssignmentSubmission.find({
        assignment: assignmentId,
        student: studentId
      })
        .sort({ createdAt: -1 })
        .lean();

      res.json({
        success: true,
        data: {
          assignment: {
            id: assignment._id,
            title: assignment.title,
            maxPoints: assignment.maxPoints,
            dueDate: assignment.dueDate
          },
          submissions
        }
      });

    } catch (error) {
      console.error('Error in getSubmissionHistory:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve submission history',
        error: error.message
      });
    }
  }

  /**
   * Download submission file
   * @route GET /api/student/assignments/submissions/:submissionId/files/:fileId
   */
  async downloadSubmissionFile(req, res) {
    try {
      const { submissionId, fileId } = req.params;
      const studentId = req.user._id;

      const submission = await AssignmentSubmission.findOne({
        _id: submissionId,
        student: studentId
      });

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found or access denied'
        });
      }

      const file = submission.fileSubmissions.find(f => f._id.toString() === fileId);
      if (!file) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Check if file exists
      try {
        await fs.access(file.path);
      } catch (error) {
        return res.status(404).json({
          success: false,
          message: 'File not found on server'
        });
      }

      res.download(file.path, file.originalName);

    } catch (error) {
      console.error('Error in downloadSubmissionFile:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to download file',
        error: error.message
      });
    }
  }

  // Helper Methods

  /**
   * Log submission-related actions
   */
  async _logSubmissionAction(userId, assignmentId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action,
        targetType: 'AssignmentSubmission',
        targetId: assignmentId,
        details,
        ipAddress: '127.0.0.1',
        userAgent: 'Assignment Submission API'
      });
    } catch (error) {
      console.error('Error logging submission action:', error);
    }
  }
}

module.exports = new AssignmentSubmissionController();