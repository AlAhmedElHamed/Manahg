const Assignment = require('../models/assignment.model');
const PeerReview = require('../models/peerReview.model');
const User = require('../models/user.model');
const Enrollment = require('../models/enrollment.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');

/**
 * Get peer review assignments for a student
 * @route GET /api/student/assignments/peer-review
 */
exports.getPeerReviewAssignments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, courseId } = req.query;
    const studentId = req.user.id;

    // Build filter
    const filter = {
      reviewerId: studentId
    };

    if (status) {
      filter.status = status;
    }

    if (courseId) {
      filter.courseId = courseId;
    }

    // Get peer reviews with pagination
    const peerReviews = await PeerReview.find(filter)
      .populate({
        path: 'assignmentId',
        select: 'title description dueDate courseId',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      })
      .populate('submissionId', 'submittedAt files')
      .populate('revieweeId', 'firstName lastName email')
      .sort({ assignedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Get total count
    const total = await PeerReview.countDocuments(filter);

    // Get statistics
    const stats = await this._getPeerReviewStats(studentId);

    res.json({
      success: true,
      data: {
        peerReviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        stats
      }
    });

  } catch (error) {
    console.error('Error fetching peer review assignments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch peer review assignments'
    });
  }
};

/**
 * Submit a peer review
 * @route POST /api/student/assignments/peer-review/:reviewId/submit
 */
exports.submitPeerReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { reviewId } = req.params;
    const { 
      overallScore, 
      criteriaScores, 
      feedback, 
      strengths, 
      improvements,
      isAnonymous = true 
    } = req.body;
    const studentId = req.user.id;

    // Find the peer review
    const peerReview = await PeerReview.findOne({
      _id: reviewId,
      reviewerId: studentId,
      status: 'assigned'
    }).populate('assignmentId');

    if (!peerReview) {
      return res.status(404).json({
        success: false,
        message: 'Peer review not found or not available for submission'
      });
    }

    // Check if review is still within deadline
    if (peerReview.dueDate && new Date() > peerReview.dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Peer review deadline has passed'
      });
    }

    // Update peer review with submission
    peerReview.status = 'completed';
    peerReview.overallScore = overallScore;
    peerReview.criteriaScores = criteriaScores;
    peerReview.feedback = feedback;
    peerReview.strengths = strengths;
    peerReview.improvements = improvements;
    peerReview.isAnonymous = isAnonymous;
    peerReview.submittedAt = new Date();

    await peerReview.save();

    // Log the action
    await AuditLog.create({
      userId: studentId,
      action: 'peer_review_submitted',
      resourceType: 'PeerReview',
      resourceId: reviewId,
      details: {
        assignmentId: peerReview.assignmentId._id,
        revieweeId: peerReview.revieweeId,
        overallScore
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Peer review submitted successfully',
      data: {
        reviewId: peerReview._id,
        submittedAt: peerReview.submittedAt,
        status: peerReview.status
      }
    });

  } catch (error) {
    console.error('Error submitting peer review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit peer review'
    });
  }
};

/**
 * Get peer reviews received by the student
 * @route GET /api/student/assignments/peer-review/received
 */
exports.getReceivedPeerReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, assignmentId } = req.query;
    const studentId = req.user.id;

    // Build filter
    const filter = {
      revieweeId: studentId,
      status: 'completed'
    };

    if (assignmentId) {
      filter.assignmentId = assignmentId;
    }

    // Get received peer reviews
    const receivedReviews = await PeerReview.find(filter)
      .populate({
        path: 'assignmentId',
        select: 'title description courseId',
        populate: {
          path: 'courseId',
          select: 'title'
        }
      })
      .populate('reviewerId', 'firstName lastName')
      .sort({ submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Hide reviewer identity if anonymous
    const processedReviews = receivedReviews.map(review => {
      if (review.isAnonymous) {
        review.reviewerId = {
          firstName: 'Anonymous',
          lastName: 'Reviewer'
        };
      }
      return review;
    });

    // Get total count
    const total = await PeerReview.countDocuments(filter);

    // Calculate average scores
    const avgScores = await this._calculateAverageScores(studentId);

    res.json({
      success: true,
      data: {
        receivedReviews: processedReviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        averageScores: avgScores
      }
    });

  } catch (error) {
    console.error('Error fetching received peer reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch received peer reviews'
    });
  }
};

/**
 * Get peer review details
 * @route GET /api/student/assignments/peer-review/:reviewId
 */
exports.getPeerReviewDetails = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const studentId = req.user.id;

    // Find the peer review
    const peerReview = await PeerReview.findOne({
      _id: reviewId,
      $or: [
        { reviewerId: studentId },
        { revieweeId: studentId }
      ]
    })
    .populate({
      path: 'assignmentId',
      select: 'title description rubric courseId',
      populate: {
        path: 'courseId',
        select: 'title'
      }
    })
    .populate('submissionId')
    .populate('reviewerId', 'firstName lastName email')
    .populate('revieweeId', 'firstName lastName email')
    .lean();

    if (!peerReview) {
      return res.status(404).json({
        success: false,
        message: 'Peer review not found'
      });
    }

    // Hide reviewer identity if anonymous and user is reviewee
    if (peerReview.isAnonymous && peerReview.revieweeId._id.toString() === studentId) {
      peerReview.reviewerId = {
        firstName: 'Anonymous',
        lastName: 'Reviewer'
      };
    }

    res.json({
      success: true,
      data: peerReview
    });

  } catch (error) {
    console.error('Error fetching peer review details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch peer review details'
    });
  }
};

/**
 * Update peer review draft
 * @route PUT /api/student/assignments/peer-review/:reviewId/draft
 */
exports.updatePeerReviewDraft = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { 
      overallScore, 
      criteriaScores, 
      feedback, 
      strengths, 
      improvements 
    } = req.body;
    const studentId = req.user.id;

    // Find the peer review
    const peerReview = await PeerReview.findOne({
      _id: reviewId,
      reviewerId: studentId,
      status: { $in: ['assigned', 'draft'] }
    });

    if (!peerReview) {
      return res.status(404).json({
        success: false,
        message: 'Peer review not found or not editable'
      });
    }

    // Update draft fields
    if (overallScore !== undefined) peerReview.overallScore = overallScore;
    if (criteriaScores) peerReview.criteriaScores = criteriaScores;
    if (feedback !== undefined) peerReview.feedback = feedback;
    if (strengths !== undefined) peerReview.strengths = strengths;
    if (improvements !== undefined) peerReview.improvements = improvements;
    
    peerReview.status = 'draft';
    peerReview.lastModified = new Date();

    await peerReview.save();

    res.json({
      success: true,
      message: 'Peer review draft updated successfully',
      data: {
        reviewId: peerReview._id,
        status: peerReview.status,
        lastModified: peerReview.lastModified
      }
    });

  } catch (error) {
    console.error('Error updating peer review draft:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update peer review draft'
    });
  }
};

// Helper Methods

/**
 * Get peer review statistics for a student
 */
exports._getPeerReviewStats = async (studentId) => {
  try {
    const stats = await PeerReview.aggregate([
      {
        $match: { reviewerId: studentId }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = {
      total: 0,
      completed: 0,
      pending: 0,
      draft: 0,
      overdue: 0
    };

    stats.forEach(stat => {
      result.total += stat.count;
      result[stat._id] = stat.count;
    });

    // Calculate overdue reviews
    const overdueCount = await PeerReview.countDocuments({
      reviewerId: studentId,
      status: 'assigned',
      dueDate: { $lt: new Date() }
    });

    result.overdue = overdueCount;

    return result;
  } catch (error) {
    console.error('Error calculating peer review stats:', error);
    return {
      total: 0,
      completed: 0,
      pending: 0,
      draft: 0,
      overdue: 0
    };
  }
};

/**
 * Calculate average scores for received peer reviews
 */
exports._calculateAverageScores = async (studentId) => {
  try {
    const result = await PeerReview.aggregate([
      {
        $match: {
          revieweeId: studentId,
          status: 'completed',
          overallScore: { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          averageOverallScore: { $avg: '$overallScore' },
          totalReviews: { $sum: 1 },
          scores: { $push: '$overallScore' }
        }
      }
    ]);

    if (result.length === 0) {
      return {
        averageOverallScore: 0,
        totalReviews: 0,
        distribution: {}
      };
    }

    const data = result[0];
    
    // Calculate score distribution
    const distribution = {};
    data.scores.forEach(score => {
      const range = Math.floor(score / 10) * 10;
      const key = `${range}-${range + 9}`;
      distribution[key] = (distribution[key] || 0) + 1;
    });

    return {
      averageOverallScore: Math.round(data.averageOverallScore * 100) / 100,
      totalReviews: data.totalReviews,
      distribution
    };
  } catch (error) {
    console.error('Error calculating average scores:', error);
    return {
      averageOverallScore: 0,
      totalReviews: 0,
      distribution: {}
    };
  }
};