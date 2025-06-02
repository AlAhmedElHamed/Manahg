/**
 * Teacher Invitation Model
 * Handles invitations for teachers to join schools
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

/**
 * Teacher Invitation Schema
 */
const teacherInvitationSchema = new Schema({
  school: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  invitedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['teacher', 'lead_teacher', 'department_head', 'curriculum_developer'],
    default: 'teacher'
  },
  token: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'expired'],
    default: 'pending'
  },
  permissions: [{
    type: String
  }],
  message: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '7d' // Automatically delete after 7 days
  },
  expiresAt: {
    type: Date,
    required: true
  },
  acceptedAt: {
    type: Date
  },
  declinedAt: {
    type: Date
  }
});

/**
 * Generate a unique invitation token
 * @returns {String} - Invitation token
 */
teacherInvitationSchema.statics.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Check if invitation has expired
 * @returns {Boolean} - Whether the invitation has expired
 */
teacherInvitationSchema.methods.hasExpired = function() {
  return new Date() > this.expiresAt;
};

/**
 * Accept invitation
 * @param {String} userId - ID of the user accepting the invitation
 * @returns {Promise} - Promise resolving to the updated invitation
 */
teacherInvitationSchema.methods.accept = function(userId) {
  this.status = 'accepted';
  this.acceptedAt = new Date();
  return this.save();
};

/**
 * Decline invitation
 * @returns {Promise} - Promise resolving to the updated invitation
 */
teacherInvitationSchema.methods.decline = function() {
  this.status = 'declined';
  this.declinedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('TeacherInvitation', teacherInvitationSchema);
