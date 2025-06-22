const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const instructorMarketingController = require('../controllers/instructorMarketing.controller');
const auth = require('../middleware/auth.middleware');
const roleCheck = require('../middleware/role-check');
const rateLimit = require('../middleware/rateLimit');
const auditLog = require('../middleware/logging');

// Rate limiting configurations
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const seoLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 SEO requests per windowMs
  message: 'Too many SEO requests, please try again later.'
});

const socialMediaLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 social media requests per windowMs
  message: 'Too many social media requests, please try again later.'
});

const promotionLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit each IP to 20 promotion requests per hour
  message: 'Too many promotion requests, please try again later.'
});

const affiliateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15, // limit each IP to 15 affiliate requests per hour
  message: 'Too many affiliate requests, please try again later.'
});

// Apply middleware to all routes
router.use(auth);
router.use(roleCheck(['instructor']));
router.use(generalLimit);
router.use(auditLog);

// SEO Optimization Routes

/**
 * @route GET /api/instructor/marketing/seo
 * @desc Get SEO optimization tools and analytics
 * @access Private (Instructor)
 */
router.get('/seo', 
  seoLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('includeAnalytics')
      .optional()
      .isBoolean()
      .withMessage('Include analytics must be a boolean value')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.getSEOTools
);

/**
 * @route PUT /api/instructor/marketing/seo/:courseId
 * @desc Update course SEO settings
 * @access Private (Instructor)
 */
router.put('/seo/:courseId',
  seoLimit,
  [
    param('courseId')
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('seoData')
      .isObject()
      .withMessage('SEO data must be an object'),
    body('seoData.metaTitle')
      .optional()
      .isLength({ min: 10, max: 60 })
      .withMessage('Meta title must be between 10 and 60 characters'),
    body('seoData.metaDescription')
      .optional()
      .isLength({ min: 120, max: 160 })
      .withMessage('Meta description must be between 120 and 160 characters'),
    body('seoData.keywords')
      .optional()
      .isArray()
      .withMessage('Keywords must be an array'),
    body('seoData.keywords.*')
      .optional()
      .isString()
      .isLength({ min: 2, max: 50 })
      .withMessage('Each keyword must be between 2 and 50 characters'),
    body('seoData.slug')
      .optional()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Slug must contain only lowercase letters, numbers, and hyphens'),
    body('seoData.canonicalUrl')
      .optional()
      .isURL()
      .withMessage('Canonical URL must be a valid URL')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.updateCourseSEO
);

// Social Media Integration Routes

/**
 * @route GET /api/instructor/marketing/social-media
 * @desc Get social media integration tools
 * @access Private (Instructor)
 */
router.get('/social-media',
  socialMediaLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('platform')
      .optional()
      .isIn(['facebook', 'twitter', 'linkedin', 'instagram', 'youtube'])
      .withMessage('Platform must be one of: facebook, twitter, linkedin, instagram, youtube')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.getSocialMediaTools
);

/**
 * @route POST /api/instructor/marketing/social-media/post
 * @desc Create social media post
 * @access Private (Instructor)
 */
router.post('/social-media/post',
  socialMediaLimit,
  [
    body('courseId')
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('platforms')
      .isArray({ min: 1 })
      .withMessage('Platforms must be a non-empty array'),
    body('platforms.*')
      .isIn(['facebook', 'twitter', 'linkedin', 'instagram', 'youtube'])
      .withMessage('Each platform must be one of: facebook, twitter, linkedin, instagram, youtube'),
    body('content')
      .isString()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Content must be between 10 and 2000 characters'),
    body('media')
      .optional()
      .isArray()
      .withMessage('Media must be an array'),
    body('media.*')
      .optional()
      .isObject()
      .withMessage('Each media item must be an object'),
    body('scheduledAt')
      .optional()
      .isISO8601()
      .withMessage('Scheduled date must be a valid ISO 8601 date')
      .custom((value) => {
        if (new Date(value) <= new Date()) {
          throw new Error('Scheduled date must be in the future');
        }
        return true;
      })
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.createSocialPost
);

// Promotion Management Routes

/**
 * @route GET /api/instructor/marketing/promotions
 * @desc Get promotion management tools
 * @access Private (Instructor)
 */
router.get('/promotions',
  promotionLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('status')
      .optional()
      .isIn(['active', 'inactive', 'expired', 'scheduled'])
      .withMessage('Status must be one of: active, inactive, expired, scheduled'),
    query('type')
      .optional()
      .isIn(['discount', 'bundle', 'early_bird', 'flash_sale', 'seasonal'])
      .withMessage('Type must be one of: discount, bundle, early_bird, flash_sale, seasonal')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.getPromotionTools
);

/**
 * @route POST /api/instructor/marketing/promotions
 * @desc Create course promotion
 * @access Private (Instructor)
 */
router.post('/promotions',
  promotionLimit,
  [
    body('courseIds')
      .isArray({ min: 1 })
      .withMessage('Course IDs must be a non-empty array'),
    body('courseIds.*')
      .isMongoId()
      .withMessage('Each course ID must be a valid MongoDB ObjectId'),
    body('type')
      .isIn(['discount', 'bundle', 'early_bird', 'flash_sale', 'seasonal'])
      .withMessage('Type must be one of: discount, bundle, early_bird, flash_sale, seasonal'),
    body('discountType')
      .isIn(['percentage', 'fixed'])
      .withMessage('Discount type must be either percentage or fixed'),
    body('discountValue')
      .isFloat({ min: 0.01 })
      .withMessage('Discount value must be a positive number'),
    body('discountValue')
      .custom((value, { req }) => {
        if (req.body.discountType === 'percentage' && value > 100) {
          throw new Error('Percentage discount cannot exceed 100%');
        }
        return true;
      }),
    body('startDate')
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    body('endDate')
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date')
      .custom((value, { req }) => {
        if (new Date(value) <= new Date(req.body.startDate)) {
          throw new Error('End date must be after start date');
        }
        return true;
      }),
    body('maxUses')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Max uses must be a positive integer'),
    body('description')
      .isString()
      .isLength({ min: 10, max: 500 })
      .withMessage('Description must be between 10 and 500 characters'),
    body('conditions')
      .optional()
      .isObject()
      .withMessage('Conditions must be an object')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.createPromotion
);

/**
 * @route GET /api/instructor/marketing/promotions/:promotionId
 * @desc Get promotion by ID
 * @access Private (Instructor)
 */
router.get('/promotions/:promotionId',
  promotionLimit,
  [
    param('promotionId')
      .isMongoId()
      .withMessage('Promotion ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').getPromotionById
);

/**
 * @route PUT /api/instructor/marketing/promotions/:promotionId
 * @desc Update promotion
 * @access Private (Instructor)
 */
router.put('/promotions/:promotionId',
  promotionLimit,
  [
    param('promotionId')
      .isMongoId()
      .withMessage('Promotion ID must be a valid MongoDB ObjectId'),
    body('name')
      .optional()
      .isString()
      .isLength({ min: 3, max: 100 })
      .withMessage('Name must be between 3 and 100 characters'),
    body('description')
      .optional()
      .isString()
      .isLength({ min: 10, max: 500 })
      .withMessage('Description must be between 10 and 500 characters'),
    body('type')
      .optional()
      .isIn(['percentage', 'fixed_amount', 'bogo', 'bundle'])
      .withMessage('Type must be one of: percentage, fixed_amount, bogo, bundle'),
    body('value')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('Value must be a positive number'),
    body('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    body('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').updatePromotion
);

/**
 * @route DELETE /api/instructor/marketing/promotions/:promotionId
 * @desc Delete promotion
 * @access Private (Instructor)
 */
router.delete('/promotions/:promotionId',
  promotionLimit,
  [
    param('promotionId')
      .isMongoId()
      .withMessage('Promotion ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').deletePromotion
);

/**
 * @route PATCH /api/instructor/marketing/promotions/:promotionId/status
 * @desc Toggle promotion status
 * @access Private (Instructor)
 */
router.patch('/promotions/:promotionId/status',
  promotionLimit,
  [
    param('promotionId')
      .isMongoId()
      .withMessage('Promotion ID must be a valid MongoDB ObjectId'),
    body('status')
      .isIn(['active', 'inactive', 'expired'])
      .withMessage('Status must be one of: active, inactive, expired')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').togglePromotionStatus
);

/**
 * @route POST /api/instructor/marketing/promotions/validate
 * @desc Validate promotion code
 * @access Private (Instructor)
 */
router.post('/promotions/validate',
  promotionLimit,
  [
    body('code')
      .isString()
      .isLength({ min: 3, max: 20 })
      .withMessage('Promotion code must be between 3 and 20 characters'),
    body('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    body('userId')
      .optional()
      .isMongoId()
      .withMessage('User ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').validatePromotionCode
);

/**
 * @route GET /api/instructor/marketing/promotions/:promotionId/analytics
 * @desc Get promotion analytics
 * @access Private (Instructor)
 */
router.get('/promotions/:promotionId/analytics',
  promotionLimit,
  [
    param('promotionId')
      .isMongoId()
      .withMessage('Promotion ID must be a valid MongoDB ObjectId'),
    query('timeRange')
      .optional()
      .isIn(['7d', '30d', '90d', '1y'])
      .withMessage('Time range must be one of: 7d, 30d, 90d, 1y')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').getPromotionAnalyticsById
);

/**
 * @route POST /api/instructor/marketing/promotions/bulk
 * @desc Create bulk promotions
 * @access Private (Instructor)
 */
router.post('/promotions/bulk',
  promotionLimit,
  [
    body('promotions')
      .isArray({ min: 1, max: 10 })
      .withMessage('Promotions must be an array with 1-10 items'),
    body('promotions.*.name')
      .isString()
      .isLength({ min: 3, max: 100 })
      .withMessage('Each promotion name must be between 3 and 100 characters'),
    body('promotions.*.type')
      .isIn(['percentage', 'fixed_amount', 'bogo', 'bundle'])
      .withMessage('Each promotion type must be one of: percentage, fixed_amount, bogo, bundle')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').createBulkPromotions
);

/**
 * @route GET /api/instructor/marketing/promotions/templates
 * @desc Get promotion templates
 * @access Private (Instructor)
 */
router.get('/promotions/templates',
  promotionLimit,
  require('../controllers/promotionsDiscounts.controller').getPromotionTemplates
);

/**
 * @route POST /api/instructor/marketing/promotions/templates/:templateId/apply
 * @desc Apply promotion template
 * @access Private (Instructor)
 */
router.post('/promotions/templates/:templateId/apply',
  promotionLimit,
  [
    param('templateId')
      .isString()
      .withMessage('Template ID must be a string'),
    body('courseIds')
      .isArray({ min: 1 })
      .withMessage('Course IDs must be a non-empty array'),
    body('courseIds.*')
      .isMongoId()
      .withMessage('Each course ID must be a valid MongoDB ObjectId'),
    body('customizations')
      .optional()
      .isObject()
      .withMessage('Customizations must be an object')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/promotionsDiscounts.controller').applyPromotionTemplate
);

// Affiliate Recruitment Routes

/**
 * @route GET /api/instructor/marketing/affiliate-recruitment
 * @desc Get affiliate recruitment tools
 * @access Private (Instructor)
 */
router.get('/affiliate-recruitment',
  affiliateLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('status')
      .optional()
      .isIn(['pending', 'active', 'suspended', 'rejected'])
      .withMessage('Status must be one of: pending, active, suspended, rejected')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.getAffiliateTools
);

/**
 * @route POST /api/instructor/marketing/affiliate-recruitment
 * @desc Recruit affiliate partner
 * @access Private (Instructor)
 */
router.post('/affiliate-recruitment',
  affiliateLimit,
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Email must be a valid email address'),
    body('courseIds')
      .isArray({ min: 1 })
      .withMessage('Course IDs must be a non-empty array'),
    body('courseIds.*')
      .isMongoId()
      .withMessage('Each course ID must be a valid MongoDB ObjectId'),
    body('commissionRate')
      .isFloat({ min: 1, max: 50 })
      .withMessage('Commission rate must be between 1 and 50 percent'),
    body('commissionType')
      .isIn(['percentage', 'fixed'])
      .withMessage('Commission type must be either percentage or fixed'),
    body('message')
      .optional()
      .isString()
      .isLength({ min: 10, max: 1000 })
      .withMessage('Message must be between 10 and 1000 characters'),
    body('terms')
      .optional()
      .isObject()
      .withMessage('Terms must be an object')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  instructorMarketingController.recruitAffiliate
);

/**
 * @route GET /api/instructor/marketing/affiliate-recruitment/partners
 * @desc Get affiliate partners
 * @access Private (Instructor)
 */
router.get('/affiliate-recruitment/partners',
  affiliateLimit,
  [
    query('status')
      .optional()
      .isIn(['all', 'pending', 'active', 'suspended', 'rejected'])
      .withMessage('Status must be one of: all, pending, active, suspended, rejected'),
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('sortBy')
      .optional()
      .isIn(['createdAt', 'status', 'totalEarnings', 'totalSales'])
      .withMessage('Sort by must be one of: createdAt, status, totalEarnings, totalSales'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be either asc or desc')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/affiliateRecruitment.controller').getAffiliatePartners
);

/**
 * @route PUT /api/instructor/marketing/affiliate-recruitment/:affiliateId/status
 * @desc Update affiliate status
 * @access Private (Instructor)
 */
router.put('/affiliate-recruitment/:affiliateId/status',
  affiliateLimit,
  [
    param('affiliateId')
      .isMongoId()
      .withMessage('Affiliate ID must be a valid MongoDB ObjectId'),
    body('status')
      .isIn(['pending', 'active', 'suspended', 'rejected'])
      .withMessage('Status must be one of: pending, active, suspended, rejected'),
    body('reason')
      .optional()
      .isString()
      .isLength({ min: 5, max: 500 })
      .withMessage('Reason must be between 5 and 500 characters')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/affiliateRecruitment.controller').updateAffiliateStatus
);

/**
 * @route GET /api/instructor/marketing/affiliate-recruitment/analytics
 * @desc Get affiliate analytics
 * @access Private (Instructor)
 */
router.get('/affiliate-recruitment/analytics',
  affiliateLimit,
  [
    query('courseId')
      .optional()
      .isMongoId()
      .withMessage('Course ID must be a valid MongoDB ObjectId'),
    query('timeRange')
      .optional()
      .isIn(['7d', '30d', '90d', '1y'])
      .withMessage('Time range must be one of: 7d, 30d, 90d, 1y'),
    query('affiliateId')
      .optional()
      .isMongoId()
      .withMessage('Affiliate ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/affiliateRecruitment.controller').getAffiliateAnalytics
);

/**
 * @route POST /api/instructor/marketing/affiliate-recruitment/:affiliateId/tracking-links
 * @desc Generate affiliate tracking links
 * @access Private (Instructor)
 */
router.post('/affiliate-recruitment/:affiliateId/tracking-links',
  affiliateLimit,
  [
    param('affiliateId')
      .isMongoId()
      .withMessage('Affiliate ID must be a valid MongoDB ObjectId'),
    body('courseIds')
      .isArray({ min: 1 })
      .withMessage('Course IDs must be a non-empty array'),
    body('courseIds.*')
      .isMongoId()
      .withMessage('Each course ID must be a valid MongoDB ObjectId')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/affiliateRecruitment.controller').generateTrackingLinks
);

/**
 * @route GET /api/instructor/marketing/affiliate-recruitment/commission-settings
 * @desc Get affiliate commission settings
 * @access Private (Instructor)
 */
router.get('/affiliate-recruitment/commission-settings',
  affiliateLimit,
  require('../controllers/affiliateRecruitment.controller').getCommissionSettings
);

/**
 * @route PUT /api/instructor/marketing/affiliate-recruitment/commission-settings
 * @desc Update affiliate commission settings
 * @access Private (Instructor)
 */
router.put('/affiliate-recruitment/commission-settings',
  affiliateLimit,
  [
    body('defaultCommissionRate')
      .optional()
      .isFloat({ min: 1, max: 50 })
      .withMessage('Default commission rate must be between 1 and 50 percent'),
    body('commissionType')
      .optional()
      .isIn(['percentage', 'fixed'])
      .withMessage('Commission type must be either percentage or fixed'),
    body('paymentSchedule')
      .optional()
      .isIn(['weekly', 'monthly', 'quarterly'])
      .withMessage('Payment schedule must be one of: weekly, monthly, quarterly'),
    body('minimumPayout')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Minimum payout must be a positive number'),
    body('cookieDuration')
      .optional()
      .isInt({ min: 1, max: 365 })
      .withMessage('Cookie duration must be between 1 and 365 days'),
    body('allowStackingDiscounts')
      .optional()
      .isBoolean()
      .withMessage('Allow stacking discounts must be a boolean'),
    body('autoApproveAffiliates')
      .optional()
      .isBoolean()
      .withMessage('Auto approve affiliates must be a boolean'),
    body('requireTermsAcceptance')
      .optional()
      .isBoolean()
      .withMessage('Require terms acceptance must be a boolean'),
    body('customTerms')
      .optional()
      .isString()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Custom terms must be between 10 and 5000 characters')
  ],
  (req, res, next) => {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  },
  require('../controllers/affiliateRecruitment.controller').updateCommissionSettings
);

// Error handling middleware
router.use((error, req, res, next) => {
  console.error('Instructor Marketing Routes Error:', error);
  
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in marketing routes',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;