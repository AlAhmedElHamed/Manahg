/**
 * Direct Endpoint Test
 * 
 * This script directly tests a single endpoint with detailed error reporting
 * to help diagnose routing issues.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

// Test a specific endpoint with detailed logs
async function testDirectEndpoint(path) {
  console.log(`\n=== Testing endpoint: ${path} ===`);
  console.log(`URL: ${BASE_URL}${path}`);
  
  try {
    const response = await axios.get(`${BASE_URL}${path}`, {
      headers: {
        'Accept': 'application/json',
        'X-Debug-Info': 'true'
      }
    });
    
    console.log('✅ Success!');
    console.log('Status:', response.status);
    console.log('Headers:', JSON.stringify(response.headers, null, 2));
    console.log('Data:', JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.log('❌ Failed!');
    console.log('Error:', error.message);
    
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Headers:', JSON.stringify(error.response.headers, null, 2));
      console.log('Data:', typeof error.response.data === 'string'
        ? error.response.data.substring(0, 100) + '...'
        : JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log('No response received. Request details:', error.request._currentUrl);
    }
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('=== DIRECT ENDPOINT TEST ===');
  console.log(`Testing API at: ${BASE_URL}`);
  console.log('Time:', new Date().toISOString());
  
  // Test the health endpoint as a control
  await testDirectEndpoint('/api/health');
  
  // Test each SaaS dashboard endpoint directly
  const endpoints = [
    '/api/course-reports',
    '/api/tenants',
    '/api/help',
    '/api/insights/financial',
    '/api/insights/student-engagement',
    '/api/insights/sales',
    '/api/insights/revenue'
  ];
  
  for (const endpoint of endpoints) {
    await testDirectEndpoint(endpoint);
  }
}

// Run the tests
runTests();
