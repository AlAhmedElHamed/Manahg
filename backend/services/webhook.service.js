/**
 * Webhook Service
 * Handles webhook event processing and delivery
 */

const Webhook = require('../models/webhook.model');
const axios = require('axios');
const { performance } = require('perf_hooks');

/**
 * Available webhook events
 * This defines all the events that can trigger webhooks in the system
 */
const WEBHOOK_EVENTS = {
  // User events
  'user.created': 'Triggered when a new user is created',
  'user.updated': 'Triggered when a user profile is updated',
  'user.deleted': 'Triggered when a user account is deleted',
  'user.login': 'Triggered when a user logs in',
  
  // Course events
  'course.created': 'Triggered when a new course is created',
  'course.updated': 'Triggered when a course is updated',
  'course.published': 'Triggered when a course is published',
  'course.unpublished': 'Triggered when a course is unpublished',
  'course.deleted': 'Triggered when a course is deleted',
  
  // Enrollment events
  'enrollment.created': 'Triggered when a student enrolls in a course',
  'enrollment.completed': 'Triggered when a student completes a course',
  'enrollment.refunded': 'Triggered when a course enrollment is refunded',
  
  // Lesson events
  'lesson.created': 'Triggered when a new lesson is created',
  'lesson.updated': 'Triggered when a lesson is updated',
  'lesson.completed': 'Triggered when a student completes a lesson',
  
  // Quiz events
  'quiz.created': 'Triggered when a new quiz is created',
  'quiz.updated': 'Triggered when a quiz is updated',
  'quiz.started': 'Triggered when a student starts a quiz',
  'quiz.completed': 'Triggered when a student completes a quiz',
  
  // Payment events
  'payment.created': 'Triggered when a payment is created',
  'payment.succeeded': 'Triggered when a payment is successful',
  'payment.failed': 'Triggered when a payment fails',
  'payment.refunded': 'Triggered when a payment is refunded',
  
  // Subscription events
  'subscription.created': 'Triggered when a subscription is created',
  'subscription.updated': 'Triggered when a subscription is updated',
  'subscription.cancelled': 'Triggered when a subscription is cancelled',
  'subscription.payment_failed': 'Triggered when a subscription payment fails',
  
  // Comment events
  'comment.created': 'Triggered when a comment is created',
  'comment.updated': 'Triggered when a comment is updated',
  'comment.deleted': 'Triggered when a comment is deleted',
  
  // Certificate events
  'certificate.issued': 'Triggered when a certificate is issued',
  'certificate.revoked': 'Triggered when a certificate is revoked',
  
  // Achievement events
  'achievement.unlocked': 'Triggered when a student unlocks an achievement',
  'level.up': 'Triggered when a student levels up',
  
  // School events
  'school.created': 'Triggered when a new school is created',
  'school.updated': 'Triggered when a school profile is updated',
  
  // School subscription events
  'school.subscription_changed': 'Triggered when a school subscription changes',
  'school.subscription_created': 'Triggered when a school subscription is created',
  'school.subscription_renewed': 'Triggered when a school subscription is renewed',
  'school.subscription_upgraded': 'Triggered when a school subscription is upgraded',
  'school.subscription_downgraded': 'Triggered when a school subscription is downgraded',
  'school.subscription_cancelled': 'Triggered when a school subscription is cancelled',
  'school.subscription_expired': 'Triggered when a school subscription expires',
  'school.subscription_payment_succeeded': 'Triggered when a school subscription payment succeeds',
  'school.subscription_payment_failed': 'Triggered when a school subscription payment fails',
  
  // Teacher management events
  'school.teacher_added': 'Triggered when a teacher is added to a school',
  'school.teacher_removed': 'Triggered when a teacher is removed from a school',
  'school.teacher_role_changed': 'Triggered when a teacher role is changed within a school',
  'school.teacher_permissions_updated': 'Triggered when a teacher permissions are updated',
  'school.teacher_invited': 'Triggered when a teacher is invited to join a school',
  'school.teacher_invitation_accepted': 'Triggered when a teacher accepts an invitation to join a school',
  'school.teacher_invitation_declined': 'Triggered when a teacher declines an invitation to join a school',
  'school.teacher_performance_updated': 'Triggered when teacher performance metrics are updated',
  
  // Student management events
  'school.student_added': 'Triggered when a student is added to a school',
  'school.student_removed': 'Triggered when a student is removed from a school',
  'school.student_enrolled': 'Triggered when a student enrolls in a course within a school',
  'school.student_unenrolled': 'Triggered when a student unenrolls from a course within a school',
  'school.student_course_completed': 'Triggered when a student completes a course within a school',
  'school.student_bulk_enrolled': 'Triggered when students are bulk enrolled in a course',
  'school.student_progress_updated': 'Triggered when a student progress is updated',
  'school.student_grade_updated': 'Triggered when a student grade is updated',
  
  // Course management events
  'school.course_approved': 'Triggered when a course is approved in a school',
  'school.course_rejected': 'Triggered when a course is rejected in a school',
  
  // School administration events
  'school.billing_updated': 'Triggered when school billing information is updated',
  'school.quota_exceeded': 'Triggered when a school exceeds its resource quota',
  'school.report_generated': 'Triggered when a school analytics report is generated'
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
      return [];
    }
    
    // Add event metadata to the payload
    const enhancedPayload = {
      ...payload,
      meta: {
        event_name: eventName,
        event_time: new Date().toISOString(),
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
    requestBody: payload
  };
  
  try {
    // Prepare the request headers
    const headers = {
      'Content-Type': webhook.contentType || 'application/json',
      'User-Agent': 'CourseFunnels-Webhook/1.0',
      'X-CourseFunnels-Event': eventName,
      'X-CourseFunnels-Delivery': generateEventId(),
      'X-CourseFunnels-Signature': webhook.signPayload(payload)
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
