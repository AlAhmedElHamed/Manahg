const Team = require('../models/team.model');
const Role = require('../models/role.model');
const User = require('../models/user.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * Controller for team management
 */
const teamController = {
  /**
   * Get all teams for a user
   */
  async getTeams(req, res) {
    try {
      const userId = req.user.id;
      
      // Find teams where user is owner or member
      const teams = await Team.find({
        $or: [
          { owner: userId },
          { 'members.user': userId, 'members.status': 'active' }
        ]
      })
        .populate('owner', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role')
        .populate('settings.defaultRole');
      
      res.status(200).json(teams);
    } catch (error) {
      console.error('Error fetching teams:', error);
      res.status(500).json({ message: 'Error fetching teams', error: error.message });
    }
  },

  /**
   * Get a team by ID
   */
  async getTeam(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid team ID' });
      }
      
      // Find the team
      const team = await Team.findById(id)
        .populate('owner', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role')
        .populate('settings.defaultRole')
        .populate('resources.courses')
        .populate('resources.products')
        .populate('resources.funnels');
      
      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }
      
      // Check if user is owner or member
      const isOwner = team.owner._id.toString() === userId;
      const isMember = team.members.some(
        member => member.user._id.toString() === userId && member.status === 'active'
      );
      
      if (!isOwner && !isMember) {
        return res.status(403).json({ message: 'Not authorized to view this team' });
      }
      
      // If members are not visible to non-owners, filter them out
      if (!isOwner && !team.settings.membersVisible) {
        team.members = team.members.filter(
          member => member.user._id.toString() === userId
        );
      }
      
      res.status(200).json(team);
    } catch (error) {
      console.error('Error fetching team:', error);
      res.status(500).json({ message: 'Error fetching team', error: error.message });
    }
  },

  /**
   * Create a new team
   */
  async createTeam(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, settings, members } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Team name is required' });
      }
      
      // Create new team
      const team = new Team({
        name,
        description,
        owner: userId,
        settings: settings || {},
        members: [],
        resources: {
          courses: [],
          products: [],
          funnels: []
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      // Add owner as a member
      team.members.push({
        user: userId,
        status: 'active',
        joinedAt: new Date(),
        lastActiveAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        accessScope: 'all'
      });
      
      // Add initial members if provided
      if (members && Array.isArray(members)) {
        for (const memberData of members) {
          if (!memberData.userId) continue;
          
          // Check if user exists
          const userExists = await User.findById(memberData.userId);
          if (!userExists) continue;
          
          // Check if role exists if provided
          let roleId = null;
          if (memberData.roleId && mongoose.Types.ObjectId.isValid(memberData.roleId)) {
            const roleExists = await Role.findById(memberData.roleId);
            if (roleExists) {
              roleId = memberData.roleId;
            }
          }
          
          // Generate invitation token
          const token = crypto.randomBytes(20).toString('hex');
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + 7); // Expire in 7 days
          
          // Add member
          team.members.push({
            user: memberData.userId,
            role: roleId,
            status: 'pending',
            invitation: {
              token,
              expiresAt,
              sentAt: new Date(),
              sentBy: userId
            },
            accessScope: memberData.accessScope || 'assigned',
            accessibleResources: memberData.accessibleResources || [],
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      }
      
      await team.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'team',
        resourceId: team._id,
        description: `Created new team: ${name}`,
        newState: team,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Populate team data
      const populatedTeam = await Team.findById(team._id)
        .populate('owner', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role')
        .populate('settings.defaultRole');
      
      res.status(201).json(populatedTeam);
    } catch (error) {
      console.error('Error creating team:', error);
      res.status(500).json({ message: 'Error creating team', error: error.message });
    }
  },

  /**
   * Update a team
   */
  async updateTeam(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid team ID' });
      }
      
      // Find the team
      const team = await Team.findById(id);
      
      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }
      
      // Check if user is owner
      if (team.owner.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this team' });
      }
      
      // Store previous state for audit log
      const previousState = { ...team.toObject() };
      
      // Update fields
      if (updates.name) team.name = updates.name;
      if (updates.description !== undefined) team.description = updates.description;
      
      // Update settings
      if (updates.settings) {
        team.settings = {
          ...team.settings,
          ...updates.settings
        };
      }
      
      // Update resources
      if (updates.resources) {
        if (updates.resources.courses) team.resources.courses = updates.resources.courses;
        if (updates.resources.products) team.resources.products = updates.resources.products;
        if (updates.resources.funnels) team.resources.funnels = updates.resources.funnels;
      }
      
      team.updatedAt = new Date();
      
      await team.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'team',
        resourceId: team._id,
        description: `Updated team: ${team.name}`,
        previousState,
        newState: team.toObject(),
        changes: getChanges(previousState, team.toObject()),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Populate team data
      const populatedTeam = await Team.findById(team._id)
        .populate('owner', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role')
        .populate('settings.defaultRole')
        .populate('resources.courses')
        .populate('resources.products')
        .populate('resources.funnels');
      
      res.status(200).json(populatedTeam);
    } catch (error) {
      console.error('Error updating team:', error);
      res.status(500).json({ message: 'Error updating team', error: error.message });
    }
  },

  /**
   * Invite a user to a team
   */
  async inviteTeamMember(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { email, roleId, accessScope, accessibleResources } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid team ID' });
      }
      
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }
      
      // Find the team
      const team = await Team.findById(id);
      
      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }
      
      // Check if user is owner or has permission to invite
      const isOwner = team.owner.toString() === userId;
      const canInvite = isOwner || (
        team.settings.membersCanInvite && 
        team.members.some(
          member => member.user.toString() === userId && member.status === 'active'
        )
      );
      
      if (!canInvite) {
        return res.status(403).json({ message: 'Not authorized to invite members to this team' });
      }
      
      // Find user by email
      const user = await User.findOne({ email: email.toLowerCase() });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found with this email' });
      }
      
      // Check if user is already a member
      const existingMember = team.members.find(
        member => member.user.toString() === user._id.toString()
      );
      
      if (existingMember) {
        if (existingMember.status === 'active') {
          return res.status(400).json({ message: 'User is already an active member of this team' });
        } else if (existingMember.status === 'pending') {
          return res.status(400).json({ message: 'User has already been invited to this team' });
        }
      }
      
      // Check if role exists if provided
      let validRoleId = null;
      if (roleId && mongoose.Types.ObjectId.isValid(roleId)) {
        const roleExists = await Role.findById(roleId);
        if (roleExists) {
          validRoleId = roleId;
        }
      } else if (team.settings.defaultRole) {
        validRoleId = team.settings.defaultRole;
      }
      
      // Generate invitation token
      const token = crypto.randomBytes(20).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expire in 7 days
      
      // Add member
      team.members.push({
        user: user._id,
        role: validRoleId,
        status: 'pending',
        invitation: {
          token,
          expiresAt,
          sentAt: new Date(),
          sentBy: userId
        },
        accessScope: accessScope || 'assigned',
        accessibleResources: accessibleResources || [],
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await team.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'invite',
        resourceType: 'team',
        resourceId: team._id,
        description: `Invited ${user.email} to team: ${team.name}`,
        metadata: {
          invitedUser: user._id,
          role: validRoleId
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // TODO: Send invitation email to user
      
      res.status(200).json({
        message: 'Invitation sent successfully',
        invitation: {
          team: team._id,
          teamName: team.name,
          invitee: {
            id: user._id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`
          },
          token,
          expiresAt
        }
      });
    } catch (error) {
      console.error('Error inviting team member:', error);
      res.status(500).json({ message: 'Error inviting team member', error: error.message });
    }
  },

  /**
   * Accept a team invitation
   */
  async acceptInvitation(req, res) {
    try {
      const { token } = req.params;
      const userId = req.user.id;
      
      if (!token) {
        return res.status(400).json({ message: 'Invitation token is required' });
      }
      
      // Find team with this invitation token
      const team = await Team.findOne({
        'members.invitation.token': token,
        'members.user': userId,
        'members.status': 'pending'
      });
      
      if (!team) {
        return res.status(404).json({ message: 'Invalid or expired invitation' });
      }
      
      // Find the member with this token
      const memberIndex = team.members.findIndex(
        member => 
          member.invitation && 
          member.invitation.token === token && 
          member.user.toString() === userId &&
          member.status === 'pending'
      );
      
      if (memberIndex === -1) {
        return res.status(404).json({ message: 'Invalid invitation' });
      }
      
      // Check if invitation has expired
      const invitation = team.members[memberIndex].invitation;
      if (invitation.expiresAt < new Date()) {
        return res.status(400).json({ message: 'Invitation has expired' });
      }
      
      // Update member status
      team.members[memberIndex].status = 'active';
      team.members[memberIndex].joinedAt = new Date();
      team.members[memberIndex].lastActiveAt = new Date();
      team.members[memberIndex].updatedAt = new Date();
      
      await team.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'team',
        resourceId: team._id,
        description: `Accepted invitation to team: ${team.name}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Populate team data
      const populatedTeam = await Team.findById(team._id)
        .populate('owner', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role')
        .populate('settings.defaultRole');
      
      res.status(200).json({
        message: 'Invitation accepted successfully',
        team: populatedTeam
      });
    } catch (error) {
      console.error('Error accepting invitation:', error);
      res.status(500).json({ message: 'Error accepting invitation', error: error.message });
    }
  },

  /**
   * Remove a member from a team
   */
  async removeMember(req, res) {
    try {
      const { id, memberId } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({ message: 'Invalid ID format' });
      }
      
      // Find the team
      const team = await Team.findById(id);
      
      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }
      
      // Check if user is owner
      const isOwner = team.owner.toString() === userId;
      
      // Users can remove themselves, but only owners can remove others
      if (memberId !== userId && !isOwner) {
        return res.status(403).json({ message: 'Not authorized to remove this member' });
      }
      
      // Cannot remove the owner
      if (memberId === team.owner.toString()) {
        return res.status(400).json({ message: 'Cannot remove the team owner' });
      }
      
      // Find the member
      const memberIndex = team.members.findIndex(
        member => member.user.toString() === memberId
      );
      
      if (memberIndex === -1) {
        return res.status(404).json({ message: 'Member not found in this team' });
      }
      
      // Remove the member
      team.members.splice(memberIndex, 1);
      
      await team.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'team',
        resourceId: team._id,
        description: `Removed member ${memberId} from team: ${team.name}`,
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
      console.error('Error removing team member:', error);
      res.status(500).json({ message: 'Error removing team member', error: error.message });
    }
  },

  /**
   * Update a team member's role
   */
  async updateMemberRole(req, res) {
    try {
      const { id, memberId } = req.params;
      const userId = req.user.id;
      const { roleId, customPermissions } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({ message: 'Invalid ID format' });
      }
      
      // Find the team
      const team = await Team.findById(id);
      
      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }
      
      // Check if user is owner
      if (team.owner.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update member roles' });
      }
      
      // Cannot update the owner's role
      if (memberId === team.owner.toString()) {
        return res.status(400).json({ message: 'Cannot update the team owner\'s role' });
      }
      
      // Find the member
      const memberIndex = team.members.findIndex(
        member => member.user.toString() === memberId
      );
      
      if (memberIndex === -1) {
        return res.status(404).json({ message: 'Member not found in this team' });
      }
      
      // Check if role exists if provided
      if (roleId) {
        if (!mongoose.Types.ObjectId.isValid(roleId)) {
          return res.status(400).json({ message: 'Invalid role ID' });
        }
        
        const roleExists = await Role.findById(roleId);
        if (!roleExists) {
          return res.status(404).json({ message: 'Role not found' });
        }
        
        team.members[memberIndex].role = roleId;
      }
      
      // Update custom permissions if provided
      if (customPermissions) {
        team.members[memberIndex].customPermissions = customPermissions;
      }
      
      team.members[memberIndex].updatedAt = new Date();
      
      await team.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'team',
        resourceId: team._id,
        description: `Updated role for member ${memberId} in team: ${team.name}`,
        metadata: {
          memberId,
          roleId,
          customPermissions
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      // Populate team data
      const populatedTeam = await Team.findById(team._id)
        .populate('owner', 'firstName lastName email profileImage')
        .populate('members.user', 'firstName lastName email profileImage')
        .populate('members.role')
        .populate('settings.defaultRole');
      
      res.status(200).json({
        message: 'Member role updated successfully',
        team: populatedTeam
      });
    } catch (error) {
      console.error('Error updating member role:', error);
      res.status(500).json({ message: 'Error updating member role', error: error.message });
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
      // For members array, we don't want to track all changes as it's too verbose
      if (key === 'members') {
        if (oldObj[key].length !== newObj[key].length) {
          changes.set(key, {
            old: `${oldObj[key].length} members`,
            new: `${newObj[key].length} members`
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

module.exports = teamController;
