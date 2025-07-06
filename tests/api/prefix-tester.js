/**
 * API Prefix Tester
 * 
 * This script tests different API prefix combinations to find the correct route path.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

// Test a specific endpoint with various path prefixes
async function testEndpointWithPrefixes(endpoint) {
  console.log(`\nTesting endpoint: ${endpoint}`);
  
  // Try different prefixes
  const prefixes = [
    '/api',                    // Standard API prefix
    '/api/saas',               // SaaS prefix
    '/api/dashboard',          // Dashboard prefix
    '/api/v1',                 // Version prefix
    '/saas',                   // Direct SaaS prefix
    '/dashboard',              // Direct dashboard prefix
    '/api/admin/saas',         // Admin SaaS prefix
    '/api/insights',           // Insights prefix
    '/api/analytics'           // Analytics prefix
  ];
  
  for (const prefix of prefixes) {
    const fullPath = `${BASE_URL}${prefix}${endpoint}`;
    console.log(`\nTrying: ${fullPath}`);
    
    try {
      const response = await axios.get(fullPath, { timeout: 3000 });
      console.log('✅ Success!');
      console.log('Status:', response.status);
      return { success: true, path: fullPath };
    } catch (error) {
      console.log('❌ Failed!');
      console.log('Error:', error.message);
      
      if (error.response) {
        console.log('Status:', error.response.status);
      } else if (error.request) {
        console.log('No response received');
      }
    }
  }
  
  console.log('❌ All prefix attempts failed for this endpoint.');
  return { success: false };
}

// Main function to test endpoints
async function testPrefixes() {
  console.log('=== API PREFIX TESTER ===');
  console.log(`Testing API at: ${BASE_URL}`);
  console.log('Time:', new Date().toISOString());
  console.log('=========================');
  
  // Test endpoints
  const endpoints = [
    '/course-reports',
    '/tenants',
    '/help',
    '/insights/financial',
    '/insights/student-engagement'
  ];
  
  for (const endpoint of endpoints) {
    await testEndpointWithPrefixes(endpoint);
  }
}

// Run the tests
testPrefixes();
