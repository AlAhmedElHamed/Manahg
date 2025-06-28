const EarlyAccessApplication = require('../models/EarlyAccessApplication');
const InvitationCode = require('../models/InvitationCode');
const User = require('../models/User');

/**
 * Get analytics data for early access feature
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getAnalytics = async (req, res) => {
  try {
    // Get total applications count
    const totalApplications = await EarlyAccessApplication.countDocuments();
    
    // Get applications by status
    const pendingApplications = await EarlyAccessApplication.countDocuments({ status: 'pending' });
    const approvedApplications = await EarlyAccessApplication.countDocuments({ status: 'approved' });
    const rejectedApplications = await EarlyAccessApplication.countDocuments({ status: 'rejected' });
    
    // Get invitation codes stats
    const totalCodes = await InvitationCode.countDocuments();
    const usedCodes = await InvitationCode.countDocuments({ isUsed: true });
    const unusedCodes = await InvitationCode.countDocuments({ isUsed: false });
    
    // Calculate conversion rate (users registered / approved applications)
    const registeredUsers = await User.countDocuments({ invitationCode: { $exists: true, $ne: null } });
    const conversionRate = approvedApplications > 0 
      ? Math.round((registeredUsers / approvedApplications) * 100) 
      : 0;
    
    // Calculate average time to approval
    const approvedApps = await EarlyAccessApplication.find(
      { status: 'approved' }, 
      { createdAt: 1, updatedAt: 1 }
    );
    
    let totalApprovalTime = 0;
    approvedApps.forEach(app => {
      const approvalTime = new Date(app.updatedAt) - new Date(app.createdAt);
      totalApprovalTime += approvalTime;
    });
    
    const averageTimeToApproval = approvedApps.length > 0 
      ? Math.round(totalApprovalTime / approvedApps.length / (1000 * 60 * 60)) // in hours
      : 0;
    
    // Calculate code usage over time (last 7 days)
    const today = new Date();
    const last7Days = new Date(today.getTime() - (7 * 24 * 60 * 60 * 1000));
    
    const dailyCodeUsage = await InvitationCode.aggregate([
      { 
        $match: { 
          isUsed: true,
          usedAt: { $gte: last7Days }
        } 
      },
      {
        $group: {
          _id: { 
            $dateToString: { format: "%Y-%m-%d", date: "$usedAt" } 
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Calculate application sources
    const applicationSources = await EarlyAccessApplication.aggregate([
      {
        $group: {
          _id: "$referralSource",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    // Calculate code expiration metrics
    const expiredCodes = await InvitationCode.countDocuments({
      expiresAt: { $lt: new Date() },
      isUsed: false
    });
    
    const expirationRate = totalCodes > 0 
      ? Math.round((expiredCodes / totalCodes) * 100) 
      : 0;
    
    return res.status(200).json({
      success: true,
      data: {
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalCodes,
        usedCodes,
        unusedCodes,
        conversionRate,
        averageTimeToApproval,
        dailyCodeUsage,
        applicationSources,
        expiredCodes,
        expirationRate
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics data',
      error: error.message
    });
  }
};

/**
 * Get user feedback analytics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getFeedbackAnalytics = async (req, res) => {
  try {
    // Get feedback submission rate
    const totalEarlyAccessUsers = await User.countDocuments({ invitationCode: { $exists: true, $ne: null } });
    const usersWithFeedback = await User.countDocuments({ 
      invitationCode: { $exists: true, $ne: null },
      feedback: { $exists: true, $ne: null }
    });
    
    const feedbackSubmissionRate = totalEarlyAccessUsers > 0
      ? Math.round((usersWithFeedback / totalEarlyAccessUsers) * 100)
      : 0;
    
    // Get average feedback rating
    const feedbackData = await User.aggregate([
      {
        $match: { 
          invitationCode: { $exists: true, $ne: null },
          'feedback.rating': { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$feedback.rating' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    const averageFeedbackRating = feedbackData.length > 0
      ? Math.round(feedbackData[0].averageRating * 10) / 10
      : 0;
    
    // Get feedback categories
    const feedbackCategories = await User.aggregate([
      {
        $match: { 
          invitationCode: { $exists: true, $ne: null },
          'feedback.categories': { $exists: true, $ne: [] }
        }
      },
      { $unwind: '$feedback.categories' },
      {
        $group: {
          _id: '$feedback.categories',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    return res.status(200).json({
      success: true,
      data: {
        totalEarlyAccessUsers,
        usersWithFeedback,
        feedbackSubmissionRate,
        averageFeedbackRating,
        feedbackCategories
      }
    });
  } catch (error) {
    console.error('Error fetching feedback analytics:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch feedback analytics data',
      error: error.message
    });
  }
};
