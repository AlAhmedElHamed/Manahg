/**
 * LTI Grade Passback utilities
 * Provides functions for sending grade information back to LMS platforms
 * using the Assignment and Grade Services (AGS) in LTI 1.3
 */

const axios = require('axios');
const jwt = require('jsonwebtoken');
const logger = require('./logger');

/**
 * Create or update a line item in the LMS
 * @param {Object} ltiData - The LTI data containing platform and client information
 * @param {Object} lineItem - The line item to create or update
 * @returns {Object} - The created or updated line item
 */
const createUpdateLineItem = async (ltiData, lineItem) => {
  try {
    const { 
      lineItemsEndpoint, 
      lineItemUrl, 
      accessToken, 
      courseId 
    } = ltiData;
    
    // If lineItemUrl is provided, update existing line item
    // Otherwise create a new one
    const url = lineItemUrl || lineItemsEndpoint;
    const method = lineItemUrl ? 'PUT' : 'POST';
    
    // Set required properties for the line item
    const lineItemData = {
      scoreMaximum: lineItem.scoreMaximum || 100,
      label: lineItem.label,
      resourceId: lineItem.resourceId,
      tag: lineItem.tag || 'coursefunnels',
      resourceLinkId: lineItem.resourceLinkId,
    };

    // Add endpoint scope for course if not updating existing line item
    if (!lineItemUrl && courseId) {
      lineItemData.courseId = courseId;
    }

    // Send request to create or update line item
    const response = await axios({
      method,
      url,
      headers: {
        'Content-Type': 'application/vnd.ims.lis.v2.lineitem+json',
        Authorization: `Bearer ${accessToken}`
      },
      data: lineItemData
    });

    logger.info('Line item created or updated successfully', {
      module: 'ltiGradePassback',
      function: 'createUpdateLineItem',
      lineItemId: response.data.id
    });

    return response.data;
  } catch (error) {
    logger.error('Error creating or updating line item', {
      error: error.message,
      stack: error.stack,
      module: 'ltiGradePassback',
      function: 'createUpdateLineItem'
    });
    throw error;
  }
};

/**
 * Get line items for a specific resource
 * @param {Object} ltiData - The LTI data containing platform and client information
 * @param {String} resourceId - The resource ID to filter line items by
 * @returns {Array} - The line items for the resource
 */
const getLineItemsForResource = async (ltiData, resourceId) => {
  try {
    const { lineItemsEndpoint, accessToken } = ltiData;
    
    // Add query parameters to filter by resource ID
    const url = new URL(lineItemsEndpoint);
    if (resourceId) {
      url.searchParams.append('resource_id', resourceId);
    }

    // Send request to get line items
    const response = await axios({
      method: 'GET',
      url: url.toString(),
      headers: {
        Accept: 'application/vnd.ims.lis.v2.lineitemcontainer+json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    logger.info('Retrieved line items successfully', {
      module: 'ltiGradePassback',
      function: 'getLineItemsForResource',
      count: response.data.length
    });

    return response.data;
  } catch (error) {
    logger.error('Error retrieving line items', {
      error: error.message,
      stack: error.stack,
      module: 'ltiGradePassback',
      function: 'getLineItemsForResource'
    });
    throw error;
  }
};

/**
 * Send a score to the LMS for a specific line item
 * @param {Object} ltiData - The LTI data containing platform and client information
 * @param {String} lineItemUrl - The URL of the line item
 * @param {Object} score - The score data to send
 * @returns {Object} - The response from the LMS
 */
const sendScore = async (ltiData, lineItemUrl, score) => {
  try {
    const { accessToken } = ltiData;
    
    // Construct the URL for the score submission
    const scoreUrl = `${lineItemUrl}/scores`;
    
    // Create the score object
    const scoreData = {
      userId: score.userId,
      scoreGiven: score.scoreGiven,
      scoreMaximum: score.scoreMaximum || 100,
      comment: score.comment || '',
      activityProgress: score.activityProgress || 'Completed',
      gradingProgress: score.gradingProgress || 'FullyGraded',
      timestamp: score.timestamp || new Date().toISOString()
    };

    // Send request to submit score
    const response = await axios({
      method: 'POST',
      url: scoreUrl,
      headers: {
        'Content-Type': 'application/vnd.ims.lis.v1.score+json',
        Authorization: `Bearer ${accessToken}`
      },
      data: scoreData
    });

    logger.info('Score sent successfully', {
      module: 'ltiGradePassback',
      function: 'sendScore',
      userId: score.userId,
      scoreGiven: score.scoreGiven,
      scoreMaximum: score.scoreMaximum
    });

    return response.data;
  } catch (error) {
    logger.error('Error sending score', {
      error: error.message,
      stack: error.stack,
      module: 'ltiGradePassback',
      function: 'sendScore'
    });
    throw error;
  }
};

/**
 * Get an access token for the LMS platform
 * @param {Object} ltiProvider - The LTI provider object
 * @param {String} platformAuthUrl - The platform's token endpoint
 * @returns {String} - The access token
 */
const getAccessToken = async (ltiProvider, platformAuthUrl) => {
  try {
    // Create the JWT for client credentials grant
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iss: ltiProvider.clientId,
      sub: ltiProvider.clientId,
      aud: platformAuthUrl,
      iat: now,
      exp: now + 60, // Token expires in 1 minute
      jti: `lti-tool-token-${Date.now()}`
    };

    // Sign the JWT with the private key
    const token = jwt.sign(payload, ltiProvider.privateKey, {
      algorithm: 'RS256',
      keyid: ltiProvider.kid
    });

    // Request an access token using client credentials grant
    const response = await axios({
      method: 'POST',
      url: platformAuthUrl,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: new URLSearchParams({
        grant_type: 'client_credentials',
        client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
        client_assertion: token,
        scope: 'https://purl.imsglobal.org/spec/lti-ags/scope/lineitem https://purl.imsglobal.org/spec/lti-ags/scope/score'
      })
    });

    logger.info('Access token obtained successfully', {
      module: 'ltiGradePassback',
      function: 'getAccessToken'
    });

    return response.data.access_token;
  } catch (error) {
    logger.error('Error getting access token', {
      error: error.message,
      stack: error.stack,
      module: 'ltiGradePassback',
      function: 'getAccessToken'
    });
    throw error;
  }
};

/**
 * Prepare LTI data for grade passback
 * @param {Object} launchData - The LTI launch data
 * @param {Object} ltiProvider - The LTI provider object
 * @returns {Object} - The prepared LTI data
 */
const prepareLtiData = async (launchData, ltiProvider) => {
  try {
    // Extract necessary data from the launch
    const {
      iss: platformIss,
      'https://purl.imsglobal.org/spec/lti-ags/claim/endpoint': agsEndpoint,
      'https://purl.imsglobal.org/spec/lti/claim/context': context,
      'https://purl.imsglobal.org/spec/lti/claim/resource_link': resourceLink,
      sub: userId
    } = launchData;

    // Validate that we have the required data
    if (!agsEndpoint) {
      throw new Error('AGS endpoint not found in launch data');
    }

    // Get the platform's token endpoint
    const platformTokenEndpoint = agsEndpoint.service_provider.oauth_token_url ||
      `${platformIss}/auth/token`;

    // Get an access token
    const accessToken = await getAccessToken(ltiProvider, platformTokenEndpoint);

    // Prepare the LTI data
    return {
      platformIss,
      lineItemsEndpoint: agsEndpoint.lineitem,
      lineItemsServiceUrl: agsEndpoint.service_provider.service_url,
      accessToken,
      courseId: context?.id,
      userId,
      resourceLinkId: resourceLink?.id
    };
  } catch (error) {
    logger.error('Error preparing LTI data', {
      error: error.message,
      stack: error.stack,
      module: 'ltiGradePassback',
      function: 'prepareLtiData'
    });
    throw error;
  }
};

module.exports = {
  createUpdateLineItem,
  getLineItemsForResource,
  sendScore,
  getAccessToken,
  prepareLtiData
};
