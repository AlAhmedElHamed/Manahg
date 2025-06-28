const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the schema for feature flags
const FeatureFlagSchema = new Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  value: {
    type: Boolean,
    default: false
  },
  description: {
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
FeatureFlagSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get a feature flag value
FeatureFlagSchema.statics.isEnabled = async function(key) {
  const flag = await this.findOne({ key });
  return flag ? flag.value : false;
};

// Static method to set a feature flag value
FeatureFlagSchema.statics.setFlag = async function(key, value, description = '') {
  const flag = await this.findOne({ key });
  
  if (flag) {
    flag.value = value;
    if (description) {
      flag.description = description;
    }
    return flag.save();
  }
  
  return this.create({
    key,
    value,
    description
  });
};

// Create a model from the schema
const FeatureFlag = mongoose.model('FeatureFlag', FeatureFlagSchema);

// Create the earlyAccessMode flag if it doesn't exist
FeatureFlag.findOne({ key: 'earlyAccessMode' })
  .then(flag => {
    if (!flag) {
      return FeatureFlag.create({
        key: 'earlyAccessMode',
        value: false,
        description: 'When enabled, registration requires an invitation code'
      });
    }
  })
  .catch(err => console.error('Error initializing feature flags:', err));

module.exports = FeatureFlag;
