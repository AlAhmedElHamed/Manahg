const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the schema for early access applications
const EarlyAccessApplicationSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  company: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    default: ''
  },
  useCase: {
    type: String,
    required: true
  },
  industry: {
    type: String,
    default: ''
  },
  teamSize: {
    type: String,
    default: ''
  },
  expectedUsage: {
    type: String,
    default: ''
  },
  hearAbout: {
    type: String,
    default: ''
  },
  interestedFeatures: {
    type: [String],
    default: []
  },
  problems: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  invitationCode: {
    type: Schema.Types.ObjectId,
    ref: 'InvitationCode',
    default: null
  },
  rejectionReason: {
    type: String,
    default: ''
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

// Update the updatedAt field on save
EarlyAccessApplicationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create a model from the schema
const EarlyAccessApplication = mongoose.model('EarlyAccessApplication', EarlyAccessApplicationSchema);

module.exports = EarlyAccessApplication;
