const express = require('express');
const router = express.Router();
const Invitation = require('../models/invitation.model');
const User = require('../models/user.model');
const { sendEmail } = require('../config/email');
const auth = require('../middleware/auth.middleware');
const { checkRole } = require('../middleware/permissions.middleware');

// Get all invitations (admin and instructors)
router.get('/', auth, checkRole(['admin', 'instructor']), async (req, res) => {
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
router.post('/', auth, checkRole(['admin', 'instructor']), async (req, res) => {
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
router.post('/:id/resend', auth, checkRole(['admin', 'instructor']), async (req, res) => {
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
router.delete('/:id', auth, checkRole(['admin', 'instructor']), async (req, res) => {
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
    await invitation.remove();
    
    res.json({ message: 'Invitation deleted successfully' });
  } catch (error) {
    console.error('Delete invitation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify invitation token
router.get('/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    // Find invitation by token
    const invitation = await Invitation.findOne({
      token,
      status: 'pending',
      expiresAt: { $gt: Date.now() }
    });
    
    if (!invitation) {
      return res.status(400).json({ message: 'Invalid or expired invitation token' });
    }
    
    // Return invitation details
    res.json({
      email: invitation.email,
      name: invitation.name,
      role: invitation.role
    });
  } catch (error) {
    console.error('Verify invitation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Accept invitation and create user
router.post('/accept/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    // Find invitation by token
    const invitation = await Invitation.findOne({
      token,
      status: 'pending',
      expiresAt: { $gt: Date.now() }
    });
    
    if (!invitation) {
      return res.status(400).json({ message: 'Invalid or expired invitation token' });
    }
    
    // Check if user with this email already exists
    const existingUser = await User.findOne({ email: invitation.email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Create new user
    const newUser = new User({
      name: invitation.name,
      email: invitation.email,
      role: invitation.role,
      password, // This will be hashed by the model
      isVerified: true // Auto-verify since they were invited
    });
    
    // Save user
    const savedUser = await newUser.save();
    
    // Mark invitation as accepted
    invitation.status = 'accepted';
    invitation.updatedAt = Date.now();
    await invitation.save();
    
    // Return success
    res.status(201).json({
      message: 'Account created successfully',
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role
      }
    });
  } catch (error) {
    console.error('Accept invitation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
