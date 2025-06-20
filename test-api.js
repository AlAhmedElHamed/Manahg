import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';

// Configuration
const API_BASE_URL = 'http://localhost:5000/api';
const TIMEOUT_MS = 10000; // 10 seconds timeout for requests
const LOG_DIRECTORY = './logs';
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-');
const LOG_FILENAME = `api-test-${TIMESTAMP}.log`;
const HTML_REPORT_FILENAME = `api-test-report-${TIMESTAMP}.html`;

// Helper function to make API requests with timeout
async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Request timeout after ${TIMEOUT_MS}ms: ${url}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// Test a single endpoint and return result
async function testEndpoint(endpoint, description = '') {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log(`\nTesting ${url} ${description ? '- ' + description : ''}`);
  
  const startTime = Date.now();
  let endTime;
  let responseTime;
  
  try {
    const data = await fetchWithTimeout(url);
    endTime = Date.now();
    responseTime = endTime - startTime;
    
    console.log(`✅ ${endpoint} response (${responseTime}ms):`, data);
    
    return { 
      success: true, 
      data, 
      responseTime,
      timestamp: new Date().toISOString(),
      statusCode: 200 // Assuming success means 200 OK
    };
  } catch (error) {
    endTime = Date.now();
    responseTime = endTime - startTime;
    
    // Extract status code if it's an HTTP error
    let statusCode = 500; // Default to 500 for unknown errors
    if (error.message.includes('HTTP error! Status:')) {
      const match = error.message.match(/Status: (\d+)/);
      if (match && match[1]) {
        statusCode = parseInt(match[1], 10);
      }
    }
    
    console.error(`❌ ${endpoint} failed (${responseTime}ms):`, error.message);
    
    return { 
      success: false, 
      error: error.message,
      responseTime,
      timestamp: new Date().toISOString(),
      statusCode
    };
  }
}

async function testApiEndpoints() {
  console.log('=== CourseFunnels API Test Suite ===');
  console.log(`Starting tests at ${new Date().toLocaleString()}`);
  console.log('Base URL:', API_BASE_URL);
  
  const results = {
    passed: 0,
    failed: 0,
    endpoints: []
  };
  
  try {
    // Original endpoints from the previous test script
    const originalEndpoints = [
      { path: '/auth/me', description: 'Authentication' },
      { path: '/landing-pages', description: 'Landing Pages' },
      { path: '/affiliate/stats', description: 'Affiliate Stats' },
      { path: '/funnels', description: 'Funnels' },
      { path: '/templates', description: 'Templates' },
      { path: '/courses', description: 'Courses' },
      { path: '/payment-methods', description: 'Payment Methods' }
    ];
    
    // New endpoints based on the expanded API
    const newEndpoints = [
      // Analytics endpoints
      { path: '/analytics/dashboard/stats', description: 'Dashboard Statistics' },
      { path: '/analytics/sales', description: 'Sales Analytics' },
      { path: '/analytics/user-engagement', description: 'User Engagement' },
      
      // A/B Testing endpoints
      { path: '/ab-testing/tests', description: 'A/B Tests' },
      
      // Content endpoints
      { path: '/content-dripping/rules', description: 'Content Dripping Rules' },
      { path: '/drip-content/settings', description: 'Drip Content Settings' },
      { path: '/bundle', description: 'Course Bundles' },
      
      // User management
      { path: '/admin/users', description: 'Users List' },
      { path: '/admin/roles', description: 'User Roles' },
      
      // Marketing
      { path: '/email-marketing/campaigns', description: 'Email Campaigns' },
      { path: '/coupon', description: 'Coupon Codes' },
      
      // Integrations
      { path: '/integration', description: 'Available Integrations' },
      
      // Media
      { path: '/media-library', description: 'Media Library' },
      
      // Quiz and assessment
      { path: '/quiz', description: 'Quizzes' },
      { path: '/certificate', description: 'Certificates' },
      
      // Gamification
      { path: '/gamification/badges', description: 'Gamification Badges' },
      { path: '/gamification/leaderboard', description: 'Gamification Leaderboard' },
      
      // Billing and Subscriptions
      { path: '/billing/invoices', description: 'Billing Invoices' },
      { path: '/subscriptions/current', description: 'Current Subscription' },
      
      // Enrollment
      { path: '/enrollment/courses', description: 'Course Enrollments' },
      
      // Discussion and Forum
      { path: '/discussion/threads', description: 'Discussion Threads' },
      { path: '/forum/categories', description: 'Forum Categories' },
      
      // LTI Integration
      { path: '/lti/providers', description: 'LTI Providers' },
      
      // Audit and Logs
      { path: '/audit/logs', description: 'Audit Logs' },
      
      // AI Features
      { path: '/ai-content/generate', description: 'AI Content Generation' },
      { path: '/ai-essay-grading/settings', description: 'AI Essay Grading' }
    ];
    
    // Combine all endpoints
    const allEndpoints = [...originalEndpoints, ...newEndpoints];
    
    // Test each endpoint
    for (const endpoint of allEndpoints) {
      const result = await testEndpoint(endpoint.path, endpoint.description);
      
      results.endpoints.push({
        path: endpoint.path,
        description: endpoint.description,
        success: result.success
      });
      
      if (result.success) {
        results.passed++;
      } else {
        results.failed++;
      }
    }
    
    // Summary
    const summary = {
      timestamp: new Date().toISOString(),
      total: results.passed + results.failed,
      passed: results.passed,
      failed: results.failed,
      successRate: Math.round((results.passed / (results.passed + results.failed)) * 100),
      endpoints: results.endpoints
    };
    
    // Log to console
    console.log('\n=== Test Results ===');
    console.log(`Total: ${summary.total}`);
    console.log(`Passed: ${summary.passed}`);
    console.log(`Failed: ${summary.failed}`);
    console.log(`Success Rate: ${summary.successRate}%`);
    
    if (results.failed === 0) {
      console.log('\n✅ All API tests completed successfully!');
    } else {
      console.log('\n⚠️ Some API tests failed. See details above.');
    }
    
    // Save results to log file and generate HTML report
    try {
      // Create logs directory if it doesn't exist
      if (!fs.existsSync(LOG_DIRECTORY)) {
        fs.mkdirSync(LOG_DIRECTORY, { recursive: true });
      }
      
      // Save JSON log file
      const logFilePath = path.join(LOG_DIRECTORY, LOG_FILENAME);
      const logContent = JSON.stringify(summary, null, 2);
      fs.writeFileSync(logFilePath, logContent);
      console.log(`\n📝 Test results saved to: ${logFilePath}`);
      
      // Generate HTML report
      const htmlReportPath = path.join(LOG_DIRECTORY, HTML_REPORT_FILENAME);
      const htmlReport = generateHtmlReport(summary);
      fs.writeFileSync(htmlReportPath, htmlReport);
      console.log(`\n📈 HTML report generated: ${htmlReportPath}`);
    } catch (logError) {
      console.error(`\n❌ Failed to save log files: ${logError.message}`);
    }
  } catch (error) {
    console.error('\n❌ Test suite execution failed:', error.message);
    
    // Try to log the error
    try {
      if (!fs.existsSync(LOG_DIRECTORY)) {
        fs.mkdirSync(LOG_DIRECTORY, { recursive: true });
      }
      
      const logFilePath = path.join(LOG_DIRECTORY, LOG_FILENAME);
      const logContent = JSON.stringify({
        timestamp: new Date().toISOString(),
        error: error.message,
        stack: error.stack
      }, null, 2);
      
      fs.writeFileSync(logFilePath, logContent);
      console.log(`\n📝 Error details saved to: ${logFilePath}`);
    } catch (logError) {
      console.error(`\n❌ Failed to save error log: ${logError.message}`);
    }
  }
}

/**
 * Generate an HTML report from test results
 */
function generateHtmlReport(summary) {
  const passedEndpoints = summary.endpoints.filter(e => e.success);
  const failedEndpoints = summary.endpoints.filter(e => !e.success);
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>API Test Report - ${new Date(summary.timestamp).toLocaleString()}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }
    h1, h2, h3 {
      color: #2c3e50;
    }
    .summary {
      background-color: #f8f9fa;
      border-radius: 5px;
      padding: 15px;
      margin-bottom: 20px;
    }
    .success-rate {
      font-size: 24px;
      font-weight: bold;
    }
    .success {
      color: #28a745;
    }
    .warning {
      color: #ffc107;
    }
    .danger {
      color: #dc3545;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    th, td {
      padding: 12px 15px;
      border: 1px solid #ddd;
      text-align: left;
    }
    th {
      background-color: #f2f2f2;
    }
    tr:nth-child(even) {
      background-color: #f8f8f8;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
    }
    .status-success {
      background-color: #d4edda;
      color: #155724;
    }
    .status-fail {
      background-color: #f8d7da;
      color: #721c24;
    }
  </style>
</head>
<body>
  <h1>API Test Report</h1>
  <div class="summary">
    <p><strong>Date:</strong> ${new Date(summary.timestamp).toLocaleString()}</p>
    <p><strong>Total Endpoints:</strong> ${summary.total}</p>
    <p><strong>Passed:</strong> ${summary.passed}</p>
    <p><strong>Failed:</strong> ${summary.failed}</p>
    <p class="success-rate ${summary.successRate === 100 ? 'success' : summary.successRate > 80 ? 'warning' : 'danger'}">Success Rate: ${summary.successRate}%</p>
  </div>
  
  <h2>Passed Endpoints (${passedEndpoints.length})</h2>
  ${passedEndpoints.length > 0 ? `
  <table>
    <thead>
      <tr>
        <th>Endpoint</th>
        <th>Description</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${passedEndpoints.map(endpoint => `
      <tr>
        <td><code>${endpoint.path}</code></td>
        <td>${endpoint.description}</td>
        <td><span class="status-badge status-success">PASSED</span></td>
      </tr>
      `).join('')}
    </tbody>
  </table>
  ` : '<p>No endpoints passed.</p>'}
  
  <h2>Failed Endpoints (${failedEndpoints.length})</h2>
  ${failedEndpoints.length > 0 ? `
  <table>
    <thead>
      <tr>
        <th>Endpoint</th>
        <th>Description</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${failedEndpoints.map(endpoint => `
      <tr>
        <td><code>${endpoint.path}</code></td>
        <td>${endpoint.description}</td>
        <td><span class="status-badge status-fail">FAILED</span></td>
      </tr>
      `).join('')}
    </tbody>
  </table>
  ` : '<p>No endpoints failed.</p>'}
  
  <footer>
    <p><small>Generated by CourseFunnels API Test Suite on ${new Date().toLocaleString()}</small></p>
  </footer>
</body>
</html>`;
}

// Run the tests
testApiEndpoints();
