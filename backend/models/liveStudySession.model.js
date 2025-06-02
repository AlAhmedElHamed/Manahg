const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * LiveStudySession Model
 * 
 * Represents live virtual study sessions for courses
 */
const LiveStudySessionSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  studyGroupId: {
    type: Schema.Types.ObjectId,
    ref: 'StudyGroup'
  },
  host: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coHosts: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  scheduledStartTime: {
    type: Date,
    required: true
  },
  scheduledEndTime: {
    type: Date,
    required: true
  },
  actualStartTime: {
    type: Date
  },
  actualEndTime: {
    type: Date
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  maxParticipants: {
    type: Number,
    default: 50
  },
  participants: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date
    },
    leftAt: {
      type: Date
    },
    role: {
      type: String,
      enum: ['host', 'co-host', 'participant'],
      default: 'participant'
    }
  }],
  isRecorded: {
    type: Boolean,
    default: false
  },
  recordingUrl: {
    type: String
  },
  meetingType: {
    type: String,
    enum: ['video', 'audio', 'screen-sharing', 'whiteboard'],
    default: 'video'
  },
  meetingUrl: {
    type: String
  },
  meetingId: {
    type: String
  },
  meetingPassword: {
    type: String
  },
  meetingProvider: {
    type: String,
    enum: ['zoom', 'google-meet', 'microsoft-teams', 'jitsi', 'internal'],
    default: 'internal'
  },
  features: {
    chat: {
      type: Boolean,
      default: true
    },
    screenSharing: {
      type: Boolean,
      default: true
    },
    whiteboard: {
      type: Boolean,
      default: true
    },
    polling: {
      type: Boolean,
      default: false
    },
    breakoutRooms: {
      type: Boolean,
      default: false
    },
    handRaising: {
      type: Boolean,
      default: true
    },
    recording: {
      type: Boolean,
      default: false
    }
  },
  resources: [{
    title: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['document', 'link', 'video', 'image', 'other'],
      default: 'document'
    },
    url: {
      type: String
    },
    fileDetails: {
      originalname: String,
      filename: String,
      mimetype: String,
      size: Number,
      path: String
    }
  }],
  agenda: [{
    title: {
      type: String,
      required: true
    },
    duration: {
      type: Number,  // in minutes
      default: 15
    },
    description: {
      type: String
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  requiresRegistration: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Virtual for participant count
LiveStudySessionSchema.virtual('participantCount').get(function() {
  return this.participants.length;
});

// Pre-save middleware to update timestamps
LiveStudySessionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create model
const LiveStudySession = mongoose.model('LiveStudySession', LiveStudySessionSchema);

module.exports = LiveStudySession;
