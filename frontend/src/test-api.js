import api from './utils/api';

// Test function to check if our API configuration is working
async function testApiEndpoints() {
  console.log('Testing API endpoints...');
  
  try {
    // Test authentication endpoint
    console.log('Testing /api/auth/me endpoint...');
    const authResponse = await api.get('/api/auth/me');
    console.log('Auth endpoint response:', authResponse.data);
    
    // Test landing pages endpoint
    console.log('Testing /api/landing-pages endpoint...');
    const landingPagesResponse = await api.get('/api/landing-pages');
    console.log('Landing pages endpoint response:', landingPagesResponse.data);
    
    // Test affiliate stats endpoint
    console.log('Testing /api/affiliate/stats endpoint...');
    const affiliateStatsResponse = await api.get('/api/affiliate/stats');
    console.log('Affiliate stats endpoint response:', affiliateStatsResponse.data);
    
    console.log('All API tests completed successfully!');
  } catch (error) {
    console.error('API test failed:', error.message);
    if (error.response) {
      console.error('Error response:', error.response.data);
      console.error('Status code:', error.response.status);
    }
  }
}

// Export the test function
export default testApiEndpoints;
