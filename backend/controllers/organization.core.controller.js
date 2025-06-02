/**
 * Core organization controller
 */
const Organization = require('../models/organization.model');
const User = require('../models/user.model');
const Role = require('../models/role.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const { getChanges } = require('./organization.utils');

const organizationCoreController = {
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
      }).select('_id name slug logo createdAt owner admins members');
      
      // Enhance with role information
      const enhancedOrganizations = await Promise.all(organizations.map(async (org) => {
        const isOwner = org.owner.toString() === userId;
        const isAdmin = org.admins.some(adminId => adminId.toString() === userId);
        let role = null;
        
        if (!isOwner && !isAdmin) {
          // Find member role
          const member = org.members.find(member => member.user.toString() === userId);
          if (member && member.role) {
            const roleDoc = await Role.findById(member.role);
            role = roleDoc ? { _id: roleDoc._id, name: roleDoc.name } : null;
          }
        }
        
        return {
          _id: org._id,
          name: org.name,
          slug: org.slug,
          logo: org.logo,
          createdAt: org.createdAt,
          role: isOwner ? 'owner' : isAdmin ? 'admin' : 'member',
          roleDetails: role,
          memberCount: org.members.length + org.admins.length + 1 // +1 for owner
        };
      }));
      
      res.status(200).json(enhancedOrganizations);
    } catch (error) {
      console.error('Error getting organizations:', error);
      res.status(500).json({ message: 'Error getting organizations', error: error.message });
    }
  },

  /**
   * Get an organization by ID or slug
   */
  async getOrganization(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      let organization;
      
      // Check if ID is a valid ObjectId
      if (mongoose.Types.ObjectId.isValid(id)) {
        organization = await Organization.findById(id);
      } else {
        // Try to find by slug
        organization = await Organization.findOne({ slug: id });
      }
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner, admin, or member
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      const isMember = organization.members.some(member => member.user.toString() === userId);
      
      if (!isOwner && !isAdmin && !isMember) {
        return res.status(403).json({ message: 'You do not have access to this organization' });
      }
      
      // Populate owner and admins
      await organization.populate('owner', 'name email');
      await organization.populate('admins', 'name email');
      
      // Populate member users and roles
      await organization.populate('members.user', 'name email');
      
      // Populate member roles
      for (const member of organization.members) {
        if (member.role) {
          await member.populate('role', 'name permissions');
        }
      }
      
      res.status(200).json(organization);
    } catch (error) {
      console.error('Error getting organization:', error);
      res.status(500).json({ message: 'Error getting organization', error: error.message });
    }
  },

  /**
   * Create a new organization
   */
  async createOrganization(req, res) {
    try {
      const { name, slug, description } = req.body;
      const userId = req.user.id;
      
      if (!name) {
        return res.status(400).json({ message: 'Name is required' });
      }
      
      // Generate slug if not provided
      let organizationSlug = slug;
      if (!organizationSlug) {
        organizationSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      }
      
      // Check if slug is already taken
      const slugExists = await Organization.findOne({ slug: organizationSlug });
      if (slugExists) {
        return res.status(400).json({ message: 'Slug is already taken' });
      }
      
      // Create the organization
      const organization = new Organization({
        name,
        slug: organizationSlug,
        description,
        owner: userId,
        admins: [],
        members: [],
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
        description: `Created organization: ${organization.name}`,
        metadata: {
          name,
          slug: organizationSlug
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json({
        message: 'Organization created successfully',
        organization: {
          _id: organization._id,
          name: organization.name,
          slug: organization.slug,
          description: organization.description,
          createdAt: organization.createdAt
        }
      });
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
      const { name, slug, description } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Find the organization
      const organization = await Organization.findById(id);
      
      if (!organization) {
        return res.status(404).json({ message: 'Organization not found' });
      }
      
      // Check if user is owner or admin
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can update the organization' });
      }
      
      // Create a copy of the current organization for audit purposes
      const previousState = {
        name: organization.name,
        slug: organization.slug,
        description: organization.description
      };
      
      // Update fields
      if (name) organization.name = name;
      
      if (slug) {
        // Check if slug is already taken by another organization
        const slugExists = await Organization.findOne({ 
          slug, 
          _id: { $ne: organization._id } 
        });
        
        if (slugExists) {
          return res.status(400).json({ message: 'Slug is already taken' });
        }
        
        organization.slug = slug;
      }
      
      if (description !== undefined) organization.description = description;
      
      organization.updatedAt = new Date();
      
      await organization.save();
      
      // Get the changes for audit log
      const changes = getChanges(previousState, {
        name: organization.name,
        slug: organization.slug,
        description: organization.description
      });
      
      // Log the action if there were changes
      if (changes.size > 0) {
        const auditLog = new AuditLog({
          user: userId,
          action: 'update',
          resourceType: 'organization',
          resourceId: organization._id,
          description: `Updated organization: ${organization.name}`,
          previousState,
          newState: {
            name: organization.name,
            slug: organization.slug,
            description: organization.description
          },
          metadata: {
            changes: Object.fromEntries(changes)
          },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'success',
          createdAt: new Date()
        });
        
        await auditLog.save();
      }
      
      res.status(200).json({
        message: 'Organization updated successfully',
        organization: {
          _id: organization._id,
          name: organization.name,
          slug: organization.slug,
          description: organization.description,
          updatedAt: organization.updatedAt
        }
      });
    } catch (error) {
      console.error('Error updating organization:', error);
      res.status(500).json({ message: 'Error updating organization', error: error.message });
    }
  }
};

module.exports = organizationCoreController;
