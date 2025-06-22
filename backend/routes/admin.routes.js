const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const Invitation = require('../models/invitation.model');
const { ROLES, PERMISSIONS } = require('../models/user.model');
const { sendEmail } = require('../config/email');
const auth = require('../middleware/auth.middleware');
const { checkRole, checkPermission } = require('../middleware/permissions.middleware');

// Import controllers for delegating to existing functionality
const roleController = require('../controllers/role.controller');
const auditController = require('../controllers/audit.controller');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// Admin routes for roles management
router.get('/roles', auth, checkRole('admin'), roleController.getRoles);
router.get('/roles/:id', auth, checkRole('admin'), roleController.getRole);
router.post('/roles', auth, checkRole('admin'), roleController.createRole);
router.put('/roles/:id', auth, checkRole('admin'), roleController.updateRole);
router.delete('/roles/:id', auth, checkRole('admin'), roleController.deleteRole);

// Admin routes for permissions management
router.get('/permissions', auth, checkRole('admin'), async (req, res) => {
  try {
    // Return all available permissions from the PERMISSIONS constant
    const allPermissions = Object.values(PERMISSIONS).map(permission => ({
      id: permission,
      name: permission,
      description: `Permission to ${permission.toLowerCase().replace(/_/g, ' ')}`
    }));
    res.json(allPermissions);
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin routes for audit logs management
router.get('/audit-logs', auth, checkRole('admin'), auditController.getAuditLogs);
router.get('/audit-logs/:id', auth, checkRole('admin'), auditController.getAuditLog);
router.get('/audit-logs/export', auth, checkRole('admin'), auditController.exportAuditLogs);
router.get('/audit-logs/stats', auth, checkRole('admin'), auditController.getAuditStats);

// Get all users (admin only)
router.get('/users', auth, checkRole('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID (admin only)
router.get('/users/:id', auth, checkRole('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user role (admin only)
router.put('/users/:id/role', auth, checkRole('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    
    // Validate role
    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update role and reset permissions to default for that role
    user.role = role;
    
    // Save user
    await user.save();
    
    res.json({
      message: 'User role updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      }
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user permissions (admin only)
router.put('/users/:id/permissions', auth, checkRole('admin'), async (req, res) => {
  try {
    const { permissions } = req.body;
    
    // Validate permissions
    if (!Array.isArray(permissions)) {
      return res.status(400).json({ message: 'Permissions must be an array' });
    }
    
    // Check if all permissions are valid
    const invalidPermissions = permissions.filter(
      permission => !Object.values(PERMISSIONS).includes(permission)
    );
    
    if (invalidPermissions.length > 0) {
      return res.status(400).json({ 
        message: 'Invalid permissions', 
        invalidPermissions 
      });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update permissions
    user.permissions = permissions;
    
    // Save user
    await user.save();
    
    res.json({
      message: 'User permissions updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      }
    });
  } catch (error) {
    console.error('Update user permissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all available roles and permissions (for admin interface)
router.get('/permissions', auth, checkRole('admin'), (req, res) => {
  try {
    res.json({
      roles: Object.values(ROLES),
      permissions: Object.values(PERMISSIONS),
      defaultPermissions: {
        [ROLES.ADMIN]: Object.values(PERMISSIONS),
        [ROLES.INSTRUCTOR]: [
          PERMISSIONS.CREATE_COURSE,
          PERMISSIONS.EDIT_COURSE,
          PERMISSIONS.DELETE_COURSE,
          PERMISSIONS.VIEW_COURSE,
          PERMISSIONS.CREATE_CONTENT,
          PERMISSIONS.EDIT_CONTENT,
          PERMISSIONS.DELETE_CONTENT,
          PERMISSIONS.EDIT_PROFILE,
          PERMISSIONS.VIEW_ANALYTICS
        ],
        [ROLES.STUDENT]: [
          PERMISSIONS.VIEW_COURSE,
          PERMISSIONS.EDIT_PROFILE,
          PERMISSIONS.ENROLL_COURSE
        ]
      }
    });
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all invitations (admin and instructors)
router.get('/invitations', auth, checkRole(['admin', 'instructor']), async (req, res) => {
  try {
    let query = {};
    
    // If not admin, only show invitations created by the current user
    if (req.user.role !== 'admin') {
      query.invitedBy = req.user._id;
    }
    
    const invitations = await Invitation.find(query)
      .sort({ createdAt: -1 })
      .populate('invitedBy', 'name email');
    
    res.json(invitations);
  } catch (error) {
    console.error('Get invitations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new invitation
router.post('/invitations', auth, checkRole(['admin', 'instructor']), async (req, res) => {
  try {
    const { email, name, role, message } = req.body;
    
    // Check if user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Check if there's already a pending invitation for this email
    const existingInvitation = await Invitation.findOne({ 
      email, 
      status: 'pending',
      expiresAt: { $gt: Date.now() }
    });
    
    if (existingInvitation) {
      return res.status(400).json({ message: 'There is already a pending invitation for this email' });
    }
    
    // Validate role (instructors can only invite students)
    if (req.user.role === 'instructor' && role !== 'student') {
      return res.status(403).json({ message: 'Instructors can only invite students' });
    }
    
    // Generate token and set expiration (7 days)
    const token = Invitation.generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    // Create invitation
    const newInvitation = new Invitation({
      email,
      name,
      role,
      message,
      token,
      expiresAt,
      invitedBy: req.user._id
    });
    
    // Save invitation
    const savedInvitation = await newInvitation.save();
    
    // Generate invitation URL
    const invitationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register/invitation/${token}`;
    
    // Send invitation email
    await sendEmail({
      to: email,
      subject: `You're invited to join CourseFunnels as a ${role}`,
      text: `
        Hello ${name},
        
        You have been invited by ${req.user.name} to join CourseFunnels as a ${role}.
        
        ${message ? `Personal message: "${message}"` : ''}
        
        Please click the following link to accept the invitation and create your account:
        ${invitationUrl}
        
        This invitation will expire on ${expiresAt.toLocaleDateString()}.
        
        Best regards,
        The CourseFunnels Team
      `,
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <h2 style="color: #333; text-align: center;">You're Invited to CourseFunnels!</h2>
          
          <p>Hello ${name},</p>
          
          <p>You have been invited by <strong>${req.user.name}</strong> to join CourseFunnels as a <strong>${role}</strong>.</p>
          
          ${message ? `<p style="background-color: #f8f9fa; padding: 15px; border-radius: 4px; font-style: italic;">
            "${message}"
          </p>` : ''}
          
          <p>Please click the button below to accept the invitation and create your account:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${invitationUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Accept Invitation</a>
          </div>
          
          <p>Or copy and paste this URL into your browser:</p>
          <p><a href="${invitationUrl}">${invitationUrl}</a></p>
          
          <p>This invitation will expire on ${expiresAt.toLocaleDateString()}.</p>
          
          <p>Best regards,<br>The CourseFunnels Team</p>
        </div>
      `
    });
    
    // Return the created invitation
    res.status(201).json({
      message: 'Invitation sent successfully',
      invitation: savedInvitation
    });
  } catch (error) {
    console.error('Create invitation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resend invitation
router.post('/invitations/:id/resend', auth, checkRole(['admin', 'instructor']), async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    
    // Check if user has permission to resend this invitation
    if (req.user.role !== 'admin' && invitation.invitedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to resend this invitation' });
    }
    
    // Update token and expiration
    invitation.token = Invitation.generateToken();
    invitation.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    invitation.status = 'pending';
    invitation.updatedAt = Date.now();
    
    // Save updated invitation
    await invitation.save();
    
    // Generate invitation URL
    const invitationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register/invitation/${invitation.token}`;
    
    // Send invitation email
    await sendEmail({
      to: invitation.email,
      subject: `You're invited to join CourseFunnels as a ${invitation.role}`,
      text: `
        Hello ${invitation.name},
        
        You have been invited by ${req.user.name} to join CourseFunnels as a ${invitation.role}.
        
        ${invitation.message ? `Personal message: "${invitation.message}"` : ''}
        
        Please click the following link to accept the invitation and create your account:
        ${invitationUrl}
        
        This invitation will expire on ${invitation.expiresAt.toLocaleDateString()}.
        
        Best regards,
        The CourseFunnels Team
      `,
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <h2 style="color: #333; text-align: center;">You're Invited to CourseFunnels!</h2>
          
          <p>Hello ${invitation.name},</p>
          
          <p>You have been invited by <strong>${req.user.name}</strong> to join CourseFunnels as a <strong>${invitation.role}</strong>.</p>
          
          ${invitation.message ? `<p style="background-color: #f8f9fa; padding: 15px; border-radius: 4px; font-style: italic;">
            "${invitation.message}"
          </p>` : ''}
          
          <p>Please click the button below to accept the invitation and create your account:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${invitationUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Accept Invitation</a>
          </div>
          
          <p>Or copy and paste this URL into your browser:</p>
          <p><a href="${invitationUrl}">${invitationUrl}</a></p>
          
          <p>This invitation will expire on ${invitation.expiresAt.toLocaleDateString()}.</p>
          
          <p>Best regards,<br>The CourseFunnels Team</p>
        </div>
      `
    });
    
    // Return the updated invitation
    res.json({
      message: 'Invitation resent successfully',
      invitation
    });
  } catch (error) {
    console.error('Resend invitation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete invitation
router.delete('/invitations/:id', auth, checkRole(['admin', 'instructor']), async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    
    // Check if user has permission to delete this invitation
    if (req.user.role !== 'admin' && invitation.invitedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this invitation' });
    }
    
    // Delete invitation
    await Invitation.deleteOne({ _id: invitation._id });
    
    res.json({ message: 'Invitation deleted successfully' });
  } catch (error) {
    console.error('Delete invitation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
