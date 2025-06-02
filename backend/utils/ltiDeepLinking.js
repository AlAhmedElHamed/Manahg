/**
 * LTI Deep Linking utilities
 * Provides functions for handling LTI deep linking requests and responses
 */

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const logger = require('./logger');
const { fetchPlatformPublicKey } = require('./lti');

/**
 * Generate a deep linking response JWT
 * @param {Object} deepLinkingRequest - The deep linking request data
 * @param {Object} contentItems - The content items to include in the response
 * @param {Object} ltiProvider - The LTI provider object
 * @returns {String} - The JWT token for the deep linking response
 */
const generateDeepLinkingResponse = async (deepLinkingRequest, contentItems, ltiProvider) => {
  try {
    // Extract necessary data from the deep linking request
    const {
      iss: aud, // For responses, we swap iss and aud
      aud: iss,
      deployment_id,
      deep_linking_settings
    } = deepLinkingRequest;

    // Validate that we have the required data
    if (!deep_linking_settings) {
      throw new Error('Deep linking settings not found in request');
    }

    // Create the response JWT payload
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iss, // The tool's client ID
      aud, // The platform's issuer
      iat: now,
      exp: now + 3600, // Token expires in 1 hour
      nonce: crypto.randomBytes(16).toString('hex'),
      'https://purl.imsglobal.org/spec/lti/claim/message_type': 'LtiDeepLinkingResponse',
      'https://purl.imsglobal.org/spec/lti/claim/version': '1.3.0',
      'https://purl.imsglobal.org/spec/lti/claim/deployment_id': deployment_id,
      'https://purl.imsglobal.org/spec/lti-dl/claim/content_items': contentItems,
      'https://purl.imsglobal.org/spec/lti-dl/claim/data': deep_linking_settings.data || '',
    };

    // Add optional claims if provided in the settings
    if (deep_linking_settings.deep_link_return_url) {
      payload['https://purl.imsglobal.org/spec/lti-dl/claim/deep_link_return_url'] = 
        deep_linking_settings.deep_link_return_url;
    }

    if (deep_linking_settings.msg) {
      payload['https://purl.imsglobal.org/spec/lti-dl/claim/msg'] = 
        deep_linking_settings.msg;
    }

    if (deep_linking_settings.log) {
      payload['https://purl.imsglobal.org/spec/lti-dl/claim/log'] = 
        deep_linking_settings.log;
    }

    // Sign the JWT with the private key
    const privateKey = ltiProvider.privateKey;
    
    const token = jwt.sign(payload, privateKey, { 
      algorithm: 'RS256',
      keyid: ltiProvider.kid
    });

    return token;
  } catch (error) {
    logger.error('Error generating deep linking response', {
      error: error.message,
      stack: error.stack,
      module: 'ltiDeepLinking',
      function: 'generateDeepLinkingResponse'
    });
    throw error;
  }
};

/**
 * Create a content item for deep linking
 * @param {String} type - The type of content item (ltiResourceLink, link, file, html, image)
 * @param {Object} data - The content item data
 * @returns {Object} - The content item object
 */
const createContentItem = (type, data) => {
  // Base content item
  const contentItem = {
    type: `https://purl.imsglobal.org/spec/lti/claim/resource_link`,
    title: data.title,
  };

  // Add optional properties
  if (data.text) {
    contentItem.text = data.text;
  }

  if (data.icon) {
    contentItem.icon = {
      url: data.icon,
      width: data.iconWidth || 50,
      height: data.iconHeight || 50
    };
  }

  if (data.thumbnail) {
    contentItem.thumbnail = {
      url: data.thumbnail,
      width: data.thumbnailWidth || 100,
      height: data.thumbnailHeight || 100
    };
  }

  // Add type-specific properties
  switch (type) {
    case 'ltiResourceLink':
      contentItem.url = data.url;
      
      if (data.custom) {
        contentItem.custom = data.custom;
      }
      
      if (data.lineItem) {
        contentItem.lineItem = data.lineItem;
      }
      
      if (data.available) {
        contentItem.available = {
          startDateTime: data.available.startDateTime,
          endDateTime: data.available.endDateTime
        };
      }
      
      if (data.submission) {
        contentItem.submission = {
          endDateTime: data.submission.endDateTime
        };
      }
      break;
      
    case 'link':
      contentItem.type = 'link';
      contentItem.url = data.url;
      contentItem.embed = data.embed || false;
      break;
      
    case 'file':
      contentItem.type = 'file';
      contentItem.url = data.url;
      contentItem.expiresAt = data.expiresAt;
      break;
      
    case 'html':
      contentItem.type = 'html';
      contentItem.html = data.html;
      break;
      
    case 'image':
      contentItem.type = 'image';
      contentItem.url = data.url;
      contentItem.width = data.width;
      contentItem.height = data.height;
      break;
      
    default:
      throw new Error(`Invalid content item type: ${type}`);
  }

  return contentItem;
};

/**
 * Process and validate a deep linking request
 * @param {Object} request - The deep linking request
 * @param {Object} ltiProvider - The LTI provider object
 * @returns {Object} - The validated deep linking request data
 */
const validateDeepLinkingRequest = async (request, ltiProvider) => {
  try {
    // Validate JWT token
    const token = request.body.id_token;
    if (!token) {
      throw new Error('Missing id_token in deep linking request');
    }

    // Get the platform's public key
    const decoded = jwt.decode(token, { complete: true });
    if (!decoded) {
      throw new Error('Invalid JWT token format');
    }

    const { iss, aud } = decoded.payload;
    
    // Fetch the platform's public key
    const publicKey = await fetchPlatformPublicKey(iss, decoded.header.kid, ltiProvider);
    
    // Verify the token
    const verifiedToken = jwt.verify(token, publicKey, {
      algorithms: ['RS256'],
      audience: ltiProvider.clientId
    });

    // Validate message type
    if (verifiedToken['https://purl.imsglobal.org/spec/lti/claim/message_type'] !== 'LtiDeepLinkingRequest') {
      throw new Error('Invalid message type for deep linking request');
    }

    // Validate LTI version
    if (verifiedToken['https://purl.imsglobal.org/spec/lti/claim/version'] !== '1.3.0') {
      throw new Error('Unsupported LTI version');
    }

    // Validate deployment ID
    const deploymentId = verifiedToken['https://purl.imsglobal.org/spec/lti/claim/deployment_id'];
    const isValidDeployment = ltiProvider.deployments.some(d => d.deploymentId === deploymentId);
    
    if (!isValidDeployment) {
      throw new Error(`Invalid deployment ID: ${deploymentId}`);
    }

    return verifiedToken;
  } catch (error) {
    logger.error('Error validating deep linking request', {
      error: error.message,
      stack: error.stack,
      module: 'ltiDeepLinking',
      function: 'validateDeepLinkingRequest'
    });
    throw error;
  }
};

module.exports = {
  generateDeepLinkingResponse,
  createContentItem,
  validateDeepLinkingRequest
};
