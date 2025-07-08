/**
 * Route Inspector
 * 
 * This script checks for available routes on the server and logs detailed information
 * about each route's path, method, and middleware.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

// Test specific routes with detailed logging
async function testRoute(path, method = 'GET') {
  console.log(`\nTesting ${method} ${path}`);
  
  try {
    const response = await axios({
      method: method,
      url: `${BASE_URL}${path}`,
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Routes': 'true' // Custom header to request route debugging info
      }
    });
    
    console.log('✅ Success!');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.log('❌ Failed!');
    console.log('Error:', error.message);
    
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data, null, 2));
      
      // Check for route debugging info
      if (error.response.headers['x-routes-debug']) {
        console.log('Route Debug Info:', error.response.headers['x-routes-debug']);
      }
    }
    return false;
  }
}

// Test a route with different prefixes
async function testRouteWithPrefixes(endpoint) {
  // Try different prefixes for SaaS dashboard routes
  const prefixes = [
    '/api',
    '/api/saas',
    '/saas',
    '/api/dashboard',
    '/dashboard'
  ];
  
  for (const prefix of prefixes) {
    await testRoute(`${prefix}${endpoint}`);
  }
}

// Main function
async function inspectRoutes() {
  console.log('=== ROUTE INSPECTOR ===');
  console.log(`Testing API at: ${BASE_URL}`);
  console.log('Time:', new Date().toISOString());
  
  // First test health endpoint
  await testRoute('/api/health');
  
  // Test SaaS dashboard endpoints with different prefixes
  const endpoints = [
    '/course-reports',
    '/tenants',
    '/help',
    '/insights/financial',
    '/insights/student-engagement'
  ];
  
  for (const endpoint of endpoints) {
    console.log(`\n=== Testing endpoint: ${endpoint} with different prefixes ===`);
    await testRouteWithPrefixes(endpoint);
  }
  
  // Test route listing endpoint (if available)
  console.log('\n=== Requesting route list ===');
  await testRoute('/api/debug/routes');
}

// Run the inspector
inspectRoutes();
