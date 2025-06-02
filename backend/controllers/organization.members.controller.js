/**
 * Organization members controller
 */
const Organization = require('../models/organization.model');
const User = require('../models/user.model');
const Role = require('../models/role.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const { getChanges } = require('./organization.utils');

const organizationMembersController = {
  /**
   * Add a member to an organization
   */
  async addMember(req, res) {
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
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can add members' });
      }
      
      // Find the user by email
      const user = await User.findOne({ email });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if user is already a member
      const isMember = organization.members.some(member => member.user.toString() === user._id.toString());
      
      if (isMember) {
        return res.status(400).json({ message: 'User is already a member of this organization' });
      }
      
      // Check if user is already an admin
      const isUserAdmin = organization.admins.some(adminId => adminId.toString() === user._id.toString());
      
      if (isUserAdmin) {
        return res.status(400).json({ message: 'User is already an admin of this organization' });
      }
      
      // Check if user is the owner
      if (organization.owner.toString() === user._id.toString()) {
        return res.status(400).json({ message: 'User is the owner of this organization' });
      }
      
      // Check if the role exists if provided
      let role = null;
      if (roleId) {
        role = await Role.findById(roleId);
        if (!role) {
          return res.status(404).json({ message: 'Role not found' });
        }
      }
      
      // Add user to members array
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
        description: `Added ${user.email} as member to organization: ${organization.name}`,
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
      
      res.status(200).json({
        message: 'Member added successfully',
        member: {
          _id: user._id,
          email: user.email,
          role: role ? role.name : null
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
  async updateMemberRole(req, res) {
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
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can update member roles' });
      }
      
      // Find the member
      const memberIndex = organization.members.findIndex(member => member.user.toString() === memberId);
      
      if (memberIndex === -1) {
        return res.status(404).json({ message: 'Member not found' });
      }
      
      // Check if the role exists
      const role = await Role.findById(roleId);
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      // Update the member's role
      const oldRoleId = organization.members[memberIndex].role;
      organization.members[memberIndex].role = roleId;
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'member',
        resourceId: organization._id,
        description: `Updated member ${memberId} role in organization: ${organization.name}`,
        previousState: { roleId: oldRoleId },
        newState: { roleId },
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
        message: 'Member role updated successfully',
        role: {
          _id: role._id,
          name: role.name
        }
      });
    } catch (error) {
      console.error('Error updating member role:', error);
      res.status(500).json({ message: 'Error updating member role', error: error.message });
    }
  },

  /**
   * Remove a member from an organization
   */
  async removeMember(req, res) {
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
      
      // Check if user is admin or owner
      const isOwner = organization.owner.toString() === userId;
      const isAdmin = organization.admins.some(adminId => adminId.toString() === userId);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Only organization admins can remove members' });
      }
      
      // Find the member
      const memberIndex = organization.members.findIndex(member => member.user.toString() === memberId);
      
      if (memberIndex === -1) {
        return res.status(404).json({ message: 'Member not found' });
      }
      
      // Get member details for audit log
      const member = organization.members[memberIndex];
      
      // Remove the member
      organization.members.splice(memberIndex, 1);
      
      await organization.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'member',
        resourceId: organization._id,
        description: `Removed member ${memberId} from organization: ${organization.name}`,
        previousState: { member },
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
  async promoteMemberToAdmin(req, res) {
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
  async demoteAdminToMember(req, res) {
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
  async transferOwnership(req, res) {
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
};

module.exports = organizationMembersController;
