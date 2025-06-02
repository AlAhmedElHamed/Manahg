const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Proctoring Event Schema
 * 
 * Stores information about events that occur during a proctoring session
 */
const proctoringEventSchema = new Schema({
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'ProctoringSession',
    required: true
  },
  eventType: {
    type: String,
    enum: [
      'face_not_detected',
      'multiple_faces_detected',
      'looking_away',
      'speaking',
      'object_detected',
      'tab_change',
      'window_blur',
      'fullscreen_exit',
      'screen_sharing_stopped',
      'browser_resize',
      'keyboard_activity',
      'copy_paste_detected',
      'right_click',
      'print_attempt',
      'network_change',
      'webcam_disabled',
      'microphone_disabled',
      'browser_console_opened',
      'suspicious_movement',
      'ai_flagged',
      'custom'
    ],
    required: true
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  details: {
    type: Schema.Types.Mixed
  },
  severity: {
    type: String,
    enum: ['info', 'warning', 'high'],
    default: 'info'
  },
  screenshot: {
    type: String // URL to screenshot if captured
  },
  webcamSnapshot: {
    type: String // URL to webcam snapshot if captured
  },
  aiConfidence: {
    type: Number, // AI confidence score for the event (0-1)
    min: 0,
    max: 1
  },
  reviewed: {
    type: Boolean,
    default: false
  },
  reviewedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  reviewNotes: String
}, {
  timestamps: true
});

// Create indexes for faster queries
proctoringEventSchema.index({ sessionId: 1, timestamp: 1 });
proctoringEventSchema.index({ eventType: 1 });
proctoringEventSchema.index({ severity: 1 });

const ProctoringEvent = mongoose.model('ProctoringEvent', proctoringEventSchema);

module.exports = ProctoringEvent;
