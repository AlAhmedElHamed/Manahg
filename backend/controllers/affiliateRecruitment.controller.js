const Course = require('../models/course.model');
const User = require('../models/user.model');
const Affiliate = require('../models/affiliate.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

/**
 * Affiliate Recruitment Controller
 * Handles affiliate partner recruitment, management, and analytics
 */
class AffiliateRecruitmentController {
  /**
   * Get affiliate recruitment tools and analytics
   */
  async getAffiliateTools(req, res) {
    try {
      const instructorId = req.user._id;
      const { courseId, status } = req.query;

      // Get instructor's courses
      const coursesQuery = { instructor: instructorId };
      if (courseId) coursesQuery._id = courseId;

      const courses = await this._getInstructorCourses(coursesQuery);

      // Get affiliate partners
      const affiliates = await this._getAffiliatePartners(instructorId, { courseId, status });

      // Get affiliate analytics
      const affiliateAnalytics = await this._getAffiliateAnalytics(instructorId, courseId);

      // Get recruitment tools
      const recruitmentTools = await this._getRecruitmentTools();

      // Get commission structure recommendations
      const commissionRecommendations = await this._getCommissionRecommendations(courses);

      // Log activity
      await this._logActivity(instructorId, 'affiliate_tools_accessed', {
        courseId,
        status
      });

      res.status(200).json({
        success: true,
        data: {
          courses,
          affiliates,
          analytics: affiliateAnalytics,
          recruitmentTools,
          commissionRecommendations,
          affiliateStatuses: ['pending', 'active', 'suspended', 'rejected']
        }
      });
    } catch (error) {
      console.error('Error getting affiliate tools:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve affiliate tools',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Recruit affiliate partner
   */
  async recruitAffiliate(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const instructorId = req.user._id;
      const { 
        email, 
        courseIds, 
        commissionRate, 
        commissionType, 
        message,
        terms
      } = req.body;

      // Verify course ownership
      const courses = await Course.find({ 
        _id: { $in: courseIds }, 
        instructor: instructorId 
      });

      if (courses.length !== courseIds.length) {
        return res.status(404).json({
          success: false,
          message: 'One or more courses not found or access denied'
        });
      }

      // Check if affiliate already exists
      const existingAffiliate = await this._checkExistingAffiliate(email, courseIds);
      if (existingAffiliate) {
        return res.status(409).json({
          success: false,
          message: 'Affiliate already exists for one or more courses'
        });
      }

      // Create affiliate recruitment
      const affiliate = await this._createAffiliateRecruitment({
        instructorId,
        email,
        courseIds,
        commissionRate,
        commissionType,
        message,
        terms
      });

      // Send recruitment email
      await this._sendRecruitmentEmail(affiliate, courses, message);

      // Update affiliate statistics
      await this._updateAffiliateStats(instructorId);

      // Log affiliate recruitment activity
      await this._logActivity(instructorId, 'affiliate_recruited', {
        affiliateId: affiliate._id,
        email,
        courseIds,
        commissionRate,
        commissionType
      });

      res.status(201).json({
        success: true,
        message: 'Affiliate recruitment sent successfully',
        data: { affiliate }
      });
    } catch (error) {
      console.error('Error recruiting affiliate:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to recruit affiliate',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get affiliate partners
   */
  async getAffiliatePartners(req, res) {
    try {
      const instructorId = req.user._id;
      const { 
        status = 'all', 
        courseId, 
        limit = 20, 
        page = 1, 
        sortBy = 'createdAt', 
        sortOrder = 'desc' 
      } = req.query;

      const affiliates = await this._getAffiliatePartners(instructorId, {
        status,
        courseId,
        limit: parseInt(limit),
        page: parseInt(page),
        sortBy,
        sortOrder
      });

      // Log activity
      await this._logActivity(instructorId, 'affiliate_partners_viewed', {
        status,
        courseId
      });

      res.status(200).json({
        success: true,
        data: affiliates
      });
    } catch (error) {
      console.error('Error getting affiliate partners:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve affiliate partners',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Update affiliate status
   */
  async updateAffiliateStatus(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { affiliateId } = req.params;
      const { status, reason } = req.body;
      const instructorId = req.user._id;

      // Verify affiliate ownership
      const affiliate = await this._verifyAffiliateOwnership(affiliateId, instructorId);
      if (!affiliate) {
        return res.status(404).json({
          success: false,
          message: 'Affiliate not found or access denied'
        });
      }

      // Update affiliate status
      const updatedAffiliate = await this._updateAffiliateStatus(affiliateId, status, reason);

      // Send status update notification
      await this._sendStatusUpdateNotification(updatedAffiliate, status, reason);

      // Log activity
      await this._logActivity(instructorId, 'affiliate_status_updated', {
        affiliateId,
        oldStatus: affiliate.status,
        newStatus: status,
        reason
      });

      res.status(200).json({
        success: true,
        message: 'Affiliate status updated successfully',
        data: { affiliate: updatedAffiliate }
      });
    } catch (error) {
      console.error('Error updating affiliate status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update affiliate status',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get affiliate analytics
   */
  async getAffiliateAnalytics(req, res) {
    try {
      const instructorId = req.user._id;
      const { 
        courseId, 
        timeRange = '30d', 
        affiliateId 
      } = req.query;

      const analytics = await this._getAffiliateAnalytics(instructorId, courseId, timeRange, affiliateId);

      // Log activity
      await this._logActivity(instructorId, 'affiliate_analytics_viewed', {
        courseId,
        timeRange,
        affiliateId
      });

      res.status(200).json({
        success: true,
        data: analytics
      });
    } catch (error) {
      console.error('Error getting affiliate analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve affiliate analytics',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Generate affiliate tracking links
   */
  async generateTrackingLinks(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { affiliateId } = req.params;
      const { courseIds } = req.body;
      const instructorId = req.user._id;

      // Verify affiliate ownership
      const affiliate = await this._verifyAffiliateOwnership(affiliateId, instructorId);
      if (!affiliate) {
        return res.status(404).json({
          success: false,
          message: 'Affiliate not found or access denied'
        });
      }

      // Verify course ownership
      const courses = await Course.find({ 
        _id: { $in: courseIds }, 
        instructor: instructorId 
      });

      if (courses.length !== courseIds.length) {
        return res.status(404).json({
          success: false,
          message: 'One or more courses not found or access denied'
        });
      }

      // Generate tracking links
      const trackingLinks = await this._generateTrackingLinks(affiliate, courses);

      // Log activity
      await this._logActivity(instructorId, 'tracking_links_generated', {
        affiliateId,
        courseIds
      });

      res.status(200).json({
        success: true,
        message: 'Tracking links generated successfully',
        data: { trackingLinks }
      });
    } catch (error) {
      console.error('Error generating tracking links:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate tracking links',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get affiliate commission settings
   */
  async getCommissionSettings(req, res) {
    try {
      const instructorId = req.user._id;

      const settings = await this._getCommissionSettings(instructorId);

      res.status(200).json({
        success: true,
        data: settings
      });
    } catch (error) {
      console.error('Error getting commission settings:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve commission settings',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Update affiliate commission settings
   */
  async updateCommissionSettings(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const instructorId = req.user._id;
      const settings = req.body;

      const updatedSettings = await this._updateCommissionSettings(instructorId, settings);

      // Log activity
      await this._logActivity(instructorId, 'commission_settings_updated', {
        changes: settings
      });

      res.status(200).json({
        success: true,
        message: 'Commission settings updated successfully',
        data: updatedSettings
      });
    } catch (error) {
      console.error('Error updating commission settings:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update commission settings',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Helper methods
  async _getInstructorCourses(query) {
    // Simulate database query
    return [
      {
        _id: 'course1',
        title: 'JavaScript Fundamentals',
        price: 99.99,
        currency: 'USD',
        affiliateSettings: {
          enabled: true,
          defaultCommissionRate: 30
        },
        isPublished: true
      },
      {
        _id: 'course2',
        title: 'React Advanced Concepts',
        price: 149.99,
        currency: 'USD',
        affiliateSettings: {
          enabled: true,
          defaultCommissionRate: 25
        },
        isPublished: true
      }
    ];
  }

  async _getAffiliatePartners(instructorId, filters) {
    // Simulate database query with pagination
    const mockAffiliates = [
      {
        _id: 'affiliate1',
        email: 'partner1@example.com',
        status: 'active',
        commissionRate: 30,
        commissionType: 'percentage',
        totalEarnings: 1250.50,
        totalSales: 25,
        joinedAt: new Date('2024-01-15'),
        courses: ['course1', 'course2']
      },
      {
        _id: 'affiliate2',
        email: 'partner2@example.com',
        status: 'pending',
        commissionRate: 25,
        commissionType: 'percentage',
        totalEarnings: 0,
        totalSales: 0,
        joinedAt: new Date('2024-02-01'),
        courses: ['course1']
      }
    ];

    let filteredAffiliates = mockAffiliates;

    if (filters.status && filters.status !== 'all') {
      filteredAffiliates = filteredAffiliates.filter(a => a.status === filters.status);
    }

    if (filters.courseId) {
      filteredAffiliates = filteredAffiliates.filter(a => a.courses.includes(filters.courseId));
    }

    return {
      affiliates: filteredAffiliates.slice(0, filters.limit || 20),
      totalCount: filteredAffiliates.length,
      currentPage: filters.page || 1,
      totalPages: Math.ceil(filteredAffiliates.length / (filters.limit || 20))
    };
  }

  async _getAffiliateAnalytics(instructorId, courseId, timeRange = '30d', affiliateId) {
    // Simulate analytics data
    return {
      overview: {
        totalAffiliates: 15,
        activeAffiliates: 12,
        pendingAffiliates: 2,
        suspendedAffiliates: 1,
        totalCommissionsPaid: 5420.75,
        totalSalesGenerated: 18069.17,
        averageCommissionRate: 28.5
      },
      performance: {
        topPerformers: [
          {
            affiliateId: 'affiliate1',
            email: 'partner1@example.com',
            sales: 25,
            earnings: 1250.50,
            conversionRate: 8.5
          },
          {
            affiliateId: 'affiliate3',
            email: 'partner3@example.com',
            sales: 18,
            earnings: 945.20,
            conversionRate: 7.2
          }
        ],
        salesTrend: [
          { date: '2024-01-01', sales: 5, commissions: 150.00 },
          { date: '2024-01-02', sales: 8, commissions: 240.00 },
          { date: '2024-01-03', sales: 12, commissions: 360.00 }
        ]
      },
      recruitment: {
        invitationsSent: 25,
        acceptanceRate: 60,
        averageTimeToAccept: 3.5, // days
        rejectionReasons: [
          { reason: 'Low commission rate', count: 3 },
          { reason: 'Not interested in niche', count: 2 },
          { reason: 'Already promoting competitors', count: 1 }
        ]
      }
    };
  }

  async _getRecruitmentTools() {
    return {
      emailTemplates: [
        {
          id: 'welcome',
          name: 'Welcome & Introduction',
          subject: 'Partnership Opportunity with {{instructorName}}',
          content: 'Hi there! I\'d love to partner with you to promote my courses...'
        },
        {
          id: 'follow_up',
          name: 'Follow-up Reminder',
          subject: 'Following up on our partnership opportunity',
          content: 'I wanted to follow up on my previous message about partnering...'
        }
      ],
      marketingMaterials: [
        {
          type: 'banner',
          sizes: ['728x90', '300x250', '160x600'],
          formats: ['PNG', 'JPG', 'GIF']
        },
        {
          type: 'social_media_kit',
          platforms: ['Facebook', 'Instagram', 'Twitter', 'LinkedIn'],
          includes: ['Posts', 'Stories', 'Cover images']
        }
      ],
      trackingTools: {
        linkGenerator: true,
        qrCodeGenerator: true,
        utmParameterBuilder: true,
        conversionTracking: true
      }
    };
  }

  async _getCommissionRecommendations(courses) {
    return {
      industryAverages: {
        technology: { min: 20, max: 40, average: 30 },
        business: { min: 15, max: 35, average: 25 },
        creative: { min: 25, max: 45, average: 35 }
      },
      recommendations: courses.map(course => ({
        courseId: course._id,
        currentRate: course.affiliateSettings?.defaultCommissionRate || 0,
        recommendedRate: 30,
        reasoning: 'Based on course price and industry standards'
      }))
    };
  }

  async _checkExistingAffiliate(email, courseIds) {
    // Simulate checking for existing affiliate
    return null; // No existing affiliate found
  }

  async _createAffiliateRecruitment(data) {
    // Simulate creating affiliate recruitment
    const affiliateId = crypto.randomBytes(12).toString('hex');
    const trackingCode = crypto.randomBytes(8).toString('hex').toUpperCase();
    
    return {
      _id: affiliateId,
      instructorId: data.instructorId,
      email: data.email,
      courseIds: data.courseIds,
      commissionRate: data.commissionRate,
      commissionType: data.commissionType,
      status: 'pending',
      trackingCode,
      invitationToken: crypto.randomBytes(32).toString('hex'),
      message: data.message,
      terms: data.terms,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    };
  }

  async _sendRecruitmentEmail(affiliate, courses, customMessage) {
    // Simulate sending recruitment email
    console.log(`Sending recruitment email to ${affiliate.email}`);
    console.log(`Courses: ${courses.map(c => c.title).join(', ')}`);
    console.log(`Commission: ${affiliate.commissionRate}% ${affiliate.commissionType}`);
    console.log(`Custom message: ${customMessage || 'None'}`);
    
    return {
      messageId: crypto.randomBytes(16).toString('hex'),
      status: 'sent',
      sentAt: new Date()
    };
  }

  async _updateAffiliateStats(instructorId) {
    // Simulate updating affiliate statistics
    console.log(`Updated affiliate stats for instructor ${instructorId}`);
  }

  async _verifyAffiliateOwnership(affiliateId, instructorId) {
    // Simulate verifying affiliate ownership
    return {
      _id: affiliateId,
      instructorId,
      status: 'active'
    };
  }

  async _updateAffiliateStatus(affiliateId, status, reason) {
    // Simulate updating affiliate status
    return {
      _id: affiliateId,
      status,
      statusReason: reason,
      statusUpdatedAt: new Date()
    };
  }

  async _sendStatusUpdateNotification(affiliate, status, reason) {
    // Simulate sending status update notification
    console.log(`Sending status update notification to ${affiliate.email}`);
    console.log(`New status: ${status}`);
    console.log(`Reason: ${reason || 'None provided'}`);
  }

  async _generateTrackingLinks(affiliate, courses) {
    // Simulate generating tracking links
    return courses.map(course => ({
      courseId: course._id,
      courseTitle: course.title,
      trackingLink: `https://coursefunnels.com/course/${course._id}?ref=${affiliate.trackingCode}`,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://coursefunnels.com/course/${course._id}?ref=${affiliate.trackingCode}`,
      shortLink: `https://cf.ly/${affiliate.trackingCode}${course._id.slice(-4)}`
    }));
  }

  async _getCommissionSettings(instructorId) {
    // Simulate getting commission settings
    return {
      defaultCommissionRate: 30,
      commissionType: 'percentage',
      paymentSchedule: 'monthly',
      minimumPayout: 50,
      cookieDuration: 30, // days
      allowStackingDiscounts: false,
      autoApproveAffiliates: false,
      requireTermsAcceptance: true,
      customTerms: 'Standard affiliate terms and conditions apply.'
    };
  }

  async _updateCommissionSettings(instructorId, settings) {
    // Simulate updating commission settings
    return {
      ...settings,
      updatedAt: new Date(),
      updatedBy: instructorId
    };
  }

  async _logActivity(instructorId, action, details) {
    // Simulate logging activity
    console.log(`Activity logged: ${action} by instructor ${instructorId}`);
    console.log('Details:', details);
  }
}

module.exports = new AffiliateRecruitmentController();