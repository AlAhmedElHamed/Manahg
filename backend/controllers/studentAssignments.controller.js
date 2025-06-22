const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

/**
 * Student Assignments Controller
 * Handles assignment submissions, tracking, and management
 */
class StudentAssignmentsController {

  // ==================== ASSIGNMENTS ====================

  /**
   * Get student assignments
   * @route GET /api/student/assignments
   * @desc Get assignments for student with filtering and status
   * @access Private (Student)
   */
  async getAssignments(req, res) {
    try {
      const userId = req.user.id;
      const { 
        courseId, 
        status = 'all', 
        dueDate, 
        page = 1, 
        limit = 20,
        sortBy = 'dueDate',
        sortOrder = 'asc'
      } = req.query;
      const skip = (page - 1) * limit;

      // Build filter for assignments
      const filter = {};
      if (courseId) {
        filter.courseId = courseId;
      }

      // Get student's enrolled courses
      const enrollments = await Enrollment.find({ userId, status: 'active' })
        .select('courseId')
        .lean();
      const enrolledCourseIds = enrollments.map(e => e.courseId);

      if (enrolledCourseIds.length === 0) {
        return res.status(200).json({
          success: true,
          data: {
            assignments: [],
            statistics: {
              total: 0,
              pending: 0,
              submitted: 0,
              graded: 0,
              overdue: 0
            },
            pagination: {
              currentPage: parseInt(page),
              totalPages: 0,
              totalItems: 0,
              hasNext: false,
              hasPrev: false
            }
          }
        });
      }

      // Simulate getting assignments (in real implementation, this would be from Assignment model)
      const assignments = await this._getStudentAssignments(userId, enrolledCourseIds, filter);

      // Filter by status
      let filteredAssignments = assignments;
      if (status !== 'all') {
        filteredAssignments = assignments.filter(a => a.status === status);
      }

      // Filter by due date
      if (dueDate) {
        const targetDate = new Date(dueDate);
        filteredAssignments = filteredAssignments.filter(a => {
          const assignmentDueDate = new Date(a.dueDate);
          return assignmentDueDate.toDateString() === targetDate.toDateString();
        });
      }

      // Sort assignments
      filteredAssignments.sort((a, b) => {
        let aValue = a[sortBy];
        let bValue = b[sortBy];
        
        if (sortBy === 'dueDate' || sortBy === 'submittedAt') {
          aValue = new Date(aValue);
          bValue = new Date(bValue);
        }
        
        if (sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });

      // Paginate
      const paginatedAssignments = filteredAssignments.slice(skip, skip + parseInt(limit));

      // Calculate statistics
      const stats = {
        total: assignments.length,
        pending: assignments.filter(a => a.status === 'pending').length,
        submitted: assignments.filter(a => a.status === 'submitted').length,
        graded: assignments.filter(a => a.status === 'graded').length,
        overdue: assignments.filter(a => a.status === 'overdue').length
      };

      res.status(200).json({
        success: true,
        data: {
          assignments: paginatedAssignments,
          statistics: stats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(filteredAssignments.length / limit),
            totalItems: filteredAssignments.length,
            hasNext: skip + parseInt(limit) < filteredAssignments.length,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting student assignments:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving assignments',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get assignment details
   * @route GET /api/student/assignments/:assignmentId
   * @desc Get detailed assignment information
   * @access Private (Student)
   */
  async getAssignmentDetails(req, res) {
    try {
      const userId = req.user.id;
      const { assignmentId } = req.params;

      // Simulate getting assignment details
      const assignment = await this._getAssignmentById(assignmentId, userId);

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      res.status(200).json({
        success: true,
        data: assignment
      });

    } catch (error) {
      console.error('Error getting assignment details:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving assignment details',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Submit assignment
   * @route POST /api/student/assignments/:assignmentId/submit
   * @desc Submit assignment with files and text
   * @access Private (Student)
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

      const userId = req.user.id;
      const { assignmentId } = req.params;
      const { textSubmission, notes } = req.body;
      const files = req.files || [];

      // Check if assignment exists and is accessible
      const assignment = await this._getAssignmentById(assignmentId, userId);
      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Check if assignment is still open for submission
      const now = new Date();
      const dueDate = new Date(assignment.dueDate);
      if (now > dueDate && !assignment.allowLateSubmission) {
        return res.status(400).json({
          success: false,
          message: 'Assignment submission deadline has passed'
        });
      }

      // Process uploaded files
      const processedFiles = [];
      for (const file of files) {
        processedFiles.push({
          originalName: file.originalname,
          filename: file.filename,
          size: file.size,
          mimetype: file.mimetype,
          uploadedAt: new Date()
        });
      }

      // Create submission
      const submission = {
        id: new mongoose.Types.ObjectId(),
        assignmentId,
        userId,
        textSubmission,
        notes,
        files: processedFiles,
        submittedAt: new Date(),
        status: 'submitted',
        isLate: now > dueDate
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'assignment_submitted',
        resourceType: 'assignment',
        resourceId: assignmentId,
        details: { 
          submissionId: submission.id,
          fileCount: processedFiles.length,
          isLate: submission.isLate
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Assignment submitted successfully',
        data: submission
      });

    } catch (error) {
      console.error('Error submitting assignment:', error);
      res.status(500).json({
        success: false,
        message: 'Error submitting assignment',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get assignment submission
   * @route GET /api/student/assignments/:assignmentId/submission
   * @desc Get student's submission for an assignment
   * @access Private (Student)
   */
  async getSubmission(req, res) {
    try {
      const userId = req.user.id;
      const { assignmentId } = req.params;

      // Simulate getting submission
      const submission = await this._getSubmissionByAssignmentAndUser(assignmentId, userId);

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
      }

      res.status(200).json({
        success: true,
        data: submission
      });

    } catch (error) {
      console.error('Error getting submission:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving submission',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update assignment submission
   * @route PUT /api/student/assignments/:assignmentId/submission
   * @desc Update assignment submission (if allowed)
   * @access Private (Student)
   */
  async updateSubmission(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { assignmentId } = req.params;
      const { textSubmission, notes } = req.body;
      const files = req.files || [];

      // Check if assignment allows resubmission
      const assignment = await this._getAssignmentById(assignmentId, userId);
      if (!assignment || !assignment.allowResubmission) {
        return res.status(400).json({
          success: false,
          message: 'Assignment does not allow resubmission'
        });
      }

      // Get existing submission
      const existingSubmission = await this._getSubmissionByAssignmentAndUser(assignmentId, userId);
      if (!existingSubmission) {
        return res.status(404).json({
          success: false,
          message: 'No existing submission found'
        });
      }

      // Process new files
      const processedFiles = [];
      for (const file of files) {
        processedFiles.push({
          originalName: file.originalname,
          filename: file.filename,
          size: file.size,
          mimetype: file.mimetype,
          uploadedAt: new Date()
        });
      }

      // Update submission
      const updatedSubmission = {
        ...existingSubmission,
        textSubmission,
        notes,
        files: [...existingSubmission.files, ...processedFiles],
        updatedAt: new Date(),
        resubmissionCount: (existingSubmission.resubmissionCount || 0) + 1
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'assignment_resubmitted',
        resourceType: 'assignment',
        resourceId: assignmentId,
        details: { 
          submissionId: existingSubmission.id,
          resubmissionCount: updatedSubmission.resubmissionCount
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Assignment submission updated successfully',
        data: updatedSubmission
      });

    } catch (error) {
      console.error('Error updating submission:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating submission',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Download submission file
   * @route GET /api/student/assignments/submissions/:submissionId/files/:fileId
   * @desc Download a specific file from submission
   * @access Private (Student)
   */
  async downloadSubmissionFile(req, res) {
    try {
      const userId = req.user.id;
      const { submissionId, fileId } = req.params;

      // Simulate getting file info
      const fileInfo = await this._getSubmissionFile(submissionId, fileId, userId);

      if (!fileInfo) {
        return res.status(404).json({
          success: false,
          message: 'File not found or access denied'
        });
      }

      // In real implementation, stream the file
      res.status(200).json({
        success: true,
        message: 'File download initiated',
        data: {
          filename: fileInfo.originalName,
          size: fileInfo.size,
          downloadUrl: `/uploads/assignments/${fileInfo.filename}`
        }
      });

    } catch (error) {
      console.error('Error downloading file:', error);
      res.status(500).json({
        success: false,
        message: 'Error downloading file',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Get student assignments (simulated)
   */
  async _getStudentAssignments(userId, enrolledCourseIds, filter) {
    // Simulate assignments data
    const mockAssignments = [
      {
        id: new mongoose.Types.ObjectId(),
        courseId: enrolledCourseIds[0],
        courseName: 'Advanced JavaScript',
        title: 'Build a React Component Library',
        description: 'Create a reusable component library with TypeScript',
        instructions: 'Build at least 5 components with proper documentation',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxPoints: 100,
        status: 'pending',
        allowLateSubmission: true,
        allowResubmission: true,
        submissionTypes: ['file', 'text'],
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
      },
      {
        id: new mongoose.Types.ObjectId(),
        courseId: enrolledCourseIds[0],
        courseName: 'Advanced JavaScript',
        title: 'API Integration Project',
        description: 'Integrate with a third-party API and display data',
        instructions: 'Use fetch API and handle errors properly',
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        maxPoints: 80,
        status: 'submitted',
        allowLateSubmission: false,
        allowResubmission: false,
        submissionTypes: ['file', 'url'],
        submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        grade: 75,
        feedback: 'Good work! Consider adding more error handling.',
        createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
      },
      {
        id: new mongoose.Types.ObjectId(),
        courseId: enrolledCourseIds[0],
        courseName: 'Advanced JavaScript',
        title: 'Database Design Assignment',
        description: 'Design a database schema for an e-commerce platform',
        instructions: 'Include ER diagram and SQL scripts',
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        maxPoints: 90,
        status: 'overdue',
        allowLateSubmission: true,
        allowResubmission: true,
        submissionTypes: ['file'],
        createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
      }
    ];

    // Apply filters
    let filteredAssignments = mockAssignments;
    if (filter.courseId) {
      filteredAssignments = mockAssignments.filter(a => a.courseId.toString() === filter.courseId);
    }

    return filteredAssignments;
  }

  /**
   * Get assignment by ID (simulated)
   */
  async _getAssignmentById(assignmentId, userId) {
    // Simulate getting assignment
    return {
      id: assignmentId,
      courseId: new mongoose.Types.ObjectId(),
      courseName: 'Advanced JavaScript',
      title: 'Build a React Component Library',
      description: 'Create a reusable component library with TypeScript',
      instructions: 'Build at least 5 components with proper documentation and unit tests',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxPoints: 100,
      allowLateSubmission: true,
      allowResubmission: true,
      submissionTypes: ['file', 'text'],
      rubric: [
        { criteria: 'Code Quality', points: 30, description: 'Clean, readable, and well-structured code' },
        { criteria: 'Functionality', points: 40, description: 'Components work as expected' },
        { criteria: 'Documentation', points: 20, description: 'Comprehensive documentation' },
        { criteria: 'Testing', points: 10, description: 'Unit tests coverage' }
      ],
      resources: [
        { title: 'React Component Patterns', url: 'https://example.com/patterns' },
        { title: 'TypeScript Guide', url: 'https://example.com/typescript' }
      ],
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    };
  }

  /**
   * Get submission by assignment and user (simulated)
   */
  async _getSubmissionByAssignmentAndUser(assignmentId, userId) {
    // Simulate getting submission
    return {
      id: new mongoose.Types.ObjectId(),
      assignmentId,
      userId,
      textSubmission: 'I have created a comprehensive component library with 5 reusable components...',
      notes: 'Please note that I added extra accessibility features.',
      files: [
        {
          id: new mongoose.Types.ObjectId(),
          originalName: 'component-library.zip',
          filename: 'comp-lib-123456.zip',
          size: 2048576,
          mimetype: 'application/zip',
          uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        }
      ],
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      status: 'submitted',
      isLate: false,
      resubmissionCount: 0
    };
  }

  /**
   * Get submission file (simulated)
   */
  async _getSubmissionFile(submissionId, fileId, userId) {
    // Simulate getting file info
    return {
      id: fileId,
      submissionId,
      originalName: 'component-library.zip',
      filename: 'comp-lib-123456.zip',
      size: 2048576,
      mimetype: 'application/zip',
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    };
  }
}

module.exports = new StudentAssignmentsController();