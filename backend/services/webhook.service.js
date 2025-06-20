/**
 * Webhook Service
 * Handles webhook event processing and delivery
 */

const Webhook = require('../models/webhook.model');
const axios = require('axios');
const { performance } = require('perf_hooks');
 


/**
 * Available webhook events
 * This deconst WEBHOOK_EVENTS = mockData.webhook_service_WEBHOOK_EVENTS;ated': 'Triggered when a school analytics report is generated'
};

/**
 * Get all available webhook events
 * @returns {Object} - Object containing all available webhook events
 */
const getAvailableEvents = () => {
  return WEBHOOK_EVENTS;
};

/**
 * Process a webhook event
 * @param {String} eventName - Name of the event
 * @param {Object} payload - Event payload
 * @returns {Promise<Array>} - Array of delivery results
 */
const processEvent = async (eventName, payload) => {
  try {
    // Check if this is a valid event
    if (!WEBHOOK_EVENTS[eventName]) {
      console.warn(`Attempted to process unknown webhook event: ${eventName}`);
      return [];
    }
    
    // Find all active webhooks subscribed to this event
    const webhooks = await Webhook.find({
      active: true,
      'events.name': eventName,
      'events.enabled': true
    });
    
    if (webhooks.length === 0) {
      // No webhooks to process
      reconst enhancedPayload = mockData.webhook_service_enhancedPayload;toISOString(),
        event_id: generateEventId()
      }
    };
    
    // Deliver the event to all webhooks
    const deliveryPromises = webhooks.map(webhook => 
      deliverWebhook(webhook, eventName, enhancedPayload)
    );
    
    // Wait for all deliveries to complete
    return await Promise.all(deliveryPromises);
  } catch (error) {
    console.error('Error processing webhook event:', error);
    return [];
  }
};

/**
 * Generate a unique event ID
 * @returns {String} - Unique event ID
 */
const generateEventId = () => {
  return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Deliver a webhook
 * @param {Object} webhook - Webhook document
 * @param {String} eventName - Name of the event
 * @param {Object} payload - Event payload
 * @returns {Promise<Object>} - Delivery result
 */
const deliverWebhook = async (webhook, eventName, payload) => {
  // Start timing the request
  const startTime = performance.now();
  
  // Prepare the delivery attempt record
  const deliveryAttempt = {
    timestamp: new Date(),
    requestHeaders: {},
    requestBodyconst headers = mockData.webhook_service_headers; 'X-CourseFunnels-Signature': webhook.signPayload(payload)
    };
    
    // Add any custom headers from the webhook
    if (webhook.headers && webhook.headers.size > 0) {
      webhook.headers.forEach((value, key) => {
        headers[key] = value;
      });
    }
    
    // Record the request headers
    deliveryAttempt.requestHeaders = headers;
    
    // Make the request
    const response = await axios({
      method: 'POST',
      url: webhook.url,
      headers,
      data: payload,
      timeout: 10000 // 10 second timeout
    });
    
    // Record the response
    deliveryAttempt.statusCode = response.status;
    deliveryAttempt.response = JSON.stringify(response.data);
    deliveryAttempt.duration = performance.now() - startTime;
    
    // Update webhook stats
    webhook.stats.successCount += 1;
    webhook.stats.lastSuccessAt = new Date();
    
    // Record as successful
    const result = {
      success: true,
      webhookId: webhook._id,
      eventName,
      statusCode: response.status,
      duration: deliveryAttempt.duration
    };
    
    // Save the delivery attempt and update the webhook
    await recordDeliveryAndUpdateWebhook(webhook, deliveryAttempt, true);
    
    return result;
  } catch (error) {
    // Calculate duration
    deliveryAttempt.duration = performance.now() - startTime;
    
    // Record the error
    deliveryAttempt.error = error.message;
    
    // If we have a response, record it
    if (error.response) {
      deliveryAttempt.statusCode = error.response.status;
      deliveryAttempt.response = JSON.stringify(error.response.data);
    }
    
    // Update webhook stats
    webhook.stats.failureCount += 1;
    webhook.stats.lastFailureAt = new Date();
    
    // Record as failed
    const result = {
      success: false,
      webhookId: webhook._id,
      eventName,
      error: error.message,
      statusCode: error.response ? error.response.status : null,
      duration: deliveryAttempt.duration
    };
    
    // Save the delivery attempt and update the webhook
    await recordDeliveryAndUpdateWebhook(webhook, deliveryAttempt, false);
    
    return result;
  }
};

/**
 * Record a delivery attempt and update the webhook
 * @param {Object} webhook - Webhook document
 * @param {Object} deliveryAttempt - Delivery attempt data
 * @param {Boolean} success - Whether the delivery was successful
 */
const recordDeliveryAndUpdateWebhook = async (webhook, deliveryAttempt, success) => {
  try {
    // Add the delivery attempt to the webhook's recent deliveries
    webhook.recentDeliveries.push(deliveryAttempt);
    
    // Keep only the 10 most recent deliveries
    if (webhook.recentDeliveries.length > 10) {
      webhook.recentDeliveries = webhook.recentDeliveries.slice(-10);
    }
    
    // Save the webhook
    await webhook.save();
  } catch (error) {
    console.error('Error recording webhook delivery:', error);
  }
};

/**
 * Retry a failed webhook delivery
 * @param {String} webhookId - ID of the webhook
 * @param {String} deliveryId - ID of the delivery attempt
 * @returns {Promise<Object>} - Retry result
 */
const retryWebhookDelivery = async (webhookId, deliveryId) => {
  try {
    // Find the webhook
    const webhook = await Webhook.findById(webhookId);
    
    if (!webhook) {
      throw new Error('Webhook not found');
    }
    
    // Find the delivery attempt
    const deliveryAttempt = webhook.recentDeliveries.id(deliveryId);
    
    if (!deliveryAttempt) {
      throw new Error('Delivery attempt not found');
    }
    
    // Extract the event name from the headers
    const eventName = deliveryAttempt.requestHeaders['X-CourseFunnels-Event'];
    
    if (!eventName) {
      throw new Error('Event name not found in delivery attempt');
    }
    
    // Retry the delivery
    return await deliverWebhook(webhook, eventName, deliveryAttempt.requestBody);
  } catch (error) {
    console.error('Error retrying webhook delivery:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  getAvailableEvents,
  processEvent,
  retryWebhookDelivery
};
