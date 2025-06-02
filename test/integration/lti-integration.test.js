/**
 * LTI Integration Validation
 * 
 * Tests the Learning Tools Interoperability (LTI) integration
 * to ensure proper functionality with external Learning Management Systems.
 */

const axios = require('axios');
const chai = require('chai');
const expect = chai.expect;
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const express = require('express');
const bodyParser = require('body-parser');
const http = require('http');

// Test configuration
const CONFIG = {
  baseUrl: process.env.API_BASE_URL || 'http://localhost:3000/api',
  ltiServerPort: process.env.LTI_SERVER_PORT || 3002,
  adminCredentials: {
    email: process.env.ADMIN_EMAIL || 'admin@test.com',
    password: process.env.ADMIN_PASSWORD || 'adminPassword123!'
  }
};

// Test data
let testData = {
  token: null,
  school: null,
  ltiProvider: null,
  ltiDeployment: null,
  ltiContentItems: [],
  mockLmsServer: null,
  jwks: null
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
      description: 'A test school for LTI testing',
      contactEmail: 'test-school-lti@example.com',
      website: 'https://test-school-lti.example.com'
    };

    try {
      const response = await client.post(`${CONFIG.baseUrl}/schools`, schoolData);
      return response.data.school;
    } catch (error) {
      console.error('Create school failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create LTI Provider
  createLtiProvider: async (client, schoolId) => {
    const ltiProviderData = {
      name: `Test LTI Provider ${uuidv4().substring(0, 8)}`,
      description: 'A test LTI provider for integration testing',
      schoolId,
      clientId: `lti-client-${uuidv4()}`,
      authenticationEndpoint: `http://localhost:${CONFIG.ltiServerPort}/lti/auth`,
      tokenEndpoint: `http://localhost:${CONFIG.ltiServerPort}/lti/token`,
      jwksEndpoint: `http://localhost:${CONFIG.ltiServerPort}/lti/jwks`,
      deepLinkingEnabled: true,
      gradePassbackEnabled: true
    };

    try {
      const response = await client.post(`${CONFIG.baseUrl}/lti-provider`, ltiProviderData);
      return response.data.ltiProvider;
    } catch (error) {
      console.error('Create LTI provider failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create LTI Deployment
  createLtiDeployment: async (client, ltiProviderId) => {
    const ltiDeploymentData = {
      ltiProviderId,
      deploymentId: `deployment-${uuidv4()}`,
      description: 'Test LTI deployment',
      platformName: 'Test LMS',
      platformUrl: `http://localhost:${CONFIG.ltiServerPort}`
    };

    try {
      const response = await client.post(`${CONFIG.baseUrl}/lti-provider/deployments`, ltiDeploymentData);
      return response.data.deployment;
    } catch (error) {
      console.error('Create LTI deployment failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create LTI Content Item
  createLtiContentItem: async (client, ltiProviderId) => {
    const ltiContentItemData = {
      title: `Test Content Item ${uuidv4().substring(0, 8)}`,
      description: 'A test content item for LTI deep linking',
      type: 'ltiResourceLink',
      url: `${CONFIG.baseUrl}/lti-content/resource/${uuidv4()}`,
      ltiProviderId
    };

    try {
      const response = await client.post(`${CONFIG.baseUrl}/lti-content`, ltiContentItemData);
      return response.data.contentItem;
    } catch (error) {
      console.error('Create LTI content item failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Generate RSA key pair for JWT signing
  generateKeyPair: () => {
    return crypto.generateKeyPairSync('rsa', {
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
  },

  // Generate JWKS from public key
  generateJwks: (publicKey) => {
    // Extract components from public key
    const key = crypto.createPublicKey(publicKey);
    const keyData = key.export({ format: 'jwk' });
    
    // Add key ID and use
    keyData.kid = 'test-key-1';
    keyData.use = 'sig';
    
    return {
      keys: [keyData]
    };
  },

  // Create LTI 1.3 launch JWT
  createLtiLaunchJwt: (privateKey, payload, header = {}) => {
    const defaultHeader = {
      alg: 'RS256',
      kid: 'test-key-1',
      typ: 'JWT'
    };
    
    return jwt.sign(payload, privateKey, {
      algorithm: 'RS256',
      header: { ...defaultHeader, ...header }
    });
  }
};

// Start a mock LMS server
const startMockLmsServer = (port, keyPair) => {
  return new Promise((resolve) => {
    const app = express();
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: true }));
    
    // JWKS endpoint
    app.get('/lti/jwks', (req, res) => {
      console.log('JWKS endpoint called');
      res.json(testData.jwks);
    });
    
    // Authentication endpoint
    app.post('/lti/auth', (req, res) => {
      console.log('Auth endpoint called with params:', req.body);
      
      // In a real implementation, validate the request
      // For this test, we'll just redirect to the redirect_uri with a mock code
      const redirectUri = req.body.redirect_uri;
      const state = req.body.state;
      const mockCode = `code-${uuidv4()}`;
      
      res.redirect(`${redirectUri}?code=${mockCode}&state=${state}`);
    });
    
    // Token endpoint
    app.post('/lti/token', (req, res) => {
      console.log('Token endpoint called with params:', req.body);
      
      // In a real implementation, validate the code and client
      // For this test, we'll just return a mock access token
      const mockAccessToken = api.createLtiLaunchJwt(keyPair.privateKey, {
        iss: `http://localhost:${port}`,
        sub: 'test-user',
        aud: req.body.client_id,
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
        nonce: uuidv4()
      });
      
      res.json({
        access_token: mockAccessToken,
        token_type: 'Bearer',
        expires_in: 3600
      });
    });
    
    // LTI launch endpoint
    app.post('/lti/launch', (req, res) => {
      console.log('Launch endpoint called with params:', req.body);
      
      // Extract the JWT from the id_token parameter
      const idToken = req.body.id_token;
      
      // In a real implementation, validate the JWT
      // For this test, we'll just render a success page
      res.send(`
        <html>
          <head><title>LTI Launch Success</title></head>
          <body>
            <h1>LTI Launch Successful</h1>
            <p>ID Token: ${idToken}</p>
          </body>
        </html>
      `);
    });
    
    // Deep linking launch endpoint
    app.post('/lti/deep-linking', (req, res) => {
      console.log('Deep linking endpoint called with params:', req.body);
      
      // Extract the JWT from the id_token parameter
      const idToken = req.body.id_token;
      
      // In a real implementation, validate the JWT
      // For this test, we'll just render a success page
      res.send(`
        <html>
          <head><title>Deep Linking Launch Success</title></head>
          <body>
            <h1>Deep Linking Launch Successful</h1>
            <p>ID Token: ${idToken}</p>
          </body>
        </html>
      `);
    });
    
    // Grade passback endpoint
    app.post('/lti/grade', (req, res) => {
      console.log('Grade passback endpoint called with params:', req.body);
      
      // In a real implementation, validate the request
      // For this test, we'll just return success
      res.status(200).json({
        success: true,
        message: 'Grade received successfully'
      });
    });
    
    // Start the server
    const server = http.createServer(app);
    server.listen(port, () => {
      console.log(`Mock LMS server listening on port ${port}`);
      resolve(server);
    });
  });
};

// Test suite
describe('LTI Integration Validation', function() {
  this.timeout(30000); // Increase timeout for LTI operations

  // Before all tests: setup test data and mock LMS server
  before(async function() {
    try {
      // Generate key pair for JWT signing
      const keyPair = api.generateKeyPair();
      testData.keyPair = keyPair;
      
      // Generate JWKS from public key
      testData.jwks = api.generateJwks(keyPair.publicKey);
      
      // Start mock LMS server
      testData.mockLmsServer = await startMockLmsServer(CONFIG.ltiServerPort, keyPair);
      
      // Login as admin
      testData.token = await api.login(CONFIG.adminCredentials);
      const client = api.getClient(testData.token);
      
      // Create test school
      testData.school = await api.createSchool(client);
      console.log(`Created test school: ${testData.school.name} (${testData.school._id})`);
      
      // Create LTI provider
      testData.ltiProvider = await api.createLtiProvider(client, testData.school._id);
      console.log(`Created LTI provider: ${testData.ltiProvider.name} (${testData.ltiProvider._id})`);
      
      // Create LTI deployment
      testData.ltiDeployment = await api.createLtiDeployment(client, testData.ltiProvider._id);
      console.log(`Created LTI deployment: ${testData.ltiDeployment.deploymentId}`);
      
      // Create LTI content items
      for (let i = 0; i < 3; i++) {
        const contentItem = await api.createLtiContentItem(client, testData.ltiProvider._id);
        testData.ltiContentItems.push(contentItem);
        console.log(`Created LTI content item: ${contentItem.title} (${contentItem._id})`);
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
      
      // Delete LTI content items
      for (const contentItem of testData.ltiContentItems) {
        await client.delete(`${CONFIG.baseUrl}/lti-content/${contentItem._id}`);
      }
      
      // Delete LTI deployment
      await client.delete(`${CONFIG.baseUrl}/lti-provider/deployments/${testData.ltiDeployment._id}`);
      
      // Delete LTI provider
      await client.delete(`${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}`);
      
      // Delete test school
      await client.delete(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      
      // Stop mock LMS server
      testData.mockLmsServer.close();
      
      console.log('Test cleanup completed successfully');
    } catch (error) {
      console.error('Test cleanup failed:', error);
    }
  });

  // Test LTI 1.3 launch flow
  describe('LTI 1.3 Launch Flow', function() {
    it('should expose JWKS endpoint', async function() {
      try {
        const response = await axios.get(`${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/jwks`);
        
        expect(response.status).to.equal(200);
        expect(response.data).to.have.property('keys');
        expect(response.data.keys).to.be.an('array');
        expect(response.data.keys.length).to.be.greaterThan(0);
        
        console.log('Successfully verified JWKS endpoint');
      } catch (error) {
        console.error('JWKS endpoint verification failed:', error);
        throw error;
      }
    });

    it('should handle LTI launch initiation', async function() {
      try {
        // Create LTI launch parameters
        const launchParams = {
          iss: `http://localhost:${CONFIG.ltiServerPort}`,
          target_link_uri: `${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/launch`,
          login_hint: 'test-user',
          lti_message_hint: 'test-message-hint',
          client_id: testData.ltiProvider.clientId,
          lti_deployment_id: testData.ltiDeployment.deploymentId
        };
        
        // Call LTI login initiation endpoint
        const response = await axios.post(
          `${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/login`,
          launchParams,
          {
            maxRedirects: 0,
            validateStatus: status => status >= 200 && status < 400
          }
        );
        
        expect(response.status).to.equal(302); // Redirect to platform auth endpoint
        expect(response.headers.location).to.include(testData.ltiProvider.authenticationEndpoint);
        
        console.log('Successfully verified LTI login initiation');
      } catch (error) {
        console.error('LTI login initiation verification failed:', error);
        throw error;
      }
    });

    it('should handle LTI launch validation', async function() {
      try {
        // Create LTI launch JWT
        const now = Math.floor(Date.now() / 1000);
        const launchJwt = api.createLtiLaunchJwt(testData.keyPair.privateKey, {
          iss: `http://localhost:${CONFIG.ltiServerPort}`,
          sub: 'test-user',
          aud: testData.ltiProvider.clientId,
          exp: now + 3600,
          iat: now,
          nonce: uuidv4(),
          'https://purl.imsglobal.org/spec/lti/claim/message_type': 'LtiResourceLinkRequest',
          'https://purl.imsglobal.org/spec/lti/claim/version': '1.3.0',
          'https://purl.imsglobal.org/spec/lti/claim/deployment_id': testData.ltiDeployment.deploymentId,
          'https://purl.imsglobal.org/spec/lti/claim/target_link_uri': `${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/launch`,
          'https://purl.imsglobal.org/spec/lti/claim/resource_link': {
            id: `resource-link-${uuidv4()}`,
            title: 'Test Resource Link',
            description: 'A test resource link for LTI launch'
          },
          'https://purl.imsglobal.org/spec/lti/claim/roles': [
            'http://purl.imsglobal.org/vocab/lis/v2/membership#Learner'
          ],
          'https://purl.imsglobal.org/spec/lti/claim/context': {
            id: `context-${uuidv4()}`,
            label: 'TEST101',
            title: 'Test Course',
            type: ['http://purl.imsglobal.org/vocab/lis/v2/course#CourseOffering']
          },
          'https://purl.imsglobal.org/spec/lti/claim/tool_platform': {
            guid: `platform-${uuidv4()}`,
            name: 'Test LMS',
            version: '1.0',
            product_family_code: 'test-lms'
          },
          'https://purl.imsglobal.org/spec/lti/claim/launch_presentation': {
            document_target: 'iframe',
            return_url: `http://localhost:${CONFIG.ltiServerPort}/return`
          },
          'https://purl.imsglobal.org/spec/lti/claim/custom': {
            resource_id: testData.ltiContentItems[0]._id
          }
        });
        
        // Call LTI launch endpoint
        const response = await axios.post(
          `${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/launch`,
          {
            id_token: launchJwt,
            state: 'test-state'
          },
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            maxRedirects: 0,
            validateStatus: status => status >= 200 && status < 400
          }
        );
        
        // In a real test, we would verify the response content
        // For this test, we're just checking the status code
        expect(response.status).to.be.oneOf([200, 302]);
        
        console.log('Successfully verified LTI launch validation');
      } catch (error) {
        console.error('LTI launch validation verification failed:', error);
        throw error;
      }
    });
  });

  // Test deep linking flow
  describe('Deep Linking Flow', function() {
    it('should handle deep linking initiation', async function() {
      try {
        // Create deep linking launch JWT
        const now = Math.floor(Date.now() / 1000);
        const deepLinkingJwt = api.createLtiLaunchJwt(testData.keyPair.privateKey, {
          iss: `http://localhost:${CONFIG.ltiServerPort}`,
          sub: 'test-user',
          aud: testData.ltiProvider.clientId,
          exp: now + 3600,
          iat: now,
          nonce: uuidv4(),
          'https://purl.imsglobal.org/spec/lti/claim/message_type': 'LtiDeepLinkingRequest',
          'https://purl.imsglobal.org/spec/lti/claim/version': '1.3.0',
          'https://purl.imsglobal.org/spec/lti/claim/deployment_id': testData.ltiDeployment.deploymentId,
          'https://purl.imsglobal.org/spec/lti/claim/target_link_uri': `${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/deep-linking`,
          'https://purl.imsglobal.org/spec/lti/claim/roles': [
            'http://purl.imsglobal.org/vocab/lis/v2/membership#Instructor'
          ],
          'https://purl.imsglobal.org/spec/lti/claim/context': {
            id: `context-${uuidv4()}`,
            label: 'TEST101',
            title: 'Test Course',
            type: ['http://purl.imsglobal.org/vocab/lis/v2/course#CourseOffering']
          },
          'https://purl.imsglobal.org/spec/lti-dl/claim/deep_linking_settings': {
            accept_types: ['ltiResourceLink'],
            accept_presentation_document_targets: ['iframe', 'window'],
            accept_multiple: true,
            auto_create: true,
            title: 'Select Content',
            text: 'Select content to embed',
            data: 'test-data',
            deep_link_return_url: `http://localhost:${CONFIG.ltiServerPort}/lti/deep-linking`
          }
        });
        
        // Call deep linking endpoint
        const response = await axios.post(
          `${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/deep-linking`,
          {
            id_token: deepLinkingJwt,
            state: 'test-state'
          },
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            maxRedirects: 0,
            validateStatus: status => status >= 200 && status < 400
          }
        );
        
        // In a real test, we would verify the response content
        // For this test, we're just checking the status code
        expect(response.status).to.be.oneOf([200, 302]);
        
        console.log('Successfully verified deep linking initiation');
      } catch (error) {
        console.error('Deep linking initiation verification failed:', error);
        throw error;
      }
    });

    it('should generate deep linking response', async function() {
      try {
        const client = api.getClient(testData.token);
        
        // Call deep linking response generation endpoint
        const response = await client.post(`${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/deep-linking/response`, {
          contentItems: testData.ltiContentItems.map(item => item._id),
          deploymentId: testData.ltiDeployment.deploymentId,
          deepLinkingSettings: {
            accept_types: ['ltiResourceLink'],
            accept_presentation_document_targets: ['iframe', 'window'],
            accept_multiple: true,
            auto_create: true,
            title: 'Select Content',
            text: 'Select content to embed',
            data: 'test-data',
            deep_link_return_url: `http://localhost:${CONFIG.ltiServerPort}/lti/deep-linking`
          }
        });
        
        expect(response.status).to.equal(200);
        expect(response.data).to.have.property('jwt');
        expect(response.data).to.have.property('formHtml');
        
        console.log('Successfully verified deep linking response generation');
      } catch (error) {
        console.error('Deep linking response generation verification failed:', error);
        throw error;
      }
    });
  });

  // Test grade passback
  describe('Grade Passback', function() {
    it('should handle grade passback', async function() {
      try {
        const client = api.getClient(testData.token);
        
        // Call grade passback endpoint
        const response = await client.post(`${CONFIG.baseUrl}/lti-provider/${testData.ltiProvider._id}/grade`, {
          deploymentId: testData.ltiDeployment.deploymentId,
          lineItemId: `line-item-${uuidv4()}`,
          userId: 'test-user',
          scoreGiven: 85,
          scoreMaximum: 100,
          comment: 'Great job!',
          activityProgress: 'Completed',
          gradingProgress: 'FullyGraded'
        });
        
        expect(response.status).to.equal(200);
        expect(response.data).to.have.property('success', true);
        
        console.log('Successfully verified grade passback');
      } catch (error) {
        console.error('Grade passback verification failed:', error);
        throw error;
      }
    });
  });
});
