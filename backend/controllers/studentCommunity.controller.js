const User = require('../models/user.model');
const Course = require('../models/course.model');
const StudyGroup = require('../models/studyGroup.model');
const StudyGroupDiscussion = require('../models/studyGroupDiscussion.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Student Community Controller
 * Handles study groups, discussions, peer connections, and social features
 */
class StudentCommunityController {

  // ==================== STUDY GROUPS ====================

  /**
   * Get study groups
   * @route GET /api/student/community/study-groups
   * @desc Get available study groups for student
   * @access Private (Student)
   */
  async getStudyGroups(req, res) {
    try {
      const userId = req.user.id;
      const { 
        courseId, 
        status = 'all', 
        privacy = 'all',
        search,
        page = 1, 
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;
      const skip = (page - 1) * limit;

      // Build filter for study groups
      const filter = {};
      if (courseId) {
        filter.courseId = courseId;
      }
      if (privacy !== 'all') {
        filter.privacy = privacy;
      }
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      // Get user's enrolled courses for filtering
      const enrollments = await Enrollment.find({ userId, status: 'active' })
        .select('courseId')
        .lean();
      const enrolledCourseIds = enrollments.map(e => e.courseId.toString());

      // Filter by enrolled courses if no specific courseId
      if (!courseId && enrolledCourseIds.length > 0) {
        filter.courseId = { $in: enrolledCourseIds };
      }

      // Build sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get study groups
      const studyGroups = await StudyGroup.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('courseId', 'title thumbnail')
        .populate('creator', 'firstName lastName avatar')
        .populate('moderators', 'firstName lastName avatar')
        .lean();

      // Get total count for pagination
      const totalGroups = await StudyGroup.countDocuments(filter);

      // Enhance study groups with user-specific data
      const enhancedGroups = await Promise.all(
        studyGroups.map(async (group) => {
          // Check if user is member, moderator, or creator
          const isMember = group.members.some(m => m.toString() === userId);
          const isModerator = group.moderators.some(m => m._id.toString() === userId);
          const isCreator = group.creator._id.toString() === userId;

          // Get recent activity
          const recentActivity = await this._getGroupRecentActivity(group._id);

          // Check if group is full
          const isFull = group.members.length >= group.maxMembers;

          return {
            ...group,
            memberCount: group.members.length,
            isMember,
            isModerator,
            isCreator,
            isFull,
            canJoin: !isMember && !isFull && (group.privacy === 'public' || group.privacy === 'course'),
            recentActivity,
            joinUrl: group.privacy === 'private' ? null : `/api/student/community/study-groups/${group._id}/join`
          };
        })
      );

      // Filter by status
      let filteredGroups = enhancedGroups;
      if (status === 'joined') {
        filteredGroups = enhancedGroups.filter(g => g.isMember);
      } else if (status === 'available') {
        filteredGroups = enhancedGroups.filter(g => g.canJoin);
      } else if (status === 'created') {
        filteredGroups = enhancedGroups.filter(g => g.isCreator);
      }

      // Calculate statistics
      const stats = {
        total: enhancedGroups.length,
        joined: enhancedGroups.filter(g => g.isMember).length,
        created: enhancedGroups.filter(g => g.isCreator).length,
        moderated: enhancedGroups.filter(g => g.isModerator).length,
        available: enhancedGroups.filter(g => g.canJoin).length
      };

      res.status(200).json({
        success: true,
        data: {
          studyGroups: filteredGroups,
          statistics: stats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalGroups / limit),
            totalItems: totalGroups,
            hasNext: skip + parseInt(limit) < totalGroups,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting study groups:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving study groups',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create study group
   * @route POST /api/student/community/study-groups
   * @desc Create a new study group
   * @access Private (Student)
   */
  async createStudyGroup(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { 
        name, 
        description, 
        courseId, 
        privacy = 'course', 
        maxMembers = 20,
        tags = [],
        rules = []
      } = req.body;

      // Check if user is enrolled in the course
      if (courseId) {
        const enrollment = await Enrollment.findOne({ userId, courseId, status: 'active' });
        if (!enrollment) {
          return res.status(403).json({
            success: false,
            message: 'You must be enrolled in the course to create a study group for it'
          });
        }
      }

      // Generate join code for private groups
      const joinCode = privacy === 'private' ? this._generateJoinCode() : null;

      // Create study group
      const studyGroup = new StudyGroup({
        name,
        description,
        courseId,
        creator: userId,
        moderators: [userId],
        members: [userId],
        privacy,
        maxMembers,
        tags,
        rules,
        joinCode,
        isActive: true
      });

      await studyGroup.save();

      // Populate the created group
      await studyGroup.populate([
        { path: 'courseId', select: 'title thumbnail' },
        { path: 'creator', select: 'firstName lastName avatar' },
        { path: 'moderators', select: 'firstName lastName avatar' }
      ]);

      // Log the action
      await AuditLog.create({
        userId,
        action: 'study_group_created',
        resourceType: 'study_group',
        resourceId: studyGroup._id,
        details: { name, courseId, privacy },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Study group created successfully',
        data: studyGroup
      });

    } catch (error) {
      console.error('Error creating study group:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating study group',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Join study group
   * @route POST /api/student/community/study-groups/:groupId/join
   * @desc Join a study group
   * @access Private (Student)
   */
  async joinStudyGroup(req, res) {
    try {
      const userId = req.user.id;
      const { groupId } = req.params;
      const { joinCode } = req.body;

      // Get study group
      const studyGroup = await StudyGroup.findById(groupId)
        .populate('courseId', 'title')
        .populate('creator', 'firstName lastName');

      if (!studyGroup || !studyGroup.isActive) {
        return res.status(404).json({
          success: false,
          message: 'Study group not found or inactive'
        });
      }

      // Check if user is already a member
      if (studyGroup.members.includes(userId)) {
        return res.status(400).json({
          success: false,
          message: 'You are already a member of this study group'
        });
      }

      // Check if group is full
      if (studyGroup.members.length >= studyGroup.maxMembers) {
        return res.status(400).json({
          success: false,
          message: 'Study group is full'
        });
      }

      // Check privacy and join requirements
      if (studyGroup.privacy === 'private') {
        if (!joinCode || joinCode !== studyGroup.joinCode) {
          return res.status(403).json({
            success: false,
            message: 'Invalid join code for private group'
          });
        }
      } else if (studyGroup.privacy === 'course') {
        // Check if user is enrolled in the course
        const enrollment = await Enrollment.findOne({ 
          userId, 
          courseId: studyGroup.courseId, 
          status: 'active' 
        });
        if (!enrollment) {
          return res.status(403).json({
            success: false,
            message: 'You must be enrolled in the course to join this study group'
          });
        }
      }

      // Add user to group
      studyGroup.members.push(userId);
      await studyGroup.save();

      // Log the action
      await AuditLog.create({
        userId,
        action: 'study_group_joined',
        resourceType: 'study_group',
        resourceId: groupId,
        details: { groupName: studyGroup.name },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Successfully joined study group',
        data: {
          groupId: studyGroup._id,
          groupName: studyGroup.name,
          memberCount: studyGroup.members.length
        }
      });

    } catch (error) {
      console.error('Error joining study group:', error);
      res.status(500).json({
        success: false,
        message: 'Error joining study group',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Leave study group
   * @route POST /api/student/community/study-groups/:groupId/leave
   * @desc Leave a study group
   * @access Private (Student)
   */
  async leaveStudyGroup(req, res) {
    try {
      const userId = req.user.id;
      const { groupId } = req.params;

      // Get study group
      const studyGroup = await StudyGroup.findById(groupId);

      if (!studyGroup) {
        return res.status(404).json({
          success: false,
          message: 'Study group not found'
        });
      }

      // Check if user is a member
      if (!studyGroup.members.includes(userId)) {
        return res.status(400).json({
          success: false,
          message: 'You are not a member of this study group'
        });
      }

      // Check if user is the creator
      if (studyGroup.creator.toString() === userId) {
        return res.status(400).json({
          success: false,
          message: 'Group creator cannot leave. Transfer ownership or delete the group instead.'
        });
      }

      // Remove user from group
      studyGroup.members = studyGroup.members.filter(m => m.toString() !== userId);
      studyGroup.moderators = studyGroup.moderators.filter(m => m.toString() !== userId);
      await studyGroup.save();

      // Log the action
      await AuditLog.create({
        userId,
        action: 'study_group_left',
        resourceType: 'study_group',
        resourceId: groupId,
        details: { groupName: studyGroup.name },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Successfully left study group'
      });

    } catch (error) {
      console.error('Error leaving study group:', error);
      res.status(500).json({
        success: false,
        message: 'Error leaving study group',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get study group discussions
   * @route GET /api/student/community/study-groups/:groupId/discussions
   * @desc Get discussions for a study group
   * @access Private (Student)
   */
  async getGroupDiscussions(req, res) {
    try {
      const userId = req.user.id;
      const { groupId } = req.params;
      const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
      const skip = (page - 1) * limit;

      // Check if user is a member of the group
      const studyGroup = await StudyGroup.findById(groupId);
      if (!studyGroup || !studyGroup.members.includes(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You must be a member of this study group.'
        });
      }

      // Build sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Get discussions (simulated - in real implementation, use StudyGroupDiscussion model)
      const discussions = await this._getGroupDiscussions(groupId, { skip, limit, sort: sortOptions });
      const totalDiscussions = await this._getGroupDiscussionsCount(groupId);

      res.status(200).json({
        success: true,
        data: {
          discussions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalDiscussions / limit),
            totalItems: totalDiscussions,
            hasNext: skip + parseInt(limit) < totalDiscussions,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting group discussions:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving discussions',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create discussion post
   * @route POST /api/student/community/study-groups/:groupId/discussions
   * @desc Create a new discussion post in study group
   * @access Private (Student)
   */
  async createDiscussionPost(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { groupId } = req.params;
      const { title, content, type = 'discussion', tags = [] } = req.body;

      // Check if user is a member of the group
      const studyGroup = await StudyGroup.findById(groupId);
      if (!studyGroup || !studyGroup.members.includes(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You must be a member of this study group.'
        });
      }

      // Create discussion post (simulated)
      const discussionPost = {
        id: new mongoose.Types.ObjectId(),
        groupId,
        authorId: userId,
        title,
        content,
        type,
        tags,
        likes: [],
        replies: [],
        isPinned: false,
        isResolved: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'discussion_post_created',
        resourceType: 'discussion',
        resourceId: discussionPost.id,
        details: { title, groupId, type },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Discussion post created successfully',
        data: discussionPost
      });

    } catch (error) {
      console.error('Error creating discussion post:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating discussion post',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== PEER CONNECTIONS ====================

  /**
   * Get study partners
   * @route GET /api/student/community/study-partners
   * @desc Find potential study partners
   * @access Private (Student)
   */
  async getStudyPartners(req, res) {
    try {
      const userId = req.user.id;
      const { courseId, skills, interests, page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      // Get user's enrolled courses
      const enrollments = await Enrollment.find({ userId, status: 'active' })
        .select('courseId')
        .lean();
      const enrolledCourseIds = enrollments.map(e => e.courseId.toString());

      // Find potential study partners (simulated)
      const studyPartners = await this._findStudyPartners(userId, {
        courseId,
        skills,
        interests,
        enrolledCourseIds,
        skip,
        limit
      });

      res.status(200).json({
        success: true,
        data: {
          studyPartners,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(studyPartners.length / limit),
            totalItems: studyPartners.length,
            hasNext: skip + parseInt(limit) < studyPartners.length,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting study partners:', error);
      res.status(500).json({
        success: false,
        message: 'Error finding study partners',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Generate join code for private groups
   */
  _generateJoinCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  /**
   * Get group recent activity (simulated)
   */
  async _getGroupRecentActivity(groupId) {
    return {
      lastActivity: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      recentPosts: Math.floor(Math.random() * 10),
      activeMembers: Math.floor(Math.random() * 15) + 1
    };
  }

  /**
   * Get group discussions (simulated)
   */
  async _getGroupDiscussions(groupId, options) {
    // Simulate discussions
    const mockDiscussions = [
      {
        id: new mongoose.Types.ObjectId(),
        groupId,
        author: {
          id: new mongoose.Types.ObjectId(),
          firstName: 'John',
          lastName: 'Doe',
          avatar: '/avatars/john.jpg'
        },
        title: 'Question about React Hooks',
        content: 'Can someone explain the difference between useState and useEffect?',
        type: 'question',
        tags: ['react', 'hooks'],
        likes: 5,
        replyCount: 3,
        isPinned: false,
        isResolved: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
      },
      {
        id: new mongoose.Types.ObjectId(),
        groupId,
        author: {
          id: new mongoose.Types.ObjectId(),
          firstName: 'Jane',
          lastName: 'Smith',
          avatar: '/avatars/jane.jpg'
        },
        title: 'Study Session Tomorrow',
        content: 'Anyone interested in a study session tomorrow at 7 PM?',
        type: 'announcement',
        tags: ['study-session'],
        likes: 8,
        replyCount: 6,
        isPinned: true,
        isResolved: false,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
      }
    ];

    return mockDiscussions.slice(options.skip, options.skip + options.limit);
  }

  /**
   * Get group discussions count (simulated)
   */
  async _getGroupDiscussionsCount(groupId) {
    return 25; // Simulate total count
  }

  /**
   * Find study partners (simulated)
   */
  async _findStudyPartners(userId, filters) {
    // Simulate study partners
    const mockPartners = [
      {
        id: new mongoose.Types.ObjectId(),
        firstName: 'Alice',
        lastName: 'Johnson',
        avatar: '/avatars/alice.jpg',
        bio: 'Computer Science student passionate about web development',
        skills: ['JavaScript', 'React', 'Node.js'],
        interests: ['Frontend Development', 'UI/UX Design'],
        commonCourses: 2,
        studyGroupsCount: 3,
        rating: 4.8,
        isOnline: true,
        lastSeen: new Date(),
        timezone: 'UTC-5'
      },
      {
        id: new mongoose.Types.ObjectId(),
        firstName: 'Bob',
        lastName: 'Wilson',
        avatar: '/avatars/bob.jpg',
        bio: 'Full-stack developer looking to improve backend skills',
        skills: ['Python', 'Django', 'PostgreSQL'],
        interests: ['Backend Development', 'Database Design'],
        commonCourses: 1,
        studyGroupsCount: 2,
        rating: 4.6,
        isOnline: false,
        lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
        timezone: 'UTC-8'
      }
    ];

    return mockPartners;
  }
}

module.exports = new StudentCommunityController();