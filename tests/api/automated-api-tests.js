/**
 * Automated API Integration Tests
 * 
 * This script automatically tests all API endpoints implemented for the CourseFunnels SaaS dashboard.
 * It runs through each endpoint, verifies responses, and reports success/failure.
 */

const axios = require('axios');
const chalk = require('chalk'); // For colorful console output

// Configuration
const PORT = process.env.PORT || 3000;
const API_BASE_URL = `http://localhost:${PORT}/api`;
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'YOUR_AUTH_TOKEN'; // Replace with a valid token or set via env var

// Test data
const testData = {
  courseId: '60a1b2c3d4e5f6g7h8i9j0k1', // Replace with valid IDs for your environment
  tenantId: '60a1b2c3d4e5f6g7h8i9j0k2',
  documentId: '60a1b2c3d4e5f6g7h8i9j0k3',
  reportData: {
    courseId: '60a1b2c3d4e5f6g7h8i9j0k1',
    reportType: 'comprehensive',
    period: 'monthly',
    dateRange: {
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date().toISOString()
    }
  },
  helpDocumentData: {
    title: 'Test Help Document',
    content: 'This is a test help document created for API testing.',
    category: 'Getting Started',
    tags: ['test', 'api', 'documentation'],
    featured: false
  }
};

// HTTP client with auth header
const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
  }
});

// Test results tracking
const results = {
  passed: 0,
  failed: 0,
  skipped: 0,
  total: 0,
  endpoints: {}
};

// Test runner
async function runTest(name, testFn) {
  results.total++;
  console.log(chalk.cyan(`\n📋 Running test: ${name}`));
  
  try {
    await testFn();
    results.passed++;
    results.endpoints[name] = 'passed';
    console.log(chalk.green(`✅ Test passed: ${name}`));
    return true;
  } catch (error) {
    results.failed++;
    results.endpoints[name] = 'failed';
    console.error(chalk.red(`❌ Test failed: ${name}`));
    console.error(chalk.red(`   Error: ${error.message}`));
    if (error.response) {
      console.error(chalk.red(`   Status: ${error.response.status}`));
      console.error(chalk.red(`   Data: ${JSON.stringify(error.response.data)}`));
    }
    return false;
  }
}

// Skip a test
function skipTest(name, reason) {
  results.total++;
  results.skipped++;
  results.endpoints[name] = 'skipped';
  console.log(chalk.yellow(`⏭️ Skipping test: ${name}`));
  console.log(chalk.yellow(`   Reason: ${reason}`));
}

// Print test results summary
function printResults() {
  console.log('\n' + chalk.bgBlue.white(' TEST RESULTS SUMMARY '));
  console.log(chalk.white(`Total tests: ${results.total}`));
  console.log(chalk.green(`Passed: ${results.passed}`));
  console.log(chalk.red(`Failed: ${results.failed}`));
  console.log(chalk.yellow(`Skipped: ${results.skipped}`));
  
  console.log('\n' + chalk.bgBlue.white(' ENDPOINT STATUS '));
  for (const [endpoint, status] of Object.entries(results.endpoints)) {
    if (status === 'passed') {
      console.log(`${chalk.green('✓')} ${endpoint}`);
    } else if (status === 'failed') {
      console.log(`${chalk.red('✗')} ${endpoint}`);
    } else {
      console.log(`${chalk.yellow('-')} ${endpoint} (skipped)`);
    }
  }
  
  if (results.failed > 0) {
    console.log('\n' + chalk.bgRed.white(' FAILED TESTS '));
    for (const [endpoint, status] of Object.entries(results.endpoints)) {
      if (status === 'failed') {
        console.log(`${chalk.red('✗')} ${endpoint}`);
      }
    }
  }
}

// Main test function
async function runAllTests() {
  console.log(chalk.bgBlue.white(' STARTING AUTOMATED API TESTS '));
  console.log(chalk.white(`Testing API at: ${API_BASE_URL}`));
  
  let healthCheckPassed = false;
  let createdReportId = null;
  let createdDocumentId = null;
  
  // Health Check Test
  healthCheckPassed = await runTest('API Health Check', async () => {
    const response = await client.get('/health');
    if (response.status !== 200 || !response.data.status === 'ok') {
      throw new Error('Health check failed');
    }
  });
  
  // Skip all other tests if health check fails
  if (!healthCheckPassed) {
    console.log(chalk.bgRed.white(' CRITICAL ERROR: API Health Check Failed '));
    console.log(chalk.red('Skipping all other tests as the API appears to be unavailable.'));
    printResults();
    return;
  }
  
  // Course Reports API Tests
  await runTest('Get All Course Reports', async () => {
    const response = await client.get('/course-reports');
    if (response.status !== 200 || !Array.isArray(response.data.reports)) {
      throw new Error('Failed to get course reports');
    }
  });
  
  await runTest('Create Course Report', async () => {
    const response = await client.post('/course-reports', testData.reportData);
    if (response.status !== 201 || !response.data.report) {
      throw new Error('Failed to create course report');
    }
    createdReportId = response.data.report._id;
  });
  
  if (createdReportId) {
    await runTest('Get Course Report by ID', async () => {
      const response = await client.get(`/course-reports/${createdReportId}`);
      if (response.status !== 200 || !response.data.report) {
        throw new Error('Failed to get course report by ID');
      }
    });
    
    await runTest('Update Course Report', async () => {
      const updateData = { reportType: 'performance', period: 'weekly' };
      const response = await client.put(`/course-reports/${createdReportId}`, updateData);
      if (response.status !== 200 || response.data.report.reportType !== 'performance') {
        throw new Error('Failed to update course report');
      }
    });
  } else {
    skipTest('Get Course Report by ID', 'No report ID available from create test');
    skipTest('Update Course Report', 'No report ID available from create test');
  }
  
  await runTest('Generate Course Report', async () => {
    const response = await client.post('/course-reports/generate', {
      courseId: testData.courseId,
      reportType: 'comprehensive',
      period: 'monthly'
    });
    if (response.status !== 201 || !response.data.report) {
      throw new Error('Failed to generate course report');
    }
  });
  
  await runTest('Get Course Report Summary', async () => {
    const response = await client.get(`/course-reports/summary/${testData.courseId}`);
    if (response.status !== 200 || !response.data.summary) {
      throw new Error('Failed to get course report summary');
    }
  });
  
  if (createdReportId) {
    await runTest('Delete Course Report', async () => {
      const response = await client.delete(`/course-reports/${createdReportId}`);
      if (response.status !== 200) {
        throw new Error('Failed to delete course report');
      }
    });
  } else {
    skipTest('Delete Course Report', 'No report ID available from create test');
  }
  
  // Help Documentation API Tests
  await runTest('Get All Help Documents', async () => {
    const response = await client.get('/help');
    if (response.status !== 200 || !Array.isArray(response.data.documents)) {
      throw new Error('Failed to get help documents');
    }
  });
  
  await runTest('Create Help Document', async () => {
    const response = await client.post('/help', testData.helpDocumentData);
    if (response.status !== 201 || !response.data.document) {
      throw new Error('Failed to create help document');
    }
    createdDocumentId = response.data.document._id;
  });
  
  if (createdDocumentId) {
    await runTest('Get Help Document by ID', async () => {
      const response = await client.get(`/help/${createdDocumentId}`);
      if (response.status !== 200 || !response.data.document) {
        throw new Error('Failed to get help document by ID');
      }
    });
    
    await runTest('Update Help Document', async () => {
      const updateData = { title: 'Updated Test Help Document', featured: true };
      const response = await client.put(`/help/${createdDocumentId}`, updateData);
      if (response.status !== 200 || response.data.document.title !== 'Updated Test Help Document') {
        throw new Error('Failed to update help document');
      }
    });
  } else {
    skipTest('Get Help Document by ID', 'No document ID available from create test');
    skipTest('Update Help Document', 'No document ID available from create test');
  }
  
  await runTest('Search Help Documents', async () => {
    const response = await client.get('/help/search', { params: { query: 'test' } });
    if (response.status !== 200 || !Array.isArray(response.data.results)) {
      throw new Error('Failed to search help documents');
    }
  });
  
  await runTest('Get Help Categories', async () => {
    const response = await client.get('/help/categories');
    if (response.status !== 200 || !Array.isArray(response.data.categories)) {
      throw new Error('Failed to get help categories');
    }
  });
  
  if (createdDocumentId) {
    await runTest('Mark Document as Helpful', async () => {
      const response = await client.post(`/help/${createdDocumentId}/helpful`);
      if (response.status !== 200) {
        throw new Error('Failed to mark document as helpful');
      }
    });
    
    await runTest('Mark Document as Not Helpful', async () => {
      const response = await client.post(`/help/${createdDocumentId}/not-helpful`);
      if (response.status !== 200) {
        throw new Error('Failed to mark document as not helpful');
      }
    });
  } else {
    skipTest('Mark Document as Helpful', 'No document ID available from create test');
    skipTest('Mark Document as Not Helpful', 'No document ID available from create test');
  }
  
  await runTest('Get Featured Documents', async () => {
    const response = await client.get('/help/featured');
    if (response.status !== 200 || !Array.isArray(response.data.documents)) {
      throw new Error('Failed to get featured documents');
    }
  });
  
  await runTest('Get Popular Documents', async () => {
    const response = await client.get('/help/popular');
    if (response.status !== 200 || !Array.isArray(response.data.documents)) {
      throw new Error('Failed to get popular documents');
    }
  });
  
  if (createdDocumentId) {
    await runTest('Delete Help Document', async () => {
      const response = await client.delete(`/help/${createdDocumentId}`);
      if (response.status !== 200) {
        throw new Error('Failed to delete help document');
      }
    });
  } else {
    skipTest('Delete Help Document', 'No document ID available from create test');
  }
  
  // Financial Insights API Tests
  await runTest('Get Financial Overview', async () => {
    const response = await client.get('/insights/financial/overview');
    if (response.status !== 200 || !response.data.overview) {
      throw new Error('Failed to get financial overview');
    }
  });
  
  await runTest('Get Revenue Breakdown', async () => {
    const response = await client.get('/insights/financial/revenue-breakdown');
    if (response.status !== 200 || !response.data.breakdown) {
      throw new Error('Failed to get revenue breakdown');
    }
  });
  
  await runTest('Get Expense Breakdown', async () => {
    const response = await client.get('/insights/financial/expense-breakdown');
    if (response.status !== 200 || !response.data.breakdown) {
      throw new Error('Failed to get expense breakdown');
    }
  });
  
  await runTest('Get Financial Metrics', async () => {
    const response = await client.get('/insights/financial/metrics');
    if (response.status !== 200 || !response.data.metrics) {
      throw new Error('Failed to get financial metrics');
    }
  });
  
  // Student Engagement API Tests
  await runTest('Get Engagement Overview', async () => {
    const response = await client.get('/insights/student-engagement/overview');
    if (response.status !== 200 || !response.data.overview) {
      throw new Error('Failed to get engagement overview');
    }
  });
  
  await runTest('Get Content Engagement', async () => {
    const response = await client.get('/insights/student-engagement/content');
    if (response.status !== 200 || !response.data.engagement) {
      throw new Error('Failed to get content engagement');
    }
  });
  
  await runTest('Get Student Activity', async () => {
    const response = await client.get('/insights/student-engagement/activity');
    if (response.status !== 200 || !response.data.activity) {
      throw new Error('Failed to get student activity');
    }
  });
  
  await runTest('Get Engagement Segments', async () => {
    const response = await client.get('/insights/student-engagement/segments');
    if (response.status !== 200 || !response.data.segments) {
      throw new Error('Failed to get engagement segments');
    }
  });
  
  // Tenant Management API Tests
  await runTest('Get All Tenants', async () => {
    const response = await client.get('/tenants');
    if (response.status !== 200 || !Array.isArray(response.data.tenants)) {
      throw new Error('Failed to get tenants');
    }
  });
  
  await runTest('Get Tenant Form Data', async () => {
    const response = await client.get('/tenants/form-data');
    if (response.status !== 200 || !response.data.formData) {
      throw new Error('Failed to get tenant form data');
    }
  });
  
  await runTest('Check Domain Availability', async () => {
    const response = await client.get('/tenants/check-domain', { params: { domain: 'test-domain' } });
    if (response.status !== 200 || response.data.available === undefined) {
      throw new Error('Failed to check domain availability');
    }
  });
  
  // Print test results summary
  printResults();
}

// Install chalk if not already installed
async function ensureDependencies() {
  try {
    require.resolve('chalk');
    console.log('Chalk is already installed, proceeding with tests...');
    return true;
  } catch (e) {
    console.log('Installing chalk package for colorful output...');
    try {
      const { execSync } = require('child_process');
      execSync('npm install chalk@4.1.2', { stdio: 'inherit' });
      console.log('Chalk installed successfully!');
      return true;
    } catch (error) {
      console.error('Failed to install chalk. Proceeding without colors...');
      // Create a simple chalk replacement
      global.chalk = {
        red: (text) => text,
        green: (text) => text,
        blue: (text) => text,
        yellow: (text) => text,
        cyan: (text) => text,
        white: (text) => text,
        bgRed: { white: (text) => text },
        bgBlue: { white: (text) => text },
        bgGreen: { white: (text) => text }
      };
      return false;
    }
  }
}

// Run the tests
(async () => {
  await ensureDependencies();
  await runAllTests();
})();
