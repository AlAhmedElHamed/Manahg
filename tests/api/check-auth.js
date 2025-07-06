/**
 * Authentication Check Script
 * 
 * This script tests if authentication might be blocking access to the endpoints.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const API_BASE_URL = `http://localhost:${PORT}/api`;

// Test function with authentication token
async function testWithAuth(endpoint, token = null) {
  console.log(`\nTesting endpoint: ${endpoint}`);
  
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log('Using authentication token');
  } else {
    console.log('No authentication token provided');
  }
  
  try {
    const response = await axios.get(`${API_BASE_URL}${endpoint}`, { headers });
    console.log('✅ Success!');
    console.log('Status:', response.status);
    return true;
  } catch (error) {
    console.log('❌ Failed!');
    console.log('Error:', error.message);
    
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data));
      
      // Check if it's an authentication error
      if (error.response.status === 401 || 
          (error.response.data && 
           (error.response.data.error === 'Unauthorized' || 
            error.response.data.message === 'Unauthorized' ||
            error.response.data.error === 'Authentication required'))) {
        console.log('⚠️ Authentication error detected - endpoint exists but requires authentication');
        return { authRequired: true };
      }
    }
    return false;
  }
}

// Main function
async function checkAuthRequirements() {
  console.log('=== AUTHENTICATION CHECK ===');
  console.log(`Testing API at: ${API_BASE_URL}`);
  
  // First test health endpoint (should work without auth)
  console.log('\nTesting health endpoint (should not require auth):');
  await testWithAuth('/health');
  
  // Test SaaS dashboard endpoints without auth
  const endpoints = [
    '/course-reports',
    '/tenants',
    '/help',
    '/insights/financial',
    '/insights/student-engagement'
  ];
  
  console.log('\n=== Testing endpoints without authentication ===');
  for (const endpoint of endpoints) {
    await testWithAuth(endpoint);
  }
  
  // If you have a token, you could test with it
  const token = process.env.AUTH_TOKEN;
  if (token) {
    console.log('\n=== Testing endpoints with authentication token ===');
    for (const endpoint of endpoints) {
      await testWithAuth(endpoint, token);
    }
  } else {
    console.log('\n⚠️ No AUTH_TOKEN environment variable found. Skipping authenticated tests.');
    console.log('To test with authentication, set the AUTH_TOKEN environment variable.');
  }
}

// Run the checks
checkAuthRequirements();
