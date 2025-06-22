const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');
const adminSettingsController = require('../controllers/adminSettings.controller');
const { authenticateToken, adminOnly } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const rateLimit = require('express-rate-limit');

// Rate limiting for admin settings operations
const adminSettingsRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 requests per windowMs (lower for settings)
  message: 'Too many admin settings requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting and authentication to all routes
router.use(adminSettingsRateLimit);
router.use(authenticateToken);
router.use(adminOnly);

/**
 * @route GET /api/admin/settings/general
 * @desc Get general settings
 * @access Admin
 */
router.get('/general',
  adminSettingsController.getGeneralSettings
);

/**
 * @route PUT /api/admin/settings/general
 * @desc Update general settings
 * @access Admin
 */
router.put('/general',
  [
    body('site').optional().isObject().withMessage('Site settings must be an object'),
    body('site.name').optional().isLength({ min: 1, max: 100 }).withMessage('Site name must be between 1 and 100 characters'),
    body('site.tagline').optional().isLength({ max: 200 }).withMessage('Tagline must not exceed 200 characters'),
    body('site.description').optional().isLength({ max: 500 }).withMessage('Description must not exceed 500 characters'),
    body('site.url').optional().isURL().withMessage('Site URL must be a valid URL'),
    body('site.adminEmail').optional().isEmail().withMessage('Admin email must be a valid email address'),
    body('site.supportEmail').optional().isEmail().withMessage('Support email must be a valid email address'),
    body('site.timezone').optional().isLength({ min: 1, max: 50 }).withMessage('Timezone must be between 1 and 50 characters'),
    body('site.language').optional().isLength({ min: 2, max: 5 }).withMessage('Language must be between 2 and 5 characters'),
    body('features').optional().isObject().withMessage('Features settings must be an object'),
    body('features.userRegistration').optional().isBoolean().withMessage('User registration must be a boolean'),
    body('features.courseCreation').optional().isBoolean().withMessage('Course creation must be a boolean'),
    body('features.discussions').optional().isBoolean().withMessage('Discussions must be a boolean'),
    body('features.messaging').optional().isBoolean().withMessage('Messaging must be a boolean'),
    body('features.notifications').optional().isBoolean().withMessage('Notifications must be a boolean'),
    body('features.analytics').optional().isBoolean().withMessage('Analytics must be a boolean'),
    body('features.ecommerce').optional().isBoolean().withMessage('E-commerce must be a boolean'),
    body('limits').optional().isObject().withMessage('Limits settings must be an object'),
    body('limits.maxUsersPerCourse').optional().isInt({ min: 1 }).withMessage('Max users per course must be a positive integer'),
    body('limits.maxCoursesPerInstructor').optional().isInt({ min: 1 }).withMessage('Max courses per instructor must be a positive integer'),
    body('limits.maxFileUploadSize').optional().isInt({ min: 1 }).withMessage('Max file upload size must be a positive integer'),
    body('limits.sessionTimeout').optional().isInt({ min: 300 }).withMessage('Session timeout must be at least 300 seconds'),
    body('maintenance').optional().isObject().withMessage('Maintenance settings must be an object'),
    body('maintenance.enabled').optional().isBoolean().withMessage('Maintenance enabled must be a boolean'),
    body('maintenance.message').optional().isLength({ max: 500 }).withMessage('Maintenance message must not exceed 500 characters'),
    body('performance').optional().isObject().withMessage('Performance settings must be an object'),
    body('backup').optional().isObject().withMessage('Backup settings must be an object')
  ],
  validateRequest,
  adminSettingsController.updateGeneralSettings
);

/**
 * @route GET /api/admin/settings/branding
 * @desc Get branding settings
 * @access Admin
 */
router.get('/branding',
  adminSettingsController.getBrandingSettings
);

/**
 * @route PUT /api/admin/settings/branding
 * @desc Update branding settings
 * @access Admin
 */
router.put('/branding',
  [
    body('logo').optional().isObject().withMessage('Logo settings must be an object'),
    body('logo.primary').optional().isURL().withMessage('Primary logo must be a valid URL'),
    body('logo.secondary').optional().isURL().withMessage('Secondary logo must be a valid URL'),
    body('logo.favicon').optional().isURL().withMessage('Favicon must be a valid URL'),
    body('colors').optional().isObject().withMessage('Colors settings must be an object'),
    body('colors.primary').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Primary color must be a valid hex color'),
    body('colors.secondary').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Secondary color must be a valid hex color'),
    body('colors.success').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Success color must be a valid hex color'),
    body('colors.danger').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Danger color must be a valid hex color'),
    body('colors.warning').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Warning color must be a valid hex color'),
    body('typography').optional().isObject().withMessage('Typography settings must be an object'),
    body('typography.fontFamily').optional().isLength({ min: 1, max: 100 }).withMessage('Font family must be between 1 and 100 characters'),
    body('typography.headingFont').optional().isLength({ min: 1, max: 100 }).withMessage('Heading font must be between 1 and 100 characters'),
    body('layout').optional().isObject().withMessage('Layout settings must be an object'),
    body('customCSS').optional().isObject().withMessage('Custom CSS settings must be an object'),
    body('customCSS.enabled').optional().isBoolean().withMessage('Custom CSS enabled must be a boolean'),
    body('customCSS.content').optional().isLength({ max: 10000 }).withMessage('Custom CSS content must not exceed 10000 characters'),
    body('themes').optional().isObject().withMessage('Themes settings must be an object'),
    body('footer').optional().isObject().withMessage('Footer settings must be an object')
  ],
  validateRequest,
  adminSettingsController.updateBrandingSettings
);

/**
 * @route GET /api/admin/settings/security
 * @desc Get security settings
 * @access Admin
 */
router.get('/security',
  adminSettingsController.getSecuritySettings
);

/**
 * @route PUT /api/admin/settings/security
 * @desc Update security settings
 * @access Admin
 */
router.put('/security',
  [
    body('authentication').optional().isObject().withMessage('Authentication settings must be an object'),
    body('authentication.requireEmailVerification').optional().isBoolean().withMessage('Require email verification must be a boolean'),
    body('authentication.allowSocialLogin').optional().isBoolean().withMessage('Allow social login must be a boolean'),
    body('authentication.enableTwoFactor').optional().isBoolean().withMessage('Enable two factor must be a boolean'),
    body('authentication.passwordPolicy').optional().isObject().withMessage('Password policy must be an object'),
    body('authentication.passwordPolicy.minLength').optional().isInt({ min: 6, max: 128 }).withMessage('Password minimum length must be between 6 and 128'),
    body('authentication.passwordPolicy.requireUppercase').optional().isBoolean().withMessage('Require uppercase must be a boolean'),
    body('authentication.passwordPolicy.requireLowercase').optional().isBoolean().withMessage('Require lowercase must be a boolean'),
    body('authentication.passwordPolicy.requireNumbers').optional().isBoolean().withMessage('Require numbers must be a boolean'),
    body('authentication.passwordPolicy.requireSpecialChars').optional().isBoolean().withMessage('Require special characters must be a boolean'),
    body('authentication.sessionManagement').optional().isObject().withMessage('Session management must be an object'),
    body('authentication.sessionManagement.timeout').optional().isInt({ min: 300 }).withMessage('Session timeout must be at least 300 seconds'),
    body('authentication.sessionManagement.maxConcurrentSessions').optional().isInt({ min: 1 }).withMessage('Max concurrent sessions must be a positive integer'),
    body('authentication.loginAttempts').optional().isObject().withMessage('Login attempts must be an object'),
    body('authentication.loginAttempts.maxAttempts').optional().isInt({ min: 1 }).withMessage('Max attempts must be a positive integer'),
    body('authentication.loginAttempts.lockoutDuration').optional().isInt({ min: 60 }).withMessage('Lockout duration must be at least 60 seconds'),
    body('encryption').optional().isObject().withMessage('Encryption settings must be an object'),
    body('accessControl').optional().isObject().withMessage('Access control settings must be an object'),
    body('dataProtection').optional().isObject().withMessage('Data protection settings must be an object'),
    body('monitoring').optional().isObject().withMessage('Monitoring settings must be an object'),
    body('apiSecurity').optional().isObject().withMessage('API security settings must be an object')
  ],
  validateRequest,
  adminSettingsController.updateSecuritySettings
);

/**
 * @route GET /api/admin/settings/integrations
 * @desc Get integration settings
 * @access Admin
 */
router.get('/integrations',
  adminSettingsController.getIntegrationSettings
);

/**
 * @route PUT /api/admin/settings/integrations
 * @desc Update integration settings
 * @access Admin
 */
router.put('/integrations',
  [
    body('payment').optional().isObject().withMessage('Payment settings must be an object'),
    body('payment.stripe').optional().isObject().withMessage('Stripe settings must be an object'),
    body('payment.stripe.enabled').optional().isBoolean().withMessage('Stripe enabled must be a boolean'),
    body('payment.stripe.publicKey').optional().isLength({ min: 1 }).withMessage('Stripe public key is required'),
    body('payment.stripe.secretKey').optional().isLength({ min: 1 }).withMessage('Stripe secret key is required'),
    body('payment.stripe.currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be a 3-character code'),
    body('payment.paypal').optional().isObject().withMessage('PayPal settings must be an object'),
    body('email').optional().isObject().withMessage('Email settings must be an object'),
    body('email.smtp').optional().isObject().withMessage('SMTP settings must be an object'),
    body('email.smtp.enabled').optional().isBoolean().withMessage('SMTP enabled must be a boolean'),
    body('email.smtp.host').optional().isLength({ min: 1 }).withMessage('SMTP host is required'),
    body('email.smtp.port').optional().isInt({ min: 1, max: 65535 }).withMessage('SMTP port must be between 1 and 65535'),
    body('email.smtp.username').optional().isLength({ min: 1 }).withMessage('SMTP username is required'),
    body('email.smtp.fromEmail').optional().isEmail().withMessage('From email must be a valid email address'),
    body('storage').optional().isObject().withMessage('Storage settings must be an object'),
    body('analytics').optional().isObject().withMessage('Analytics settings must be an object'),
    body('social').optional().isObject().withMessage('Social settings must be an object'),
    body('communication').optional().isObject().withMessage('Communication settings must be an object')
  ],
  validateRequest,
  adminSettingsController.updateIntegrationSettings
);

/**
 * @route POST /api/admin/settings/integrations/:service/test
 * @desc Test integration
 * @access Admin
 */
router.post('/integrations/:service/test',
  [
    param('service').isIn(['smtp', 'stripe', 'paypal', 'aws', 'cloudinary', 'google', 'facebook']).withMessage('Invalid integration service'),
    body('config').isObject().withMessage('Configuration is required')
  ],
  validateRequest,
  adminSettingsController.testIntegration
);

/**
 * @route GET /api/admin/settings/email
 * @desc Get email configuration
 * @access Admin
 */
router.get('/email',
  adminSettingsController.getEmailConfiguration
);

/**
 * @route PUT /api/admin/settings/email
 * @desc Update email configuration
 * @access Admin
 */
router.put('/email',
  [
    body('providers').optional().isObject().withMessage('Providers settings must be an object'),
    body('providers.smtp').optional().isObject().withMessage('SMTP provider settings must be an object'),
    body('providers.smtp.enabled').optional().isBoolean().withMessage('SMTP enabled must be a boolean'),
    body('providers.smtp.host').optional().isLength({ min: 1 }).withMessage('SMTP host is required'),
    body('providers.smtp.port').optional().isInt({ min: 1, max: 65535 }).withMessage('SMTP port must be between 1 and 65535'),
    body('providers.smtp.username').optional().isLength({ min: 1 }).withMessage('SMTP username is required'),
    body('providers.smtp.fromEmail').optional().isEmail().withMessage('From email must be a valid email address'),
    body('providers.smtp.fromName').optional().isLength({ min: 1, max: 100 }).withMessage('From name must be between 1 and 100 characters'),
    body('providers.sendgrid').optional().isObject().withMessage('SendGrid provider settings must be an object'),
    body('templates').optional().isObject().withMessage('Templates settings must be an object'),
    body('templates.welcome').optional().isObject().withMessage('Welcome template settings must be an object'),
    body('templates.welcome.enabled').optional().isBoolean().withMessage('Welcome template enabled must be a boolean'),
    body('templates.welcome.subject').optional().isLength({ min: 1, max: 200 }).withMessage('Welcome template subject must be between 1 and 200 characters'),
    body('settings').optional().isObject().withMessage('Email settings must be an object'),
    body('settings.enableEmailVerification').optional().isBoolean().withMessage('Enable email verification must be a boolean'),
    body('settings.enableNotifications').optional().isBoolean().withMessage('Enable notifications must be a boolean'),
    body('settings.enableMarketing').optional().isBoolean().withMessage('Enable marketing must be a boolean'),
    body('limits').optional().isObject().withMessage('Email limits must be an object'),
    body('limits.dailyLimit').optional().isInt({ min: 1 }).withMessage('Daily limit must be a positive integer'),
    body('limits.hourlyLimit').optional().isInt({ min: 1 }).withMessage('Hourly limit must be a positive integer'),
    body('limits.perUserLimit').optional().isInt({ min: 1 }).withMessage('Per user limit must be a positive integer')
  ],
  validateRequest,
  adminSettingsController.updateEmailConfiguration
);

/**
 * @route POST /api/admin/settings/email/test
 * @desc Send test email
 * @access Admin
 */
router.post('/email/test',
  [
    body('to').isEmail().withMessage('To email must be a valid email address'),
    body('subject').optional().isLength({ min: 1, max: 200 }).withMessage('Subject must be between 1 and 200 characters'),
    body('template').optional().isIn(['test', 'welcome', 'password_reset', 'notification']).withMessage('Invalid email template'),
    body('provider').optional().isIn(['smtp', 'sendgrid', 'mailgun']).withMessage('Invalid email provider')
  ],
  validateRequest,
  adminSettingsController.sendTestEmail
);

// Error handling middleware
router.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      message: 'Unauthorized access to admin settings'
    });
  }
  
  if (error.name === 'ForbiddenError') {
    return res.status(403).json({
      message: 'Insufficient permissions for admin settings operations'
    });
  }
  
  console.error('Admin Settings Route Error:', error);
  res.status(500).json({
    message: 'Internal server error in admin settings operations',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;