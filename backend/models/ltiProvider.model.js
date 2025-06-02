/**
 * LTI Provider Model
 * Stores LTI provider configurations and deployments
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * LTI Deployment Schema
 * Represents a single LTI deployment for a platform
 */
const LtiDeploymentSchema = new Schema({
  // Deployment ID provided by the platform
  deploymentId: {
    type: String,
    required: true
  },
  
  // Platform name (e.g., "Canvas", "Moodle")
  platformName: {
    type: String,
    required: true
  },
  
  // Status of the deployment
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'pending'
  },
  
  // Custom properties for this deployment
  customProperties: {
    type: Map,
    of: String,
    default: {}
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
}, { _id: true });

/**
 * LTI Provider Schema
 * Stores LTI provider configurations
 */
const LtiProviderSchema = new Schema({
  // School that owns this LTI provider
  school: {
    type: Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  
  // Client ID for LTI 1.3
  clientId: {
    type: String,
    required: true,
    unique: true
  },
  
  // Issuer for LTI 1.3
  issuer: {
    type: String,
    required: true,
    default: 'https://coursefunnels.com'
  },
  
  // Public key in PEM format
  publicKey: {
    type: String,
    required: true
  },
  
  // Private key in PEM format (encrypted)
  privateKey: {
    type: String,
    required: true
  },
  
  // Key ID
  keyId: {
    type: String,
    required: true
  },
  
  // JWK Set URL
  jwksUrl: {
    type: String,
    required: true
  },
  
  // Auth token URL
  authTokenUrl: {
    type: String,
    required: true
  },
  
  // OIDC auth URL
  oidcAuthUrl: {
    type: String,
    required: true
  },
  
  // Tool name
  toolName: {
    type: String,
    required: true,
    default: 'CourseFunnels LTI Tool'
  },
  
  // Tool description
  toolDescription: {
    type: String,
    default: 'CourseFunnels LTI integration for course content'
  },
  
  // Tool URL
  toolUrl: {
    type: String,
    required: true
  },
  
  // Redirect URLs
  redirectUris: [{
    type: String
  }],
  
  // LTI deployments
  deployments: [LtiDeploymentSchema],
  
  // Status of the LTI provider
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'pending'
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
}, { timestamps: true });

/**
 * Pre-save hook to update the updatedAt field
 */
LtiProviderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

/**
 * Find deployment by ID
 * @param {String} deploymentId - Deployment ID
 * @returns {Object} - Deployment object
 */
LtiProviderSchema.methods.findDeploymentById = function(deploymentId) {
  return this.deployments.find(deployment => deployment.deploymentId === deploymentId);
};

/**
 * Add deployment
 * @param {Object} deployment - Deployment object
 * @returns {Object} - Updated LTI provider
 */
LtiProviderSchema.methods.addDeployment = function(deployment) {
  // Check if deployment already exists
  const existingDeployment = this.findDeploymentById(deployment.deploymentId);
  
  if (existingDeployment) {
    // Update existing deployment
    Object.assign(existingDeployment, deployment);
    existingDeployment.updatedAt = Date.now();
  } else {
    // Add new deployment
    this.deployments.push(deployment);
  }
  
  return this;
};

/**
 * Remove deployment
 * @param {String} deploymentId - Deployment ID
 * @returns {Object} - Updated LTI provider
 */
LtiProviderSchema.methods.removeDeployment = function(deploymentId) {
  this.deployments = this.deployments.filter(deployment => deployment.deploymentId !== deploymentId);
  return this;
};

/**
 * Get public JWK
 * @returns {Object} - Public key in JWK format
 */
LtiProviderSchema.methods.getPublicJwk = function() {
  const lti = require('../utils/lti');
  return lti.publicKeyToJwk(this.publicKey);
};

/**
 * Get JWKS
 * @returns {Object} - JWKS object
 */
LtiProviderSchema.methods.getJwks = function() {
  return {
    keys: [this.getPublicJwk()]
  };
};

/**
 * Get LTI configuration
 * @returns {Object} - LTI configuration
 */
LtiProviderSchema.methods.getLtiConfiguration = function() {
  return {
    title: this.toolName,
    description: this.toolDescription,
    oidc_initiation_url: `${this.toolUrl}/api/lti/login-initiation`,
    target_link_uri: `${this.toolUrl}/api/lti/launch`,
    scopes: [
      "https://purl.imsglobal.org/spec/lti-ags/scope/lineitem",
      "https://purl.imsglobal.org/spec/lti-ags/scope/lineitem.readonly",
      "https://purl.imsglobal.org/spec/lti-ags/scope/result.readonly",
      "https://purl.imsglobal.org/spec/lti-ags/scope/score",
      "https://purl.imsglobal.org/spec/lti-nrps/scope/contextmembership.readonly"
    ],
    extensions: [
      {
        platform: "canvas.instructure.com",
        settings: {
          platform: "canvas.instructure.com",
          text: this.toolName,
          icon_url: `${this.toolUrl}/assets/icon.png`,
          placements: [
            {
              text: this.toolName,
              enabled: true,
              icon_url: `${this.toolUrl}/assets/icon.png`,
              placement: "link_selection",
              message_type: "LtiDeepLinkingRequest",
              target_link_uri: `${this.toolUrl}/api/lti/deep-linking`
            },
            {
              text: this.toolName,
              enabled: true,
              icon_url: `${this.toolUrl}/assets/icon.png`,
              placement: "assignment_selection",
              message_type: "LtiDeepLinkingRequest",
              target_link_uri: `${this.toolUrl}/api/lti/deep-linking`
            }
          ]
        }
      }
    ],
    public_jwk: this.getPublicJwk(),
    custom_fields: {
      "canvas_user_id": "$Canvas.user.id",
      "canvas_course_id": "$Canvas.course.id",
      "canvas_term_name": "$Canvas.term.name"
    }
  };
};

// Create and export the model
const LtiProvider = mongoose.model('LtiProvider', LtiProviderSchema);
module.exports = LtiProvider;
