const StudyGroup = require('../models/studyGroup.model');
const StudyGroupResource = require('../models/studyGroupResource.model');
const StudyGroupDiscussion = require('../models/studyGroupDiscussion.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Notification = require('../models/notification.model');
const { v4: uuidv4 } = require('uuid');

/**
 * Study Group Controller
 * 
 * Handles operations for collaborative study groups
 */

/**
 * Create a new study group
 */
exports.createStudyGroup = async (req, res) => {
  try {
    const { 
      name, description, courseId, isPrivate, 
      maxMembers, tags, meetingSchedule 
    } = req.body;
    
    // Validate required fields
    if (!name || !description || !courseId) {
      return res.status(400).json({ message: 'Name, description, and courseId are required' });
    }
    
    // Check if course exists
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is enrolled in the course
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    const isEnrolled = course.enrolledStudents.includes(req.user._id);
    
    if (!isInstructor && !isAdmin && !isEnrolled) {
      return res.status(403).json({ message: 'You must be enrolled in the course to create a study group' });
    }
    
    // Generate join code for private groups
    const joinCode = isPrivate ? uuidv4().substring(0, 8).toUpperCase() : null;
    
    // Create study group
    const studyGroup = new StudyGroup({
      name,
      description,
      courseId,
      createdBy: req.user._id,
      moderators: [req.user._id],
      members: [req.user._id],
      isPrivate: isPrivate || false,
      joinCode,
      maxMembers: maxMembers || 50,
      tags: tags || [],
      meetingSchedule: meetingSchedule || []
    });
    
    await studyGroup.save();
    
    return res.status(201).json(studyGroup);
  } catch (error) {
    console.error('Error creating study group:', error);
    return res.status(500).json({ message: error.message || 'Failed to create study group' });
  }
};

/**
 * Get study groups for a course
 */
exports.getCourseStudyGroups = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Get study groups
    const studyGroups = await StudyGroup.find({
      courseId,
      isArchived: false,
      $or: [
        { isPrivate: false },
        { members: req.user._id },
        { moderators: req.user._id }
      ]
    })
      .populate('createdBy', 'name avatar')
      .populate('moderators', 'name avatar')
      .sort({ createdAt: -1 });
    
    // Add member count to each group
    const studyGroupsWithMemberCount = studyGroups.map(group => {
      const groupObj = group.toObject();
      groupObj.memberCount = group.members.length;
      
      // Remove members array for privacy
      if (!group.members.includes(req.user._id) && !group.moderators.includes(req.user._id)) {
        delete groupObj.members;
      }
      
      return groupObj;
    });
    
    return res.status(200).json(studyGroupsWithMemberCount);
  } catch (error) {
    console.error('Error getting course study groups:', error);
    return res.status(500).json({ message: error.message || 'Failed to get course study groups' });
  }
};

/**
 * Get user's study groups
 */
exports.getUserStudyGroups = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Check if user is authorized (self or admin)
    const isSelf = userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view study groups for this user' });
    }
    
    // Get study groups
    const studyGroups = await StudyGroup.find({
      $or: [
        { members: userId },
        { moderators: userId }
      ],
      isArchived: false
    })
      .populate('courseId', 'title')
      .populate('createdBy', 'name avatar')
      .populate('moderators', 'name avatar')
      .sort({ createdAt: -1 });
    
    // Add member count to each group
    const studyGroupsWithMemberCount = studyGroups.map(group => {
      const groupObj = group.toObject();
      groupObj.memberCount = group.members.length;
      groupObj.isModerator = group.moderators.some(mod => mod._id.toString() === userId.toString());
      return groupObj;
    });
    
    return res.status(200).json(studyGroupsWithMemberCount);
  } catch (error) {
    console.error('Error getting user study groups:', error);
    return res.status(500).json({ message: error.message || 'Failed to get user study groups' });
  }
};

/**
 * Get study group details
 */
exports.getStudyGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId)
      .populate('courseId', 'title')
      .populate('createdBy', 'name avatar')
      .populate('moderators', 'name avatar')
      .populate('members', 'name avatar');
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to view the group
    const isMember = studyGroup.members.some(member => member._id.toString() === req.user._id.toString());
    const isModerator = studyGroup.moderators.some(mod => mod._id.toString() === req.user._id.toString());
    const isPublic = !studyGroup.isPrivate;
    
    if (!isPublic && !isMember && !isModerator) {
      return res.status(403).json({ message: 'You are not authorized to view this private study group' });
    }
    
    // Get recent discussions
    const recentDiscussions = await StudyGroupDiscussion.find({ studyGroupId: groupId })
      .populate('createdBy', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(5);
    
    // Get recent resources
    const recentResources = await StudyGroupResource.find({ studyGroupId: groupId })
      .populate('uploadedBy', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(5);
    
    // Prepare response
    const response = {
      ...studyGroup.toObject(),
      recentDiscussions,
      recentResources,
      isMember,
      isModerator
    };
    
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error getting study group:', error);
    return res.status(500).json({ message: error.message || 'Failed to get study group' });
  }
};

/**
 * Update study group
 */
exports.updateStudyGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { 
      name, description, isPrivate, 
      maxMembers, tags, meetingSchedule 
    } = req.body;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to update the group
    const isModerator = studyGroup.moderators.some(mod => mod.toString() === req.user._id.toString());
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isModerator && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to update this study group' });
    }
    
    // Update study group
    if (name) studyGroup.name = name;
    if (description) studyGroup.description = description;
    if (isPrivate !== undefined) {
      studyGroup.isPrivate = isPrivate;
      
      // Generate new join code if group is changed to private
      if (isPrivate && !studyGroup.joinCode) {
        studyGroup.joinCode = uuidv4().substring(0, 8).toUpperCase();
      }
      
      // Remove join code if group is changed to public
      if (!isPrivate) {
        studyGroup.joinCode = null;
      }
    }
    if (maxMembers) studyGroup.maxMembers = maxMembers;
    if (tags) studyGroup.tags = tags;
    if (meetingSchedule) studyGroup.meetingSchedule = meetingSchedule;
    
    await studyGroup.save();
    
    return res.status(200).json(studyGroup);
  } catch (error) {
    console.error('Error updating study group:', error);
    return res.status(500).json({ message: error.message || 'Failed to update study group' });
  }
};

/**
 * Join study group
 */
exports.joinStudyGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { joinCode } = req.body;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is already a member
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (isMember) {
      return res.status(400).json({ message: 'You are already a member of this study group' });
    }
    
    // Check if group is full
    if (studyGroup.members.length >= studyGroup.maxMembers) {
      return res.status(400).json({ message: 'This study group is full' });
    }
    
    // Check if group is private and requires join code
    if (studyGroup.isPrivate) {
      if (!joinCode) {
        return res.status(400).json({ message: 'Join code is required for private study groups' });
      }
      
      if (joinCode !== studyGroup.joinCode) {
        return res.status(400).json({ message: 'Invalid join code' });
      }
    }
    
    // Check if user is enrolled in the course
    const course = await Course.findById(studyGroup.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    const isEnrolled = course.enrolledStudents.includes(req.user._id);
    
    if (!isInstructor && !isAdmin && !isEnrolled) {
      return res.status(403).json({ message: 'You must be enrolled in the course to join a study group' });
    }
    
    // Add user to group members
    studyGroup.members.push(req.user._id);
    await studyGroup.save();
    
    // Notify group moderators
    for (const moderatorId of studyGroup.moderators) {
      const notification = new Notification({
        userId: moderatorId,
        title: 'New Study Group Member',
        message: `${req.user.name} has joined your study group "${studyGroup.name}"`,
        type: 'study_group_join',
        relatedId: studyGroup._id,
        relatedType: 'study_group'
      });
      
      await notification.save();
    }
    
    return res.status(200).json({ message: 'Successfully joined study group', studyGroup });
  } catch (error) {
    console.error('Error joining study group:', error);
    return res.status(500).json({ message: error.message || 'Failed to join study group' });
  }
};

/**
 * Leave study group
 */
exports.leaveStudyGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member
    const isMember = studyGroup.members.includes(req.user._id);
    
    if (!isMember) {
      return res.status(400).json({ message: 'You are not a member of this study group' });
    }
    
    // Check if user is the only moderator
    const isModerator = studyGroup.moderators.includes(req.user._id);
    
    if (isModerator && studyGroup.moderators.length === 1) {
      // If there are other members, promote someone else to moderator
      if (studyGroup.members.length > 1) {
        // Find a member who is not the current user
        const newModerator = studyGroup.members.find(
          member => member.toString() !== req.user._id.toString()
        );
        
        studyGroup.moderators = [newModerator];
        
        // Notify new moderator
        const notification = new Notification({
          userId: newModerator,
          title: 'Study Group Moderator',
          message: `You are now a moderator of the study group "${studyGroup.name}"`,
          type: 'study_group_moderator',
          relatedId: studyGroup._id,
          relatedType: 'study_group'
        });
        
        await notification.save();
      } else {
        // If user is the only member, archive the group
        studyGroup.isArchived = true;
      }
    }
    
    // Remove user from members and moderators
    studyGroup.members = studyGroup.members.filter(
      member => member.toString() !== req.user._id.toString()
    );
    
    studyGroup.moderators = studyGroup.moderators.filter(
      moderator => moderator.toString() !== req.user._id.toString()
    );
    
    await studyGroup.save();
    
    return res.status(200).json({ message: 'Successfully left study group' });
  } catch (error) {
    console.error('Error leaving study group:', error);
    return res.status(500).json({ message: error.message || 'Failed to leave study group' });
  }
};

/**
 * Add moderator to study group
 */
exports.addModerator = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to add moderators
    const isModerator = studyGroup.moderators.includes(req.user._id);
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isModerator && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to add moderators to this study group' });
    }
    
    // Check if user to be added exists
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is a member
    const isMember = studyGroup.members.includes(userId);
    
    if (!isMember) {
      return res.status(400).json({ message: 'User must be a member of the study group to be a moderator' });
    }
    
    // Check if user is already a moderator
    const isAlreadyModerator = studyGroup.moderators.includes(userId);
    
    if (isAlreadyModerator) {
      return res.status(400).json({ message: 'User is already a moderator of this study group' });
    }
    
    // Add user to moderators
    studyGroup.moderators.push(userId);
    await studyGroup.save();
    
    // Notify new moderator
    const notification = new Notification({
      userId,
      title: 'Study Group Moderator',
      message: `You are now a moderator of the study group "${studyGroup.name}"`,
      type: 'study_group_moderator',
      relatedId: studyGroup._id,
      relatedType: 'study_group'
    });
    
    await notification.save();
    
    return res.status(200).json({ message: 'Successfully added moderator', studyGroup });
  } catch (error) {
    console.error('Error adding moderator:', error);
    return res.status(500).json({ message: error.message || 'Failed to add moderator' });
  }
};

/**
 * Remove moderator from study group
 */
exports.removeModerator = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to remove moderators
    const isModerator = studyGroup.moderators.includes(req.user._id);
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isModerator && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to remove moderators from this study group' });
    }
    
    // Check if user is a moderator
    const isUserModerator = studyGroup.moderators.includes(userId);
    
    if (!isUserModerator) {
      return res.status(400).json({ message: 'User is not a moderator of this study group' });
    }
    
    // Check if user is the only moderator
    if (studyGroup.moderators.length === 1 && studyGroup.moderators[0].toString() === userId) {
      return res.status(400).json({ message: 'Cannot remove the only moderator of the study group' });
    }
    
    // Remove user from moderators
    studyGroup.moderators = studyGroup.moderators.filter(
      moderator => moderator.toString() !== userId
    );
    
    await studyGroup.save();
    
    // Notify removed moderator
    const notification = new Notification({
      userId,
      title: 'Study Group Role Change',
      message: `You are no longer a moderator of the study group "${studyGroup.name}"`,
      type: 'study_group_role_change',
      relatedId: studyGroup._id,
      relatedType: 'study_group'
    });
    
    await notification.save();
    
    return res.status(200).json({ message: 'Successfully removed moderator', studyGroup });
  } catch (error) {
    console.error('Error removing moderator:', error);
    return res.status(500).json({ message: error.message || 'Failed to remove moderator' });
  }
};

/**
 * Remove member from study group
 */
exports.removeMember = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to remove members
    const isModerator = studyGroup.moderators.includes(req.user._id);
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isModerator && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to remove members from this study group' });
    }
    
    // Check if user is a member
    const isMember = studyGroup.members.includes(userId);
    
    if (!isMember) {
      return res.status(400).json({ message: 'User is not a member of this study group' });
    }
    
    // Check if user is a moderator
    const isUserModerator = studyGroup.moderators.includes(userId);
    
    // Check if user is the only moderator
    if (isUserModerator && studyGroup.moderators.length === 1) {
      return res.status(400).json({ message: 'Cannot remove the only moderator of the study group' });
    }
    
    // Remove user from members and moderators
    studyGroup.members = studyGroup.members.filter(
      member => member.toString() !== userId
    );
    
    if (isUserModerator) {
      studyGroup.moderators = studyGroup.moderators.filter(
        moderator => moderator.toString() !== userId
      );
    }
    
    await studyGroup.save();
    
    // Notify removed member
    const notification = new Notification({
      userId,
      title: 'Removed from Study Group',
      message: `You have been removed from the study group "${studyGroup.name}"`,
      type: 'study_group_removed',
      relatedId: studyGroup._id,
      relatedType: 'study_group'
    });
    
    await notification.save();
    
    return res.status(200).json({ message: 'Successfully removed member', studyGroup });
  } catch (error) {
    console.error('Error removing member:', error);
    return res.status(500).json({ message: error.message || 'Failed to remove member' });
  }
};

/**
 * Archive study group
 */
exports.archiveStudyGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    // Find study group
    const studyGroup = await StudyGroup.findById(groupId);
    
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is authorized to archive the group
    const isModerator = studyGroup.moderators.includes(req.user._id);
    const isAdmin = req.user.roles.includes('admin');
    const isInstructor = await isUserInstructor(req.user._id, studyGroup.courseId);
    
    if (!isModerator && !isAdmin && !isInstructor) {
      return res.status(403).json({ message: 'You are not authorized to archive this study group' });
    }
    
    // Archive study group
    studyGroup.isArchived = true;
    await studyGroup.save();
    
    // Notify members
    for (const memberId of studyGroup.members) {
      if (memberId.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: memberId,
          title: 'Study Group Archived',
          message: `The study group "${studyGroup.name}" has been archived`,
          type: 'study_group_archived',
          relatedId: studyGroup._id,
          relatedType: 'study_group'
        });
        
        await notification.save();
      }
    }
    
    return res.status(200).json({ message: 'Successfully archived study group', studyGroup });
  } catch (error) {
    console.error('Error archiving study group:', error);
    return res.status(500).json({ message: error.message || 'Failed to archive study group' });
  }
};

/**
 * Helper function to check if user is instructor of a course
 */
const isUserInstructor = async (userId, courseId) => {
  try {
    const course = await Course.findById(courseId);
    
    if (!course) {
      return false;
    }
    
    return course.instructorId.toString() === userId.toString();
  } catch (error) {
    console.error('Error checking if user is instructor:', error);
    return false;
  }
};
