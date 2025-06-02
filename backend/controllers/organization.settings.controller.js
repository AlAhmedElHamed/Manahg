/**
 * Organization settings controller
 */
const Organization = require('../models/organization.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const { getChanges, generateVerificationToken } = require('./organization.utils');

const organizationSettingsController = {
  /**
   * Update organization branding
   */
  async updateBranding(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { 
        logo, favicon, colors, 
        customCss, customJs, 
        landingPageLayout, useLandingPage 
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can update branding' });
      }
      
      // Create a copy of the current branding for audit purposes
      const previousBranding = {
        logo: organization.branding?.logo,
        favicon: organization.branding?.favicon,
        colors: organization.branding?.colors,
        customCss: organization.branding?.customCss,
        customJs: organization.branding?.customJs,
        landingPageLayout: organization.branding?.landingPageLayout,
        useLandingPage: organization.branding?.useLandingPage
      };
      
      // Update branding
      if (!organization.branding) {
        organization.branding = {};
      }
      
      if (logo !== undefined) organization.branding.logo = logo;
      if (favicon !== undefined) organization.branding.favicon = favicon;
      if (colors !== undefined) organization.branding.colors = colors;
      if (customCss !== undefined) organization.branding.customCss = customCss;
      if (customJs !== undefined) organization.branding.customJs = customJs;
      if (landingPageLayout !== undefined) organization.branding.landingPageLayout = landingPageLayout;
      if (useLandingPage !== undefined) organization.branding.useLandingPage = useLandingPage;
      
      await organization.save();
      
      // Get the changes for audit log
      const brandingChanges = getChanges(previousBranding, organization.branding);
      
      // Log the action if there were changes
      if (brandingChanges.size > 0) {
        const auditLog = new AuditLog({
          user: userId,
          action: 'update',
          resourceType: 'organization',
          resourceId: organization._id,
          description: `Updated branding for organization: ${organization.name}`,
          previousState: previousBranding,
          newState: organization.branding,
          metadata: {
            changes: Object.fromEntries(brandingChanges)
          },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'success',
          createdAt: new Date()
        });
        
        await auditLog.save();
      }
      
      res.status(200).json({
        message: 'Branding updated successfully',
        branding: organization.branding
      });
    } catch (error) {
      console.error('Error updating branding:', error);
      res.status(500).json({ message: 'Error updating branding', error: error.message });
    }
  },

  /**
   * Add a domain to an organization
   */
  async addDomain(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { domain } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      if (!domain) {
        return res.status(400).json({ message: 'Domain is required' });
      }
      
      // Validate domain format
      const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i;
      if (!domainRegex.test(domain)) {
        return res.status(400).json({ message: 'Invalid domain format' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can add domains' });
      }
      
      // Check if domain already exists in any organization
      const domainExists = await Organization.findOne({
        'domains.name': domain
      });
      
      if (domainExists) {
        return res.status(400).json({ message: 'Domain already exists in another organization' });
      }
      
      // Generate verification token
      const verificationToken = generateVerificationToken();
      const verificationRecord = `coursefunnels-verification=${verificationToken}`;
      
      // Add domain to organization
      organization.domains.push({
        name: domain,
        verified: false,
        verificationToken,
        verificationRecord,
        addedAt: new Date(),
        addedBy: userId
      });
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'domain',
        resourceId: organization._id,
        description: `Added domain ${domain} to organization: ${organization.name}`,
        metadata: {
          domain
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Domain added successfully',
        domain: {
          name: domain,
          verified: false,
          verificationRecord
        }
      });
    } catch (error) {
      console.error('Error adding domain:', error);
      res.status(500).json({ message: 'Error adding domain', error: error.message });
    }
  },

  /**
   * Verify a domain
   */
  async verifyDomain(req, res) {
    try {
      const { id, domain } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      if (!domain) {
        return res.status(400).json({ message: 'Domain is required' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can verify domains' });
      }
      
      // Find the domain
      const domainIndex = organization.domains.findIndex(d => d.name === domain);
      
      if (domainIndex === -1) {
        return res.status(404).json({ message: 'Domain not found' });
      }
      
      // TODO: Implement actual DNS verification logic here
      // For now, we'll just mark it as verified
      
      // Update the domain
      organization.domains[domainIndex].verified = true;
      organization.domains[domainIndex].verifiedAt = new Date();
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'domain',
        resourceId: organization._id,
        description: `Verified domain ${domain} for organization: ${organization.name}`,
        metadata: {
          domain
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Domain verified successfully',
        domain: {
          name: domain,
          verified: true,
          verifiedAt: organization.domains[domainIndex].verifiedAt
        }
      });
    } catch (error) {
      console.error('Error verifying domain:', error);
      res.status(500).json({ message: 'Error verifying domain', error: error.message });
    }
  },

  /**
   * Update organization settings
   */
  async updateSettings(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { 
        enrollmentSettings, 
        userRegistration, 
        notificationSettings,
        privacySettings,
        securitySettings,
        features
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can update settings' });
      }
      
      // Create a copy of the current settings for audit purposes
      const previousSettings = {
        enrollmentSettings: organization.settings?.enrollmentSettings,
        userRegistration: organization.settings?.userRegistration,
        notificationSettings: organization.settings?.notificationSettings,
        privacySettings: organization.settings?.privacySettings,
        securitySettings: organization.settings?.securitySettings,
        features: organization.settings?.features
      };
      
      // Update settings
      if (!organization.settings) {
        organization.settings = {};
      }
      
      if (enrollmentSettings !== undefined) organization.settings.enrollmentSettings = enrollmentSettings;
      if (userRegistration !== undefined) organization.settings.userRegistration = userRegistration;
      if (notificationSettings !== undefined) organization.settings.notificationSettings = notificationSettings;
      if (privacySettings !== undefined) organization.settings.privacySettings = privacySettings;
      if (securitySettings !== undefined) organization.settings.securitySettings = securitySettings;
      if (features !== undefined) organization.settings.features = features;
      
      await organization.save();
      
      // Get the changes for audit log
      const settingsChanges = getChanges(previousSettings, organization.settings);
      
      // Log the action if there were changes
      if (settingsChanges.size > 0) {
        const auditLog = new AuditLog({
          user: userId,
          action: 'update',
          resourceType: 'organization',
          resourceId: organization._id,
          description: `Updated settings for organization: ${organization.name}`,
          previousState: previousSettings,
          newState: organization.settings,
          metadata: {
            changes: Object.fromEntries(settingsChanges)
          },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'success',
          createdAt: new Date()
        });
        
        await auditLog.save();
      }
      
      res.status(200).json({
        message: 'Settings updated successfully',
        settings: organization.settings
      });
    } catch (error) {
      console.error('Error updating settings:', error);
      res.status(500).json({ message: 'Error updating settings', error: error.message });
    }
  },

  /**
   * Update organization localization
   */
  async updateLocalization(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { 
        defaultLanguage, 
        supportedLanguages, 
        translations, 
        dateFormat, 
        timeFormat, 
        timezone 
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can update localization' });
      }
      
      // Create a copy of the current localization for audit purposes
      const previousLocalization = {
        defaultLanguage: organization.localization?.defaultLanguage,
        supportedLanguages: organization.localization?.supportedLanguages,
        translations: organization.localization?.translations,
        dateFormat: organization.localization?.dateFormat,
        timeFormat: organization.localization?.timeFormat,
        timezone: organization.localization?.timezone
      };
      
      // Update localization
      if (!organization.localization) {
        organization.localization = {};
      }
      
      if (defaultLanguage !== undefined) organization.localization.defaultLanguage = defaultLanguage;
      if (supportedLanguages !== undefined) organization.localization.supportedLanguages = supportedLanguages;
      if (translations !== undefined) organization.localization.translations = translations;
      if (dateFormat !== undefined) organization.localization.dateFormat = dateFormat;
      if (timeFormat !== undefined) organization.localization.timeFormat = timeFormat;
      if (timezone !== undefined) organization.localization.timezone = timezone;
      
      await organization.save();
      
      // Get the changes for audit log
      const localizationChanges = getChanges(previousLocalization, organization.localization);
      
      // Log the action if there were changes
      if (localizationChanges.size > 0) {
        const auditLog = new AuditLog({
          user: userId,
          action: 'update',
          resourceType: 'organization',
          resourceId: organization._id,
          description: `Updated localization for organization: ${organization.name}`,
          previousState: previousLocalization,
          newState: organization.localization,
          metadata: {
            changes: Object.fromEntries(localizationChanges)
          },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'success',
          createdAt: new Date()
        });
        
        await auditLog.save();
      }
      
      res.status(200).json({
        message: 'Localization updated successfully',
        localization: organization.localization
      });
    } catch (error) {
      console.error('Error updating localization:', error);
      res.status(500).json({ message: 'Error updating localization', error: error.message });
    }
  },

  /**
   * Update organization email settings
   */
  async updateEmailSettings(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { 
        fromEmail, 
        replyToEmail, 
        footerText, 
        emailTemplates, 
        enableEmailNotifications 
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can update email settings' });
      }
      
      // Create a copy of the current email settings for audit purposes
      const previousEmailSettings = {
        fromEmail: organization.emailSettings?.fromEmail,
        replyToEmail: organization.emailSettings?.replyToEmail,
        footerText: organization.emailSettings?.footerText,
        emailTemplates: organization.emailSettings?.emailTemplates,
        enableEmailNotifications: organization.emailSettings?.enableEmailNotifications
      };
      
      // Update email settings
      if (!organization.emailSettings) {
        organization.emailSettings = {};
      }
      
      if (fromEmail !== undefined) organization.emailSettings.fromEmail = fromEmail;
      if (replyToEmail !== undefined) organization.emailSettings.replyToEmail = replyToEmail;
      if (footerText !== undefined) organization.emailSettings.footerText = footerText;
      if (emailTemplates !== undefined) organization.emailSettings.emailTemplates = emailTemplates;
      if (enableEmailNotifications !== undefined) organization.emailSettings.enableEmailNotifications = enableEmailNotifications;
      
      await organization.save();
      
      // Get the changes for audit log
      const emailSettingsChanges = getChanges(previousEmailSettings, organization.emailSettings);
      
      // Log the action if there were changes
      if (emailSettingsChanges.size > 0) {
        const auditLog = new AuditLog({
          user: userId,
          action: 'update',
          resourceType: 'organization',
          resourceId: organization._id,
          description: `Updated email settings for organization: ${organization.name}`,
          previousState: previousEmailSettings,
          newState: organization.emailSettings,
          metadata: {
            changes: Object.fromEntries(emailSettingsChanges)
          },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'success',
          createdAt: new Date()
        });
        
        await auditLog.save();
      }
      
      res.status(200).json({
        message: 'Email settings updated successfully',
        emailSettings: organization.emailSettings
      });
    } catch (error) {
      console.error('Error updating email settings:', error);
      res.status(500).json({ message: 'Error updating email settings', error: error.message });
    }
  }
};

module.exports = organizationSettingsController;
