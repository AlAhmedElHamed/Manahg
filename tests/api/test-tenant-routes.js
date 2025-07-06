/**
 * Simple Test for Tenant API
 * 
 * This script tests the Tenant API endpoint to verify connectivity.
 */

const axios = require('axios');

// Configuration
const PORT = process.env.PORT || 5000;
const API_BASE_URL = `http://localhost:${PORT}/api`;

async function testTenantEndpoint() {
  console.log(`Testing Tenant API at: ${API_BASE_URL}/tenants`);
  
  try {
    const response = await axios.get(`${API_BASE_URL}/tenants`);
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
testTenantEndpoint();
