/**
 * Simple Test for Course Reports API
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const API_BASE_URL = `http://localhost:${PORT}/api`;

async function testCourseReportsEndpoint() {
  console.log(`Testing Course Reports API at: ${API_BASE_URL}/course-reports`);
  
  try {
    const response = await axios.get(`${API_BASE_URL}/course-reports`);
    console.log('✅ Success!');
    console.log('Status:', response.status);
    return true;
  } catch (error) {
    console.error('❌ Failed!');
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
    return false;
  }
}

// Run the test
testCourseReportsEndpoint();
