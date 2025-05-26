const mongoose = require('mongoose');
const crypto = require('crypto');
const { ROLES } = require('./user.model');

const invitationSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: Object.values(ROLES),
    default: ROLES.STUDENT
  },
  message: {
    type: String,
    trim: true
  },
  token: {
    type: String,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'expired'],
    default: 'pending'
  },
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Generate invitation token
invitationSchema.statics.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

// Check if invitation is expired
invitationSchema.methods.isExpired = function() {
  return Date.now() > this.expiresAt;
};

// Set invitation as expired
invitationSchema.methods.setExpired = function() {
  this.status = 'expired';
  this.updatedAt = Date.now();
  return this.save();
};

// Set invitation as accepted
invitationSchema.methods.setAccepted = function() {
  this.status = 'accepted';
  this.updatedAt = Date.now();
  return this.save();
};

module.exports = mongoose.model('Invitation', invitationSchema);
