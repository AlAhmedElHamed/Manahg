/**
 * API Route Inspector
 * 
 * This script helps diagnose issues with API endpoints by:
 * 1. Testing the API health endpoint
 * 2. Testing various route paths with different prefixes
 * 3. Providing detailed error information
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

// Test a specific endpoint with various path prefixes
async function testEndpointWithPrefixes(basePath, endpoint) {
  console.log(`\nTesting endpoint: ${endpoint}`);
  
  // Try different prefixes
  const prefixes = [
    '',                 // No prefix
    '/api',             // Standard API prefix
    '/api/saas',        // SaaS prefix
    '/saas',            // Alternative SaaS prefix
    '/api/v1',          // Version prefix
    '/v1/api'           // Alternative version prefix
  ];
  
  for (const prefix of prefixes) {
    const fullPath = `${BASE_URL}${prefix}${basePath}${endpoint}`;
    console.log(`\nTrying: ${fullPath}`);
    
    try {
      const response = await axios.get(fullPath, { timeout: 3000 });
      console.log('✅ Success!');
      console.log('Status:', response.status);
      console.log('Headers:', JSON.stringify({
        'content-type': response.headers['content-type'],
        'x-powered-by': response.headers['x-powered-by']
      }));
      console.log('Data sample:', typeof response.data === 'object' ? 'Object received' : 'Data received');
      return { success: true, path: fullPath };
    } catch (error) {
      console.log('❌ Failed!');
      console.log('Error:', error.message);
      
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Data:', JSON.stringify(error.response.data));
      } else if (error.request) {
        console.log('No response received');
      }
    }
  }
  
  console.log('❌ All prefix attempts failed for this endpoint.');
  return { success: false };
}

// Main function to test multiple endpoints
async function inspectApiRoutes() {
  console.log('=== API ROUTE INSPECTOR ===');
  console.log(`Testing API at: ${BASE_URL}`);
  console.log('Time:', new Date().toISOString());
  console.log('=========================');
  
  // First test health endpoint
  console.log('\nTesting health endpoint...');
  const healthResult = await testEndpointWithPrefixes('', '/health');
  
  if (healthResult.success) {
    console.log('\n✅ API server is accessible.');
    
    // Test SaaS dashboard endpoints
    const endpoints = [
      { basePath: '/course-reports', name: 'Course Reports' },
      { basePath: '/tenants', name: 'Tenants' },
      { basePath: '/help', name: 'Help Documentation' },
      { basePath: '/insights/financial', name: 'Financial Insights' },
      { basePath: '/insights/student-engagement', name: 'Student Engagement' }
    ];
    
    const results = [];
    
    for (const endpoint of endpoints) {
      console.log(`\n=== Testing ${endpoint.name} API ===`);
      const result = await testEndpointWithPrefixes(endpoint.basePath, '');
      results.push({ ...endpoint, result });
    }
    
    // Print summary
    console.log('\n=== INSPECTION SUMMARY ===');
    console.log(`Total endpoints tested: ${endpoints.length}`);
    
    const successful = results.filter(r => r.result.success);
    console.log(`Successful: ${successful.length}`);
    
    if (successful.length > 0) {
      console.log('\nWorking endpoints:');
      successful.forEach(r => {
        console.log(`- ${r.name}: ${r.result.path}`);
      });
    }
    
    const failed = results.filter(r => !r.result.success);
    console.log(`Failed: ${failed.length}`);
    
    if (failed.length > 0) {
      console.log('\nFailed endpoints:');
      failed.forEach(r => {
        console.log(`- ${r.name}`);
      });
    }
  } else {
    console.log('\n❌ API server health check failed. Other tests may not be reliable.');
  }
}

// Run the inspection
inspectApiRoutes();
