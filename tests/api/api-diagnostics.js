/**
 * API Diagnostics Tool
 * 
 * This script helps diagnose issues with API endpoints by:
 * 1. Testing the API health endpoint
 * 2. Testing available routes
 * 3. Providing detailed error information
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 3000;
const API_BASE_URL = `http://localhost:${PORT}/api`;
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'YOUR_AUTH_TOKEN'; // Replace with a valid token if needed

// HTTP client with auth header
const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
  },
  // Add timeout to avoid hanging
  timeout: 5000
});

// List of endpoints to test
const endpoints = [
  // Health endpoint
  { path: '/health', method: 'GET', description: 'API Health Check' },
  
  // Course Reports endpoints
  { path: '/course-reports', method: 'GET', description: 'Get All Course Reports' },
  { path: '/course-reports/generate', method: 'POST', description: 'Generate Course Report', 
    data: { courseId: '60a1b2c3d4e5f6g7h8i9j0k1', reportType: 'comprehensive', period: 'monthly' } },
  { path: '/course-reports/summary/60a1b2c3d4e5f6g7h8i9j0k1', method: 'GET', description: 'Get Course Report Summary' },
  
  // Help Documentation endpoints
  { path: '/help', method: 'GET', description: 'Get All Help Documents' },
  { path: '/help/categories', method: 'GET', description: 'Get Help Categories' },
  { path: '/help/featured', method: 'GET', description: 'Get Featured Documents' },
  { path: '/help/popular', method: 'GET', description: 'Get Popular Documents' },
  
  // Financial Insights endpoints
  { path: '/insights/financial/overview', method: 'GET', description: 'Get Financial Overview' },
  { path: '/insights/financial/revenue-breakdown', method: 'GET', description: 'Get Revenue Breakdown' },
  
  // Student Engagement endpoints
  { path: '/insights/student-engagement/overview', method: 'GET', description: 'Get Engagement Overview' },
  { path: '/insights/student-engagement/content', method: 'GET', description: 'Get Content Engagement' },
  
  // Tenant Management endpoints
  { path: '/tenants', method: 'GET', description: 'Get All Tenants' },
  { path: '/tenants/form-data', method: 'GET', description: 'Get Tenant Form Data' },
  
  // Alternative paths to test
  { path: '/saas/course-reports', method: 'GET', description: 'Alternative: Get All Course Reports' },
  { path: '/saas/insights/course-reports', method: 'GET', description: 'Alternative: Get All Course Reports' },
  { path: '/analytics/course-reports', method: 'GET', description: 'Alternative: Get All Course Reports' }
];

// Test a single endpoint
async function testEndpoint(endpoint) {
  console.log(`\nTesting: ${endpoint.description} (${endpoint.method} ${endpoint.path})`);
  
  try {
    let response;
    if (endpoint.method === 'GET') {
      response = await client.get(endpoint.path);
    } else if (endpoint.method === 'POST') {
      response = await client.post(endpoint.path, endpoint.data || {});
    } else if (endpoint.method === 'PUT') {
      response = await client.put(endpoint.path, endpoint.data || {});
    } else if (endpoint.method === 'DELETE') {
      response = await client.delete(endpoint.path);
    }
    
    console.log('✅ Success!');
    console.log('Status:', response.status);
    // Skip headers to save space
    console.log('Data:', typeof response.data === 'object' ? 'Response received (object)' : 'Response received');
    return { success: true, endpoint };
  } catch (error) {
    console.error('❌ Failed!');
    console.error('Error:', error.message);
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', JSON.stringify(error.response.headers, null, 2));
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('No response received');
    }
    
    return { success: false, endpoint, error };
  }
}

// Run diagnostics on all endpoints
async function runDiagnostics() {
  console.log('=== API DIAGNOSTICS TOOL ===');
  console.log(`Testing API at: ${API_BASE_URL}`);
  console.log('Time:', new Date().toISOString());
  console.log('=========================');
  
  const results = {
    success: 0,
    failed: 0,
    endpoints: []
  };
  
  // Test health endpoint first
  const healthEndpoint = endpoints.find(e => e.path === '/health');
  const healthResult = await testEndpoint(healthEndpoint);
  results.endpoints.push(healthResult);
  
  if (healthResult.success) {
    results.success++;
    console.log('\n✅ API server is running and health endpoint is accessible.');
    
    // Test all other endpoints
    for (const endpoint of endpoints.filter(e => e.path !== '/health')) {
      const result = await testEndpoint(endpoint);
      results.endpoints.push(result);
      
      if (result.success) {
        results.success++;
      } else {
        results.failed++;
      }
    }
  } else {
    results.failed++;
    console.error('\n❌ API server health check failed. Other tests may not be reliable.');
  }
  
  // Print summary
  console.log('\n=== DIAGNOSTICS SUMMARY ===');
  console.log(`Total endpoints tested: ${results.success + results.failed}`);
  console.log(`Successful: ${results.success}`);
  console.log(`Failed: ${results.failed}`);
  
  if (results.success > 0) {
    console.log('\nWorking endpoints:');
    results.endpoints.filter(r => r.success).forEach(r => {
      console.log(`- ${r.endpoint.method} ${r.endpoint.path} (${r.endpoint.description})`);
    });
  }
  
  if (results.failed > 0) {
    console.log('\nFailed endpoints:');
    results.endpoints.filter(r => !r.success).forEach(r => {
      console.log(`- ${r.endpoint.method} ${r.endpoint.path} (${r.endpoint.description})`);
    });
  }
  
  return results;
}

// Run the diagnostics
runDiagnostics();
