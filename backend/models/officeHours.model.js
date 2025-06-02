const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Office Hours Schedule Schema
 * Represents instructor availability for office hours
 */
const OfficeHoursScheduleSchema = new Schema({
  instructorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course'
  },
  location: {
    type: {
      type: String,
      enum: ['virtual', 'physical', 'hybrid'],
      default: 'virtual'
    },
    details: {
      type: String,
      trim: true
    },
    meetingLink: {
      type: String,
      trim: true
    },
    meetingId: {
      type: String,
      trim: true
    },
    meetingPassword: {
      type: String,
      trim: true
    }
  },
  recurrence: {
    type: {
      type: String,
      enum: ['one-time', 'weekly', 'biweekly', 'monthly'],
      default: 'weekly'
    },
    daysOfWeek: [{
      type: Number,
      min: 0,
      max: 6
    }],
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    timeZone: {
      type: String,
      default: 'UTC'
    }
  },
  sessionDuration: {
    type: Number, // in minutes
    default: 30
  },
  bufferTime: {
    type: Number, // in minutes
    default: 0
  },
  maxParticipants: {
    type: Number,
    default: 1
  },
  isGroupSession: {
    type: Boolean,
    default: false
  },
  isActive: {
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
}, { timestamps: true });

/**
 * Office Hours Session Schema
 * Represents a specific office hours session
 */
const OfficeHoursSessionSchema = new Schema({
  scheduleId: {
    type: Schema.Types.ObjectId,
    ref: 'OfficeHoursSchedule',
    required: true
  },
  instructorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },
  isCancelled: {
    type: Boolean,
    default: false
  },
  cancellationReason: {
    type: String
  },
  cancelledBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelledAt: {
    type: Date
  },
  notes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

/**
 * Session Booking Schema
 * Represents a student booking for an office hours session
 */
const SessionBookingSchema = new Schema({
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'OfficeHoursSession',
    required: true
  },
  studentId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topic: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'pending'
  },
  isCancelled: {
    type: Boolean,
    default: false
  },
  cancellationReason: {
    type: String
  },
  cancelledAt: {
    type: Date
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  reminderSentAt: {
    type: Date
  },
  feedbackProvided: {
    type: Boolean,
    default: false
  },
  feedbackProvidedAt: {
    type: Date
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: {
      type: String
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Indexes for faster queries
OfficeHoursScheduleSchema.index({ instructorId: 1 });
OfficeHoursScheduleSchema.index({ courseId: 1 });
OfficeHoursScheduleSchema.index({ 'recurrence.startDate': 1 });
OfficeHoursScheduleSchema.index({ isActive: 1 });

OfficeHoursSessionSchema.index({ scheduleId: 1 });
OfficeHoursSessionSchema.index({ instructorId: 1 });
OfficeHoursSessionSchema.index({ startTime: 1 });
OfficeHoursSessionSchema.index({ status: 1 });

SessionBookingSchema.index({ sessionId: 1 });
SessionBookingSchema.index({ studentId: 1 });
SessionBookingSchema.index({ status: 1 });

const OfficeHoursSchedule = mongoose.model('OfficeHoursSchedule', OfficeHoursScheduleSchema);
const OfficeHoursSession = mongoose.model('OfficeHoursSession', OfficeHoursSessionSchema);
const SessionBooking = mongoose.model('SessionBooking', SessionBookingSchema);

module.exports = {
  OfficeHoursSchedule,
  OfficeHoursSession,
  SessionBooking
};
