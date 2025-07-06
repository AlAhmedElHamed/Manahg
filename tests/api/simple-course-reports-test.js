/**
 * Simple Course Reports API Test
 * 
 * This script tests the Course Reports API endpoint to verify connectivity.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 3000;
const API_BASE_URL = `http://localhost:${PORT}/api`;
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'YOUR_AUTH_TOKEN'; // Replace with a valid token

// HTTP client with auth header
const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
  }
});

async function testCourseReportsEndpoint() {
  console.log('Testing Course Reports API endpoints...');
  
  // Test different endpoint paths to see which one works
  const endpoints = [
    '/course-reports',
    '/insights/course-reports',
    '/saas/insights/course-reports',
    '/analytics/course-reports',
    '/reports/course'
  ];
  
  for (const endpoint of endpoints) {
    console.log(`\nTrying endpoint: ${endpoint}`);
    try {
      const response = await client.get(endpoint);
      console.log('✅ Success!');
      console.log('Status:', response.status);
      console.log('Data:', JSON.stringify(response.data, null, 2));
      return true;
    } catch (error) {
      console.error(`❌ Failed for ${endpoint}`);
      console.error('Error:', error.message);
      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', JSON.stringify(error.response.data, null, 2));
      }
    }
  }
  
  console.log('\n❌ All endpoint attempts failed.');
  return false;
}

// Run the test
testCourseReportsEndpoint();
