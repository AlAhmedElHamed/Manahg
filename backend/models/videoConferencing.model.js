const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

/**
 * Schema for video conferencing integrations
 */
const videoConferencingSchema = new Schema({
  // User who owns this integration
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Organization this integration belongs to (if applicable)
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // Provider name
  provider: {
    type: String,
    enum: ['zoom', 'google_meet', 'microsoft_teams', 'jitsi', 'bigbluebutton', 'custom'],
    required: true
  },
  
  // Display name for this integration
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Integration status
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'pending'
  },
  
  // Authentication details
  auth: {
    // OAuth tokens
    accessToken: {
      type: String,
      select: false // Don't return in queries by default
    },
    refreshToken: {
      type: String,
      select: false
    },
    tokenExpiry: Date,
    
    // API keys
    apiKey: {
      type: String,
      select: false
    },
    apiSecret: {
      type: String,
      select: false
    },
    
    // OAuth connection details
    authType: {
      type: String,
      enum: ['oauth', 'api_key', 'jwt', 'custom'],
      default: 'oauth'
    },
    
    // JWT token for some providers
    jwtToken: {
      type: String,
      select: false
    }
  },
  
  // Provider-specific settings
  settings: {
    // Zoom settings
    zoomAccountId: String,
    zoomUserId: String,
    
    // Google Meet settings
    googleCalendarId: String,
    
    // Microsoft Teams settings
    teamsChannelId: String,
    
    // Jitsi settings
    jitsiDomain: String,
    
    // BigBlueButton settings
    bbbServerUrl: String,
    
    // Custom provider settings
    customApiUrl: String,
    
    // General settings
    defaultMeetingDuration: {
      type: Number,
      default: 60
    },
    defaultPassword: {
      type: Boolean,
      default: true
    },
    defaultWaitingRoom: {
      type: Boolean,
      default: true
    },
    recordMeetings: {
      type: Boolean,
      default: false
    },
    autoGenerateRooms: {
      type: Boolean,
      default: false
    }
  },
  
  // Default meeting templates
  meetingTemplates: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    settings: {
      type: Map,
      of: Schema.Types.Mixed
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Usage statistics
  stats: {
    totalMeetings: {
      type: Number,
      default: 0
    },
    totalParticipants: {
      type: Number,
      default: 0
    },
    totalDuration: {
      type: Number,
      default: 0
    },
    lastMeeting: Date
  },
  
  // Error log
  errorLog: [{
    date: {
      type: Date,
      default: Date.now
    },
    message: String,
    code: String,
    details: Schema.Types.Mixed
  }],
  
  // Last successful connection
  lastSuccessfulConnection: Date,
  
  // Creation and update timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Schema for video conferencing meetings
 */
const meetingSchema = new Schema({
  // Integration that created this meeting
  integration: {
    type: Schema.Types.ObjectId,
    ref: 'VideoConferencing',
    required: true
  },
  
  // User who created this meeting
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Course this meeting is associated with (if applicable)
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  
  // Lesson this meeting is associated with (if applicable)
  lesson: {
    type: Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  
  // Meeting title
  title: {
    type: String,
    required: true,
    trim: true
  },
  
  // Meeting description
  description: {
    type: String,
    trim: true
  },
  
  // Meeting type
  type: {
    type: String,
    enum: ['class', 'office_hours', 'group_study', 'webinar', 'other'],
    default: 'class'
  },
  
  // Meeting status
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  
  // Meeting start time
  startTime: {
    type: Date,
    required: true
  },
  
  // Meeting end time
  endTime: {
    type: Date,
    required: true
  },
  
  // Meeting duration in minutes
  duration: {
    type: Number,
    required: true
  },
  
  // Meeting timezone
  timezone: {
    type: String,
    default: 'UTC'
  },
  
  // Meeting URL
  meetingUrl: {
    type: String,
    required: true
  },
  
  // Meeting ID from the provider
  providerId: {
    type: String,
    required: true
  },
  
  // Meeting password (if applicable)
  password: {
    type: String,
    select: false
  },
  
  // Meeting settings
  settings: {
    type: Map,
    of: Schema.Types.Mixed
  },
  
  // Participants
  participants: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    email: String,
    name: String,
    role: {
      type: String,
      enum: ['host', 'co-host', 'attendee'],
      default: 'attendee'
    },
    joinTime: Date,
    leaveTime: Date,
    duration: Number,
    attended: {
      type: Boolean,
      default: false
    }
  }],
  
  // Recording information
  recordings: [{
    type: {
      type: String,
      enum: ['video', 'audio', 'chat', 'transcript'],
      default: 'video'
    },
    url: String,
    startTime: Date,
    endTime: Date,
    duration: Number,
    size: Number,
    format: String,
    status: {
      type: String,
      enum: ['processing', 'completed', 'error'],
      default: 'processing'
    }
  }],
  
  // Meeting metadata
  metadata: {
    type: Map,
    of: Schema.Types.Mixed
  },
  
  // Creation and update timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hooks to update timestamps
videoConferencingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

meetingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create indexes
videoConferencingSchema.index({ user: 1 });
videoConferencingSchema.index({ organization: 1 });
videoConferencingSchema.index({ provider: 1 });
videoConferencingSchema.index({ status: 1 });

meetingSchema.index({ integration: 1 });
meetingSchema.index({ creator: 1 });
meetingSchema.index({ course: 1 });
meetingSchema.index({ startTime: 1 });
meetingSchema.index({ status: 1 });
meetingSchema.index({ providerId: 1 });

const VideoConferencing = mongoose.model('VideoConferencing', videoConferencingSchema);
const Meeting = mongoose.model('Meeting', meetingSchema);

module.exports = { VideoConferencing, Meeting };
