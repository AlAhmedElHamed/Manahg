/**
 * Course Reports API Integration Test
 * 
 * This script tests the Course Reports API endpoints to ensure they're working correctly.
 */

const axios = require('axios');
const assert = require('assert');

// Configuration
const PORT = process.env.PORT || 3000; // Default to 3000 if not specified
const API_BASE_URL = `http://localhost:${PORT}/api`;
const AUTH_TOKEN = 'YOUR_AUTH_TOKEN'; // Replace with a valid token for testing

// Test data
const testCourseId = '60a1b2c3d4e5f6g7h8i9j0k1'; // Replace with a valid course ID
const testReportData = {
  courseId: testCourseId,
  reportType: 'comprehensive',
  period: 'monthly',
  dateRange: {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    endDate: new Date().toISOString() // Now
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

// Test runner
async function runTests() {
  let createdReportId = null;
  
  console.log('🧪 Starting Course Reports API Tests');
  
  try {
    // Test 0: Check API health
    console.log('\n📋 Test 0: Check API health');
    try {
      const healthResponse = await client.get('/health');
      console.log('✅ API health check passed:', healthResponse.data);
      console.log('API is running on port:', PORT);
    } catch (error) {
      console.error('❌ API health check failed:', error.message);
      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', error.response.data);
      }
      console.log('\nTrying to continue with other tests anyway...');
    }
    // Test 1: Get all course reports
    console.log('\n📋 Test 1: Get all course reports');
    const getAllResponse = await client.get('/course-reports');
    assert(getAllResponse.status === 200, 'Expected status 200');
    assert(Array.isArray(getAllResponse.data.reports), 'Expected reports array');
    console.log('✅ Test 1 passed');
    
    // Test 2: Create a new course report
    console.log('\n📋 Test 2: Create a new course report');
    const createResponse = await client.post('/insights/course-reports', testReportData);
    assert(createResponse.status === 201, 'Expected status 201');
    assert(createResponse.data.report, 'Expected report in response');
    createdReportId = createResponse.data.report._id;
    console.log(`✅ Test 2 passed - Created report ID: ${createdReportId}`);
    
    // Test 3: Get course report by ID
    console.log('\n📋 Test 3: Get course report by ID');
    const getByIdResponse = await client.get(`/insights/course-reports/${createdReportId}`);
    assert(getByIdResponse.status === 200, 'Expected status 200');
    assert(getByIdResponse.data.report._id === createdReportId, 'Expected matching report ID');
    console.log('✅ Test 3 passed');
    
    // Test 4: Update course report
    console.log('\n📋 Test 4: Update course report');
    const updateData = {
      reportType: 'performance',
      period: 'weekly'
    };
    const updateResponse = await client.put(`/insights/course-reports/${createdReportId}`, updateData);
    assert(updateResponse.status === 200, 'Expected status 200');
    assert(updateResponse.data.report.reportType === 'performance', 'Expected updated report type');
    console.log('✅ Test 4 passed');
    
    // Test 5: Generate course report
    console.log('\n📋 Test 5: Generate course report');
    const generateData = {
      courseId: testCourseId,
      reportType: 'comprehensive',
      period: 'monthly',
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date().toISOString()
    };
    const generateResponse = await client.post('/insights/course-reports/generate', generateData);
    assert(generateResponse.status === 201, 'Expected status 201');
    assert(generateResponse.data.report, 'Expected generated report in response');
    console.log('✅ Test 5 passed');
    
    // Test 6: Get course report summary
    console.log('\n📋 Test 6: Get course report summary');
    const summaryResponse = await client.get(`/insights/course-reports/summary/${testCourseId}`);
    assert(summaryResponse.status === 200, 'Expected status 200');
    assert(summaryResponse.data.summary, 'Expected summary in response');
    console.log('✅ Test 6 passed');
    
    // Test 7: Delete course report
    console.log('\n📋 Test 7: Delete course report');
    const deleteResponse = await client.delete(`/insights/course-reports/${createdReportId}`);
    assert(deleteResponse.status === 200, 'Expected status 200');
    console.log('✅ Test 7 passed');
    
    // Test 8: Verify deletion
    console.log('\n📋 Test 8: Verify deletion');
    try {
      await client.get(`/insights/course-reports/${createdReportId}`);
      assert(false, 'Expected error for deleted report');
    } catch (error) {
      assert(error.response.status === 404, 'Expected 404 status');
      console.log('✅ Test 8 passed');
    }
    
    console.log('\n🎉 All Course Reports API tests passed!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error);
    }
  }
}

// Run the tests
runTests();
