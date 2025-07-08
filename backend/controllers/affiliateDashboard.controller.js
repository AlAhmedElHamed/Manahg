/**
 * Affiliate Dashboard Controller
 * Handles affiliate dashboard operations and analytics
 */

const { 
  Affiliate, 
  AffiliateLink, 
  AffiliateCommission, 
  AffiliatePayout, 
  AffiliateClick 
} = require('../models/affiliate.model');
const { Order } = require('../models/order.model');
const { User } = require('../models/user.model');
const { Course } = require('../models/course.model');
const { errorHandler } = require('../utils/errorHandler');

/**
 * Get affiliate dashboard statistics
 * @route GET /api/affiliate/dashboard/stats
 * @access Private (Affiliate)
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find affiliate profile
    const affiliate = await Affiliate.findOne({ user: userId });
    if (!affiliate) {
      return res.status(404).json({ message: 'Affiliate profile not found' });
    }

    // Get date range for analytics (default to last 30 days)
    const { period = '30d' } = req.query;
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Get total earnings
    const totalEarnings = await AffiliateCommission.aggregate([
      { $match: { affiliate: affiliate._id, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get pending payouts
    const pendingPayouts = await AffiliateCommission.aggregate([
      { $match: { affiliate: affiliate._id, status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get total clicks
    const totalClicks = await AffiliateClick.countDocuments({ 
      affiliate: affiliate._id,
      createdAt: { $gte: startDate, $lte: endDate }
    });

    // Get total referrals (successful conversions)
    const totalReferrals = await AffiliateCommission.countDocuments({ 
      affiliate: affiliate._id,
      createdAt: { $gte: startDate, $lte: endDate }
    });

    // Calculate conversion rate
    const conversionRate = totalClicks > 0 ? ((totalReferrals / totalClicks) * 100).toFixed(2) : 0;

    // Get growth metrics (compare with previous period)
    const previousStartDate = new Date(startDate);
    const previousEndDate = new Date(startDate);
    const periodDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    previousStartDate.setDate(previousStartDate.getDate() - periodDays);

    const previousEarnings = await AffiliateCommission.aggregate([
      { 
        $match: { 
          affiliate: affiliate._id, 
          status: 'paid',
          createdAt: { $gte: previousStartDate, $lt: startDate }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const previousClicks = await AffiliateClick.countDocuments({ 
      affiliate: affiliate._id,
      createdAt: { $gte: previousStartDate, $lt: startDate }
    });

    const previousReferrals = await AffiliateCommission.countDocuments({ 
      affiliate: affiliate._id,
      createdAt: { $gte: previousStartDate, $lt: startDate }
    });

    // Calculate growth percentages
    const currentEarnings = totalEarnings[0]?.total || 0;
    const prevEarnings = previousEarnings[0]?.total || 0;
    const earningsGrowth = prevEarnings > 0 ? (((currentEarnings - prevEarnings) / prevEarnings) * 100).toFixed(1) : 0;
    
    const clicksGrowth = previousClicks > 0 ? (((totalClicks - previousClicks) / previousClicks) * 100).toFixed(1) : 0;
    const referralsGrowth = previousReferrals > 0 ? (((totalReferrals - previousReferrals) / previousReferrals) * 100).toFixed(1) : 0;

    // Get main affiliate link
    const mainLink = await AffiliateLink.findOne({ 
      affiliate: affiliate._id, 
      isActive: true 
    }).sort({ createdAt: 1 });

    // Get main link stats
    const mainLinkClicks = mainLink ? await AffiliateClick.countDocuments({ 
      affiliateLink: mainLink._id,
      createdAt: { $gte: startDate, $lte: endDate }
    }) : 0;

    const mainLinkConversions = mainLink ? await AffiliateCommission.countDocuments({ 
      affiliateLink: mainLink._id,
      createdAt: { $gte: startDate, $lte: endDate }
    }) : 0;

    const mainLinkConversionRate = mainLinkClicks > 0 ? ((mainLinkConversions / mainLinkClicks) * 100).toFixed(2) : 0;

    return res.status(200).json({
      totalEarnings: currentEarnings,
      pendingPayouts: pendingPayouts[0]?.total || 0,
      conversionRate: parseFloat(conversionRate),
      totalClicks,
      totalReferrals,
      activeReferrals: totalReferrals, // Assuming all referrals are active for now
      earningsGrowth: parseFloat(earningsGrowth),
      clicksGrowth: parseFloat(clicksGrowth),
      referralsGrowth: parseFloat(referralsGrowth),
      conversionGrowth: 0, // Calculate if needed
      affiliateLink: mainLink?.url || `${process.env.FRONTEND_URL}/ref/${affiliate.referralCode}`,
      mainLinkClicks,
      mainLinkConversions,
      mainLinkConversionRate: parseFloat(mainLinkConversionRate)
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get products available for affiliate promotion
 * @route GET /api/affiliate/products
 * @access Private (Affiliate)
 */
exports.getProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find affiliate profile
    const affiliate = await Affiliate.findOne({ user: userId });
    if (!affiliate) {
      return res.status(404).json({ message: 'Affiliate profile not found' });
    }

    // Get available courses for promotion
    const courses = await Course.find({ 
      isPublished: true,
      allowAffiliates: true 
    })
    .populate('instructor', 'firstName lastName')
    .select('title description thumbnail price enrollmentCount rating');

    // Transform courses into affiliate products format
    const products = await Promise.all(courses.map(async (course) => {
      // Get affiliate link for this course
      let affiliateLink = await AffiliateLink.findOne({
        affiliate: affiliate._id,
        targetType: 'course',
        targetId: course._id
      });

      // Create affiliate link if it doesn't exist
      if (!affiliateLink) {
        affiliateLink = new AffiliateLink({
          affiliate: affiliate._id,
          targetType: 'course',
          targetId: course._id,
          url: `${process.env.FRONTEND_URL}/courses/${course._id}?ref=${affiliate.referralCode}`,
          isActive: true
        });
        await affiliateLink.save();
      }

      // Get performance stats for this product
      const clicks = await AffiliateClick.countDocuments({ 
        affiliateLink: affiliateLink._id 
      });
      
      const conversions = await AffiliateCommission.countDocuments({ 
        affiliateLink: affiliateLink._id 
      });
      
      const earnings = await AffiliateCommission.aggregate([
        { $match: { affiliateLink: affiliateLink._id, status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return {
        id: course._id,
        name: course.title,
        description: course.description,
        image: course.thumbnail || '/default-course-thumbnail.jpg',
        price: course.price,
        commissionRate: affiliate.commissionRate || 10, // Default 10%
        clicks,
        conversions,
        earnings: earnings[0]?.total || 0,
        affiliateLink: affiliateLink.url,
        previewLink: `${process.env.FRONTEND_URL}/courses/${course._id}`,
        instructor: course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'Unknown',
        rating: course.rating || 0,
        enrollmentCount: course.enrollmentCount || 0
      };
    }));

    return res.status(200).json(products);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get affiliate payout history
 * @route GET /api/affiliate/payouts
 * @access Private (Affiliate)
 */
exports.getPayouts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;
    
    // Find affiliate profile
    const affiliate = await Affiliate.findOne({ user: userId });
    if (!affiliate) {
      return res.status(404).json({ message: 'Affiliate profile not found' });
    }

    // Build query
    const query = { affiliate: affiliate._id };
    if (status) {
      query.status = status;
    }

    // Get total count
    const total = await AffiliatePayout.countDocuments(query);

    // Get payouts with pagination
    const payouts = await AffiliatePayout.find(query)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('commissions', 'amount order')
      .populate({
        path: 'commissions',
        populate: {
          path: 'order',
          select: 'orderNumber total'
        }
      });

    // Transform payouts for frontend
    const transformedPayouts = payouts.map(payout => ({
      id: payout._id,
      date: payout.createdAt.toISOString().split('T')[0],
      amount: payout.amount,
      status: payout.status,
      method: payout.paymentMethod || 'Bank Transfer',
      transactionId: payout.transactionId,
      commissionCount: payout.commissions?.length || 0,
      processedAt: payout.processedAt
    }));

    return res.status(200).json({
      payouts: transformedPayouts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};