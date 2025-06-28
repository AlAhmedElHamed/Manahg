const EarlyAccessApplication = require('../models/EarlyAccessApplication');
const InvitationCode = require('../models/InvitationCode');
const FeatureFlag = require('../models/FeatureFlag');
const { sendEmail } = require('../services/emailService');

/**
 * Submit a new early access application
 * @route POST /api/early-access/apply
 * @access Public
 */
exports.applyForEarlyAccess = async (req, res) => {
  try {
    const {
      name,
      email,
      company,
      role,
      useCase,
      industry,
      teamSize,
      expectedUsage,
      hearAbout,
      interestedFeatures,
      problems
    } = req.body;

    // Check if email already exists
    const existingApplication = await EarlyAccessApplication.findOne({ email });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'An application with this email already exists'
      });
    }

    // Create new application
    const application = new EarlyAccessApplication({
      name,
      email,
      company,
      role,
      useCase,
      industry,
      teamSize,
      expectedUsage,
      hearAbout,
      interestedFeatures,
      problems
    });

    await application.save();

    // Send confirmation email to applicant
    try {
      await sendEmail({
        to: email,
        subject: 'Early Access Application Received',
        template: 'early-access-confirmation',
        context: {
          name,
          applicationId: application._id
        }
      });
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError);
      // Continue even if email fails
    }

    // Send notification to admin
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL || 'admin@example.com',
        subject: 'New Early Access Application',
        template: 'early-access-admin-notification',
        context: {
          name,
          email,
          applicationId: application._id
        }
      });
    } catch (emailError) {
      console.error('Error sending admin notification:', emailError);
      // Continue even if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicationId: application._id
      }
    });
  } catch (error) {
    console.error('Error submitting early access application:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting application'
    });
  }
};

/**
 * Check application status by email
 * @route GET /api/early-access/status/:email
 * @access Public
 */
exports.checkApplicationStatus = async (req, res) => {
  try {
    const { email } = req.params;

    const application = await EarlyAccessApplication.findOne({ email })
      .select('status createdAt updatedAt');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'No application found with this email'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        status: application.status,
        appliedAt: application.createdAt,
        updatedAt: application.updatedAt
      }
    });
  } catch (error) {
    console.error('Error checking application status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking application status'
    });
  }
};

/**
 * Get all early access applications (admin only)
 * @route GET /api/admin/early-access/applications
 * @access Admin
 */
exports.getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const applications = await EarlyAccessApplication.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('invitationCode', 'code isUsed expiresAt');

    const total = await EarlyAccessApplication.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error getting early access applications:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching applications'
    });
  }
};

/**
 * Get a specific application by ID (admin only)
 * @route GET /api/admin/early-access/applications/:id
 * @access Admin
 */
exports.getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await EarlyAccessApplication.findById(id)
      .populate('invitationCode', 'code isUsed expiresAt usedAt');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Error getting application by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching application'
    });
  }
};

/**
 * Approve an application and generate invitation code (admin only)
 * @route PUT /api/admin/early-access/applications/:id/approve
 * @access Admin
 */
exports.approveApplication = async (req, res) => {
  try {
    const { id } = req.params;
    
    const application = await EarlyAccessApplication.findById(id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    if (application.status === 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Application is already approved'
      });
    }
    
    // Create invitation code
    const invitationCode = new InvitationCode({
      email: application.email,
      application: application._id
    });
    
    await invitationCode.save();
    
    // Update application status
    application.status = 'approved';
    application.invitationCode = invitationCode._id;
    await application.save();
    
    // Send approval email with invitation code
    try {
      await sendEmail({
        to: application.email,
        subject: 'Your Early Access Application Has Been Approved!',
        template: 'early-access-approval',
        context: {
          name: application.name,
          code: invitationCode.code,
          expiresAt: invitationCode.expiresAt
        }
      });
    } catch (emailError) {
      console.error('Error sending approval email:', emailError);
      // Continue even if email fails
    }
    
    res.status(200).json({
      success: true,
      message: 'Application approved successfully',
      data: {
        application,
        invitationCode
      }
    });
  } catch (error) {
    console.error('Error approving application:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while approving application'
    });
  }
};

/**
 * Reject an application (admin only)
 * @route PUT /api/admin/early-access/applications/:id/reject
 * @access Admin
 */
exports.rejectApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const application = await EarlyAccessApplication.findById(id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    if (application.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'Application is already rejected'
      });
    }
    
    // Update application status
    application.status = 'rejected';
    application.rejectionReason = reason || '';
    await application.save();
    
    // Send rejection email if reason is provided
    if (reason) {
      try {
        await sendEmail({
          to: application.email,
          subject: 'Update on Your Early Access Application',
          template: 'early-access-rejection',
          context: {
            name: application.name,
            reason
          }
        });
      } catch (emailError) {
        console.error('Error sending rejection email:', emailError);
        // Continue even if email fails
      }
    }
    
    res.status(200).json({
      success: true,
      message: 'Application rejected successfully',
      data: application
    });
  } catch (error) {
    console.error('Error rejecting application:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while rejecting application'
    });
  }
};

/**
 * Get all invitation codes (admin only)
 * @route GET /api/admin/early-access/codes
 * @access Admin
 */
exports.getAllInvitationCodes = async (req, res) => {
  try {
    const { isUsed, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (isUsed !== undefined) {
      query.isUsed = isUsed === 'true';
    }
    
    const codes = await InvitationCode.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('application', 'name email');
    
    const total = await InvitationCode.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        codes,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error getting invitation codes:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching invitation codes'
    });
  }
};

/**
 * Generate a new invitation code manually (admin only)
 * @route POST /api/admin/early-access/generate-code
 * @access Admin
 */
exports.generateInvitationCode = async (req, res) => {
  try {
    const { email, expiresInDays } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }
    
    // Create expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (expiresInDays || 14));
    
    // Create invitation code
    const invitationCode = new InvitationCode({
      email,
      expiresAt
    });
    
    await invitationCode.save();
    
    // Send email with invitation code
    try {
      await sendEmail({
        to: email,
        subject: 'Your Invitation Code for Early Access',
        template: 'invitation-code',
        context: {
          code: invitationCode.code,
          expiresAt: invitationCode.expiresAt
        }
      });
    } catch (emailError) {
      console.error('Error sending invitation code email:', emailError);
      // Continue even if email fails
    }
    
    res.status(201).json({
      success: true,
      message: 'Invitation code generated successfully',
      data: invitationCode
    });
  } catch (error) {
    console.error('Error generating invitation code:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating invitation code'
    });
  }
};

/**
 * Verify an invitation code
 * @route GET /api/early-access/verify-code/:code
 * @access Public
 */
exports.verifyInvitationCode = async (req, res) => {
  try {
    const { code } = req.params;
    
    const result = await InvitationCode.verifyCode(code);
    
    if (!result.valid) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Invitation code is valid',
      data: {
        code: result.invitationCode.code,
        email: result.invitationCode.email,
        expiresAt: result.invitationCode.expiresAt
      }
    });
  } catch (error) {
    console.error('Error verifying invitation code:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while verifying invitation code'
    });
  }
};

/**
 * Get early access mode status
 * @route GET /api/early-access/status
 * @access Public
 */
exports.getEarlyAccessStatus = async (req, res) => {
  try {
    const isEnabled = await FeatureFlag.isEnabled('earlyAccessMode');
    
    res.status(200).json({
      success: true,
      data: {
        enabled: isEnabled
      }
    });
  } catch (error) {
    console.error('Error getting early access status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while getting early access status'
    });
  }
};

/**
 * Toggle early access mode (admin only)
 * @route PUT /api/admin/early-access/toggle
 * @access Admin
 */
exports.toggleEarlyAccessMode = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    if (enabled === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Enabled status is required'
      });
    }
    
    await FeatureFlag.setFlag('earlyAccessMode', enabled);
    
    res.status(200).json({
      success: true,
      message: `Early access mode ${enabled ? 'enabled' : 'disabled'} successfully`,
      data: {
        enabled
      }
    });
  } catch (error) {
    console.error('Error toggling early access mode:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling early access mode'
    });
  }
};
