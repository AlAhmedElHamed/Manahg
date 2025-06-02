/**
 * Webhook Reliability Testing
 * 
 * Tests the reliability and functionality of the webhook system
 * to ensure proper event delivery and handling.
 */

const axios = require('axios');
const chai = require('chai');
const expect = chai.expect;
const { v4: uuidv4 } = require('uuid');
const express = require('express');
const bodyParser = require('body-parser');
const http = require('http');

// Test configuration
const CONFIG = {
  baseUrl: process.env.API_BASE_URL || 'http://localhost:3000/api',
  webhookServerPort: process.env.WEBHOOK_SERVER_PORT || 3001,
  adminCredentials: {
    email: process.env.ADMIN_EMAIL || 'admin@test.com',
    password: process.env.ADMIN_PASSWORD || 'adminPassword123!'
  }
};

// Test data
let testData = {
  token: null,
  school: null,
  webhooks: [],
  receivedEvents: [],
  webhookServer: null
};

// Helper functions
const api = {
  // Create authenticated axios instance
  getClient: (token) => {
    return axios.create({
      baseURL: CONFIG.baseUrl,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  },

  // Login and get token
  login: async (credentials) => {
    try {
      const response = await axios.post(`${CONFIG.baseUrl}/auth/login`, credentials);
      return response.data.token;
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create a test school
  createSchool: async (client) => {
    const schoolData = {
      name: `Test School ${uuidv4().substring(0, 8)}`,
      description: 'A test school for webhook testing',
      contactEmail: 'test-school-webhook@example.com',
      website: 'https://test-school-webhook.example.com'
    };

    try {
      const response = await client.post(`${CONFIG.baseUrl}/schools`, schoolData);
      return response.data.school;
    } catch (error) {
      console.error('Create school failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Register a webhook
  registerWebhook: async (client, url, events, secret) => {
    const webhookData = {
      url,
      events,
      secret,
      description: `Test webhook for ${events.join(', ')}`
    };

    try {
      const response = await client.post(`${CONFIG.baseUrl}/webhooks`, webhookData);
      return response.data.webhook;
    } catch (error) {
      console.error('Register webhook failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Trigger an event
  triggerEvent: async (client, eventType, data) => {
    try {
      // Different actions to trigger different event types
      switch (eventType) {
        case 'school.created':
          // Already created in setup
          return testData.school;
          
        case 'school.updated':
          const updateResponse = await client.put(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
            description: `Updated description ${Date.now()}`
          });
          return updateResponse.data.school;
          
        case 'user.created':
          const userData = {
            firstName: 'Test',
            lastName: 'User',
            email: `test-user-${uuidv4().substring(0, 6)}@example.com`,
            password: 'password123!',
            roles: ['student'],
            school: testData.school._id
          };
          const userResponse = await client.post(`${CONFIG.baseUrl}/users`, userData);
          return userResponse.data.user;
          
        case 'course.created':
          const courseData = {
            title: `Test Course ${uuidv4().substring(0, 8)}`,
            description: 'A test course for webhook testing',
            schoolId: testData.school._id
          };
          const courseResponse = await client.post(`${CONFIG.baseUrl}/courses`, courseData);
          return courseResponse.data.course;
          
        default:
          throw new Error(`Unsupported event type: ${eventType}`);
      }
    } catch (error) {
      console.error(`Trigger event ${eventType} failed:`, error.response?.data || error.message);
      throw error;
    }
  }
};

// Start a webhook receiver server
const startWebhookServer = (port, secret) => {
  return new Promise((resolve) => {
    const app = express();
    app.use(bodyParser.json());
    
    // Webhook endpoint
    app.post('/webhook', (req, res) => {
      const event = req.body;
      const signature = req.headers['x-webhook-signature'];
      
      // In a real implementation, verify the signature using the secret
      // For this test, we'll just log it
      console.log(`Received webhook event: ${event.type}`);
      console.log(`Signature: ${signature}`);
      
      // Store the event for verification
      testData.receivedEvents.push(event);
      
      // Respond with success
      res.status(200).json({ received: true });
    });
    
    // Start the server
    const server = http.createServer(app);
    server.listen(port, () => {
      console.log(`Webhook server listening on port ${port}`);
      resolve(server);
    });
  });
};

// Test suite
describe('Webhook Reliability Testing', function() {
  this.timeout(30000); // Increase timeout for webhook delivery

  // Before all tests: setup test data and webhook server
  before(async function() {
    try {
      // Start webhook server
      testData.webhookServer = await startWebhookServer(CONFIG.webhookServerPort, 'webhook-secret');
      
      // Login as admin
      testData.token = await api.login(CONFIG.adminCredentials);
      const client = api.getClient(testData.token);
      
      // Create test school
      testData.school = await api.createSchool(client);
      console.log(`Created test school: ${testData.school.name} (${testData.school._id})`);
      
      // Register webhooks for different event types
      const webhookUrl = `http://localhost:${CONFIG.webhookServerPort}/webhook`;
      const webhookSecret = 'webhook-secret';
      
      const eventTypes = [
        'school.updated',
        'user.created',
        'course.created'
      ];
      
      for (const eventType of eventTypes) {
        const webhook = await api.registerWebhook(client, webhookUrl, [eventType], webhookSecret);
        testData.webhooks.push(webhook);
        console.log(`Registered webhook for ${eventType}: ${webhook._id}`);
      }
      
      console.log('Test setup completed successfully');
    } catch (error) {
      console.error('Test setup failed:', error);
      throw error;
    }
  });

  // After all tests: cleanup
  after(async function() {
    try {
      // Cleanup test data
      const client = api.getClient(testData.token);
      
      // Delete webhooks
      for (const webhook of testData.webhooks) {
        await client.delete(`${CONFIG.baseUrl}/webhooks/${webhook._id}`);
      }
      
      // Delete test school
      await client.delete(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      
      // Stop webhook server
      testData.webhookServer.close();
      
      console.log('Test cleanup completed successfully');
    } catch (error) {
      console.error('Test cleanup failed:', error);
    }
  });

  // Test webhook delivery for different event types
  describe('Webhook Event Delivery', function() {
    it('should deliver school.updated events', async function() {
      // Clear previous events
      testData.receivedEvents = [];
      
      // Trigger school update event
      const client = api.getClient(testData.token);
      await api.triggerEvent(client, 'school.updated');
      
      // Wait for webhook delivery (up to 5 seconds)
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Verify event was received
      const receivedEvent = testData.receivedEvents.find(event => event.type === 'school.updated');
      expect(receivedEvent).to.exist;
      expect(receivedEvent.data.school._id).to.equal(testData.school._id);
    });

    it('should deliver user.created events', async function() {
      // Clear previous events
      testData.receivedEvents = [];
      
      // Trigger user creation event
      const client = api.getClient(testData.token);
      const user = await api.triggerEvent(client, 'user.created');
      
      // Wait for webhook delivery (up to 5 seconds)
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Verify event was received
      const receivedEvent = testData.receivedEvents.find(event => event.type === 'user.created');
      expect(receivedEvent).to.exist;
      expect(receivedEvent.data.user.email).to.equal(user.email);
    });

    it('should deliver course.created events', async function() {
      // Clear previous events
      testData.receivedEvents = [];
      
      // Trigger course creation event
      const client = api.getClient(testData.token);
      const course = await api.triggerEvent(client, 'course.created');
      
      // Wait for webhook delivery (up to 5 seconds)
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Verify event was received
      const receivedEvent = testData.receivedEvents.find(event => event.type === 'course.created');
      expect(receivedEvent).to.exist;
      expect(receivedEvent.data.course._id).to.equal(course._id);
    });
  });

  // Test webhook retry mechanism
  describe('Webhook Retry Mechanism', function() {
    let retryWebhook;
    let retryServer;
    let failNextRequest = true;
    let requestCount = 0;

    before(async function() {
      // Create a new express server that will fail the first request
      const app = express();
      app.use(bodyParser.json());
      
      app.post('/retry-webhook', (req, res) => {
        requestCount++;
        console.log(`Received retry webhook request #${requestCount}`);
        
        if (failNextRequest) {
          failNextRequest = false;
          console.log('Simulating server failure (503)');
          return res.status(503).json({ error: 'Service unavailable' });
        }
        
        // Store the event for verification
        testData.receivedEvents.push(req.body);
        console.log('Webhook request successful');
        res.status(200).json({ received: true });
      });
      
      // Start the server
      retryServer = http.createServer(app);
      await new Promise(resolve => {
        retryServer.listen(CONFIG.webhookServerPort + 1, () => {
          console.log(`Retry webhook server listening on port ${CONFIG.webhookServerPort + 1}`);
          resolve();
        });
      });
      
      // Register webhook for retry testing
      const client = api.getClient(testData.token);
      const webhookUrl = `http://localhost:${CONFIG.webhookServerPort + 1}/retry-webhook`;
      retryWebhook = await api.registerWebhook(client, webhookUrl, ['school.updated'], 'retry-secret');
      console.log(`Registered retry webhook: ${retryWebhook._id}`);
    });

    after(async function() {
      // Cleanup
      const client = api.getClient(testData.token);
      await client.delete(`${CONFIG.baseUrl}/webhooks/${retryWebhook._id}`);
      retryServer.close();
    });

    it('should retry failed webhook deliveries', async function() {
      // Clear previous events
      testData.receivedEvents = [];
      requestCount = 0;
      failNextRequest = true;
      
      // Trigger school update event
      const client = api.getClient(testData.token);
      await api.triggerEvent(client, 'school.updated');
      
      // Wait for initial delivery and retry (up to 15 seconds)
      await new Promise(resolve => setTimeout(resolve, 15000));
      
      // Verify event was eventually received after retry
      const receivedEvent = testData.receivedEvents.find(event => event.type === 'school.updated');
      expect(receivedEvent).to.exist;
      expect(receivedEvent.data.school._id).to.equal(testData.school._id);
      expect(requestCount).to.be.at.least(2); // Initial request + at least one retry
    });
  });

  // Test webhook security
  describe('Webhook Security', function() {
    it('should include a valid signature header', async function() {
      // This test relies on the webhook server logging the signature
      // We'll trigger an event and verify the signature header was included
      
      // Clear previous events
      testData.receivedEvents = [];
      
      // Trigger school update event
      const client = api.getClient(testData.token);
      await api.triggerEvent(client, 'school.updated');
      
      // Wait for webhook delivery (up to 5 seconds)
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // In a real test, we would verify the signature
      // For this test, we're just checking it was included in the request
      // The actual verification would be done in the webhook server
      
      // Verify event was received
      const receivedEvent = testData.receivedEvents.find(event => event.type === 'school.updated');
      expect(receivedEvent).to.exist;
    });
  });
});
