const LiveStudySession = require('../models/liveStudySession.model');
const StudyGroup = require('../models/studyGroup.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');
const Notification = require('../models/notification.model');
const UserPoints = require('../models/userPoints.model');

/**
 * Live Study Session Controller
 * 
 * Handles operations for live virtual study sessions
 */

/**
 * Create a new live study session
 */
exports.createSession = async (req, res) => {
  try {
    const {
      title, description, courseId, studyGroupId,
      scheduledStartTime, scheduledEndTime, maxParticipants,
      isRecorded, meetingType, meetingProvider, features,
      agenda, tags, isPublic, requiresRegistration
    } = req.body;
    
    // Validate required fields
    if (!title || !description || !courseId || !scheduledStartTime || !scheduledEndTime) {
      return res.status(400).json({ 
        message: 'Title, description, course ID, and scheduled times are required' 
      });
    }
    
    // Validate that start time is before end time
    if (new Date(scheduledStartTime) >= new Date(scheduledEndTime)) {
      return res.status(400).json({ 
        message: 'Scheduled start time must be before scheduled end time' 
      });
    }
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if study group exists if provided
    if (studyGroupId) {
      const studyGroup = await StudyGroup.findById(studyGroupId);
      if (!studyGroup) {
        return res.status(404).json({ message: 'Study group not found' });
      }
      
      // Check if user is a member of the study group
      const isMember = studyGroup.members.includes(req.user._id);
      if (!isMember) {
        return res.status(403).json({ 
          message: 'You must be a member of the study group to create a session' 
        });
      }
    }
    
    // Create new session
    const session = new LiveStudySession({
      title,
      description,
      courseId,
      studyGroupId,
      host: req.user._id,
      scheduledStartTime,
      scheduledEndTime,
      maxParticipants: maxParticipants || 50,
      isRecorded: isRecorded || false,
      meetingType: meetingType || 'video',
      meetingProvider: meetingProvider || 'internal',
      features: features || {
        chat: true,
        screenSharing: true,
        whiteboard: true,
        polling: false,
        breakoutRooms: false,
        handRaising: true,
        recording: false
      },
      agenda: agenda || [],
      tags: tags || [],
      isPublic: isPublic !== undefined ? isPublic : true,
      requiresRegistration: requiresRegistration !== undefined ? requiresRegistration : true,
      participants: [{
        userId: req.user._id,
        role: 'host'
      }]
    });
    
    // Generate meeting URL and ID for internal provider
    if (session.meetingProvider === 'internal') {
      session.meetingId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
      session.meetingUrl = `/live-sessions/${session.meetingId}`;
    }
    
    await session.save();
    
    // If session is part of a study group, notify members
    if (studyGroupId) {
      const studyGroup = await StudyGroup.findById(studyGroupId);
      
      // Send notifications to study group members
      for (const memberId of studyGroup.members) {
        if (memberId.toString() !== req.user._id.toString()) {
          const notification = new Notification({
            userId: memberId,
            title: 'New Live Study Session',
            message: `A new live study session "${title}" has been scheduled in the study group "${studyGroup.name}"`,
            type: 'live_session',
            relatedId: session._id,
            relatedType: 'live_study_session'
          });
          
          await notification.save();
        }
      }
    }
    
    // Award points to the host for creating a session
    const pointsEntry = new UserPoints({
      userId: req.user._id,
      points: 10,
      activity: 'create_live_session',
      courseId: courseId,
      description: `Created live study session: ${title}`
    });
    
    await pointsEntry.save();
    
    return res.status(201).json(session);
  } catch (error) {
    console.error('Error creating live study session:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to create live study session' 
    });
  }
};

/**
 * Get all live study sessions for a course
 */
exports.getCourseSessions = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { 
      status, 
      upcoming = 'true', 
      past = 'false', 
      limit = 10, 
      page = 1 
    } = req.query;
    
    // Build query
    const query = { courseId };
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }
    
    // Filter for upcoming or past sessions
    const now = new Date();
    
    if (upcoming === 'true' && past === 'false') {
      query.scheduledStartTime = { $gte: now };
    } else if (upcoming === 'false' && past === 'true') {
      query.scheduledStartTime = { $lt: now };
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get sessions
    const sessions = await LiveStudySession.find(query)
      .populate('host', 'name avatar')
      .populate('coHosts', 'name avatar')
      .sort({ scheduledStartTime: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count
    const totalCount = await LiveStudySession.countDocuments(query);
    
    return res.status(200).json({
      sessions,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error getting course sessions:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to get course sessions' 
    });
  }
};

/**
 * Get all live study sessions for a study group
 */
exports.getStudyGroupSessions = async (req, res) => {
  try {
    const { studyGroupId } = req.params;
    const { 
      status, 
      upcoming = 'true', 
      past = 'false', 
      limit = 10, 
      page = 1 
    } = req.query;
    
    // Check if study group exists
    const studyGroup = await StudyGroup.findById(studyGroupId);
    if (!studyGroup) {
      return res.status(404).json({ message: 'Study group not found' });
    }
    
    // Check if user is a member of the study group
    const isMember = studyGroup.members.includes(req.user._id);
    if (!isMember) {
      return res.status(403).json({ 
        message: 'You must be a member of the study group to view sessions' 
      });
    }
    
    // Build query
    const query = { studyGroupId };
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }
    
    // Filter for upcoming or past sessions
    const now = new Date();
    
    if (upcoming === 'true' && past === 'false') {
      query.scheduledStartTime = { $gte: now };
    } else if (upcoming === 'false' && past === 'true') {
      query.scheduledStartTime = { $lt: now };
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get sessions
    const sessions = await LiveStudySession.find(query)
      .populate('host', 'name avatar')
      .populate('coHosts', 'name avatar')
      .sort({ scheduledStartTime: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count
    const totalCount = await LiveStudySession.countDocuments(query);
    
    return res.status(200).json({
      sessions,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error getting study group sessions:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to get study group sessions' 
    });
  }
};

/**
 * Get a single live study session by ID
 */
exports.getSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId)
      .populate('host', 'name avatar')
      .populate('coHosts', 'name avatar')
      .populate('participants.userId', 'name avatar')
      .populate('courseId', 'title')
      .populate('studyGroupId', 'name');
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if session is public or user is a participant
    if (!session.isPublic) {
      const isParticipant = session.participants.some(
        participant => participant.userId._id.toString() === req.user._id.toString()
      );
      
      if (!isParticipant) {
        return res.status(403).json({ 
          message: 'This is a private session. You must be registered to view it.' 
        });
      }
    }
    
    return res.status(200).json(session);
  } catch (error) {
    console.error('Error getting session:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to get session' 
    });
  }
};

/**
 * Update a live study session
 */
exports.updateSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const {
      title, description, scheduledStartTime, scheduledEndTime,
      maxParticipants, isRecorded, meetingType, features,
      agenda, tags, isPublic, requiresRegistration, status
    } = req.body;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is the host or a co-host
    const isHost = session.host.toString() === req.user._id.toString();
    const isCoHost = session.coHosts.some(id => id.toString() === req.user._id.toString());
    
    if (!isHost && !isCoHost) {
      return res.status(403).json({ 
        message: 'Only the host or co-hosts can update the session' 
      });
    }
    
    // Check if session is already completed or cancelled
    if (session.status === 'completed' || session.status === 'cancelled') {
      return res.status(400).json({ 
        message: 'Cannot update a completed or cancelled session' 
      });
    }
    
    // Update session fields
    if (title) session.title = title;
    if (description) session.description = description;
    if (scheduledStartTime) session.scheduledStartTime = scheduledStartTime;
    if (scheduledEndTime) session.scheduledEndTime = scheduledEndTime;
    if (maxParticipants) session.maxParticipants = maxParticipants;
    if (isRecorded !== undefined) session.isRecorded = isRecorded;
    if (meetingType) session.meetingType = meetingType;
    if (features) session.features = { ...session.features, ...features };
    if (agenda) session.agenda = agenda;
    if (tags) session.tags = tags;
    if (isPublic !== undefined) session.isPublic = isPublic;
    if (requiresRegistration !== undefined) session.requiresRegistration = requiresRegistration;
    
    // Only the host can change the status
    if (status && isHost) {
      session.status = status;
      
      // If status is changed to 'live', set actualStartTime
      if (status === 'live' && !session.actualStartTime) {
        session.actualStartTime = new Date();
      }
      
      // If status is changed to 'completed', set actualEndTime
      if (status === 'completed' && !session.actualEndTime) {
        session.actualEndTime = new Date();
      }
    }
    
    await session.save();
    
    // If session details have changed, notify participants
    if (title || description || scheduledStartTime || scheduledEndTime || status) {
      for (const participant of session.participants) {
        if (participant.userId.toString() !== req.user._id.toString()) {
          const notification = new Notification({
            userId: participant.userId,
            title: 'Live Study Session Updated',
            message: `The live study session "${session.title}" has been updated`,
            type: 'live_session_update',
            relatedId: session._id,
            relatedType: 'live_study_session'
          });
          
          await notification.save();
        }
      }
    }
    
    return res.status(200).json(session);
  } catch (error) {
    console.error('Error updating session:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to update session' 
    });
  }
};

/**
 * Delete a live study session
 */
exports.deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is the host
    if (session.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Only the host can delete the session' 
      });
    }
    
    // Check if session is already live
    if (session.status === 'live') {
      return res.status(400).json({ 
        message: 'Cannot delete a session that is currently live' 
      });
    }
    
    // Delete session
    await LiveStudySession.findByIdAndDelete(sessionId);
    
    // Notify participants
    for (const participant of session.participants) {
      if (participant.userId.toString() !== req.user._id.toString()) {
        const notification = new Notification({
          userId: participant.userId,
          title: 'Live Study Session Cancelled',
          message: `The live study session "${session.title}" has been cancelled`,
          type: 'live_session_cancelled',
          relatedId: session._id,
          relatedType: 'live_study_session'
        });
        
        await notification.save();
      }
    }
    
    return res.status(200).json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Error deleting session:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to delete session' 
    });
  }
};

/**
 * Join a live study session
 */
exports.joinSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if session is already completed or cancelled
    if (session.status === 'completed' || session.status === 'cancelled') {
      return res.status(400).json({ 
        message: 'Cannot join a completed or cancelled session' 
      });
    }
    
    // Check if session requires registration
    if (session.requiresRegistration) {
      // Check if user is already a participant
      const isParticipant = session.participants.some(
        participant => participant.userId.toString() === req.user._id.toString()
      );
      
      if (!isParticipant) {
        // Check if session has reached maximum participants
        if (session.participants.length >= session.maxParticipants) {
          return res.status(400).json({ 
            message: 'Session has reached maximum participants' 
          });
        }
        
        // Add user as a participant
        session.participants.push({
          userId: req.user._id,
          role: 'participant'
        });
        
        await session.save();
      } else {
        // Update join time if user is rejoining
        const participantIndex = session.participants.findIndex(
          participant => participant.userId.toString() === req.user._id.toString()
        );
        
        session.participants[participantIndex].joinedAt = new Date();
        session.participants[participantIndex].leftAt = null;
        
        await session.save();
      }
    }
    
    // If session is scheduled and this is the host joining, change status to live
    if (session.status === 'scheduled' && 
        session.host.toString() === req.user._id.toString()) {
      session.status = 'live';
      session.actualStartTime = new Date();
      await session.save();
    }
    
    // Award points for joining a session
    const pointsEntry = new UserPoints({
      userId: req.user._id,
      points: 5,
      activity: 'join_live_session',
      courseId: session.courseId,
      description: `Joined live study session: ${session.title}`
    });
    
    await pointsEntry.save();
    
    return res.status(200).json({
      message: 'Joined session successfully',
      session
    });
  } catch (error) {
    console.error('Error joining session:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to join session' 
    });
  }
};

/**
 * Leave a live study session
 */
exports.leaveSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is a participant
    const participantIndex = session.participants.findIndex(
      participant => participant.userId.toString() === req.user._id.toString()
    );
    
    if (participantIndex === -1) {
      return res.status(400).json({ 
        message: 'You are not a participant in this session' 
      });
    }
    
    // Update left time
    session.participants[participantIndex].leftAt = new Date();
    
    // If user is the host and session is live, change status to completed
    if (session.host.toString() === req.user._id.toString() && 
        session.status === 'live') {
      session.status = 'completed';
      session.actualEndTime = new Date();
    }
    
    await session.save();
    
    return res.status(200).json({
      message: 'Left session successfully'
    });
  } catch (error) {
    console.error('Error leaving session:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to leave session' 
    });
  }
};

/**
 * Add a co-host to a live study session
 */
exports.addCoHost = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId } = req.body;
    
    // Validate required fields
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is the host
    if (session.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Only the host can add co-hosts' 
      });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is already a co-host
    const isCoHost = session.coHosts.includes(userId);
    if (isCoHost) {
      return res.status(400).json({ message: 'User is already a co-host' });
    }
    
    // Add user as a co-host
    session.coHosts.push(userId);
    
    // Update participant role if user is already a participant
    const participantIndex = session.participants.findIndex(
      participant => participant.userId.toString() === userId
    );
    
    if (participantIndex !== -1) {
      session.participants[participantIndex].role = 'co-host';
    } else {
      // Add user as a participant with co-host role
      session.participants.push({
        userId,
        role: 'co-host'
      });
    }
    
    await session.save();
    
    // Notify the new co-host
    const notification = new Notification({
      userId,
      title: 'Co-Host Invitation',
      message: `You have been added as a co-host for the live study session "${session.title}"`,
      type: 'co_host_invitation',
      relatedId: session._id,
      relatedType: 'live_study_session'
    });
    
    await notification.save();
    
    return res.status(200).json(session);
  } catch (error) {
    console.error('Error adding co-host:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to add co-host' 
    });
  }
};

/**
 * Remove a co-host from a live study session
 */
exports.removeCoHost = async (req, res) => {
  try {
    const { sessionId, userId } = req.params;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is the host
    if (session.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Only the host can remove co-hosts' 
      });
    }
    
    // Check if user is a co-host
    const isCoHost = session.coHosts.some(id => id.toString() === userId);
    if (!isCoHost) {
      return res.status(400).json({ message: 'User is not a co-host' });
    }
    
    // Remove user from co-hosts
    session.coHosts = session.coHosts.filter(id => id.toString() !== userId);
    
    // Update participant role if user is a participant
    const participantIndex = session.participants.findIndex(
      participant => participant.userId.toString() === userId
    );
    
    if (participantIndex !== -1) {
      session.participants[participantIndex].role = 'participant';
    }
    
    await session.save();
    
    // Notify the removed co-host
    const notification = new Notification({
      userId,
      title: 'Co-Host Removal',
      message: `You have been removed as a co-host for the live study session "${session.title}"`,
      type: 'co_host_removal',
      relatedId: session._id,
      relatedType: 'live_study_session'
    });
    
    await notification.save();
    
    return res.status(200).json(session);
  } catch (error) {
    console.error('Error removing co-host:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to remove co-host' 
    });
  }
};

/**
 * Add a resource to a live study session
 */
exports.addResource = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { title, type, url } = req.body;
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({ message: 'Resource title is required' });
    }
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is the host or a co-host
    const isHost = session.host.toString() === req.user._id.toString();
    const isCoHost = session.coHosts.some(id => id.toString() === req.user._id.toString());
    
    if (!isHost && !isCoHost) {
      return res.status(403).json({ 
        message: 'Only the host or co-hosts can add resources' 
      });
    }
    
    // Create resource object
    const resource = {
      title,
      type: type || 'document'
    };
    
    // Handle URL or file
    if (type === 'link' && url) {
      resource.url = url;
    } else if (req.file) {
      resource.fileDetails = {
        originalname: req.file.originalname,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      };
    } else if (!url && !req.file) {
      return res.status(400).json({ 
        message: 'Either a URL or a file is required' 
      });
    }
    
    // Add resource to session
    session.resources.push(resource);
    await session.save();
    
    return res.status(201).json(session);
  } catch (error) {
    console.error('Error adding resource:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to add resource' 
    });
  }
};

/**
 * Remove a resource from a live study session
 */
exports.removeResource = async (req, res) => {
  try {
    const { sessionId, resourceId } = req.params;
    
    // Find session
    const session = await LiveStudySession.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Live study session not found' });
    }
    
    // Check if user is the host or a co-host
    const isHost = session.host.toString() === req.user._id.toString();
    const isCoHost = session.coHosts.some(id => id.toString() === req.user._id.toString());
    
    if (!isHost && !isCoHost) {
      return res.status(403).json({ 
        message: 'Only the host or co-hosts can remove resources' 
      });
    }
    
    // Check if resource exists
    const resourceIndex = session.resources.findIndex(
      resource => resource._id.toString() === resourceId
    );
    
    if (resourceIndex === -1) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Remove resource
    session.resources.splice(resourceIndex, 1);
    await session.save();
    
    return res.status(200).json(session);
  } catch (error) {
    console.error('Error removing resource:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to remove resource' 
    });
  }
};

/**
 * Get user's upcoming sessions
 */
exports.getUserUpcomingSessions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 5 } = req.query;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is requesting their own sessions or has admin privileges
    if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ 
        message: 'You can only view your own upcoming sessions' 
      });
    }
    
    // Get current date
    const now = new Date();
    
    // Find upcoming sessions where user is a participant
    const sessions = await LiveStudySession.find({
      'participants.userId': userId,
      scheduledStartTime: { $gte: now },
      status: { $in: ['scheduled', 'live'] }
    })
      .populate('host', 'name avatar')
      .populate('courseId', 'title')
      .populate('studyGroupId', 'name')
      .sort({ scheduledStartTime: 1 })
      .limit(parseInt(limit));
    
    return res.status(200).json(sessions);
  } catch (error) {
    console.error('Error getting user upcoming sessions:', error);
    return res.status(500).json({ 
      message: error.message || 'Failed to get user upcoming sessions' 
    });
  }
};
