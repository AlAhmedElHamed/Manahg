/**
 * Help Documentation API Integration Test
 * 
 * This script tests the Help Documentation API endpoints to ensure they're working correctly.
 */

const axios = require('axios');
const assert = require('assert');

// Configuration
const API_BASE_URL = 'http://localhost:5000/api';
const AUTH_TOKEN = 'YOUR_AUTH_TOKEN'; // Replace with a valid token for testing

// Test data
const testDocumentData = {
  title: 'Test Help Document',
  content: 'This is a test help document created for API testing.',
  category: 'Getting Started',
  tags: ['test', 'api', 'documentation'],
  featured: false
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
  let createdDocumentId = null;
  
  console.log('🧪 Starting Help Documentation API Tests');
  
  try {
    // Test 1: Get all help documents
    console.log('\n📋 Test 1: Get all help documents');
    const getAllResponse = await client.get('/help');
    assert(getAllResponse.status === 200, 'Expected status 200');
    assert(Array.isArray(getAllResponse.data.documents), 'Expected documents array');
    console.log('✅ Test 1 passed');
    
    // Test 2: Create a new help document
    console.log('\n📋 Test 2: Create a new help document');
    const createResponse = await client.post('/help', testDocumentData);
    assert(createResponse.status === 201, 'Expected status 201');
    assert(createResponse.data.document, 'Expected document in response');
    createdDocumentId = createResponse.data.document._id;
    console.log(`✅ Test 2 passed - Created document ID: ${createdDocumentId}`);
    
    // Test 3: Get help document by ID
    console.log('\n📋 Test 3: Get help document by ID');
    const getByIdResponse = await client.get(`/help/${createdDocumentId}`);
    assert(getByIdResponse.status === 200, 'Expected status 200');
    assert(getByIdResponse.data.document._id === createdDocumentId, 'Expected matching document ID');
    console.log('✅ Test 3 passed');
    
    // Test 4: Update help document
    console.log('\n📋 Test 4: Update help document');
    const updateData = {
      title: 'Updated Test Help Document',
      featured: true
    };
    const updateResponse = await client.put(`/help/${createdDocumentId}`, updateData);
    assert(updateResponse.status === 200, 'Expected status 200');
    assert(updateResponse.data.document.title === 'Updated Test Help Document', 'Expected updated title');
    assert(updateResponse.data.document.featured === true, 'Expected updated featured status');
    console.log('✅ Test 4 passed');
    
    // Test 5: Search help documents
    console.log('\n📋 Test 5: Search help documents');
    const searchResponse = await client.get('/help/search', { params: { query: 'Updated Test' } });
    assert(searchResponse.status === 200, 'Expected status 200');
    assert(searchResponse.data.results.length > 0, 'Expected search results');
    console.log('✅ Test 5 passed');
    
    // Test 6: Get help categories
    console.log('\n📋 Test 6: Get help categories');
    const categoriesResponse = await client.get('/help/categories');
    assert(categoriesResponse.status === 200, 'Expected status 200');
    assert(Array.isArray(categoriesResponse.data.categories), 'Expected categories array');
    console.log('✅ Test 6 passed');
    
    // Test 7: Mark document as helpful
    console.log('\n📋 Test 7: Mark document as helpful');
    const helpfulResponse = await client.post(`/help/${createdDocumentId}/helpful`);
    assert(helpfulResponse.status === 200, 'Expected status 200');
    assert(helpfulResponse.data.helpfulCount > 0, 'Expected helpful count to increase');
    console.log('✅ Test 7 passed');
    
    // Test 8: Mark document as not helpful
    console.log('\n📋 Test 8: Mark document as not helpful');
    const notHelpfulResponse = await client.post(`/help/${createdDocumentId}/not-helpful`);
    assert(notHelpfulResponse.status === 200, 'Expected status 200');
    assert(notHelpfulResponse.data.notHelpfulCount > 0, 'Expected not helpful count to increase');
    console.log('✅ Test 8 passed');
    
    // Test 9: Get featured documents
    console.log('\n📋 Test 9: Get featured documents');
    const featuredResponse = await client.get('/help/featured');
    assert(featuredResponse.status === 200, 'Expected status 200');
    assert(Array.isArray(featuredResponse.data.documents), 'Expected documents array');
    console.log('✅ Test 9 passed');
    
    // Test 10: Get popular documents
    console.log('\n📋 Test 10: Get popular documents');
    const popularResponse = await client.get('/help/popular');
    assert(popularResponse.status === 200, 'Expected status 200');
    assert(Array.isArray(popularResponse.data.documents), 'Expected documents array');
    console.log('✅ Test 10 passed');
    
    // Test 11: Delete help document
    console.log('\n📋 Test 11: Delete help document');
    const deleteResponse = await client.delete(`/help/${createdDocumentId}`);
    assert(deleteResponse.status === 200, 'Expected status 200');
    console.log('✅ Test 11 passed');
    
    // Test 12: Verify deletion
    console.log('\n📋 Test 12: Verify deletion');
    try {
      await client.get(`/help/${createdDocumentId}`);
      assert(false, 'Expected error for deleted document');
    } catch (error) {
      assert(error.response.status === 404, 'Expected 404 status');
      console.log('✅ Test 12 passed');
    }
    
    console.log('\n🎉 All Help Documentation API tests passed!');
    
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
