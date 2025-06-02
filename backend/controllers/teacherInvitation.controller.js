/**
 * Teacher Invitation Controller
 * Handles teacher invitation operations
 */

const TeacherInvitation = require('../models/teacherInvitation.model');
const School = require('../models/school.model');
const User = require('../models/user.model');
const { errorHandler } = require('../utils/errorHandler');
const schoolEventService = require('../services/schoolEvent.service');
const emailService = require('../services/email.service');

/**
 * Create teacher invitation
 * @route POST /api/schools/:schoolId/invitations
 * @access Private (Admin, School Admin)
 */
exports.createInvitation = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { email, role, message, permissions } = req.body;
    
    // Validate required fields
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    // Check if school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Check if user is already a member of the school
    const existingUser = await User.findOne({ email, school: schoolId });
    if (existingUser) {
      return res.status(400).json({ message: 'User is already a member of this school' });
    }
    
    // Check if there's already a pending invitation for this email
    const existingInvitation = await TeacherInvitation.findOne({
      school: schoolId,
      email,
      status: 'pending'
    });
    
    if (existingInvitation) {
      return res.status(400).json({ message: 'An invitation has already been sent to this email' });
    }
    
    // Generate token and set expiration (7 days from now)
    const token = TeacherInvitation.generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    // Create invitation
    const invitation = new TeacherInvitation({
      school: schoolId,
      email,
      invitedBy: req.user._id,
      role: role || 'teacher',
      token,
      permissions: permissions || [],
      message,
      expiresAt
    });
    
    await invitation.save();
    
    // Trigger webhook event
    await schoolEventService.teacherInvited(school, invitation, req.user);
    
    // Send invitation email
    const inviteUrl = `${process.env.FRONTEND_URL}/invitations/teacher/${token}`;
    await emailService.sendTeacherInvitation(email, {
      schoolName: school.name,
      inviterName: `${req.user.firstName} ${req.user.lastName}`,
      role: role || 'teacher',
      message: message || '',
      inviteUrl,
      expiresAt
    });
    
    return res.status(201).json({
      message: 'Invitation sent successfully',
      invitation: {
        _id: invitation._id,
        email: invitation.email,
        role: invitation.role,
        status: invitation.status,
        expiresAt: invitation.expiresAt
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get all invitations for a school
 * @route GET /api/schools/:schoolId/invitations
 * @access Private (Admin, School Admin)
 */
exports.getInvitations = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { status } = req.query;
    
    // Check if school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Build query
    const query = { school: schoolId };
    if (status) {
      query.status = status;
    }
    
    const invitations = await TeacherInvitation.find(query)
      .populate('invitedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });
    
    return res.status(200).json({ invitations });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get invitation by token
 * @route GET /api/invitations/teacher/:token
 * @access Public
 */
exports.getInvitationByToken = async (req, res) => {
  try {
    const { token } = req.params;
    
    const invitation = await TeacherInvitation.findOne({ token })
      .populate('school', 'name description')
      .populate('invitedBy', 'firstName lastName email');
    
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    
    // Check if invitation has expired
    if (invitation.hasExpired()) {
      invitation.status = 'expired';
      await invitation.save();
      return res.status(400).json({ message: 'Invitation has expired' });
    }
    
    return res.status(200).json({
      invitation: {
        school: invitation.school,
        email: invitation.email,
        role: invitation.role,
        invitedBy: invitation.invitedBy,
        message: invitation.message,
        expiresAt: invitation.expiresAt
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Accept invitation
 * @route POST /api/invitations/teacher/:token/accept
 * @access Private
 */
exports.acceptInvitation = async (req, res) => {
  try {
    const { token } = req.params;
    
    const invitation = await TeacherInvitation.findOne({ token })
      .populate('school');
    
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    
    // Check if invitation has expired
    if (invitation.hasExpired()) {
      invitation.status = 'expired';
      await invitation.save();
      return res.status(400).json({ message: 'Invitation has expired' });
    }
    
    // Check if invitation is already accepted or declined
    if (invitation.status !== 'pending') {
      return res.status(400).json({ message: `Invitation has already been ${invitation.status}` });
    }
    
    // Check if user email matches invitation email
    if (req.user.email !== invitation.email) {
      return res.status(403).json({ message: 'This invitation was sent to a different email address' });
    }
    
    // Update user
    req.user.school = invitation.school._id;
    req.user.schoolRole = invitation.role;
    
    // Add teacher permissions
    const teacherPermissions = [
      'create:course',
      'edit:course',
      'view:course',
      'create:content',
      'edit:content'
    ];
    
    // Add custom permissions from invitation
    const allPermissions = [...new Set([...teacherPermissions, ...invitation.permissions])];
    req.user.permissions = [...new Set([...req.user.permissions, ...allPermissions])];
    
    await req.user.save();
    
    // Update invitation
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();
    
    // Trigger webhook event
    await schoolEventService.teacherInvitationAccepted(invitation.school, invitation, req.user);
    
    // Update school subscription usage
    if (invitation.school.subscription) {
      await SchoolSubscription.findByIdAndUpdate(
        invitation.school.subscription,
        { $inc: { 'usage.currentTeachers': 1 } }
      );
    }
    
    // Update school stats
    await School.findByIdAndUpdate(
      invitation.school._id,
      { $inc: { 'stats.totalTeachers': 1 } }
    );
    
    return res.status(200).json({ 
      message: 'Invitation accepted successfully',
      school: {
        _id: invitation.school._id,
        name: invitation.school.name
      },
      role: invitation.role
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Decline invitation
 * @route POST /api/invitations/teacher/:token/decline
 * @access Public
 */
exports.declineInvitation = async (req, res) => {
  try {
    const { token } = req.params;
    const { email } = req.body;
    
    const invitation = await TeacherInvitation.findOne({ token })
      .populate('school');
    
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    
    // Check if invitation is already accepted or declined
    if (invitation.status !== 'pending') {
      return res.status(400).json({ message: `Invitation has already been ${invitation.status}` });
    }
    
    // Check if email matches invitation email
    if (email !== invitation.email) {
      return res.status(403).json({ message: 'This invitation was sent to a different email address' });
    }
    
    // Update invitation
    invitation.status = 'declined';
    invitation.declinedAt = new Date();
    await invitation.save();
    
    // Trigger webhook event
    await schoolEventService.teacherInvitationDeclined(invitation.school, invitation, email);
    
    return res.status(200).json({ message: 'Invitation declined successfully' });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Cancel invitation
 * @route DELETE /api/schools/:schoolId/invitations/:invitationId
 * @access Private (Admin, School Admin)
 */
exports.cancelInvitation = async (req, res) => {
  try {
    const { schoolId, invitationId } = req.params;
    
    // Check if school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    const invitation = await TeacherInvitation.findOne({
      _id: invitationId,
      school: schoolId
    });
    
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    
    // Delete invitation
    await invitation.remove();
    
    return res.status(200).json({ message: 'Invitation cancelled successfully' });
  } catch (error) {
    return errorHandler(error, res);
  }
};
