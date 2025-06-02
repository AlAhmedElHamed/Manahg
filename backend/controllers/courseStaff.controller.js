const CourseStaff = require('../models/courseStaff.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const mongoose = require('mongoose');
const { sendEmail } = require('../utils/emailService');

/**
 * Invite a co-instructor or teaching assistant to a course
 */
exports.inviteStaff = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { email, role, permissions, customTitle, sections, notes } = req.body;
    const inviterId = req.user._id;

    // Validate input
    if (!email || !role) {
      return res.status(400).json({ message: 'Email and role are required' });
    }

    // Check if course exists and user is the instructor
    const course = await Course.findOne({ _id: courseId });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is authorized to invite staff
    if (course.instructor.toString() !== inviterId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the course instructor or admin can invite staff' });
    }

    // Check if user exists, if not create an invitation
    let user = await User.findOne({ email });
    let invitationSent = false;

    if (!user) {
      // Generate temporary invitation
      invitationSent = true;
      // TODO: Create invitation record and send email
    }

    // If user exists, check if they're already staff for this course
    if (user) {
      const existingStaff = await CourseStaff.findOne({ courseId, userId: user._id });
      if (existingStaff) {
        return res.status(400).json({ 
          message: 'This user is already a staff member for this course',
          staffId: existingStaff._id,
          status: existingStaff.status
        });
      }
    }

    // Create staff record
    const courseStaff = new CourseStaff({
      courseId,
      userId: user ? user._id : null,
      role,
      permissions: permissions || getDefaultPermissions(role),
      status: user ? 'pending' : 'invited',
      invitedBy: inviterId,
      customTitle,
      sections,
      notes
    });

    await courseStaff.save();

    // Send invitation email
    if (user) {
      await sendStaffInvitationEmail(user.email, {
        courseName: course.title,
        inviterName: `${req.user.firstName} ${req.user.lastName}`,
        role,
        acceptUrl: `${process.env.FRONTEND_URL}/courses/${courseId}/staff-invitation/${courseStaff._id}/accept`
      });
    }

    res.status(201).json({
      message: user ? 'Staff invitation sent' : 'Invitation created for new user',
      staffId: courseStaff._id,
      invitationSent
    });
  } catch (error) {
    console.error('Error inviting staff:', error);
    res.status(500).json({ message: 'Failed to invite staff', error: error.message });
  }
};

/**
 * Get all staff for a course
 */
exports.getCourseStaff = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { role, status } = req.query;

    // Check if course exists and user has access
    const course = await Course.findOne({ _id: courseId });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Build query
    const query = { courseId };
    
    if (role) {
      query.role = role;
    }
    
    if (status) {
      query.status = status;
    }

    // Get staff
    const staff = await CourseStaff.find(query)
      .populate('userId', 'firstName lastName email profileImage')
      .populate('invitedBy', 'firstName lastName')
      .sort({ role: 1, createdAt: -1 });

    res.status(200).json(staff);
  } catch (error) {
    console.error('Error fetching course staff:', error);
    res.status(500).json({ message: 'Failed to fetch course staff', error: error.message });
  }
};

/**
 * Get courses where user is staff
 */
exports.getUserStaffCourses = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, role } = req.query;

    // Build query
    const query = { userId };
    
    if (status) {
      query.status = status;
    }
    
    if (role) {
      query.role = role;
    } else {
      query.status = 'active'; // Default to active if no status specified
    }

    // Get staff assignments
    const staffAssignments = await CourseStaff.find(query)
      .populate({
        path: 'courseId',
        select: 'title description thumbnail enrollmentCount',
        populate: {
          path: 'instructor',
          select: 'firstName lastName email profileImage'
        }
      })
      .sort({ 'courseId.title': 1 });

    // Format response
    const courses = staffAssignments.map(assignment => ({
      courseId: assignment.courseId._id,
      title: assignment.courseId.title,
      description: assignment.courseId.description,
      thumbnail: assignment.courseId.thumbnail,
      enrollmentCount: assignment.courseId.enrollmentCount,
      instructor: assignment.courseId.instructor,
      role: assignment.role,
      permissions: assignment.permissions,
      status: assignment.status,
      customTitle: assignment.customTitle,
      sections: assignment.sections
    }));

    res.status(200).json(courses);
  } catch (error) {
    console.error('Error fetching user staff courses:', error);
    res.status(500).json({ message: 'Failed to fetch courses', error: error.message });
  }
};

/**
 * Get staff details
 */
exports.getStaffDetails = async (req, res) => {
  try {
    const { staffId } = req.params;

    // Get staff
    const staff = await CourseStaff.findById(staffId)
      .populate('userId', 'firstName lastName email profileImage')
      .populate('courseId', 'title')
      .populate('invitedBy', 'firstName lastName email');

    if (!staff) {
      return res.status(404).json({ message: 'Staff record not found' });
    }

    res.status(200).json(staff);
  } catch (error) {
    console.error('Error fetching staff details:', error);
    res.status(500).json({ message: 'Failed to fetch staff details', error: error.message });
  }
};

/**
 * Update staff permissions
 */
exports.updateStaffPermissions = async (req, res) => {
  try {
    const { staffId } = req.params;
    const { permissions, customTitle, sections, notes, status } = req.body;
    const updaterId = req.user._id;

    // Find staff record
    const staff = await CourseStaff.findById(staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Staff record not found' });
    }

    // Check if user is authorized to update permissions
    const course = await Course.findById(staff.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor.toString() !== updaterId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the course instructor or admin can update staff permissions' });
    }

    // Update fields
    if (permissions) {
      staff.permissions = { ...staff.permissions, ...permissions };
    }
    
    if (customTitle !== undefined) {
      staff.customTitle = customTitle;
    }
    
    if (sections !== undefined) {
      staff.sections = sections;
    }
    
    if (notes !== undefined) {
      staff.notes = notes;
    }
    
    if (status && ['pending', 'active', 'inactive'].includes(status)) {
      staff.status = status;
    }

    await staff.save();

    res.status(200).json(staff);
  } catch (error) {
    console.error('Error updating staff permissions:', error);
    res.status(500).json({ message: 'Failed to update staff permissions', error: error.message });
  }
};

/**
 * Accept staff invitation
 */
exports.acceptInvitation = async (req, res) => {
  try {
    const { staffId } = req.params;
    const userId = req.user._id;

    // Find staff record
    const staff = await CourseStaff.findById(staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    // Check if this invitation is for this user
    if (staff.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'This invitation is not for you' });
    }

    // Check if invitation is pending
    if (staff.status !== 'pending') {
      return res.status(400).json({ message: `Invitation is ${staff.status}, not pending` });
    }

    // Update staff record
    staff.status = 'active';
    staff.acceptedAt = new Date();
    staff.lastActive = new Date();

    await staff.save();

    res.status(200).json({
      message: 'Invitation accepted successfully',
      staffId: staff._id,
      courseId: staff.courseId,
      role: staff.role
    });
  } catch (error) {
    console.error('Error accepting invitation:', error);
    res.status(500).json({ message: 'Failed to accept invitation', error: error.message });
  }
};

/**
 * Decline staff invitation
 */
exports.declineInvitation = async (req, res) => {
  try {
    const { staffId } = req.params;
    const userId = req.user._id;

    // Find staff record
    const staff = await CourseStaff.findById(staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    // Check if this invitation is for this user
    if (staff.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'This invitation is not for you' });
    }

    // Check if invitation is pending
    if (staff.status !== 'pending') {
      return res.status(400).json({ message: `Invitation is ${staff.status}, not pending` });
    }

    // Delete staff record
    await CourseStaff.findByIdAndDelete(staffId);

    res.status(200).json({
      message: 'Invitation declined successfully'
    });
  } catch (error) {
    console.error('Error declining invitation:', error);
    res.status(500).json({ message: 'Failed to decline invitation', error: error.message });
  }
};

/**
 * Remove staff from course
 */
exports.removeStaff = async (req, res) => {
  try {
    const { staffId } = req.params;
    const removerId = req.user._id;

    // Find staff record
    const staff = await CourseStaff.findById(staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Staff record not found' });
    }

    // Check if user is authorized to remove staff
    const course = await Course.findById(staff.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Allow removal if user is the course instructor, admin, or the staff member themselves
    const isInstructor = course.instructor.toString() === removerId.toString();
    const isAdmin = req.user.role === 'admin';
    const isSelf = staff.userId.toString() === removerId.toString();

    if (!isInstructor && !isAdmin && !isSelf) {
      return res.status(403).json({ message: 'You do not have permission to remove this staff member' });
    }

    // Delete staff record
    await CourseStaff.findByIdAndDelete(staffId);

    res.status(200).json({
      message: 'Staff member removed successfully'
    });
  } catch (error) {
    console.error('Error removing staff:', error);
    res.status(500).json({ message: 'Failed to remove staff', error: error.message });
  }
};

/**
 * Get default permissions based on role
 */
const getDefaultPermissions = (role) => {
  if (role === 'co-instructor') {
    return {
      manageContent: true,
      manageStudents: true,
      manageDiscussions: true,
      gradeAssignments: true,
      manageQuizzes: true,
      viewAnalytics: true,
      provideFeedback: true,
      manageOfficeHours: true
    };
  } else if (role === 'teaching-assistant') {
    return {
      manageContent: false,
      manageStudents: false,
      manageDiscussions: true,
      gradeAssignments: true,
      manageQuizzes: false,
      viewAnalytics: false,
      provideFeedback: true,
      manageOfficeHours: false
    };
  }
  
  return {};
};

/**
 * Send staff invitation email
 */
const sendStaffInvitationEmail = async (email, data) => {
  const { courseName, inviterName, role, acceptUrl } = data;
  
  const subject = `You've been invited to be a ${role === 'co-instructor' ? 'co-instructor' : 'teaching assistant'} for ${courseName}`;
  
  const html = `
    <h2>Course Staff Invitation</h2>
    <p>Hello,</p>
    <p>${inviterName} has invited you to be a ${role === 'co-instructor' ? 'co-instructor' : 'teaching assistant'} for the course "${courseName}".</p>
    <p>Click the link below to accept this invitation:</p>
    <p><a href="${acceptUrl}" style="display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;">Accept Invitation</a></p>
    <p>If you don't want to accept this invitation, you can simply ignore this email.</p>
    <p>Thank you,<br>The CourseFunnels Team</p>
  `;
  
  try {
    await sendEmail(email, subject, html);
    return true;
  } catch (error) {
    console.error('Error sending staff invitation email:', error);
    return false;
  }
};
