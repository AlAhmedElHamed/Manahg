const Assignment = require('../models/assignment.model');
const AssignmentSubmission = require('../models/assignmentSubmission.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const Notification = require('../models/notification.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const fs = require('fs').promises;
const path = require('path');

/**
 * Assignment Submission Management Controller
 * Handles instructor assignment submission management and grading
 * Part of Phase 2: Assessment Systems
 */
class AssignmentSubmissionManagementController {

  /**
   * Get all submissions for an assignment
   * @route GET /api/instructor/assignments/:assignmentId/submissions
   */
  async getSubmissions(req, res) {
    try {
      const { assignmentId } = req.params;
      const {
        status,
        gradeStatus,
        page = 1,
        limit = 20,
        search = '',
        sortBy = 'submittedAt',
        sortOrder = 'desc'
      } = req.query;

      const instructorId = req.user._id;
      const skip = (page - 1) * limit;

      // Verify assignment ownership
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      }).populate('course', 'title');

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Build filter
      const filter = { assignment: assignmentId };
      if (status) filter.status = status;
      if (gradeStatus) filter.gradeStatus = gradeStatus;
      if (search) {
        // Search in student names or submission content
        const students = await User.find({
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }).select('_id');
        
        filter.$or = [
          { student: { $in: students.map(s => s._id) } },
          { content: { $regex: search, $options: 'i' } }
        ];
      }

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get submissions with pagination
      const [submissions, totalCount] = await Promise.all([
        AssignmentSubmission.find(filter)
          .populate('student', 'name email avatar')
          .populate('gradedBy', 'name')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        AssignmentSubmission.countDocuments(filter)
      ]);

      // Get assignment statistics
      const stats = await this._getAssignmentStats(assignmentId);

      res.json({
        success: true,
        data: {
          assignment: {
            _id: assignment._id,
            title: assignment.title,
            course: assignment.course,
            dueDate: assignment.dueDate,
            maxPoints: assignment.maxPoints
          },
          submissions,
          stats,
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
      console.error('Error fetching submissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch submissions',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get submission by ID
   * @route GET /api/instructor/assignments/:assignmentId/submissions/:submissionId
   */
  async getSubmissionById(req, res) {
    try {
      const { assignmentId, submissionId } = req.params;
      const instructorId = req.user._id;

      // Verify assignment ownership
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      }).populate('course', 'title');

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Get submission
      const submission = await AssignmentSubmission.findOne({
        _id: submissionId,
        assignment: assignmentId
      })
        .populate('student', 'name email avatar')
        .populate('gradedBy', 'name email')
        .populate('peerReviews.reviewer', 'name')
        .populate('assignment', 'title maxPoints rubric');

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
      }

      // Get submission history if available
      const submissionHistory = await this._getSubmissionHistory(submissionId);

      res.json({
        success: true,
        data: {
          submission: {
            ...submission.toObject(),
            history: submissionHistory
          }
        }
      });

    } catch (error) {
      console.error('Error fetching submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch submission',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Grade a submission
   * @route POST /api/instructor/assignments/:assignmentId/submissions/:submissionId/grade
   */
  async gradeSubmission(req, res) {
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

      const { assignmentId, submissionId } = req.params;
      const {
        grade,
        feedback,
        rubricScores = {},
        isComplete = true,
        privateNotes = ''
      } = req.body;

      const instructorId = req.user._id;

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

      // Get submission
      const submission = await AssignmentSubmission.findOne({
        _id: submissionId,
        assignment: assignmentId
      }).populate('student', 'name email');

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
      }

      // Validate grade
      if (grade < 0 || grade > assignment.maxPoints) {
        return res.status(400).json({
          success: false,
          message: `Grade must be between 0 and ${assignment.maxPoints}`
        });
      }

      // Update submission with grade
      submission.grade = grade;
      submission.feedback = feedback;
      submission.rubricScores = rubricScores;
      submission.gradeStatus = isComplete ? 'graded' : 'in_progress';
      submission.gradedBy = instructorId;
      submission.gradedAt = new Date();
      submission.privateNotes = privateNotes;

      await submission.save();

      // Send notification to student if grading is complete
      if (isComplete) {
        await this._sendGradeNotification(submission, assignment);
      }

      // Log action
      await this._logSubmissionAction(instructorId, submissionId, 'grade_submission', {
        assignmentId,
        studentId: submission.student._id,
        grade,
        isComplete
      });

      res.json({
        success: true,
        message: isComplete ? 'Submission graded successfully' : 'Grade saved as draft',
        data: {
          submission: {
            _id: submission._id,
            grade: submission.grade,
            gradeStatus: submission.gradeStatus,
            gradedAt: submission.gradedAt
          }
        }
      });

    } catch (error) {
      console.error('Error grading submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to grade submission',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Bulk grade submissions
   * @route POST /api/instructor/assignments/:assignmentId/submissions/bulk-grade
   */
  async bulkGradeSubmissions(req, res) {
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

      const { assignmentId } = req.params;
      const { submissions } = req.body;
      const instructorId = req.user._id;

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

      if (!Array.isArray(submissions) || submissions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Submissions array is required and must not be empty'
        });
      }

      const results = {
        successful: [],
        failed: [],
        total: submissions.length
      };

      // Process each submission
      for (const submissionData of submissions) {
        try {
          const { submissionId, grade, feedback, rubricScores } = submissionData;

          // Validate grade
          if (grade < 0 || grade > assignment.maxPoints) {
            results.failed.push({
              submissionId,
              error: `Grade must be between 0 and ${assignment.maxPoints}`
            });
            continue;
          }

          // Find and update submission
          const submission = await AssignmentSubmission.findOne({
            _id: submissionId,
            assignment: assignmentId
          }).populate('student', 'name email');

          if (!submission) {
            results.failed.push({
              submissionId,
              error: 'Submission not found'
            });
            continue;
          }

          // Update submission
          submission.grade = grade;
          submission.feedback = feedback || '';
          submission.rubricScores = rubricScores || {};
          submission.gradeStatus = 'graded';
          submission.gradedBy = instructorId;
          submission.gradedAt = new Date();

          await submission.save();

          // Send notification
          await this._sendGradeNotification(submission, assignment);

          results.successful.push({
            submissionId,
            studentName: submission.student.name,
            grade
          });

        } catch (error) {
          results.failed.push({
            submissionId: submissionData.submissionId,
            error: error.message
          });
        }
      }

      // Log action
      await this._logSubmissionAction(instructorId, null, 'bulk_grade_submissions', {
        assignmentId,
        totalSubmissions: results.total,
        successfulGrades: results.successful.length,
        failedGrades: results.failed.length
      });

      res.json({
        success: true,
        message: `Bulk grading completed. ${results.successful.length} submissions graded successfully, ${results.failed.length} failed.`,
        data: results
      });

    } catch (error) {
      console.error('Error bulk grading submissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to bulk grade submissions',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Download submission files
   * @route GET /api/instructor/assignments/:assignmentId/submissions/:submissionId/download
   */
  async downloadSubmissionFiles(req, res) {
    try {
      const { assignmentId, submissionId } = req.params;
      const instructorId = req.user._id;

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

      // Get submission
      const submission = await AssignmentSubmission.findOne({
        _id: submissionId,
        assignment: assignmentId
      }).populate('student', 'name');

      if (!submission) {
        return res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
      }

      if (!submission.attachments || submission.attachments.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'No files found for this submission'
        });
      }

      // For single file, return the file directly
      if (submission.attachments.length === 1) {
        const filePath = submission.attachments[0].path;
        const fileName = submission.attachments[0].originalName;
        
        try {
          await fs.access(filePath);
          res.download(filePath, fileName);
        } catch (error) {
          return res.status(404).json({
            success: false,
            message: 'File not found on server'
          });
        }
      } else {
        // For multiple files, create a zip (simplified response for now)
        res.json({
          success: true,
          message: 'Multiple files found',
          data: {
            files: submission.attachments.map(file => ({
              name: file.originalName,
              size: file.size,
              downloadUrl: `/api/instructor/assignments/${assignmentId}/submissions/${submissionId}/files/${file._id}`
            }))
          }
        });
      }

      // Log action
      await this._logSubmissionAction(instructorId, submissionId, 'download_submission', {
        assignmentId,
        fileCount: submission.attachments.length
      });

    } catch (error) {
      console.error('Error downloading submission files:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to download submission files',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Export grades for assignment
   * @route GET /api/instructor/assignments/:assignmentId/submissions/export
   */
  async exportGrades(req, res) {
    try {
      const { assignmentId } = req.params;
      const { format = 'csv' } = req.query;
      const instructorId = req.user._id;

      // Verify assignment ownership
      const assignment = await Assignment.findOne({
        _id: assignmentId,
        instructor: instructorId
      }).populate('course', 'title');

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: 'Assignment not found or access denied'
        });
      }

      // Get all submissions
      const submissions = await AssignmentSubmission.find({
        assignment: assignmentId
      })
        .populate('student', 'name email')
        .sort({ 'student.name': 1 });

      // Generate export data
      const exportData = submissions.map(submission => ({
        studentName: submission.student.name,
        studentEmail: submission.student.email,
        submittedAt: submission.submittedAt,
        grade: submission.grade || 'Not graded',
        gradeStatus: submission.gradeStatus,
        feedback: submission.feedback || '',
        gradedAt: submission.gradedAt || 'Not graded'
      }));

      if (format === 'csv') {
        // Generate CSV
        const csv = this._generateCSV(exportData);
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${assignment.title}_grades.csv"`);
        res.send(csv);
      } else {
        // Return JSON
        res.json({
          success: true,
          data: {
            assignment: {
              title: assignment.title,
              course: assignment.course.title,
              maxPoints: assignment.maxPoints
            },
            submissions: exportData,
            exportedAt: new Date()
          }
        });
      }

      // Log action
      await this._logSubmissionAction(instructorId, null, 'export_grades', {
        assignmentId,
        format,
        submissionCount: submissions.length
      });

    } catch (error) {
      console.error('Error exporting grades:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to export grades',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get grading analytics for assignment
   * @route GET /api/instructor/assignments/:assignmentId/analytics
   */
  async getGradingAnalytics(req, res) {
    try {
      const { assignmentId } = req.params;
      const instructorId = req.user._id;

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

      // Get comprehensive analytics
      const analytics = await this._getComprehensiveAnalytics(assignmentId);

      res.json({
        success: true,
        data: {
          assignment: {
            _id: assignment._id,
            title: assignment.title,
            maxPoints: assignment.maxPoints,
            dueDate: assignment.dueDate
          },
          analytics
        }
      });

    } catch (error) {
      console.error('Error fetching grading analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch grading analytics',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Helper methods

  async _getAssignmentStats(assignmentId) {
    try {
      const submissions = await AssignmentSubmission.find({ assignment: assignmentId });
      
      const stats = {
        totalSubmissions: submissions.length,
        graded: submissions.filter(s => s.gradeStatus === 'graded').length,
        pending: submissions.filter(s => s.gradeStatus === 'pending').length,
        inProgress: submissions.filter(s => s.gradeStatus === 'in_progress').length,
        late: submissions.filter(s => s.isLate).length
      };

      // Calculate grade statistics for graded submissions
      const gradedSubmissions = submissions.filter(s => s.grade !== null && s.grade !== undefined);
      if (gradedSubmissions.length > 0) {
        const grades = gradedSubmissions.map(s => s.grade);
        stats.gradeStats = {
          average: grades.reduce((sum, grade) => sum + grade, 0) / grades.length,
          highest: Math.max(...grades),
          lowest: Math.min(...grades),
          median: this._calculateMedian(grades)
        };
      }

      return stats;
    } catch (error) {
      console.error('Error getting assignment stats:', error);
      return null;
    }
  }

  async _getSubmissionHistory(submissionId) {
    try {
      // This would typically come from a submission history/audit table
      // For now, return basic history from the submission itself
      const submission = await AssignmentSubmission.findById(submissionId);
      
      return [
        {
          action: 'submitted',
          timestamp: submission.submittedAt,
          details: 'Initial submission'
        },
        ...(submission.gradedAt ? [{
          action: 'graded',
          timestamp: submission.gradedAt,
          details: `Graded: ${submission.grade} points`
        }] : [])
      ];
    } catch (error) {
      console.error('Error getting submission history:', error);
      return [];
    }
  }

  async _sendGradeNotification(submission, assignment) {
    try {
      await Notification.create({
        user: submission.student._id,
        type: 'grade_received',
        title: `Assignment Graded: ${assignment.title}`,
        message: `Your assignment "${assignment.title}" has been graded. Score: ${submission.grade}/${assignment.maxPoints}`,
        data: {
          assignmentId: assignment._id,
          submissionId: submission._id,
          grade: submission.grade,
          maxPoints: assignment.maxPoints
        }
      });
    } catch (error) {
      console.error('Error sending grade notification:', error);
    }
  }

  async _getComprehensiveAnalytics(assignmentId) {
    try {
      const submissions = await AssignmentSubmission.find({ assignment: assignmentId })
        .populate('student', 'name');

      const gradedSubmissions = submissions.filter(s => s.grade !== null && s.grade !== undefined);
      const grades = gradedSubmissions.map(s => s.grade);

      return {
        submission: {
          total: submissions.length,
          graded: gradedSubmissions.length,
          pending: submissions.filter(s => s.gradeStatus === 'pending').length,
          late: submissions.filter(s => s.isLate).length,
          onTime: submissions.filter(s => !s.isLate).length
        },
        grades: grades.length > 0 ? {
          average: grades.reduce((sum, grade) => sum + grade, 0) / grades.length,
          highest: Math.max(...grades),
          lowest: Math.min(...grades),
          median: this._calculateMedian(grades),
          distribution: this._getGradeDistribution(grades)
        } : null,
        timeline: {
          submissionsByDay: this._getSubmissionTimeline(submissions),
          gradingProgress: this._getGradingProgress(submissions)
        }
      };
    } catch (error) {
      console.error('Error getting comprehensive analytics:', error);
      return null;
    }
  }

  _calculateMedian(numbers) {
    const sorted = [...numbers].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    
    if (sorted.length % 2 === 0) {
      return (sorted[middle - 1] + sorted[middle]) / 2;
    }
    return sorted[middle];
  }

  _getGradeDistribution(grades) {
    const distribution = {
      'A (90-100)': 0,
      'B (80-89)': 0,
      'C (70-79)': 0,
      'D (60-69)': 0,
      'F (0-59)': 0
    };

    grades.forEach(grade => {
      if (grade >= 90) distribution['A (90-100)']++;
      else if (grade >= 80) distribution['B (80-89)']++;
      else if (grade >= 70) distribution['C (70-79)']++;
      else if (grade >= 60) distribution['D (60-69)']++;
      else distribution['F (0-59)']++;
    });

    return distribution;
  }

  _getSubmissionTimeline(submissions) {
    // Group submissions by day
    const timeline = {};
    submissions.forEach(submission => {
      const date = submission.submittedAt.toISOString().split('T')[0];
      timeline[date] = (timeline[date] || 0) + 1;
    });
    return timeline;
  }

  _getGradingProgress(submissions) {
    // Track grading progress over time
    const gradedSubmissions = submissions.filter(s => s.gradedAt);
    const progress = {};
    
    gradedSubmissions.forEach(submission => {
      const date = submission.gradedAt.toISOString().split('T')[0];
      progress[date] = (progress[date] || 0) + 1;
    });
    
    return progress;
  }

  _generateCSV(data) {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          // Escape commas and quotes in CSV
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');
    
    return csvContent;
  }

  async _logSubmissionAction(userId, submissionId, action, details = {}) {
    try {
      await AuditLog.create({
        user: userId,
        action: `submission_${action}`,
        targetType: 'AssignmentSubmission',
        targetId: submissionId,
        details,
        ipAddress: '127.0.0.1', // This should come from request in real implementation
        userAgent: 'Assignment Submission API'
      });
    } catch (error) {
      console.error('Error logging submission action:', error);
    }
  }
}

module.exports = new AssignmentSubmissionManagementController();