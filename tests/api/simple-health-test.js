/**
 * Simple API Health Check Test
 * 
 * This script tests the API health endpoint to verify basic connectivity.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const API_BASE_URL = `http://localhost:${PORT}/api`;

async function testApiHealth() {
  console.log(`Testing API health at: ${API_BASE_URL}/health`);
  
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    console.log('✅ API health check successful!');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.error('❌ API health check failed!');
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

// Run the test
testApiHealth();
