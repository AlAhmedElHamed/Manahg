/**
 * Authentication Token Retrieval Script
 * 
 * This script helps get an authentication token for API testing.
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Test user credentials - replace with valid credentials
const credentials = {
  email: 'admin@example.com',
  password: 'password123'
};

async function getAuthToken() {
  try {
    console.log('🔑 Attempting to get authentication token...');
    
    const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
    
    if (response.data && response.data.token) {
      console.log('✅ Authentication successful!');
      console.log('\nToken for testing:');
      console.log(response.data.token);
      console.log('\nUse this token in your test scripts by replacing YOUR_AUTH_TOKEN with the token above.');
      return response.data.token;
    } else {
      console.error('❌ Authentication failed: No token in response');
      console.error(response.data);
    }
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error);
    }
  }
}

// Run the function
getAuthToken();
