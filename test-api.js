import fetch from 'node-fetch';

async function testApiEndpoints() {
  console.log('Testing API endpoints...');
  
  try {
    // Test authentication endpoint
    console.log('\nTesting /api/auth/me endpoint...');
    const authResponse = await fetch('http://localhost:5000/api/auth/me');
    if (!authResponse.ok) {
      throw new Error(`HTTP error! Status: ${authResponse.status}`);
    }
    const authData = await authResponse.json();
    console.log('Auth endpoint response:', authData);
    
    // Test landing pages endpoint
    console.log('\nTesting /api/landing-pages endpoint...');
    const landingPagesResponse = await fetch('http://localhost:5000/api/landing-pages');
    if (!landingPagesResponse.ok) {
      throw new Error(`HTTP error! Status: ${landingPagesResponse.status}`);
    }
    const landingPagesData = await landingPagesResponse.json();
    console.log('Landing pages endpoint response:', landingPagesData);
    
    // Test affiliate stats endpoint
    console.log('\nTesting /api/affiliate/stats endpoint...');
    const affiliateStatsResponse = await fetch('http://localhost:5000/api/affiliate/stats');
    if (!affiliateStatsResponse.ok) {
      throw new Error(`HTTP error! Status: ${affiliateStatsResponse.status}`);
    }
    const affiliateStatsData = await affiliateStatsResponse.json();
    console.log('Affiliate stats endpoint response:', affiliateStatsData);
    
    // Test funnels endpoint
    console.log('\nTesting /api/funnels endpoint...');
    const funnelsResponse = await fetch('http://localhost:5000/api/funnels');
    if (!funnelsResponse.ok) {
      throw new Error(`HTTP error! Status: ${funnelsResponse.status}`);
    }
    const funnelsData = await funnelsResponse.json();
    console.log('Funnels endpoint response:', funnelsData);
    
    // Test templates endpoint
    console.log('\nTesting /api/templates endpoint...');
    const templatesResponse = await fetch('http://localhost:5000/api/templates');
    if (!templatesResponse.ok) {
      throw new Error(`HTTP error! Status: ${templatesResponse.status}`);
    }
    const templatesData = await templatesResponse.json();
    console.log('Templates endpoint response:', templatesData);
    
    // Test courses endpoint
    console.log('\nTesting /api/courses endpoint...');
    const coursesResponse = await fetch('http://localhost:5000/api/courses');
    if (!coursesResponse.ok) {
      throw new Error(`HTTP error! Status: ${coursesResponse.status}`);
    }
    const coursesData = await coursesResponse.json();
    console.log('Courses endpoint response:', coursesData);
    
    // Test payment methods endpoint
    console.log('\nTesting /api/payment-methods endpoint...');
    const paymentMethodsResponse = await fetch('http://localhost:5000/api/payment-methods');
    if (!paymentMethodsResponse.ok) {
      throw new Error(`HTTP error! Status: ${paymentMethodsResponse.status}`);
    }
    const paymentMethodsData = await paymentMethodsResponse.json();
    console.log('Payment methods endpoint response:', paymentMethodsData);
    
    console.log('\nAll API tests completed successfully!');
  } catch (error) {
    console.error('API test failed:', error.message);
  }
}

// Run the tests
testApiEndpoints();
