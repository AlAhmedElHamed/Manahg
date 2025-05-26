const Organization = require('../models/organization.model');
const User = require('../models/user.model');
const Role = require('../models/role.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const slugify = require('slugify');
const dns = require('dns');
const util = require('util');
const dnsLookup = util.promisify(dns.lookup);
const dnsResolveTxt = util.promisify(dns.resolveTxt);

/**
 * Controller for organization management
 */
const organizationController = {
  /**
   * Get all organizations for a user
   */
  async getOrganizations(req, res) {
    try {
      const userId = req.user.id;
      
      // Find organizations where user is owner, admin, or member
      const organizations = await Organization.find({
        $or: [
          { owner: userId },
          { admins: userId },
          { 'members.user': userId }
        ]
      })
        .populate('owner', 'firstName lastName email profileImage')
        .populate('admins', 'firstName lastName email profileImage')
        .select('-emailSettings.templates -branding.customCSS -branding.customJS');
      
      res.status(200).json(organizations);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      res.status(500).json({ message: 'Error fetching organizations', error: error.message });
    }
  },

  /**
   * Get an organization by ID or slug
   */
  async getOrganization(req, res) {
    try {
      const { idOrSlug } = req.params;
      const userId = req.user.id;
      
      // Determine if ID or slug was provided
      const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
      
      // Build query
      const query = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };
      
      // Find the organization
      const organization = await Organization.findOne(query)
        .populate('owner', 'firstName lastName email profileImage')
        .populate('admins', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role');
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is a member of the organization
      if (!organization.isMember(userId)) {
        return res.status(403).json({ message: 'Not authorized to view this organization' });
      }
      
      res.status(200).json(organization);
    } catch (error) {
      console.error('Error fetching organization:', error);
      res.status(500).json({ message: 'Error fetching organization', error: error.message });
    }
  },

  /**
   * Create a new organization
   */
  async createOrganization(req, res) {
    try {
      const userId = req.user.id;
      const { name, type, contact, socialProfiles } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Organization name is required' });
      }
      
      // Generate slug
      let slug = slugify(name, { lower: true, strict: true });
      
      // Check if slug exists
      const slugExists = await Organization.findOne({ slug });
      if (slugExists) {
        // Append random string to make it unique
        slug = `${slug}-${Date.now().toString(36)}`;
      }
      
      // Create new organization
      const organization = new Organization({
        name,
        slug,
        type: type || 'business',
        owner: userId,
        admins: [],
        members: [],
        contact: contact || {},
        socialProfiles: socialProfiles || {},
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'organization',
        resourceId: organization._id,
        description: `Created new organization: ${name}`,
        newState: organization,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json(organization);
    } catch (error) {
      console.error('Error creating organization:', error);
      res.status(500).json({ message: 'Error creating organization', error: error.message });
    }
  },

  /**
   * Update an organization
   */
  async updateOrganization(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      if (!organization.isAdmin(userId)) {
        return res.status(403).json({ message: 'Not authorized to update this organization' });
      }
      
      // Store previous state for audit log
      const previousState = { ...organization.toObject() };
      
      // Update fields
      if (updates.name) organization.name = updates.name;
      if (updates.type) organization.type = updates.type;
      
      // Update contact information
      if (updates.contact) {
        organization.contact = {
          ...organization.contact,
          ...updates.contact
        };
      }
      
      // Update social profiles
      if (updates.socialProfiles) {
        organization.socialProfiles = {
          ...organization.socialProfiles,
          ...updates.socialProfiles
        };
      }
      
      // Update status
      if (updates.status && organization.owner.toString() === userId) {
        organization.status = updates.status;
      }
      
      organization.updatedAt = new Date();
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'organization',
        resourceId: organization._id,
        description: `Updated organization: ${organization.name}`,
        previousState,
        newState: organization.toObject(),
        changes: getChanges(previousState, organization.toObject()),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json(organization);
    } catch (error) {
      console.error('Error updating organization:', error);
      res.status(500).json({ message: 'Error updating organization', error: error.message });
    }
  },

  /**
   * Update organization branding
   */
  async updateBranding(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { logo, colors, typography, customCSS, customJS } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      if (!organization.isAdmin(userId)) {
        return res.status(403).json({ message: 'Not authorized to update branding' });
      }
      
      // Store previous state for audit log
      const previousBranding = { ...organization.branding.toObject() };
      
      // Update branding fields
      if (logo) {
        organization.branding.logo = {
          ...organization.branding.logo,
          ...logo
        };
      }
      
      if (colors) {
        organization.branding.colors = {
          ...organization.branding.colors,
          ...colors
        };
      }
      
      if (typography) {
        organization.branding.typography = {
          ...organization.branding.typography,
          ...typography
        };
      }
      
      if (customCSS !== undefined) {
        organization.branding.customCSS = customCSS;
      }
      
      if (customJS !== undefined) {
        organization.branding.customJS = customJS;
      }
      
      organization.updatedAt = new Date();
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'organization',
        resourceId: organization._id,
        description: `Updated branding for organization: ${organization.name}`,
        previousState: { branding: previousBranding },
        newState: { branding: organization.branding.toObject() },
        changes: getChanges({ branding: previousBranding }, { branding: organization.branding.toObject() }),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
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
      const { domain, isPrimary } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      if (!domain) {
        return res.status(400).json({ message: 'Domain is required' });
      }
      
      // Validate domain format
      const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
      if (!domainRegex.test(domain)) {
        return res.status(400).json({ message: 'Invalid domain format' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      if (!organization.isAdmin(userId)) {
        return res.status(403).json({ message: 'Not authorized to add domains' });
      }
      
      // Check if domain already exists
      if (organization.domains.some(d => d.domain === domain)) {
        return res.status(400).json({ message: 'Domain already exists for this organization' });
      }
      
      // Check if domain exists for another organization
      const domainExists = await Organization.findOne({
        _id: { $ne: id },
        'domains.domain': domain
      });
      
      if (domainExists) {
        return res.status(400).json({ message: 'Domain is already in use by another organization' });
      }
      
      // Try to resolve the domain to check if it exists
      try {
        await dnsLookup(domain);
      } catch (error) {
        // Domain doesn't resolve, but we'll still add it
        console.warn(`Domain ${domain} does not resolve: ${error.message}`);
      }
      
      // Generate verification token
      const verificationToken = generateVerificationToken();
      
      // Create new domain object
      const newDomain = {
        domain,
        verified: false,
        verificationMethod: 'dns',
        verificationDetails: {
          token: verificationToken,
          value: `coursefunnels-verification=${verificationToken}`
        },
        status: 'pending',
        isPrimary: isPrimary === true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // If this is the primary domain, update other domains
      if (isPrimary) {
        organization.domains.forEach(d => {
          d.isPrimary = false;
        });
      }
      
      // Add the new domain
      organization.domains.push(newDomain);
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'domain',
        resourceId: organization._id,
        description: `Added domain ${domain} to organization: ${organization.name}`,
        metadata: {
          domain,
          isPrimary
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json({
        message: 'Domain added successfully',
        domain: newDomain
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
      const { id, domainId } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      if (!organization.isAdmin(userId)) {
        return res.status(403).json({ message: 'Not authorized to verify domains' });
      }
      
      // Find the domain
      const domainIndex = organization.domains.findIndex(d => d._id.toString() === domainId);
      
      if (domainIndex === -1) {
        return res.status(404).json({ message: 'Domain not found' });
      }
      
      const domain = organization.domains[domainIndex];
      
      // Check verification method
      if (domain.verificationMethod === 'dns') {
        try {
          // Try to verify via DNS TXT record
          const records = await dnsResolveTxt(domain.domain);
          const expectedValue = domain.verificationDetails.value;
          
          // Check if any record matches our verification value
          const verified = records.some(record => 
            record.some(value => value.includes(expectedValue))
          );
          
          if (verified) {
            // Update domain status
            organization.domains[domainIndex].verified = true;
            organization.domains[domainIndex].status = 'active';
            organization.domains[domainIndex].verificationDetails.verifiedAt = new Date();
            
            await organization.save();
            
            // Log the action
            const auditLog = new AuditLog({
              user: userId,
              action: 'update',
              resourceType: 'domain',
              resourceId: organization._id,
              description: `Verified domain ${domain.domain} for organization: ${organization.name}`,
              ipAddress: req.ip,
              userAgent: req.headers['user-agent'],
              status: 'success',
              createdAt: new Date()
            });
            
            await auditLog.save();
            
            return res.status(200).json({
              message: 'Domain verified successfully',
              domain: organization.domains[domainIndex]
            });
          } else {
            return res.status(400).json({
              message: 'Domain verification failed. TXT record not found or does not match.',
              expectedValue
            });
          }
        } catch (error) {
          return res.status(400).json({
            message: 'Domain verification failed. Could not resolve DNS records.',
            error: error.message
          });
        }
      } else {
        return res.status(400).json({
          message: 'Unsupported verification method',
          method: domain.verificationMethod
        });
      }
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
      const { site, privacy, authentication, features, analytics } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      if (!organization.isAdmin(userId)) {
        return res.status(403).json({ message: 'Not authorized to update settings' });
      }
      
      // Store previous state for audit log
      const previousSettings = { ...organization.settings.toObject() };
      
      // Update settings fields
      if (site) {
        organization.settings.site = {
          ...organization.settings.site,
          ...site
        };
      }
      
      if (privacy) {
        organization.settings.privacy = {
          ...organization.settings.privacy,
          ...privacy
        };
      }
      
      if (authentication) {
        organization.settings.authentication = {
          ...organization.settings.authentication,
          ...authentication
        };
      }
      
      if (features) {
        organization.settings.features = {
          ...organization.settings.features,
          ...features
        };
      }
      
      if (analytics) {
        organization.settings.analytics = {
          ...organization.settings.analytics,
          ...analytics
        };
      }
      
      organization.updatedAt = new Date();
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'organization',
        resourceId: organization._id,
        description: `Updated settings for organization: ${organization.name}`,
        previousState: { settings: previousSettings },
        newState: { settings: organization.settings.toObject() },
        changes: getChanges({ settings: previousSettings }, { settings: organization.settings.toObject() }),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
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
      const { defaultLanguage, supportedLanguages, dateFormat, timeFormat, currency, timezone } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      if (!organization.isAdmin(userId)) {
        return res.status(403).json({ message: 'Not authorized to update localization' });
      }
      
      // Store previous state for audit log
      const previousLocalization = { ...organization.localization.toObject() };
      
      // Update localization fields
      if (defaultLanguage) {
        organization.localization.defaultLanguage = defaultLanguage;
      }
      
      if (supportedLanguages) {
        organization.localization.supportedLanguages = supportedLanguages;
      }
      
      if (dateFormat) {
        organization.localization.dateFormat = dateFormat;
      }
      
      if (timeFormat) {
        organization.localization.timeFormat = timeFormat;
      }
      
      if (currency) {
        organization.localization.currency = {
          ...organization.localization.currency,
          ...currency
        };
      }
      
      if (timezone) {
        organization.localization.timezone = timezone;
      }
      
      organization.updatedAt = new Date();
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'organization',
        resourceId: organization._id,
        description: `Updated localization for organization: ${organization.name}`,
        previousState: { localization: previousLocalization },
        newState: { localization: organization.localization.toObject() },
        changes: getChanges({ localization: previousLocalization }, { localization: organization.localization.toObject() }),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        message: 'Localization updated successfully',
        localization: organization.localization
      });
    } catch (error) {
      console.error('Error updating localization:', error);
      res.status(500).json({ message: 'Error updating localization', error: error.message });
    }
  }
};

/**
 * Helper function to get changes between two objects
 */
function getChanges(oldObj, newObj) {
  const changes = new Map();
  
  // Compare the two objects and identify changes
  Object.keys(newObj).forEach(key => {
    // Skip internal MongoDB fields and timestamps
    if (key === '_id' || key === '__v' || key === 'createdAt' || key === 'updatedAt') {
      return;
    }
    
    // Handle arrays specially
    if (Array.isArray(oldObj[key]) && Array.isArray(newObj[key])) {
      // For domains and members arrays, we don't want to track all changes as it's too verbose
      if (key === 'domains' || key === 'members') {
        if (oldObj[key].length !== newObj[key].length) {
          changes.set(key, {
            old: `${oldObj[key].length} items`,
            new: `${newObj[key].length} items`
          });
        }
      } 
      // For other arrays, check if they're different
      else if (JSON.stringify(oldObj[key].sort()) !== JSON.stringify(newObj[key].sort())) {
        changes.set(key, {
          old: oldObj[key],
          new: newObj[key]
        });
      }
    } 
    // Handle objects
    else if (
      typeof oldObj[key] === 'object' && 
      oldObj[key] !== null && 
      typeof newObj[key] === 'object' && 
      newObj[key] !== null
    ) {
      const nestedChanges = getChanges(oldObj[key], newObj[key]);
      if (nestedChanges.size > 0) {
        changes.set(key, Object.fromEntries(nestedChanges));
      }
    } 
    // Handle primitive values
    else if (oldObj[key] !== newObj[key]) {
      changes.set(key, {
        old: oldObj[key],
        new: newObj[key]
      });
    }
  });
  
  return changes;
}

/**
 * Generate a random verification token
 */
function generateVerificationToken() {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

/**
 * Update organization email settings
 */
updateEmailSettings: async function(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { fromName, fromEmail, replyToEmail, footer, templates } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is owner or admin
    if (!organization.isAdmin(userId)) {
      return res.status(403).json({ message: 'Not authorized to update email settings' });
    }
    
    // Store previous state for audit log
    const previousEmailSettings = { ...organization.emailSettings.toObject() };
    
    // Update email settings fields
    if (fromName !== undefined) {
      organization.emailSettings.fromName = fromName;
    }
    
    if (fromEmail !== undefined) {
      organization.emailSettings.fromEmail = fromEmail;
    }
    
    if (replyToEmail !== undefined) {
      organization.emailSettings.replyToEmail = replyToEmail;
    }
    
    if (footer) {
      organization.emailSettings.footer = {
        ...organization.emailSettings.footer,
        ...footer
      };
    }
    
    if (templates) {
      // Update only the templates that were provided
      Object.keys(templates).forEach(templateKey => {
        if (organization.emailSettings.templates[templateKey]) {
          organization.emailSettings.templates[templateKey] = {
            ...organization.emailSettings.templates[templateKey],
            ...templates[templateKey]
          };
        }
      });
    }
    
    organization.updatedAt = new Date();
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'update',
      resourceType: 'organization',
      resourceId: organization._id,
      description: `Updated email settings for organization: ${organization.name}`,
      previousState: { emailSettings: previousEmailSettings },
      newState: { emailSettings: organization.emailSettings.toObject() },
      changes: getChanges({ emailSettings: previousEmailSettings }, { emailSettings: organization.emailSettings.toObject() }),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(200).json({
      message: 'Email settings updated successfully',
      emailSettings: organization.emailSettings
    });
  } catch (error) {
    console.error('Error updating email settings:', error);
    res.status(500).json({ message: 'Error updating email settings', error: error.message });
  }
},

/**
 * Add a member to an organization
 */
addMember: async function(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { email, roleId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    if (roleId && !mongoose.Types.ObjectId.isValid(roleId)) {
      return res.status(400).json({ message: 'Invalid role ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is owner or admin
    if (!organization.isAdmin(userId)) {
      return res.status(403).json({ message: 'Not authorized to add members' });
    }
    
    // Check if the role exists
    let role = null;
    if (roleId) {
      role = await Role.findById(roleId);
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
    }
    
    // Find the user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is already a member
    if (organization.owner.toString() === user._id.toString()) {
      return res.status(400).json({ message: 'User is already the owner of this organization' });
    }
    
    if (organization.admins.some(adminId => adminId.toString() === user._id.toString())) {
      return res.status(400).json({ message: 'User is already an admin of this organization' });
    }
    
    const existingMember = organization.members.find(member => member.user.toString() === user._id.toString());
    if (existingMember) {
      return res.status(400).json({ message: 'User is already a member of this organization' });
    }
    
    // Add the user as a member
    organization.members.push({
      user: user._id,
      role: roleId,
      joinedAt: new Date()
    });
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'create',
      resourceType: 'member',
      resourceId: organization._id,
      description: `Added member ${user.email} to organization: ${organization.name}`,
      metadata: {
        memberEmail: user.email,
        memberId: user._id,
        roleId
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(201).json({
      message: 'Member added successfully',
      member: {
        user: {
          _id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        },
        role: role,
        joinedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Error adding member:', error);
    res.status(500).json({ message: 'Error adding member', error: error.message });
  }
},

/**
 * Update a member's role
 */
updateMemberRole: async function(req, res) {
  try {
    const { id, memberId } = req.params;
    const userId = req.user.id;
    const { roleId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: 'Invalid member ID' });
    }
    
    if (!roleId) {
      return res.status(400).json({ message: 'Role ID is required' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(roleId)) {
      return res.status(400).json({ message: 'Invalid role ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is owner or admin
    if (!organization.isAdmin(userId)) {
      return res.status(403).json({ message: 'Not authorized to update member roles' });
    }
    
    // Check if the role exists
    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({ message: 'Role not found' });
    }
    
    // Find the member
    const memberIndex = organization.members.findIndex(member => member.user.toString() === memberId);
    
    if (memberIndex === -1) {
      return res.status(404).json({ message: 'Member not found' });
    }
    
    // Store previous role for audit log
    const previousRole = organization.members[memberIndex].role;
    
    // Update the member's role
    organization.members[memberIndex].role = roleId;
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'update',
      resourceType: 'member',
      resourceId: organization._id,
      description: `Updated role for member ${memberId} in organization: ${organization.name}`,
      previousState: { roleId: previousRole },
      newState: { roleId },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(200).json({
      message: 'Member role updated successfully',
      member: organization.members[memberIndex]
    });
  } catch (error) {
    console.error('Error updating member role:', error);
    res.status(500).json({ message: 'Error updating member role', error: error.message });
  }
},

/**
 * Remove a member from an organization
 */
removeMember: async function(req, res) {
  try {
    const { id, memberId } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: 'Invalid member ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is owner or admin
    if (!organization.isAdmin(userId)) {
      return res.status(403).json({ message: 'Not authorized to remove members' });
    }
    
    // Check if the member is the owner
    if (organization.owner.toString() === memberId) {
      return res.status(400).json({ message: 'Cannot remove the owner of the organization' });
    }
    
    // Check if the member is an admin
    const isAdmin = organization.admins.some(adminId => adminId.toString() === memberId);
    
    // If the member is an admin, only the owner can remove them
    if (isAdmin && organization.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Only the owner can remove admin members' });
    }
    
    // Find the member
    const memberIndex = organization.members.findIndex(member => member.user.toString() === memberId);
    
    if (memberIndex === -1) {
      // Check if the member is in the admins array
      const adminIndex = organization.admins.findIndex(adminId => adminId.toString() === memberId);
      
      if (adminIndex === -1) {
        return res.status(404).json({ message: 'Member not found' });
      }
      
      // Remove from admins array
      organization.admins.splice(adminIndex, 1);
    } else {
      // Remove from members array
      organization.members.splice(memberIndex, 1);
    }
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'delete',
      resourceType: 'member',
      resourceId: organization._id,
      description: `Removed member ${memberId} from organization: ${organization.name}`,
      metadata: {
        memberId,
        wasAdmin: isAdmin
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(200).json({
      message: 'Member removed successfully'
    });
  } catch (error) {
    console.error('Error removing member:', error);
    res.status(500).json({ message: 'Error removing member', error: error.message });
  }
},

/**
 * Promote a member to admin
 */
promoteMemberToAdmin: async function(req, res) {
  try {
    const { id, memberId } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: 'Invalid member ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is the owner
    if (organization.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Only the owner can promote members to admin' });
    }
    
    // Find the member
    const memberIndex = organization.members.findIndex(member => member.user.toString() === memberId);
    
    if (memberIndex === -1) {
      return res.status(404).json({ message: 'Member not found' });
    }
    
    // Check if already an admin
    if (organization.admins.some(adminId => adminId.toString() === memberId)) {
      return res.status(400).json({ message: 'Member is already an admin' });
    }
    
    // Get the member user ID
    const memberUserId = organization.members[memberIndex].user;
    
    // Remove from members array
    organization.members.splice(memberIndex, 1);
    
    // Add to admins array
    organization.admins.push(memberUserId);
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'update',
      resourceType: 'member',
      resourceId: organization._id,
      description: `Promoted member ${memberId} to admin in organization: ${organization.name}`,
      metadata: {
        memberId
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(200).json({
      message: 'Member promoted to admin successfully'
    });
  } catch (error) {
    console.error('Error promoting member to admin:', error);
    res.status(500).json({ message: 'Error promoting member to admin', error: error.message });
  }
},

/**
 * Demote an admin to regular member
 */
demoteAdminToMember: async function(req, res) {
  try {
    const { id, adminId } = req.params;
    const userId = req.user.id;
    const { roleId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(adminId)) {
      return res.status(400).json({ message: 'Invalid admin ID' });
    }
    
    if (roleId && !mongoose.Types.ObjectId.isValid(roleId)) {
      return res.status(400).json({ message: 'Invalid role ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is the owner
    if (organization.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Only the owner can demote admins' });
    }
    
    // Find the admin
    const adminIndex = organization.admins.findIndex(admin => admin.toString() === adminId);
    
    if (adminIndex === -1) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    
    // Check if the role exists if provided
    let role = null;
    if (roleId) {
      role = await Role.findById(roleId);
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
    }
    
    // Get the admin user ID
    const adminUserId = organization.admins[adminIndex];
    
    // Remove from admins array
    organization.admins.splice(adminIndex, 1);
    
    // Add to members array with role
    organization.members.push({
      user: adminUserId,
      role: roleId,
      joinedAt: new Date()
    });
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'update',
      resourceType: 'member',
      resourceId: organization._id,
      description: `Demoted admin ${adminId} to member in organization: ${organization.name}`,
      metadata: {
        adminId,
        roleId
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(200).json({
      message: 'Admin demoted to member successfully'
    });
  } catch (error) {
    console.error('Error demoting admin to member:', error);
    res.status(500).json({ message: 'Error demoting admin to member', error: error.message });
  }
},

/**
 * Transfer organization ownership
 */
transferOwnership: async function(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { newOwnerId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid organization ID' });
    }
    
    if (!newOwnerId) {
      return res.status(400).json({ message: 'New owner ID is required' });
    }
    
    if (!mongoose.Types.ObjectId.isValid(newOwnerId)) {
      return res.status(400).json({ message: 'Invalid new owner ID' });
    }
    
    // Find the organization
    const organization = await Organization.findById(id);
    
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    
    // Check if user is the owner
    if (organization.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Only the owner can transfer ownership' });
    }
    
    // Check if new owner is the same as current owner
    if (organization.owner.toString() === newOwnerId) {
      return res.status(400).json({ message: 'New owner is the same as current owner' });
    }
    
    // Check if new owner exists
    const newOwner = await User.findById(newOwnerId);
    if (!newOwner) {
      return res.status(404).json({ message: 'New owner not found' });
    }
    
    // Store previous owner for audit log
    const previousOwner = organization.owner;
    
    // Check if new owner is an admin
    const isAdmin = organization.admins.some(adminId => adminId.toString() === newOwnerId);
    
    if (isAdmin) {
      // Remove from admins array
      const adminIndex = organization.admins.findIndex(adminId => adminId.toString() === newOwnerId);
      organization.admins.splice(adminIndex, 1);
      
      // Add current owner to admins
      organization.admins.push(previousOwner);
    } else {
      // Check if new owner is a member
      const memberIndex = organization.members.findIndex(member => member.user.toString() === newOwnerId);
      
      if (memberIndex !== -1) {
        // Remove from members array
        organization.members.splice(memberIndex, 1);
      }
      
      // Add current owner to admins
      organization.admins.push(previousOwner);
    }
    
    // Update owner
    organization.owner = newOwnerId;
    
    await organization.save();
    
    // Log the action
    const auditLog = new AuditLog({
      user: userId,
      action: 'update',
      resourceType: 'organization',
      resourceId: organization._id,
      description: `Transferred ownership of organization: ${organization.name}`,
      previousState: { owner: previousOwner },
      newState: { owner: newOwnerId },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success',
      createdAt: new Date()
    });
    
    await auditLog.save();
    
    res.status(200).json({
      message: 'Organization ownership transferred successfully',
      organization: {
        _id: organization._id,
        name: organization.name,
        owner: newOwnerId
      }
    });
  } catch (error) {
    console.error('Error transferring ownership:', error);
    res.status(500).json({ message: 'Error transferring ownership', error: error.message });
  }
}

module.exports = organizationController;
