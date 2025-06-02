/**
 * OAuth Flow Testing for School Administrators
 * 
 * Tests the OAuth authentication flow for school administrators
 * to ensure proper authorization and token management.
 */

const axios = require('axios');
const chai = require('chai');
const expect = chai.expect;
const { v4: uuidv4 } = require('uuid');
const qs = require('querystring');
const { JSDOM } = require('jsdom');

// Test configuration
const CONFIG = {
  baseUrl: process.env.API_BASE_URL || 'http://localhost:3000/api',
  oauthServerUrl: process.env.OAUTH_SERVER_URL || 'http://localhost:3000/oauth',
  clientId: process.env.OAUTH_CLIENT_ID || 'test-client-id',
  clientSecret: process.env.OAUTH_CLIENT_SECRET || 'test-client-secret',
  redirectUri: process.env.OAUTH_REDIRECT_URI || 'http://localhost:3000/oauth/callback',
  adminCredentials: {
    email: process.env.ADMIN_EMAIL || 'admin@test.com',
    password: process.env.ADMIN_PASSWORD || 'adminPassword123!'
  },
  schoolAdminCredentials: {
    email: process.env.SCHOOL_ADMIN_EMAIL || 'schooladmin@test.com',
    password: process.env.SCHOOL_ADMIN_PASSWORD || 'schoolAdminPassword123!'
  }
};

// Test data
let testData = {
  tokens: {},
  school: null,
  users: {},
  oauthClient: null,
  authorizationCode: null,
  accessToken: null,
  refreshToken: null
};

// Helper functions
const api = {
  // Create authenticated axios instance for a specific role
  getClient: (role) => {
    const token = testData.tokens[role];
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
  createSchool: async (adminClient) => {
    const schoolData = {
      name: `Test School ${uuidv4().substring(0, 8)}`,
      description: 'A test school for OAuth flow testing',
      contactEmail: 'test-school-oauth@example.com',
      website: 'https://test-school-oauth.example.com'
    };

    try {
      const response = await adminClient.post(`${CONFIG.baseUrl}/schools`, schoolData);
      return response.data.school;
    } catch (error) {
      console.error('Create school failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create a test user with specified role
  createUser: async (adminClient, userData, schoolId) => {
    const user = {
      firstName: userData.firstName || `Test${userData.role}`,
      lastName: userData.lastName || `User${uuidv4().substring(0, 4)}`,
      email: userData.email || `test-${userData.role}-${uuidv4().substring(0, 6)}@example.com`,
      password: userData.password || `password123!`,
      roles: [userData.role],
      school: schoolId
    };

    try {
      const response = await adminClient.post(`${CONFIG.baseUrl}/users`, user);
      return response.data.user;
    } catch (error) {
      console.error('Create user failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Create an OAuth client
  createOAuthClient: async (adminClient) => {
    const clientData = {
      name: `Test OAuth Client ${uuidv4().substring(0, 8)}`,
      clientId: `client-${uuidv4()}`,
      clientSecret: `secret-${uuidv4()}`,
      redirectUris: [CONFIG.redirectUri],
      grants: ['authorization_code', 'refresh_token'],
      scope: 'read write',
      accessTokenLifetime: 3600,
      refreshTokenLifetime: 86400
    };

    try {
      const response = await adminClient.post(`${CONFIG.baseUrl}/oauth/clients`, clientData);
      return response.data.client;
    } catch (error) {
      console.error('Create OAuth client failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Simulate browser to get authorization code
  getAuthorizationCode: async (credentials, clientId, redirectUri, scope = 'read write') => {
    try {
      // Step 1: Get the login page and extract CSRF token
      const loginPageResponse = await axios.get(`${CONFIG.oauthServerUrl}/authorize`, {
        params: {
          response_type: 'code',
          client_id: clientId,
          redirect_uri: redirectUri,
          scope: scope,
          state: 'test-state'
        }
      });

      const loginDom = new JSDOM(loginPageResponse.data);
      const csrfToken = loginDom.window.document.querySelector('input[name="_csrf"]').value;
      const cookies = loginPageResponse.headers['set-cookie'];

      // Step 2: Submit login form
      const loginResponse = await axios.post(
        `${CONFIG.oauthServerUrl}/login`,
        qs.stringify({
          _csrf: csrfToken,
          email: credentials.email,
          password: credentials.password
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Cookie: cookies.join('; ')
          },
          maxRedirects: 0,
          validateStatus: status => status >= 200 && status < 400
        }
      );

      // Step 3: Follow redirect to consent page
      const consentPageResponse = await axios.get(loginResponse.headers.location, {
        headers: {
          Cookie: cookies.join('; ')
        }
      });

      const consentDom = new JSDOM(consentPageResponse.data);
      const consentCsrfToken = consentDom.window.document.querySelector('input[name="_csrf"]').value;

      // Step 4: Submit consent form
      const consentResponse = await axios.post(
        `${CONFIG.oauthServerUrl}/authorize/decision`,
        qs.stringify({
          _csrf: consentCsrfToken,
          transaction_id: consentDom.window.document.querySelector('input[name="transaction_id"]').value,
          allow: 'true'
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Cookie: cookies.join('; ')
          },
          maxRedirects: 0,
          validateStatus: status => status >= 200 && status < 400
        }
      );

      // Step 5: Extract authorization code from redirect URL
      const redirectUrl = new URL(consentResponse.headers.location);
      const authorizationCode = redirectUrl.searchParams.get('code');

      return authorizationCode;
    } catch (error) {
      console.error('Get authorization code failed:', error.message);
      throw error;
    }
  },

  // Exchange authorization code for tokens
  exchangeCodeForTokens: async (code, clientId, clientSecret, redirectUri) => {
    try {
      const response = await axios.post(
        `${CONFIG.oauthServerUrl}/token`,
        qs.stringify({
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: redirectUri
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Exchange code for tokens failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Refresh access token
  refreshAccessToken: async (refreshToken, clientId, clientSecret) => {
    try {
      const response = await axios.post(
        `${CONFIG.oauthServerUrl}/token`,
        qs.stringify({
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Refresh access token failed:', error.response?.data || error.message);
      throw error;
    }
  }
};

// Test suite
describe('OAuth Flow Testing for School Administrators', function() {
  this.timeout(30000); // Increase timeout for OAuth flow

  // Before all tests: setup test data
  before(async function() {
    try {
      // Login as admin
      testData.tokens.admin = await api.login(CONFIG.adminCredentials);
      const adminClient = api.getClient('admin');

      // Create test school
      testData.school = await api.createSchool(adminClient);
      console.log(`Created test school: ${testData.school.name} (${testData.school._id})`);

      // Create school admin user
      testData.users.schoolAdmin = await api.createUser(adminClient, {
        role: 'school_admin',
        firstName: 'TestSchoolAdmin',
        lastName: 'OAuth',
        email: CONFIG.schoolAdminCredentials.email,
        password: CONFIG.schoolAdminCredentials.password
      }, testData.school._id);
      console.log(`Created school admin: ${testData.users.schoolAdmin.email}`);

      // Create OAuth client
      testData.oauthClient = await api.createOAuthClient(adminClient);
      console.log(`Created OAuth client: ${testData.oauthClient.name} (${testData.oauthClient.clientId})`);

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
      const adminClient = api.getClient('admin');
      
      // Delete OAuth client
      await adminClient.delete(`${CONFIG.baseUrl}/oauth/clients/${testData.oauthClient._id}`);
      
      // Delete test school (will cascade delete users)
      await adminClient.delete(`${CONFIG.baseUrl}/schools/${testData.school._id}`);
      
      console.log('Test cleanup completed successfully');
    } catch (error) {
      console.error('Test cleanup failed:', error);
    }
  });

  // Test authorization code flow
  describe('Authorization Code Flow', function() {
    it('should obtain an authorization code for school admin', async function() {
      try {
        testData.authorizationCode = await api.getAuthorizationCode(
          CONFIG.schoolAdminCredentials,
          testData.oauthClient.clientId,
          CONFIG.redirectUri
        );
        
        expect(testData.authorizationCode).to.be.a('string');
        expect(testData.authorizationCode).to.have.length.greaterThan(10);
        
        console.log(`Obtained authorization code: ${testData.authorizationCode}`);
      } catch (error) {
        console.error('Failed to obtain authorization code:', error);
        throw error;
      }
    });

    it('should exchange authorization code for tokens', async function() {
      try {
        const tokenResponse = await api.exchangeCodeForTokens(
          testData.authorizationCode,
          testData.oauthClient.clientId,
          testData.oauthClient.clientSecret,
          CONFIG.redirectUri
        );
        
        expect(tokenResponse).to.have.property('access_token');
        expect(tokenResponse).to.have.property('refresh_token');
        expect(tokenResponse).to.have.property('token_type', 'Bearer');
        expect(tokenResponse).to.have.property('expires_in');
        
        testData.accessToken = tokenResponse.access_token;
        testData.refreshToken = tokenResponse.refresh_token;
        
        console.log('Successfully exchanged authorization code for tokens');
      } catch (error) {
        console.error('Failed to exchange authorization code for tokens:', error);
        throw error;
      }
    });

    it('should access protected resources with access token', async function() {
      try {
        const response = await axios.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
          headers: {
            'Authorization': `Bearer ${testData.accessToken}`
          }
        });
        
        expect(response.status).to.equal(200);
        expect(response.data.school).to.have.property('_id', testData.school._id);
        
        console.log('Successfully accessed protected resource with access token');
      } catch (error) {
        console.error('Failed to access protected resource:', error);
        throw error;
      }
    });

    it('should refresh access token with refresh token', async function() {
      try {
        const refreshResponse = await api.refreshAccessToken(
          testData.refreshToken,
          testData.oauthClient.clientId,
          testData.oauthClient.clientSecret
        );
        
        expect(refreshResponse).to.have.property('access_token');
        expect(refreshResponse).to.have.property('refresh_token');
        expect(refreshResponse).to.have.property('token_type', 'Bearer');
        expect(refreshResponse).to.have.property('expires_in');
        
        // Update tokens
        testData.accessToken = refreshResponse.access_token;
        testData.refreshToken = refreshResponse.refresh_token;
        
        console.log('Successfully refreshed access token');
      } catch (error) {
        console.error('Failed to refresh access token:', error);
        throw error;
      }
    });

    it('should access protected resources with new access token', async function() {
      try {
        const response = await axios.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
          headers: {
            'Authorization': `Bearer ${testData.accessToken}`
          }
        });
        
        expect(response.status).to.equal(200);
        expect(response.data.school).to.have.property('_id', testData.school._id);
        
        console.log('Successfully accessed protected resource with new access token');
      } catch (error) {
        console.error('Failed to access protected resource with new access token:', error);
        throw error;
      }
    });
  });

  // Test token validation and revocation
  describe('Token Validation and Revocation', function() {
    it('should validate access token', async function() {
      try {
        const response = await axios.post(
          `${CONFIG.baseUrl}/oauth/introspect`,
          {
            token: testData.accessToken,
            token_type_hint: 'access_token'
          },
          {
            headers: {
              'Authorization': 'Basic ' + Buffer.from(`${testData.oauthClient.clientId}:${testData.oauthClient.clientSecret}`).toString('base64')
            }
          }
        );
        
        expect(response.status).to.equal(200);
        expect(response.data).to.have.property('active', true);
        expect(response.data).to.have.property('client_id', testData.oauthClient.clientId);
        expect(response.data).to.have.property('username', CONFIG.schoolAdminCredentials.email);
        
        console.log('Successfully validated access token');
      } catch (error) {
        console.error('Failed to validate access token:', error);
        throw error;
      }
    });

    it('should revoke access token', async function() {
      try {
        const response = await axios.post(
          `${CONFIG.baseUrl}/oauth/revoke`,
          qs.stringify({
            token: testData.accessToken,
            token_type_hint: 'access_token'
          }),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              'Authorization': 'Basic ' + Buffer.from(`${testData.oauthClient.clientId}:${testData.oauthClient.clientSecret}`).toString('base64')
            }
          }
        );
        
        expect(response.status).to.equal(200);
        
        console.log('Successfully revoked access token');
      } catch (error) {
        console.error('Failed to revoke access token:', error);
        throw error;
      }
    });

    it('should fail to access protected resources with revoked token', async function() {
      try {
        await axios.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
          headers: {
            'Authorization': `Bearer ${testData.accessToken}`
          }
        });
        
        // If we get here, the test should fail
        expect.fail('Should not be able to access protected resources with revoked token');
      } catch (error) {
        expect(error.response.status).to.equal(401);
        console.log('Successfully verified that revoked token cannot access protected resources');
      }
    });
  });

  // Test scope restrictions
  describe('Scope Restrictions', function() {
    before(async function() {
      // Get a new authorization code with limited scope
      testData.authorizationCode = await api.getAuthorizationCode(
        CONFIG.schoolAdminCredentials,
        testData.oauthClient.clientId,
        CONFIG.redirectUri,
        'read'
      );
      
      // Exchange for tokens
      const tokenResponse = await api.exchangeCodeForTokens(
        testData.authorizationCode,
        testData.oauthClient.clientId,
        testData.oauthClient.clientSecret,
        CONFIG.redirectUri
      );
      
      testData.limitedAccessToken = tokenResponse.access_token;
    });

    it('should allow read access with read scope', async function() {
      try {
        const response = await axios.get(`${CONFIG.baseUrl}/schools/${testData.school._id}`, {
          headers: {
            'Authorization': `Bearer ${testData.limitedAccessToken}`
          }
        });
        
        expect(response.status).to.equal(200);
        console.log('Successfully accessed read endpoint with read scope');
      } catch (error) {
        console.error('Failed to access read endpoint with read scope:', error);
        throw error;
      }
    });

    it('should deny write access with read scope', async function() {
      try {
        await axios.put(
          `${CONFIG.baseUrl}/schools/${testData.school._id}`,
          {
            description: 'This update should fail due to insufficient scope'
          },
          {
            headers: {
              'Authorization': `Bearer ${testData.limitedAccessToken}`
            }
          }
        );
        
        // If we get here, the test should fail
        expect.fail('Should not be able to perform write operations with read scope');
      } catch (error) {
        expect(error.response.status).to.equal(403);
        console.log('Successfully verified that write operations are denied with read scope');
      }
    });
  });
});
