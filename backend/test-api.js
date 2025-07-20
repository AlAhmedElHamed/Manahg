/**
 * Manahg API Testing Script
 * 
 * This script tests various API endpoints to ensure they're working correctly
 * after the rebranding from manahg to Manahg.
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = null;

// Test user credentials
const TEST_USER = {
  email: 'test@manahg.com',
  password: 'testpassword123'
};

// Helper functions with simple console formatting
const log = {
  info: (msg) => console.log(`[INFO] ${msg}`),
  success: (msg) => console.log(`[SUCCESS] ${msg}`),
  error: (msg) => console.log(`[ERROR] ${msg}`),
  warning: (msg) => console.log(`[WARNING] ${msg}`)
};

// API client with authentication handling
const api = {
  client: axios.create({
    baseURL: API_BASE_URL,
    timeout: 5000,
    headers: {
      'Content-Type': 'application/json'
    }
  }),

  setAuthToken(token) {
    authToken = token;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },

  async get(url, config = {}) {
    try {
      const response = await this.client.get(url, config);
      return response.data;
    } catch (error) {
      handleApiError(error, url, 'GET');
      return null;
    }
  },

  async post(url, data = {}, config = {}) {
    try {
      const response = await this.client.post(url, data, config);
      return response.data;
    } catch (error) {
      handleApiError(error, url, 'POST');
      return null;
    }
  },

  async put(url, data = {}, config = {}) {
    try {
      const response = await this.client.put(url, data, config);
      return response.data;
    } catch (error) {
      handleApiError(error, url, 'PUT');
      return null;
    }
  },

  async delete(url, config = {}) {
    try {
      const response = await this.client.delete(url, config);
      return response.data;
    } catch (error) {
      handleApiError(error, url, 'DELETE');
      return null;
    }
  }
};

// Error handler
function handleApiError(error, url, method) {
  if (error.response) {
    log.error(`${method} ${url} - Status: ${error.response.status}`);
    log.error(`Response: ${JSON.stringify(error.response.data, null, 2)}`);
  } else if (error.request) {
    log.error(`${method} ${url} - No response received`);
    log.error(`Connection details: ${API_BASE_URL}${url}`);
    log.error(`Make sure the server is running on port 5000`);
  } else {
    log.error(`${method} ${url} - Error: ${error.message}`);
  }
}

// Test functions
async function testHealthCheck() {
  log.info('Testing API health check...');
  const response = await api.get('/health');
  
  if (response && response.status === 'ok') {
    log.success('Health check endpoint is working');
    return true;
  } else {
    log.error('Health check endpoint failed');
    return false;
  }
}

async function testAuth() {
  log.info('Testing authentication...');
  
  try {
    // Try to login
    const loginResponse = await api.post('/auth/login', TEST_USER);
    
    if (loginResponse && loginResponse.token) {
      api.setAuthToken(loginResponse.token);
      log.success('Authentication successful');
      return true;
    } else {
      log.error('Authentication failed - No token received');
      return false;
    }
  } catch (error) {
    log.error('Authentication failed with error');
    return false;
  }
}

async function testUserProfile() {
  log.info('Testing user profile endpoint...');
  
  if (!authToken) {
    log.warning('Skipping user profile test - Not authenticated');
    return false;
  }
  
  const response = await api.get('/user/profile');
  
  if (response && response.user) {
    log.success('User profile endpoint is working');
    return true;
  } else {
    log.error('User profile endpoint failed');
    return false;
  }
}

async function testCourses() {
  log.info('Testing courses endpoint...');
  
  const response = await api.get('/courses');
  
  if (response) {
    log.success('Courses endpoint is working');
    return true;
  } else {
    log.error('Courses endpoint failed');
    return false;
  }
}

// Main test runner
async function runTests() {
  log.info('Starting Manahg API tests...');
  
  // Test health check endpoint
  const healthCheckOk = await testHealthCheck();
  
  // Test authentication if health check passed
  let authOk = false;
  if (healthCheckOk) {
    authOk = await testAuth();
  }
  
  // Test user profile if authenticated
  if (authOk) {
    await testUserProfile();
  }
  
  // Test courses endpoint
  await testCourses();
  
  log.info('API tests completed');
}

// Run the tests
runTests().catch(error => {
  log.error(`Test runner error: ${error.message}`);
});
