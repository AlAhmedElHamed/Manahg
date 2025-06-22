const Assignment = require('../models/assignment.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const AssignmentSubmission = require('../models/assignmentSubmission.model');
const auditLogger = require('../utils/auditLogger');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Plagiarism Detection Controller
 * Handles plagiarism detection and analysis for assignments
 */

/**
 * Analyze submission for plagiarism
 * @route POST /api/instructor/assignments/:assignmentId/submissions/:submissionId/plagiarism-check
 */
const analyzePlagiarism = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { assignmentId, submissionId } = req.params;
    const { checkType = 'comprehensive', sources = ['internal', 'web'] } = req.body;
    const instructorId = req.user.id;

    // Verify assignment ownership
    const assignment = await Assignment.findById(assignmentId)
      .populate('course', 'instructor');
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (assignment.course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only check plagiarism for your own assignments'
      });
    }

    // Get submission
    const submission = await AssignmentSubmission.findById(submissionId)
      .populate('student', 'firstName lastName email');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (submission.assignment.toString() !== assignmentId) {
      return res.status(400).json({
        success: false,
        message: 'Submission does not belong to this assignment'
      });
    }

    // Simulate plagiarism detection analysis
    const plagiarismResult = await performPlagiarismAnalysis(submission, checkType, sources);

    // Update submission with plagiarism results
    submission.plagiarismCheck = {
      status: 'completed',
      checkedAt: new Date(),
      checkedBy: instructorId,
      result: plagiarismResult,
      checkType,
      sources
    };
    await submission.save();

    // Log the action
    await auditLogger.log({
      action: 'PLAGIARISM_CHECK_PERFORMED',
      userId: instructorId,
      resourceType: 'assignment_submission',
      resourceId: submissionId,
      details: {
        assignmentId,
        studentId: submission.student._id,
        similarityScore: plagiarismResult.overallSimilarity,
        checkType,
        sources
      }
    });

    res.json({
      success: true,
      message: 'Plagiarism analysis completed',
      data: {
        submissionId,
        studentName: `${submission.student.firstName} ${submission.student.lastName}`,
        plagiarismResult,
        checkedAt: submission.plagiarismCheck.checkedAt
      }
    });

  } catch (error) {
    console.error('Error analyzing plagiarism:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze plagiarism',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get plagiarism report for assignment
 * @route GET /api/instructor/assignments/:assignmentId/plagiarism-report
 */
const getPlagiarismReport = async (req, res) => {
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
    const { threshold = 25, sortBy = 'similarity', order = 'desc' } = req.query;
    const instructorId = req.user.id;

    // Verify assignment ownership
    const assignment = await Assignment.findById(assignmentId)
      .populate('course', 'instructor title');
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (assignment.course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view reports for your own assignments'
      });
    }

    // Get all submissions with plagiarism checks
    const submissions = await AssignmentSubmission.find({
      assignment: assignmentId,
      'plagiarismCheck.status': 'completed'
    })
    .populate('student', 'firstName lastName email')
    .sort({ [`plagiarismCheck.result.overallSimilarity`]: order === 'desc' ? -1 : 1 });

    // Filter by threshold and prepare report data
    const reportData = submissions
      .filter(sub => sub.plagiarismCheck.result.overallSimilarity >= threshold)
      .map(submission => ({
        submissionId: submission._id,
        student: {
          id: submission.student._id,
          name: `${submission.student.firstName} ${submission.student.lastName}`,
          email: submission.student.email
        },
        similarityScore: submission.plagiarismCheck.result.overallSimilarity,
        flaggedSources: submission.plagiarismCheck.result.matches.length,
        riskLevel: getRiskLevel(submission.plagiarismCheck.result.overallSimilarity),
        checkedAt: submission.plagiarismCheck.checkedAt,
        topMatches: submission.plagiarismCheck.result.matches.slice(0, 3)
      }));

    // Generate summary statistics
    const summary = {
      totalSubmissions: submissions.length,
      checkedSubmissions: submissions.length,
      flaggedSubmissions: reportData.length,
      averageSimilarity: submissions.reduce((sum, sub) => 
        sum + sub.plagiarismCheck.result.overallSimilarity, 0) / submissions.length,
      highRiskCount: reportData.filter(item => item.riskLevel === 'high').length,
      mediumRiskCount: reportData.filter(item => item.riskLevel === 'medium').length,
      lowRiskCount: reportData.filter(item => item.riskLevel === 'low').length
    };

    res.json({
      success: true,
      data: {
        assignment: {
          id: assignment._id,
          title: assignment.title,
          course: assignment.course.title
        },
        summary,
        flaggedSubmissions: reportData,
        threshold,
        generatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Error generating plagiarism report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate plagiarism report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Bulk plagiarism check for assignment
 * @route POST /api/instructor/assignments/:assignmentId/bulk-plagiarism-check
 */
const bulkPlagiarismCheck = async (req, res) => {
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
    const { checkType = 'comprehensive', sources = ['internal', 'web'], submissionIds } = req.body;
    const instructorId = req.user.id;

    // Verify assignment ownership
    const assignment = await Assignment.findById(assignmentId)
      .populate('course', 'instructor');
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (assignment.course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only check plagiarism for your own assignments'
      });
    }

    // Get submissions to check
    const query = { assignment: assignmentId };
    if (submissionIds && submissionIds.length > 0) {
      query._id = { $in: submissionIds };
    }

    const submissions = await AssignmentSubmission.find(query)
      .populate('student', 'firstName lastName email');

    if (submissions.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No submissions found to check'
      });
    }

    // Process plagiarism checks
    const results = [];
    for (const submission of submissions) {
      try {
        const plagiarismResult = await performPlagiarismAnalysis(submission, checkType, sources);
        
        submission.plagiarismCheck = {
          status: 'completed',
          checkedAt: new Date(),
          checkedBy: instructorId,
          result: plagiarismResult,
          checkType,
          sources
        };
        await submission.save();

        results.push({
          submissionId: submission._id,
          studentName: `${submission.student.firstName} ${submission.student.lastName}`,
          status: 'completed',
          similarityScore: plagiarismResult.overallSimilarity
        });
      } catch (error) {
        results.push({
          submissionId: submission._id,
          studentName: `${submission.student.firstName} ${submission.student.lastName}`,
          status: 'failed',
          error: error.message
        });
      }
    }

    // Log the bulk action
    await auditLogger.log({
      action: 'BULK_PLAGIARISM_CHECK_PERFORMED',
      userId: instructorId,
      resourceType: 'assignment',
      resourceId: assignmentId,
      details: {
        submissionsChecked: results.length,
        successfulChecks: results.filter(r => r.status === 'completed').length,
        failedChecks: results.filter(r => r.status === 'failed').length,
        checkType,
        sources
      }
    });

    res.json({
      success: true,
      message: 'Bulk plagiarism check completed',
      data: {
        assignmentId,
        totalSubmissions: results.length,
        successfulChecks: results.filter(r => r.status === 'completed').length,
        failedChecks: results.filter(r => r.status === 'failed').length,
        results,
        processedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Error performing bulk plagiarism check:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to perform bulk plagiarism check',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get plagiarism settings
 * @route GET /api/instructor/assignments/plagiarism-settings
 */
const getPlagiarismSettings = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // Get instructor's plagiarism settings (could be stored in user preferences)
    const instructor = await User.findById(instructorId);
    
    const defaultSettings = {
      defaultThreshold: 25,
      autoCheckEnabled: false,
      sources: ['internal', 'web'],
      checkType: 'comprehensive',
      notifications: {
        highSimilarity: true,
        completedChecks: false
      },
      excludeQuotes: true,
      excludeBibliography: true,
      minimumWordCount: 100
    };

    const settings = instructor.plagiarismSettings || defaultSettings;

    res.json({
      success: true,
      data: settings
    });

  } catch (error) {
    console.error('Error getting plagiarism settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get plagiarism settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update plagiarism settings
 * @route PUT /api/instructor/assignments/plagiarism-settings
 */
const updatePlagiarismSettings = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const instructorId = req.user.id;
    const settings = req.body;

    // Update instructor's plagiarism settings
    await User.findByIdAndUpdate(instructorId, {
      plagiarismSettings: settings
    });

    // Log the action
    await auditLogger.log({
      action: 'PLAGIARISM_SETTINGS_UPDATED',
      userId: instructorId,
      resourceType: 'user_settings',
      resourceId: instructorId,
      details: { updatedSettings: Object.keys(settings) }
    });

    res.json({
      success: true,
      message: 'Plagiarism settings updated successfully',
      data: settings
    });

  } catch (error) {
    console.error('Error updating plagiarism settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update plagiarism settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper Functions

/**
 * Perform plagiarism analysis on submission
 * This is a simulation - in production, this would integrate with actual plagiarism detection services
 */
async function performPlagiarismAnalysis(submission, checkType, sources) {
  // Simulate analysis delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Generate mock plagiarism results
  const overallSimilarity = Math.floor(Math.random() * 100);
  const matchCount = Math.floor(Math.random() * 10) + 1;
  
  const matches = [];
  for (let i = 0; i < matchCount; i++) {
    matches.push({
      source: `Source ${i + 1}`,
      similarity: Math.floor(Math.random() * 50) + 10,
      url: sources.includes('web') ? `https://example.com/source${i + 1}` : null,
      type: sources.includes('internal') && Math.random() > 0.5 ? 'internal' : 'web',
      matchedText: `Sample matched text segment ${i + 1}`,
      location: {
        startIndex: Math.floor(Math.random() * 1000),
        endIndex: Math.floor(Math.random() * 1000) + 100
      }
    });
  }

  return {
    overallSimilarity,
    matches: matches.sort((a, b) => b.similarity - a.similarity),
    analysisDetails: {
      wordCount: Math.floor(Math.random() * 2000) + 500,
      excludedContent: {
        quotes: checkType === 'comprehensive' ? Math.floor(Math.random() * 100) : 0,
        bibliography: checkType === 'comprehensive' ? Math.floor(Math.random() * 50) : 0
      },
      sourcesChecked: sources,
      checkType
    },
    recommendations: generateRecommendations(overallSimilarity)
  };
}

/**
 * Get risk level based on similarity score
 */
function getRiskLevel(similarity) {
  if (similarity >= 70) return 'high';
  if (similarity >= 40) return 'medium';
  return 'low';
}

/**
 * Generate recommendations based on similarity score
 */
function generateRecommendations(similarity) {
  const recommendations = [];
  
  if (similarity >= 70) {
    recommendations.push('High similarity detected. Manual review strongly recommended.');
    recommendations.push('Consider discussing academic integrity with the student.');
  } else if (similarity >= 40) {
    recommendations.push('Moderate similarity detected. Review flagged sections.');
    recommendations.push('Check if proper citations are included.');
  } else if (similarity >= 25) {
    recommendations.push('Low to moderate similarity. May be acceptable with proper citations.');
  } else {
    recommendations.push('Low similarity detected. Likely original work.');
  }
  
  return recommendations;
}

module.exports = {
  analyzePlagiarism,
  getPlagiarismReport,
  bulkPlagiarismCheck,
  getPlagiarismSettings,
  updatePlagiarismSettings
};