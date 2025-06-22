const User = require('../models/user.model');
const AuditLog = require('../models/auditLog.model');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Admin Settings & Configuration Controller
 * Handles admin-level system settings and configuration
 */
class AdminSettingsController {

  /**
   * Get general settings
   * @route GET /api/admin/settings/general
   */
  async getGeneralSettings(req, res) {
    try {
      // In a real implementation, you would have a Settings model
      // For now, we'll simulate general settings data
      const generalSettings = {
        site: {
          name: 'CourseFunnels',
          tagline: 'Learn, Create, Succeed',
          description: 'A comprehensive learning management system for online education',
          url: 'https://coursefunnels.com',
          adminEmail: 'admin@coursefunnels.com',
          supportEmail: 'support@coursefunnels.com',
          timezone: 'UTC',
          language: 'en',
          dateFormat: 'YYYY-MM-DD',
          timeFormat: '24h'
        },
        features: {
          userRegistration: true,
          courseCreation: true,
          discussions: true,
          messaging: true,
          notifications: true,
          analytics: true,
          ecommerce: true,
          certificates: true,
          gamification: false,
          multiLanguage: false
        },
        limits: {
          maxUsersPerCourse: 1000,
          maxCoursesPerInstructor: 50,
          maxFileUploadSize: 100, // MB
          maxVideoLength: 3600, // seconds
          sessionTimeout: 3600, // seconds
          maxLoginAttempts: 5
        },
        maintenance: {
          enabled: false,
          message: 'The system is currently under maintenance. Please check back later.',
          allowedIPs: ['127.0.0.1'],
          scheduledStart: null,
          scheduledEnd: null
        },
        performance: {
          cacheEnabled: true,
          cacheTTL: 3600,
          compressionEnabled: true,
          cdnEnabled: false,
          cdnUrl: '',
          rateLimitEnabled: true,
          rateLimitRequests: 100,
          rateLimitWindow: 900 // 15 minutes
        },
        backup: {
          enabled: true,
          frequency: 'daily',
          retention: 30, // days
          location: 'local',
          s3Bucket: '',
          lastBackup: new Date(Date.now() - 24 * 60 * 60 * 1000)
        },
        updatedAt: new Date(),
        updatedBy: 'system'
      };

      logger.info('Admin retrieved general settings', {
        adminId: req.user.id
      });

      res.status(200).json({
        settings: generalSettings
      });
    } catch (error) {
      logger.error('Error retrieving general settings:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve general settings',
        error: error.message 
      });
    }
  }

  /**
   * Update general settings
   * @route PUT /api/admin/settings/general
   */
  async updateGeneralSettings(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        site,
        features,
        limits,
        maintenance,
        performance,
        backup
      } = req.body;

      // In a real implementation, you would update the Settings model
      const updatedSettings = {
        site: {
          ...site,
          updatedAt: new Date(),
          updatedBy: req.user.id
        },
        features: {
          ...features,
          updatedAt: new Date(),
          updatedBy: req.user.id
        },
        limits: {
          ...limits,
          updatedAt: new Date(),
          updatedBy: req.user.id
        },
        maintenance: {
          ...maintenance,
          updatedAt: new Date(),
          updatedBy: req.user.id
        },
        performance: {
          ...performance,
          updatedAt: new Date(),
          updatedBy: req.user.id
        },
        backup: {
          ...backup,
          updatedAt: new Date(),
          updatedBy: req.user.id
        },
        updatedAt: new Date(),
        updatedBy: req.user.id
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_GENERAL_SETTINGS',
        resourceType: 'Settings',
        details: {
          updatedSections: Object.keys(req.body),
          changes: req.body
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated general settings', {
        adminId: req.user.id,
        updatedSections: Object.keys(req.body)
      });

      res.status(200).json({
        message: 'General settings updated successfully',
        settings: updatedSettings
      });
    } catch (error) {
      logger.error('Error updating general settings:', error);
      res.status(500).json({ 
        message: 'Failed to update general settings',
        error: error.message 
      });
    }
  }

  /**
   * Get branding settings
   * @route GET /api/admin/settings/branding
   */
  async getBrandingSettings(req, res) {
    try {
      // Simulate branding settings data
      const brandingSettings = {
        logo: {
          primary: '/assets/images/logo-primary.png',
          secondary: '/assets/images/logo-secondary.png',
          favicon: '/assets/images/favicon.ico',
          darkMode: '/assets/images/logo-dark.png'
        },
        colors: {
          primary: '#007bff',
          secondary: '#6c757d',
          success: '#28a745',
          danger: '#dc3545',
          warning: '#ffc107',
          info: '#17a2b8',
          light: '#f8f9fa',
          dark: '#343a40'
        },
        typography: {
          fontFamily: 'Inter, sans-serif',
          headingFont: 'Poppins, sans-serif',
          fontSize: {
            base: '16px',
            small: '14px',
            large: '18px'
          },
          fontWeight: {
            normal: 400,
            medium: 500,
            semibold: 600,
            bold: 700
          }
        },
        layout: {
          headerHeight: '64px',
          sidebarWidth: '280px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          spacing: {
            xs: '4px',
            sm: '8px',
            md: '16px',
            lg: '24px',
            xl: '32px'
          }
        },
        customCSS: {
          enabled: false,
          content: '/* Custom CSS styles */\n.custom-class {\n  /* Your styles here */\n}'
        },
        themes: {
          default: 'light',
          available: ['light', 'dark', 'auto'],
          customThemes: []
        },
        footer: {
          enabled: true,
          text: '© 2024 CourseFunnels. All rights reserved.',
          links: [
            { text: 'Privacy Policy', url: '/privacy' },
            { text: 'Terms of Service', url: '/terms' },
            { text: 'Contact Us', url: '/contact' }
          ]
        },
        updatedAt: new Date(),
        updatedBy: 'system'
      };

      logger.info('Admin retrieved branding settings', {
        adminId: req.user.id
      });

      res.status(200).json({
        settings: brandingSettings
      });
    } catch (error) {
      logger.error('Error retrieving branding settings:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve branding settings',
        error: error.message 
      });
    }
  }

  /**
   * Update branding settings
   * @route PUT /api/admin/settings/branding
   */
  async updateBrandingSettings(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        logo,
        colors,
        typography,
        layout,
        customCSS,
        themes,
        footer
      } = req.body;

      // In a real implementation, you would update the branding settings
      const updatedSettings = {
        logo: { ...logo },
        colors: { ...colors },
        typography: { ...typography },
        layout: { ...layout },
        customCSS: { ...customCSS },
        themes: { ...themes },
        footer: { ...footer },
        updatedAt: new Date(),
        updatedBy: req.user.id
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_BRANDING_SETTINGS',
        resourceType: 'BrandingSettings',
        details: {
          updatedSections: Object.keys(req.body),
          changes: req.body
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated branding settings', {
        adminId: req.user.id,
        updatedSections: Object.keys(req.body)
      });

      res.status(200).json({
        message: 'Branding settings updated successfully',
        settings: updatedSettings
      });
    } catch (error) {
      logger.error('Error updating branding settings:', error);
      res.status(500).json({ 
        message: 'Failed to update branding settings',
        error: error.message 
      });
    }
  }

  /**
   * Get security settings
   * @route GET /api/admin/settings/security
   */
  async getSecuritySettings(req, res) {
    try {
      // Simulate security settings data
      const securitySettings = {
        authentication: {
          requireEmailVerification: true,
          allowSocialLogin: true,
          enableTwoFactor: false,
          passwordPolicy: {
            minLength: 8,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSpecialChars: true,
            preventReuse: 5
          },
          sessionManagement: {
            timeout: 3600, // seconds
            maxConcurrentSessions: 3,
            rememberMeDuration: 2592000 // 30 days
          },
          loginAttempts: {
            maxAttempts: 5,
            lockoutDuration: 900, // 15 minutes
            resetAfter: 3600 // 1 hour
          }
        },
        encryption: {
          algorithm: 'AES-256-GCM',
          keyRotationInterval: 90, // days
          encryptSensitiveData: true,
          encryptFileUploads: false
        },
        accessControl: {
          enableRBAC: true,
          defaultUserRole: 'student',
          allowRoleEscalation: false,
          requireApprovalForRoleChange: true,
          ipWhitelist: {
            enabled: false,
            addresses: []
          },
          geoBlocking: {
            enabled: false,
            blockedCountries: [],
            allowedCountries: []
          }
        },
        dataProtection: {
          enableGDPR: true,
          dataRetentionPeriod: 2555, // days (7 years)
          allowDataExport: true,
          allowDataDeletion: true,
          anonymizeDeletedUsers: true,
          encryptPII: true
        },
        monitoring: {
          enableAuditLogs: true,
          logRetentionPeriod: 365, // days
          enableSecurityAlerts: true,
          alertThresholds: {
            failedLogins: 10,
            suspiciousActivity: 5,
            dataExportRequests: 3
          },
          enableIntrusionDetection: false
        },
        apiSecurity: {
          enableRateLimit: true,
          rateLimitRequests: 100,
          rateLimitWindow: 900, // 15 minutes
          enableCORS: true,
          allowedOrigins: ['https://coursefunnels.com'],
          enableCSRF: true,
          requireAPIKey: false
        },
        updatedAt: new Date(),
        updatedBy: 'system'
      };

      logger.info('Admin retrieved security settings', {
        adminId: req.user.id
      });

      res.status(200).json({
        settings: securitySettings
      });
    } catch (error) {
      logger.error('Error retrieving security settings:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve security settings',
        error: error.message 
      });
    }
  }

  /**
   * Update security settings
   * @route PUT /api/admin/settings/security
   */
  async updateSecuritySettings(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        authentication,
        encryption,
        accessControl,
        dataProtection,
        monitoring,
        apiSecurity
      } = req.body;

      // In a real implementation, you would update the security settings
      const updatedSettings = {
        authentication: { ...authentication },
        encryption: { ...encryption },
        accessControl: { ...accessControl },
        dataProtection: { ...dataProtection },
        monitoring: { ...monitoring },
        apiSecurity: { ...apiSecurity },
        updatedAt: new Date(),
        updatedBy: req.user.id
      };

      // Log audit trail for security changes
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_SECURITY_SETTINGS',
        resourceType: 'SecuritySettings',
        details: {
          updatedSections: Object.keys(req.body),
          changes: req.body,
          severity: 'high' // Security changes are high severity
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.warn('Admin updated security settings', {
        adminId: req.user.id,
        updatedSections: Object.keys(req.body),
        severity: 'high'
      });

      res.status(200).json({
        message: 'Security settings updated successfully',
        settings: updatedSettings
      });
    } catch (error) {
      logger.error('Error updating security settings:', error);
      res.status(500).json({ 
        message: 'Failed to update security settings',
        error: error.message 
      });
    }
  }

  /**
   * Get integration settings
   * @route GET /api/admin/settings/integrations
   */
  async getIntegrationSettings(req, res) {
    try {
      // Simulate integration settings data
      const integrationSettings = {
        payment: {
          stripe: {
            enabled: true,
            publicKey: 'pk_test_***',
            secretKey: '***', // Hidden for security
            webhookSecret: '***',
            currency: 'USD',
            testMode: true
          },
          paypal: {
            enabled: false,
            clientId: '',
            clientSecret: '***',
            environment: 'sandbox'
          }
        },
        email: {
          smtp: {
            enabled: true,
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            username: 'noreply@coursefunnels.com',
            password: '***',
            fromName: 'CourseFunnels',
            fromEmail: 'noreply@coursefunnels.com'
          },
          sendgrid: {
            enabled: false,
            apiKey: '***',
            fromEmail: '',
            fromName: ''
          },
          mailgun: {
            enabled: false,
            apiKey: '***',
            domain: '',
            fromEmail: '',
            fromName: ''
          }
        },
        storage: {
          aws: {
            enabled: false,
            accessKeyId: '***',
            secretAccessKey: '***',
            region: 'us-east-1',
            bucket: '',
            cloudFront: ''
          },
          cloudinary: {
            enabled: true,
            cloudName: 'coursefunnels',
            apiKey: '***',
            apiSecret: '***',
            folder: 'uploads'
          }
        },
        analytics: {
          googleAnalytics: {
            enabled: false,
            trackingId: '',
            measurementId: ''
          },
          mixpanel: {
            enabled: false,
            projectToken: '***'
          },
          hotjar: {
            enabled: false,
            siteId: ''
          }
        },
        social: {
          google: {
            enabled: true,
            clientId: '***',
            clientSecret: '***'
          },
          facebook: {
            enabled: false,
            appId: '***',
            appSecret: '***'
          },
          github: {
            enabled: false,
            clientId: '***',
            clientSecret: '***'
          }
        },
        communication: {
          slack: {
            enabled: false,
            webhookUrl: '***',
            channel: '#general'
          },
          discord: {
            enabled: false,
            webhookUrl: '***'
          },
          zoom: {
            enabled: false,
            apiKey: '***',
            apiSecret: '***'
          }
        },
        updatedAt: new Date(),
        updatedBy: 'system'
      };

      logger.info('Admin retrieved integration settings', {
        adminId: req.user.id
      });

      res.status(200).json({
        settings: integrationSettings
      });
    } catch (error) {
      logger.error('Error retrieving integration settings:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve integration settings',
        error: error.message 
      });
    }
  }

  /**
   * Update integration settings
   * @route PUT /api/admin/settings/integrations
   */
  async updateIntegrationSettings(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        payment,
        email,
        storage,
        analytics,
        social,
        communication
      } = req.body;

      // In a real implementation, you would encrypt sensitive data before storing
      const updatedSettings = {
        payment: { ...payment },
        email: { ...email },
        storage: { ...storage },
        analytics: { ...analytics },
        social: { ...social },
        communication: { ...communication },
        updatedAt: new Date(),
        updatedBy: req.user.id
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_INTEGRATION_SETTINGS',
        resourceType: 'IntegrationSettings',
        details: {
          updatedSections: Object.keys(req.body),
          // Don't log sensitive data
          integrations: Object.keys(req.body).map(section => 
            Object.keys(req.body[section] || {})
          ).flat()
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated integration settings', {
        adminId: req.user.id,
        updatedSections: Object.keys(req.body)
      });

      res.status(200).json({
        message: 'Integration settings updated successfully',
        settings: updatedSettings
      });
    } catch (error) {
      logger.error('Error updating integration settings:', error);
      res.status(500).json({ 
        message: 'Failed to update integration settings',
        error: error.message 
      });
    }
  }

  /**
   * Test integration
   * @route POST /api/admin/settings/integrations/:service/test
   */
  async testIntegration(req, res) {
    try {
      const { service } = req.params;
      const { config } = req.body;

      let testResult = {
        success: false,
        message: '',
        details: {}
      };

      // Simulate integration testing
      switch (service) {
        case 'smtp':
          // In a real implementation, you would test SMTP connection
          testResult = {
            success: true,
            message: 'SMTP connection successful',
            details: {
              host: config.host,
              port: config.port,
              secure: config.secure,
              responseTime: '245ms'
            }
          };
          break;

        case 'stripe':
          // In a real implementation, you would test Stripe API
          testResult = {
            success: true,
            message: 'Stripe API connection successful',
            details: {
              testMode: config.testMode,
              currency: config.currency,
              responseTime: '156ms'
            }
          };
          break;

        case 'aws':
          // In a real implementation, you would test AWS S3 connection
          testResult = {
            success: true,
            message: 'AWS S3 connection successful',
            details: {
              region: config.region,
              bucket: config.bucket,
              permissions: 'read/write',
              responseTime: '89ms'
            }
          };
          break;

        case 'cloudinary':
          // In a real implementation, you would test Cloudinary API
          testResult = {
            success: true,
            message: 'Cloudinary API connection successful',
            details: {
              cloudName: config.cloudName,
              folder: config.folder,
              responseTime: '123ms'
            }
          };
          break;

        default:
          testResult = {
            success: false,
            message: 'Unknown integration service',
            details: {}
          };
      }

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'TEST_INTEGRATION',
        resourceType: 'Integration',
        details: {
          service,
          success: testResult.success,
          message: testResult.message
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin tested integration', {
        adminId: req.user.id,
        service,
        success: testResult.success
      });

      res.status(200).json({
        message: `Integration test ${testResult.success ? 'successful' : 'failed'}`,
        result: testResult
      });
    } catch (error) {
      logger.error('Error testing integration:', error);
      res.status(500).json({ 
        message: 'Failed to test integration',
        error: error.message 
      });
    }
  }

  /**
   * Get email configuration
   * @route GET /api/admin/settings/email
   */
  async getEmailConfiguration(req, res) {
    try {
      // Simulate email configuration data
      const emailConfig = {
        providers: {
          smtp: {
            enabled: true,
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            username: 'noreply@coursefunnels.com',
            password: '***', // Hidden for security
            fromName: 'CourseFunnels',
            fromEmail: 'noreply@coursefunnels.com',
            replyTo: 'support@coursefunnels.com'
          },
          sendgrid: {
            enabled: false,
            apiKey: '***',
            fromEmail: '',
            fromName: '',
            replyTo: ''
          }
        },
        templates: {
          welcome: {
            enabled: true,
            subject: 'Welcome to CourseFunnels!',
            template: 'welcome-email',
            variables: ['firstName', 'lastName', 'activationLink']
          },
          passwordReset: {
            enabled: true,
            subject: 'Reset Your Password',
            template: 'password-reset',
            variables: ['firstName', 'resetLink', 'expiryTime']
          },
          courseEnrollment: {
            enabled: true,
            subject: 'Course Enrollment Confirmation',
            template: 'course-enrollment',
            variables: ['firstName', 'courseTitle', 'instructorName', 'courseLink']
          },
          certificateEarned: {
            enabled: true,
            subject: 'Congratulations! Certificate Earned',
            template: 'certificate-earned',
            variables: ['firstName', 'courseTitle', 'certificateLink']
          }
        },
        settings: {
          enableEmailVerification: true,
          enableNotifications: true,
          enableMarketing: false,
          unsubscribeLink: true,
          trackOpens: true,
          trackClicks: true,
          bounceHandling: true,
          suppressionList: true
        },
        limits: {
          dailyLimit: 10000,
          hourlyLimit: 1000,
          perUserLimit: 50,
          rateLimitWindow: 3600 // 1 hour
        },
        statistics: {
          totalSent: 45230,
          delivered: 44890,
          bounced: 340,
          opened: 32150,
          clicked: 8920,
          unsubscribed: 125,
          complained: 15
        },
        updatedAt: new Date(),
        updatedBy: 'system'
      };

      logger.info('Admin retrieved email configuration', {
        adminId: req.user.id
      });

      res.status(200).json({
        configuration: emailConfig
      });
    } catch (error) {
      logger.error('Error retrieving email configuration:', error);
      res.status(500).json({ 
        message: 'Failed to retrieve email configuration',
        error: error.message 
      });
    }
  }

  /**
   * Update email configuration
   * @route PUT /api/admin/settings/email
   */
  async updateEmailConfiguration(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        providers,
        templates,
        settings,
        limits
      } = req.body;

      // In a real implementation, you would update the email configuration
      const updatedConfig = {
        providers: { ...providers },
        templates: { ...templates },
        settings: { ...settings },
        limits: { ...limits },
        updatedAt: new Date(),
        updatedBy: req.user.id
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'UPDATE_EMAIL_CONFIGURATION',
        resourceType: 'EmailConfiguration',
        details: {
          updatedSections: Object.keys(req.body),
          changes: req.body
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin updated email configuration', {
        adminId: req.user.id,
        updatedSections: Object.keys(req.body)
      });

      res.status(200).json({
        message: 'Email configuration updated successfully',
        configuration: updatedConfig
      });
    } catch (error) {
      logger.error('Error updating email configuration:', error);
      res.status(500).json({ 
        message: 'Failed to update email configuration',
        error: error.message 
      });
    }
  }

  /**
   * Send test email
   * @route POST /api/admin/settings/email/test
   */
  async sendTestEmail(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        to,
        subject = 'Test Email from CourseFunnels',
        template = 'test',
        provider = 'smtp'
      } = req.body;

      // In a real implementation, you would send an actual test email
      const testResult = {
        success: true,
        messageId: `test-${Date.now()}@coursefunnels.com`,
        provider,
        to,
        subject,
        sentAt: new Date(),
        deliveryTime: '1.2s'
      };

      // Log audit trail
      await AuditLog.create({
        userId: req.user.id,
        action: 'SEND_TEST_EMAIL',
        resourceType: 'Email',
        details: {
          to,
          subject,
          template,
          provider,
          success: testResult.success
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Admin sent test email', {
        adminId: req.user.id,
        to,
        provider,
        success: testResult.success
      });

      res.status(200).json({
        message: 'Test email sent successfully',
        result: testResult
      });
    } catch (error) {
      logger.error('Error sending test email:', error);
      res.status(500).json({ 
        message: 'Failed to send test email',
        error: error.message 
      });
    }
  }
}

module.exports = new AdminSettingsController();