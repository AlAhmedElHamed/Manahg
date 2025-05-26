const { 
  Affiliate, 
  AffiliateLink, 
  AffiliateCommission, 
  AffiliatePayout, 
  AffiliateClick 
} = require('../models/affiliate.model');
const mongoose = require('mongoose');
const { Order } = require('../models/order.model');
const { User } = require('../models/user.model');

/**
 * Controller for affiliate management
 */
const affiliateController = {
  /**
   * Get all affiliates for a program owner
   */
  async getAffiliates(req, res) {
    try {
      const ownerId = req.user.id;
      const { 
        status, 
        search,
        sortBy = 'createdAt', 
        sortOrder = 'desc',
        page = 1, 
        limit = 20 
      } = req.query;
      
      // Build query
      const query = { owner: ownerId };
      
      // Apply status filter
      if (status) {
        query.status = status;
      }
      
      // Apply search filter
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } }
        ];
      }
      
      // Determine sort options
      const sort = {};
      if (sortBy === 'name') {
        sort.name = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'email') {
        sort.email = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'status') {
        sort.status = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'totalCommission') {
        sort['stats.totalCommission'] = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'conversionRate') {
        sort['stats.conversionRate'] = sortOrder === 'asc' ? 1 : -1;
      } else {
        sort[sortBy || 'createdAt'] = sortOrder === 'asc' ? 1 : -1;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await Affiliate.countDocuments(query);
      
      // Get affiliates
      const affiliates = await Affiliate.find(query)
        .populate('user', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        affiliates,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching affiliates:', error);
      res.status(500).json({ message: 'Error fetching affiliates', error: error.message });
    }
  },

  /**
   * Get affiliate by ID
   */
  async getAffiliate(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid affiliate ID' });
      }
      
      // Find affiliate
      const affiliate = await Affiliate.findById(id)
        .populate('user', 'name email');
      
      if (!affiliate) {
        return res.status(404).json({ message: 'Affiliate not found' });
      }
      
      // Check if user is owner or the affiliate user
      if (affiliate.owner.toString() !== userId && affiliate.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to view this affiliate' });
      }
      
      // Get recent commissions
      const recentCommissions = await AffiliateCommission.find({ affiliate: id })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('order', 'orderNumber total');
      
      // Get recent links
      const recentLinks = await AffiliateLink.find({ affiliate: id })
        .sort({ createdAt: -1 })
        .limit(5);
      
      res.status(200).json({
        affiliate,
        recentCommissions,
        recentLinks
      });
    } catch (error) {
      console.error('Error fetching affiliate:', error);
      res.status(500).json({ message: 'Error fetching affiliate', error: error.message });
    }
  },

  /**
   * Apply to become an affiliate
   */
  async applyForAffiliate(req, res) {
    try {
      const userId = req.user.id;
      const ownerId = req.body.ownerId; // ID of the program owner
      const affiliateData = req.body;
      
      // Check if user already has an affiliate account with this owner
      const existingAffiliate = await Affiliate.findOne({
        user: userId,
        owner: ownerId
      });
      
      if (existingAffiliate) {
        return res.status(400).json({ 
          message: 'You already have an affiliate account with this program',
          status: existingAffiliate.status
        });
      }
      
      // Get user data
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Create new affiliate
      const affiliate = new Affiliate({
        user: userId,
        owner: ownerId,
        name: affiliateData.name || `${user.firstName} ${user.lastName}`,
        email: affiliateData.email || user.email,
        phone: affiliateData.phone,
        website: affiliateData.website,
        company: affiliateData.company,
        bio: affiliateData.bio,
        socialProfiles: affiliateData.socialProfiles,
        agreementAccepted: affiliateData.agreementAccepted || false,
        agreementDate: affiliateData.agreementAccepted ? new Date() : null
      });
      
      await affiliate.save();
      
      res.status(201).json({
        message: 'Affiliate application submitted successfully',
        affiliate
      });
    } catch (error) {
      console.error('Error applying for affiliate:', error);
      res.status(500).json({ message: 'Error applying for affiliate', error: error.message });
    }
  },

  /**
   * Update affiliate status (approve, reject, suspend)
   */
  async updateAffiliateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      const ownerId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid affiliate ID' });
      }
      
      if (!['approved', 'rejected', 'suspended', 'pending'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      
      // Find affiliate
      const affiliate = await Affiliate.findById(id);
      
      if (!affiliate) {
        return res.status(404).json({ message: 'Affiliate not found' });
      }
      
      // Check if user is owner
      if (affiliate.owner.toString() !== ownerId) {
        return res.status(403).json({ message: 'Not authorized to update this affiliate' });
      }
      
      // Update status
      affiliate.status = status;
      
      // Add note if provided
      if (notes) {
        affiliate.notes.push({
          content: notes,
          createdBy: ownerId,
          createdAt: new Date()
        });
      }
      
      await affiliate.save();
      
      res.status(200).json({
        message: `Affiliate ${status} successfully`,
        affiliate
      });
    } catch (error) {
      console.error('Error updating affiliate status:', error);
      res.status(500).json({ message: 'Error updating affiliate status', error: error.message });
    }
  },

  /**
   * Update affiliate details
   */
  async updateAffiliate(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid affiliate ID' });
      }
      
      // Find affiliate
      const affiliate = await Affiliate.findById(id);
      
      if (!affiliate) {
        return res.status(404).json({ message: 'Affiliate not found' });
      }
      
      // Check if user is owner or the affiliate user
      const isOwner = affiliate.owner.toString() === userId;
      const isAffiliate = affiliate.user.toString() === userId;
      
      if (!isOwner && !isAffiliate) {
        return res.status(403).json({ message: 'Not authorized to update this affiliate' });
      }
      
      // Fields that only owner can update
      const ownerOnlyFields = ['commissionType', 'commissionValue', 'customCommissions', 'cookieDuration', 'status'];
      
      // Check if non-owner is trying to update owner-only fields
      if (!isOwner && Object.keys(updates).some(key => ownerOnlyFields.includes(key))) {
        return res.status(403).json({ message: 'Not authorized to update these fields' });
      }
      
      // Update fields
      Object.keys(updates).forEach(key => {
        if (key !== '_id' && key !== 'user' && key !== 'owner' && key !== 'createdAt' && key !== 'stats') {
          if (key === 'paymentDetails' || key === 'socialProfiles' || key === 'taxInformation') {
            affiliate[key] = { ...affiliate[key], ...updates[key] };
          } else {
            affiliate[key] = updates[key];
          }
        }
      });
      
      // If agreement is being accepted, set the date
      if (updates.agreementAccepted && !affiliate.agreementDate) {
        affiliate.agreementDate = new Date();
      }
      
      await affiliate.save();
      
      res.status(200).json({
        message: 'Affiliate updated successfully',
        affiliate
      });
    } catch (error) {
      console.error('Error updating affiliate:', error);
      res.status(500).json({ message: 'Error updating affiliate', error: error.message });
    }
  },

  /**
   * Create affiliate link
   */
  async createAffiliateLink(req, res) {
    try {
      const affiliateId = req.params.id;
      const { targetType, targetId, customUrl, utmParams } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(affiliateId)) {
        return res.status(400).json({ message: 'Invalid affiliate ID' });
      }
      
      // Find affiliate
      const affiliate = await Affiliate.findById(affiliateId);
      
      if (!affiliate) {
        return res.status(404).json({ message: 'Affiliate not found' });
      }
      
      // Check if user is owner or the affiliate user
      if (affiliate.owner.toString() !== userId && affiliate.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to create links for this affiliate' });
      }
      
      // Check if affiliate is approved
      if (affiliate.status !== 'approved') {
        return res.status(400).json({ message: 'Affiliate must be approved to create links' });
      }
      
      // Generate unique code
      const code = generateUniqueCode(affiliate.name);
      
      // Create new link
      const affiliateLink = new AffiliateLink({
        affiliate: affiliateId,
        code,
        targetType: targetType || 'general',
        targetId: targetId || null,
        customUrl: customUrl || null,
        utmParams: utmParams || {
          source: 'affiliate',
          medium: affiliate.name.toLowerCase().replace(/\s+/g, '-'),
          campaign: targetType === 'general' ? 'general' : `${targetType}-${targetId}`
        },
        isActive: true
      });
      
      await affiliateLink.save();
      
      res.status(201).json({
        message: 'Affiliate link created successfully',
        affiliateLink
      });
    } catch (error) {
      console.error('Error creating affiliate link:', error);
      res.status(500).json({ message: 'Error creating affiliate link', error: error.message });
    }
  },

  /**
   * Get affiliate links
   */
  async getAffiliateLinks(req, res) {
    try {
      const { id } = req.params;
      const { targetType, isActive, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 20 } = req.query;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid affiliate ID' });
      }
      
      // Find affiliate
      const affiliate = await Affiliate.findById(id);
      
      if (!affiliate) {
        return res.status(404).json({ message: 'Affiliate not found' });
      }
      
      // Check if user is owner or the affiliate user
      if (affiliate.owner.toString() !== userId && affiliate.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to view links for this affiliate' });
      }
      
      // Build query
      const query = { affiliate: id };
      
      if (targetType) {
        query.targetType = targetType;
      }
      
      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }
      
      // Determine sort options
      const sort = {};
      if (sortBy === 'clicks') {
        sort.clicks = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'conversions') {
        sort.conversions = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'revenue') {
        sort.revenue = sortOrder === 'asc' ? 1 : -1;
      } else {
        sort[sortBy || 'createdAt'] = sortOrder === 'asc' ? 1 : -1;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await AffiliateLink.countDocuments(query);
      
      // Get links
      const links = await AffiliateLink.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        links,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching affiliate links:', error);
      res.status(500).json({ message: 'Error fetching affiliate links', error: error.message });
    }
  },

  /**
   * Track affiliate link click
   */
  async trackClick(req, res) {
    try {
      const { code } = req.params;
      const { referrer, visitorId } = req.body;
      
      // Find link by code
      const affiliateLink = await AffiliateLink.findOne({ code });
      
      if (!affiliateLink) {
        return res.status(404).json({ message: 'Affiliate link not found' });
      }
      
      if (!affiliateLink.isActive) {
        return res.status(400).json({ message: 'Affiliate link is inactive' });
      }
      
      // Create click record
      const click = new AffiliateClick({
        affiliateLink: affiliateLink._id,
        visitorId: visitorId || generateVisitorId(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        referrer: referrer || req.headers.referer,
        // Determine device type
        device: determineDeviceType(req.headers['user-agent']),
        browser: determineBrowser(req.headers['user-agent']),
        os: determineOS(req.headers['user-agent']),
        clickedAt: new Date()
      });
      
      await click.save();
      
      // Update link stats
      affiliateLink.clicks += 1;
      await affiliateLink.save();
      
      // Update affiliate stats
      const affiliate = await Affiliate.findById(affiliateLink.affiliate);
      if (affiliate) {
        affiliate.stats.totalClicks += 1;
        affiliate.stats.lastClickDate = new Date();
        
        // Recalculate conversion rate
        if (affiliate.stats.totalClicks > 0) {
          affiliate.stats.conversionRate = (affiliate.stats.totalConversions / affiliate.stats.totalClicks) * 100;
        }
        
        await affiliate.save();
      }
      
      // Return redirect URL
      let redirectUrl;
      
      if (affiliateLink.customUrl) {
        redirectUrl = affiliateLink.customUrl;
      } else {
        // Build URL based on target type and ID
        redirectUrl = buildRedirectUrl(affiliateLink);
      }
      
      // Add UTM parameters
      redirectUrl = addUtmParams(redirectUrl, affiliateLink.utmParams, code);
      
      res.status(200).json({
        redirectUrl,
        visitorId: click.visitorId
      });
    } catch (error) {
      console.error('Error tracking click:', error);
      res.status(500).json({ message: 'Error tracking click', error: error.message });
    }
  },

  /**
   * Get affiliate commissions
   */
  async getCommissions(req, res) {
    try {
      const { id } = req.params;
      const { status, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 20 } = req.query;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid affiliate ID' });
      }
      
      // Find affiliate
      const affiliate = await Affiliate.findById(id);
      
      if (!affiliate) {
        return res.status(404).json({ message: 'Affiliate not found' });
      }
      
      // Check if user is owner or the affiliate user
      if (affiliate.owner.toString() !== userId && affiliate.user.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to view commissions for this affiliate' });
      }
      
      // Build query
      const query = { affiliate: id };
      
      if (status) {
        query.status = status;
      }
      
      // Determine sort options
      const sort = {};
      if (sortBy === 'orderTotal') {
        sort.orderTotal = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'commissionAmount') {
        sort.commissionAmount = sortOrder === 'asc' ? 1 : -1;
      } else {
        sort[sortBy || 'createdAt'] = sortOrder === 'asc' ? 1 : -1;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await AffiliateCommission.countDocuments(query);
      
      // Get commissions
      const commissions = await AffiliateCommission.find(query)
        .populate('order', 'orderNumber total')
        .populate('customer', 'name email')
        .populate('affiliateLink', 'code targetType')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));
      
      // Calculate totals
      const totals = await AffiliateCommission.aggregate([
        { $match: query },
        { $group: {
          _id: '$status',
          total: { $sum: '$commissionAmount' },
          count: { $sum: 1 }
        }}
      ]);
      
      const totalsByStatus = {};
      totals.forEach(item => {
        totalsByStatus[item._id] = {
          amount: item.total,
          count: item.count
        };
      });
      
      res.status(200).json({
        commissions,
        totals: totalsByStatus,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching commissions:', error);
      res.status(500).json({ message: 'Error fetching commissions', error: error.message });
    }
  }
};

/**
 * Helper function to generate a unique code for affiliate links
 */
function generateUniqueCode(name) {
  const prefix = name.substring(0, 3).toLowerCase();
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 5);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Helper function to generate a visitor ID
 */
function generateVisitorId() {
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Helper function to determine device type from user agent
 */
function determineDeviceType(userAgent) {
  if (!userAgent) return 'other';
  
  if (/mobile/i.test(userAgent)) {
    return 'mobile';
  } else if (/tablet/i.test(userAgent)) {
    return 'tablet';
  } else if (/windows|macintosh|linux/i.test(userAgent)) {
    return 'desktop';
  } else {
    return 'other';
  }
}

/**
 * Helper function to determine browser from user agent
 */
function determineBrowser(userAgent) {
  if (!userAgent) return 'unknown';
  
  if (/chrome/i.test(userAgent)) {
    return 'Chrome';
  } else if (/firefox/i.test(userAgent)) {
    return 'Firefox';
  } else if (/safari/i.test(userAgent)) {
    return 'Safari';
  } else if (/edge/i.test(userAgent)) {
    return 'Edge';
  } else if (/opera/i.test(userAgent)) {
    return 'Opera';
  } else if (/msie|trident/i.test(userAgent)) {
    return 'Internet Explorer';
  } else {
    return 'Unknown';
  }
}

/**
 * Helper function to determine OS from user agent
 */
function determineOS(userAgent) {
  if (!userAgent) return 'unknown';
  
  if (/windows/i.test(userAgent)) {
    return 'Windows';
  } else if (/macintosh|mac os x/i.test(userAgent)) {
    return 'MacOS';
  } else if (/linux/i.test(userAgent)) {
    return 'Linux';
  } else if (/android/i.test(userAgent)) {
    return 'Android';
  } else if (/iphone|ipad|ipod/i.test(userAgent)) {
    return 'iOS';
  } else {
    return 'Unknown';
  }
}

/**
 * Helper function to build redirect URL
 */
function buildRedirectUrl(affiliateLink) {
  let baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  
  if (affiliateLink.targetType === 'general') {
    return baseUrl;
  } else {
    return `${baseUrl}/${affiliateLink.targetType}/${affiliateLink.targetId}`;
  }
}

/**
 * Helper function to add UTM parameters to URL
 */
function addUtmParams(url, utmParams, code) {
  const urlObj = new URL(url);
  
  if (utmParams.source) {
    urlObj.searchParams.append('utm_source', utmParams.source);
  }
  
  if (utmParams.medium) {
    urlObj.searchParams.append('utm_medium', utmParams.medium);
  }
  
  if (utmParams.campaign) {
    urlObj.searchParams.append('utm_campaign', utmParams.campaign);
  }
  
  if (utmParams.content) {
    urlObj.searchParams.append('utm_content', utmParams.content);
  }
  
  // Add affiliate code
  urlObj.searchParams.append('ref', code);
  
  return urlObj.toString();
}

module.exports = affiliateController;
