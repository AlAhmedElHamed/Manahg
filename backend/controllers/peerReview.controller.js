const PeerReview = require('../models/peerReview.model');
const Assignment = require('../models/assignment.model');
const AssignmentSubmission = require('../models/assignmentSubmission.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Notification = require('../models/notification.model');
const { sendEmail } = require('../utils/emailService');

/**
 * Peer Review Controller
 * 
 * Handles operations for peer reviews and feedback
 */

/**
 * Assign peer reviews for an assignment
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.assignPeerReviews = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { reviewsPerSubmission, reviewsPerStudent, dueDate, isAnonymous } = req.body;
    
    // Validate required fields
    if (!reviewsPerSubmission && !reviewsPerStudent) {
      return res.status(400).json({ message: 'Either reviewsPerSubmission or reviewsPerStudent is required' });
    }
    
    // Find assignment
    const assignment = await Assignment.findById(assignmentId);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(assignment.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to assign peer reviews for this assignment' });
    }
    
    // Find all submissions for the assignment
    const submissions = await AssignmentSubmission.find({
      assignmentId,
      status: 'submitted'
    }).populate('userId');
    
    if (submissions.length < 2) {
      return res.status(400).json({ message: 'Not enough submissions to assign peer reviews' });
    }
    
    // Delete any existing pending peer reviews
    await PeerReview.deleteMany({
      assignmentId,
      status: 'pending'
    });
    
    // Assign peer reviews
    const peerReviews = [];
    const reviewsPerStudentCount = reviewsPerStudent || Math.min(reviewsPerSubmission, submissions.length - 1);
    
    for (const submission of submissions) {
      // Get potential reviewers (excluding the author)
      const potentialReviewers = submissions
        .filter(s => s.userId._id.toString() !== submission.userId._id.toString())
        .map(s => s.userId._id);
      
      // Randomly select reviewers
      const reviewers = [];
      const reviewerCount = Math.min(reviewsPerStudentCount, potentialReviewers.length);
      
      for (let i = 0; i < reviewerCount; i++) {
        // Randomly select a reviewer from potential reviewers
        const randomIndex = Math.floor(Math.random() * potentialReviewers.length);
        const reviewerId = potentialReviewers[randomIndex];
        
        // Remove selected reviewer from potential reviewers
        potentialReviewers.splice(randomIndex, 1);
        
        // Add reviewer to list
        reviewers.push(reviewerId);
      }
      
      // Create peer reviews
      for (const reviewerId of reviewers) {
        const peerReview = new PeerReview({
          assignmentId,
          courseId: assignment.courseId,
          submissionId: submission._id,
          reviewerId,
          authorId: submission.userId._id,
          status: 'pending',
          isAnonymous: isAnonymous !== false,
          dueDate: dueDate ? new Date(dueDate) : null
        });
        
        await peerReview.save();
        peerReviews.push(peerReview);
        
        // Notify reviewer
        const notification = new Notification({
          userId: reviewerId,
          title: 'New Peer Review Assigned',
          message: `You have been assigned to review a submission for "${assignment.title}"`,
          type: 'peer_review_assigned',
          relatedId: peerReview._id,
          relatedType: 'peer_review'
        });
        
        await notification.save();
        
        // Send email notification (optional)
        const reviewer = await User.findById(reviewerId);
        
        if (reviewer && reviewer.email && reviewer.notificationPreferences?.emailPeerReviews) {
          sendEmail({
            to: reviewer.email,
            subject: 'New Peer Review Assigned',
            template: 'peer_review_assigned',
            context: {
              userName: reviewer.name,
              assignmentTitle: assignment.title,
              courseName: course.title,
              dueDate: dueDate ? new Date(dueDate).toLocaleDateString() : 'Not specified',
              reviewLink: `${process.env.FRONTEND_URL}/courses/${assignment.courseId}/assignments/${assignmentId}/peer-reviews`
            }
          });
        }
      }
    }
    
    return res.status(200).json({
      message: 'Peer reviews assigned successfully',
      count: peerReviews.length,
      peerReviews
    });
  } catch (error) {
    console.error('Error assigning peer reviews:', error);
    return res.status(500).json({ message: error.message || 'Failed to assign peer reviews' });
  }
};

/**
 * Get peer reviews for an assignment
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getAssignmentPeerReviews = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    
    // Find assignment
    const assignment = await Assignment.findById(assignmentId);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const course = await Course.findById(assignment.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view all peer reviews for this assignment' });
    }
    
    // Get peer reviews
    const peerReviews = await PeerReview.find({ assignmentId })
      .populate('reviewerId', 'name email avatar')
      .populate('authorId', 'name email avatar')
      .populate('submissionId')
      .sort({ createdAt: -1 });
    
    return res.status(200).json(peerReviews);
  } catch (error) {
    console.error('Error getting assignment peer reviews:', error);
    return res.status(500).json({ message: error.message || 'Failed to get assignment peer reviews' });
  }
};

/**
 * Get peer reviews assigned to a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserAssignedReviews = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user is authorized (self or admin)
    const isSelf = userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view peer reviews for this user' });
    }
    
    // Get peer reviews assigned to user
    const peerReviews = await PeerReview.find({ reviewerId: userId })
      .populate('assignmentId', 'title dueDate')
      .populate({
        path: 'submissionId',
        select: 'content attachments submittedAt',
        populate: {
          path: 'userId',
          select: 'name avatar'
        }
      })
      .populate('courseId', 'title')
      .sort({ createdAt: -1 });
    
    return res.status(200).json(peerReviews);
  } catch (error) {
    console.error('Error getting user assigned reviews:', error);
    return res.status(500).json({ message: error.message || 'Failed to get user assigned reviews' });
  }
};

/**
 * Get peer reviews for a user's submissions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserSubmissionReviews = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user is authorized (self or admin)
    const isSelf = userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view peer reviews for this user' });
    }
    
    // Get peer reviews for user's submissions
    const peerReviews = await PeerReview.find({ 
      authorId: userId,
      status: { $in: ['completed', 'disputed', 'resolved'] }
    })
      .populate('assignmentId', 'title')
      .populate('submissionId')
      .populate('courseId', 'title')
      .sort({ createdAt: -1 });
    
    // If reviews are anonymous, remove reviewer information
    const reviews = peerReviews.map(review => {
      if (review.isAnonymous) {
        // Create a copy of the review without the reviewerId
        const { reviewerId, ...anonymousReview } = review.toObject();
        return anonymousReview;
      }
      
      return review;
    });
    
    return res.status(200).json(reviews);
  } catch (error) {
    console.error('Error getting user submission reviews:', error);
    return res.status(500).json({ message: error.message || 'Failed to get user submission reviews' });
  }
};

/**
 * Get a single peer review
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getPeerReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    // Find peer review
    const peerReview = await PeerReview.findById(reviewId)
      .populate('assignmentId')
      .populate('courseId')
      .populate({
        path: 'submissionId',
        populate: {
          path: 'userId',
          select: 'name email avatar'
        }
      })
      .populate('reviewerId', 'name email avatar')
      .populate('authorId', 'name email avatar');
    
    if (!peerReview) {
      return res.status(404).json({ message: 'Peer review not found' });
    }
    
    // Check if user is authorized (reviewer, author, instructor, or admin)
    const isReviewer = peerReview.reviewerId._id.toString() === req.user._id.toString();
    const isAuthor = peerReview.authorId._id.toString() === req.user._id.toString();
    const course = await Course.findById(peerReview.courseId);
    const isInstructor = course && course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isReviewer && !isAuthor && !isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view this peer review' });
    }
    
    // If review is anonymous and user is the author, remove reviewer information
    if (peerReview.isAnonymous && isAuthor && !isInstructor && !isAdmin) {
      const { reviewerId, ...anonymousPeerReview } = peerReview.toObject();
      return res.status(200).json(anonymousPeerReview);
    }
    
    return res.status(200).json(peerReview);
  } catch (error) {
    console.error('Error getting peer review:', error);
    return res.status(500).json({ message: error.message || 'Failed to get peer review' });
  }
};

/**
 * Submit a peer review
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.submitPeerReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { 
      reviewContent, rating, rubricScores, 
      strengths, improvements, reviewDuration 
    } = req.body;
    
    // Find peer review
    const peerReview = await PeerReview.findById(reviewId);
    
    if (!peerReview) {
      return res.status(404).json({ message: 'Peer review not found' });
    }
    
    // Check if user is authorized (reviewer)
    if (peerReview.reviewerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to submit this peer review' });
    }
    
    // Check if review is already completed
    if (peerReview.status === 'completed' || peerReview.status === 'disputed' || peerReview.status === 'resolved') {
      return res.status(400).json({ message: 'This peer review has already been submitted' });
    }
    
    // Update peer review
    peerReview.reviewContent = reviewContent;
    peerReview.rating = rating;
    peerReview.rubricScores = rubricScores || [];
    peerReview.strengths = strengths || [];
    peerReview.improvements = improvements || [];
    peerReview.status = 'completed';
    peerReview.completedAt = new Date();
    peerReview.reviewDuration = reviewDuration || 0;
    
    await peerReview.save();
    
    // Notify author
    const notification = new Notification({
      userId: peerReview.authorId,
      title: 'Peer Review Received',
      message: 'Your submission has received a peer review',
      type: 'peer_review_received',
      relatedId: peerReview._id,
      relatedType: 'peer_review'
    });
    
    await notification.save();
    
    // Send email notification (optional)
    const author = await User.findById(peerReview.authorId);
    const assignment = await Assignment.findById(peerReview.assignmentId);
    
    if (author && author.email && author.notificationPreferences?.emailPeerReviews) {
      sendEmail({
        to: author.email,
        subject: 'Peer Review Received',
        template: 'peer_review_received',
        context: {
          userName: author.name,
          assignmentTitle: assignment.title,
          reviewLink: `${process.env.FRONTEND_URL}/courses/${peerReview.courseId}/assignments/${peerReview.assignmentId}/peer-reviews/${peerReview._id}`
        }
      });
    }
    
    return res.status(200).json(peerReview);
  } catch (error) {
    console.error('Error submitting peer review:', error);
    return res.status(500).json({ message: error.message || 'Failed to submit peer review' });
  }
};

/**
 * Provide feedback on a peer review
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.provideFeedback = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { feedback, isDisputed } = req.body;
    
    // Find peer review
    const peerReview = await PeerReview.findById(reviewId);
    
    if (!peerReview) {
      return res.status(404).json({ message: 'Peer review not found' });
    }
    
    // Check if user is authorized (author)
    if (peerReview.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to provide feedback on this peer review' });
    }
    
    // Check if review is completed
    if (peerReview.status !== 'completed' && peerReview.status !== 'disputed') {
      return res.status(400).json({ message: 'This peer review has not been completed yet' });
    }
    
    // Update peer review
    peerReview.authorFeedback = feedback;
    
    if (isDisputed) {
      peerReview.status = 'disputed';
    }
    
    await peerReview.save();
    
    // Notify reviewer
    const notification = new Notification({
      userId: peerReview.reviewerId,
      title: 'Feedback on Your Peer Review',
      message: 'The author has provided feedback on your peer review',
      type: 'peer_review_feedback',
      relatedId: peerReview._id,
      relatedType: 'peer_review'
    });
    
    await notification.save();
    
    // Notify instructor if disputed
    if (isDisputed) {
      const course = await Course.findById(peerReview.courseId);
      
      if (course) {
        const instructorNotification = new Notification({
          userId: course.instructorId,
          title: 'Peer Review Disputed',
          message: 'A peer review has been disputed and requires your attention',
          type: 'peer_review_disputed',
          relatedId: peerReview._id,
          relatedType: 'peer_review'
        });
        
        await instructorNotification.save();
      }
    }
    
    return res.status(200).json(peerReview);
  } catch (error) {
    console.error('Error providing feedback on peer review:', error);
    return res.status(500).json({ message: error.message || 'Failed to provide feedback on peer review' });
  }
};

/**
 * Resolve a disputed peer review
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.resolveDispute = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { instructorNotes } = req.body;
    
    // Find peer review
    const peerReview = await PeerReview.findById(reviewId);
    
    if (!peerReview) {
      return res.status(404).json({ message: 'Peer review not found' });
    }
    
    // Check if user is authorized (instructor or admin)
    const course = await Course.findById(peerReview.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to resolve this dispute' });
    }
    
    // Check if review is disputed
    if (peerReview.status !== 'disputed') {
      return res.status(400).json({ message: 'This peer review is not disputed' });
    }
    
    // Update peer review
    peerReview.instructorNotes = instructorNotes;
    peerReview.status = 'resolved';
    
    await peerReview.save();
    
    // Notify author and reviewer
    const authorNotification = new Notification({
      userId: peerReview.authorId,
      title: 'Peer Review Dispute Resolved',
      message: 'Your peer review dispute has been resolved by the instructor',
      type: 'peer_review_resolved',
      relatedId: peerReview._id,
      relatedType: 'peer_review'
    });
    
    const reviewerNotification = new Notification({
      userId: peerReview.reviewerId,
      title: 'Peer Review Dispute Resolved',
      message: 'A dispute on your peer review has been resolved by the instructor',
      type: 'peer_review_resolved',
      relatedId: peerReview._id,
      relatedType: 'peer_review'
    });
    
    await Promise.all([
      authorNotification.save(),
      reviewerNotification.save()
    ]);
    
    return res.status(200).json(peerReview);
  } catch (error) {
    console.error('Error resolving peer review dispute:', error);
    return res.status(500).json({ message: error.message || 'Failed to resolve peer review dispute' });
  }
};
