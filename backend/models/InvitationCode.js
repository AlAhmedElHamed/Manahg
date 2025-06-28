const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const crypto = require('crypto');

// Define the schema for invitation codes
const InvitationCodeSchema = new Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    default: () => crypto.randomBytes(4).toString('hex').toUpperCase() // Generate a random 8-character code
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    default: () => {
      const date = new Date();
      date.setDate(date.getDate() + 14); // Default expiration is 14 days
      return date;
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  usedAt: {
    type: Date,
    default: null
  },
  application: {
    type: Schema.Types.ObjectId,
    ref: 'EarlyAccessApplication',
    required: true
  }
});

// Method to check if the code is expired
InvitationCodeSchema.methods.isExpired = function() {
  return Date.now() > this.expiresAt;
};

// Method to mark code as used
InvitationCodeSchema.methods.markAsUsed = function() {
  this.isUsed = true;
  this.usedAt = Date.now();
  return this.save();
};

// Static method to generate a new code
InvitationCodeSchema.statics.generateCode = function() {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

// Static method to verify a code
InvitationCodeSchema.statics.verifyCode = async function(code) {
  const invitationCode = await this.findOne({ code });
  
  if (!invitationCode) {
    return { valid: false, message: 'Invalid invitation code' };
  }
  
  if (invitationCode.isUsed) {
    return { valid: false, message: 'This invitation code has already been used' };
  }
  
  if (invitationCode.isExpired()) {
    return { valid: false, message: 'This invitation code has expired' };
  }
  
  return { valid: true, invitationCode };
};

// Create a model from the schema
const InvitationCode = mongoose.model('InvitationCode', InvitationCodeSchema);

module.exports = InvitationCode;
