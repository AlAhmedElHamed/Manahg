/**
 * LTI Provider Utilities
 * Implements Learning Tools Interoperability (LTI) 1.3 provider functionality
 */

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const jwk = require('jwk-to-pem');
const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');

/**
 * Generate a new LTI key pair
 * @returns {Object} - Public and private keys
 */
exports.generateKeyPair = () => {
  // Generate RSA key pair
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });
  
  return {
    publicKey,
    privateKey
  };
};

/**
 * Convert public key to JWK format
 * @param {String} publicKey - Public key in PEM format
 * @returns {Object} - JWK formatted key
 */
exports.publicKeyToJwk = (publicKey) => {
  // Parse the public key
  const key = crypto.createPublicKey(publicKey);
  
  // Export as JWK
  const jwk = key.export({ format: 'jwk' });
  
  // Add required fields for LTI
  jwk.kid = crypto.createHash('sha256').update(publicKey).digest('hex');
  jwk.alg = 'RS256';
  jwk.use = 'sig';
  
  return jwk;
};

/**
 * Validate LTI 1.3 launch request
 * @param {Object} req - Express request object
 * @param {Object} options - Validation options
 * @returns {Object} - Validation result
 */
exports.validateLaunchRequest = async (req, options = {}) => {
  try {
    const { 
      state, 
      id_token, 
      platformPublicKey,
      clientId,
      deploymentId
    } = req.body;
    
    // Validate required parameters
    if (!state || !id_token) {
      return {
        valid: false,
        error: 'Missing required parameters'
      };
    }
    
    // Verify state parameter (anti-CSRF)
    if (req.session && req.session.lti_state !== state) {
      return {
        valid: false,
        error: 'Invalid state parameter'
      };
    }
    
    // Verify JWT signature
    let decodedToken;
    
    try {
      // Convert JWK to PEM if needed
      const publicKeyPem = typeof platformPublicKey === 'object' 
        ? jwk.jwk2pem(platformPublicKey) 
        : platformPublicKey;
      
      // Verify token
      decodedToken = jwt.verify(id_token, publicKeyPem, {
        algorithms: ['RS256']
      });
    } catch (error) {
      return {
        valid: false,
        error: `JWT verification failed: ${error.message}`
      };
    }
    
    // Validate token claims
    if (decodedToken.iss !== options.platformIssuer) {
      return {
        valid: false,
        error: 'Invalid issuer'
      };
    }
    
    if (decodedToken.aud !== clientId) {
      return {
        valid: false,
        error: 'Invalid audience'
      };
    }
    
    if (decodedToken.deployment_id !== deploymentId) {
      return {
        valid: false,
        error: 'Invalid deployment ID'
      };
    }
    
    // Validate token expiration
    const now = Math.floor(Date.now() / 1000);
    
    if (decodedToken.exp < now) {
      return {
        valid: false,
        error: 'Token expired'
      };
    }
    
    // Validate nonce (if provided)
    if (options.validateNonce && decodedToken.nonce) {
      // Implement nonce validation logic here
    }
    
    return {
      valid: true,
      token: decodedToken
    };
  } catch (error) {
    logger.logError(error, null, {
      operation: 'validateLaunchRequest'
    });
    
    return {
      valid: false,
      error: `Validation failed: ${error.message}`
    };
  }
};

/**
 * Generate LTI launch parameters
 * @param {Object} options - Launch options
 * @returns {Object} - Launch parameters
 */
exports.generateLaunchParameters = (options = {}) => {
  const { 
    clientId, 
    deploymentId, 
    targetLinkUri, 
    loginHint = '',
    ltiMessageHint = '',
    platformIssuer,
    platformAuthEndpoint
  } = options;
  
  // Generate state parameter
  const state = uuidv4();
  
  // Generate nonce
  const nonce = uuidv4();
  
  // Construct launch parameters
  const params = {
    iss: clientId,
    login_hint: loginHint,
    target_link_uri: targetLinkUri,
    client_id: clientId,
    deployment_id: deploymentId,
    lti_message_hint: ltiMessageHint,
    state,
    nonce,
    prompt: 'none',
    response_type: 'id_token',
    response_mode: 'form_post',
    scope: 'openid'
  };
  
  return {
    url: platformAuthEndpoint,
    params,
    state,
    nonce
  };
};

/**
 * Send grade back to LMS
 * @param {Object} options - Grade passback options
 * @returns {Object} - Passback result
 */
exports.sendGradePassback = async (options = {}) => {
  try {
    const { 
      score, 
      userId, 
      lineItemUrl, 
      accessToken,
      scoreMaximum = 100,
      comment = '',
      activityProgress = 'Completed',
      gradingProgress = 'FullyGraded'
    } = options;
    
    // Validate required parameters
    if (score === undefined || !userId || !lineItemUrl || !accessToken) {
      throw new Error('Missing required parameters');
    }
    
    // Validate score
    if (score < 0 || score > scoreMaximum) {
      throw new Error(`Score must be between 0 and ${scoreMaximum}`);
    }
    
    // Create score object
    const scoreObj = {
      userId,
      scoreGiven: score,
      scoreMaximum,
      comment,
      timestamp: new Date().toISOString(),
      activityProgress,
      gradingProgress
    };
    
    // Send score to LMS
    const response = await axios.post(`${lineItemUrl}/scores`, scoreObj, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/vnd.ims.lis.v1.score+json'
      }
    });
    
    return {
      success: response.status >= 200 && response.status < 300,
      status: response.status,
      data: response.data
    };
  } catch (error) {
    logger.logError(error, null, {
      operation: 'sendGradePassback'
    });
    
    return {
      success: false,
      error: error.message,
      details: error.response ? error.response.data : null
    };
  }
};

/**
 * Fetch platform public key
 * @param {String} jwksUrl - JWKS URL
 * @param {String} kid - Key ID
 * @returns {Object} - Public key in JWK format
 */
exports.fetchPlatformPublicKey = async (jwksUrl, kid) => {
  try {
    // Fetch JWKS from platform
    const response = await axios.get(jwksUrl);
    
    if (!response.data || !response.data.keys) {
      throw new Error('Invalid JWKS response');
    }
    
    // Find key by ID
    const key = response.data.keys.find(k => k.kid === kid);
    
    if (!key) {
      throw new Error(`Key with ID ${kid} not found`);
    }
    
    return key;
  } catch (error) {
    logger.logError(error, null, {
      operation: 'fetchPlatformPublicKey',
      jwksUrl,
      kid
    });
    
    throw error;
  }
};

/**
 * Get LTI content item
 * @param {Object} options - Content item options
 * @returns {Object} - LTI content item
 */
exports.getLtiContentItem = (options = {}) => {
  const { 
    url, 
    title, 
    text = '', 
    icon = '', 
    thumbnail = '',
    custom = {}
  } = options;
  
  // Create content item
  const contentItem = {
    '@context': 'http://purl.imsglobal.org/ctx/lti/v1/ContentItem',
    '@graph': [
      {
        '@type': 'LtiLinkItem',
        '@id': uuidv4(),
        url,
        title,
        text,
        mediaType: 'application/vnd.ims.lti.v1.ltilink',
        placementAdvice: {
          displayWidth: 800,
          displayHeight: 600,
          presentationDocumentTarget: 'iframe'
        }
      }
    ]
  };
  
  // Add icon if provided
  if (icon) {
    contentItem['@graph'][0].icon = {
      '@id': icon,
      width: 50,
      height: 50
    };
  }
  
  // Add thumbnail if provided
  if (thumbnail) {
    contentItem['@graph'][0].thumbnail = {
      '@id': thumbnail,
      width: 128,
      height: 128
    };
  }
  
  // Add custom parameters
  if (Object.keys(custom).length > 0) {
    contentItem['@graph'][0].custom = custom;
  }
  
  return contentItem;
};

/**
 * Get LTI deep linking response
 * @param {Object} options - Deep linking options
 * @returns {Object} - Deep linking response
 */
exports.getLtiDeepLinkingResponse = (options = {}) => {
  const { 
    contentItems, 
    deploymentId, 
    data = '', 
    privateKey,
    clientId,
    platformIssuer
  } = options;
  
  // Validate required parameters
  if (!contentItems || !deploymentId || !privateKey || !clientId || !platformIssuer) {
    throw new Error('Missing required parameters');
  }
  
  // Create JWT payload
  const payload = {
    iss: clientId,
    aud: platformIssuer,
    exp: Math.floor(Date.now() / 1000) + 3600,
    iat: Math.floor(Date.now() / 1000),
    nonce: uuidv4(),
    'https://purl.imsglobal.org/spec/lti/claim/message_type': 'LtiDeepLinkingResponse',
    'https://purl.imsglobal.org/spec/lti/claim/version': '1.3.0',
    'https://purl.imsglobal.org/spec/lti/claim/deployment_id': deploymentId,
    'https://purl.imsglobal.org/spec/lti-dl/claim/content_items': contentItems,
    'https://purl.imsglobal.org/spec/lti-dl/claim/data': data
  };
  
  // Sign JWT
  const token = jwt.sign(payload, privateKey, { algorithm: 'RS256' });
  
  return {
    id_token: token
  };
};

/**
 * Get LTI resource link
 * @param {Object} options - Resource link options
 * @returns {Object} - LTI resource link
 */
exports.getLtiResourceLink = (options = {}) => {
  const { 
    url, 
    title, 
    custom = {}
  } = options;
  
  // Create resource link
  const resourceLink = {
    id: uuidv4(),
    title,
    url
  };
  
  // Add custom parameters
  if (Object.keys(custom).length > 0) {
    resourceLink.custom = custom;
  }
  
  return resourceLink;
};

// Export all utility functions
module.exports = exports;
