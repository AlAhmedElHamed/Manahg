/**
 * Single Route Test
 * 
 * This script tests a single route with various prefixes to help diagnose routing issues.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

// Test a specific route with different prefixes
async function testSingleRoute(endpoint) {
  console.log(`\n=== Testing endpoint: ${endpoint} ===`);
  
  // Try different prefixes
  const prefixes = [
    '/api',
    '/api/saas',
    '/saas',
    '/api/dashboard',
    '/dashboard',
    '/api/v1',
    '' // No prefix
  ];
  
  for (const prefix of prefixes) {
    const fullPath = `${BASE_URL}${prefix}${endpoint}`;
    console.log(`\nTesting: ${fullPath}`);
    
    try {
      const response = await axios.get(fullPath);
      console.log('✅ Success!');
      console.log('Status:', response.status);
      console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.log('❌ Failed!');
      console.log('Error:', error.message);
      
      if (error.response) {
        console.log('Status:', error.response.status);
        if (error.response.data) {
          console.log('Data:', typeof error.response.data === 'string' 
            ? error.response.data.substring(0, 100) + '...' 
            : JSON.stringify(error.response.data, null, 2));
        }
      }
    }
  }
}

// Main function
async function runTest() {
  console.log('=== SINGLE ROUTE TEST ===');
  console.log(`Testing API at: ${BASE_URL}`);
  console.log('Time:', new Date().toISOString());
  
  // First test health endpoint as a control
  await testSingleRoute('/health');
  
  // Test one of the SaaS dashboard endpoints
  await testSingleRoute('/tenants');
}

// Run the test
runTest();
