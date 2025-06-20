// Artillery Custom Processors for Marketplace Performance Testing
// This file contains custom functions for data generation, processing, and reporting

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Generate test data for performance testing
function generateTestData(context, events, done) {
  // Generate random user data
  const userCount = 1000;
  const courseCount = 500;
  const testData = [];
  
  console.log('Generating test data for performance testing...');
  
  for (let i = 0; i < userCount; i++) {
    const userId = i + 1;
    const username = `testuser${userId}`;
    const email = `testuser${userId}@example.com`;
    const searchTerm = getRandomSearchTerm();
    const category = getRandomCategory();
    const courseId = Math.floor(Math.random() * courseCount) + 1;
    
    testData.push({
      username,
      email,
      search_term: searchTerm,
      category,
      course_id: courseId
    });
  }
  
  // Write test data to CSV file
  const csvHeader = 'username,email,search_term,category,course_id\n';
  const csvData = testData.map(row => 
    `${row.username},${row.email},${row.search_term},${row.category},${row.course_id}`
  ).join('\n');
  
  const csvContent = csvHeader + csvData;
  
  try {
    fs.writeFileSync(path.join(__dirname, 'test-data.csv'), csvContent);
    console.log(`Generated test data for ${userCount} users and ${courseCount} courses`);
  } catch (error) {
    console.error('Error writing test data:', error);
  }
  
  return done();
}

// Generate performance report
function generateReport(context, events, done) {
  const report = {
    timestamp: new Date().toISOString(),
    test_duration: context.vars.test_duration || 'unknown',
    total_requests: context._requestCount || 0,
    scenarios_completed: context._scenarioCount || 0,
    performance_metrics: {
      avg_response_time: context._avgResponseTime || 0,
      p95_response_time: context._p95ResponseTime || 0,
      p99_response_time: context._p99ResponseTime || 0,
      error_rate: context._errorRate || 0,
      throughput: context._throughput || 0
    },
    recommendations: generatePerformanceRecommendations(context)
  };
  
  try {
    const reportPath = path.join(__dirname, `performance-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log('Performance report generated:', reportPath);
  } catch (error) {
    console.error('Error generating report:', error);
  }
  
  return done();
}

// Custom authentication handler
function authenticateUser(requestParams, context, ee, next) {
  // Add custom authentication logic
  const token = generateJWTToken(context.vars.username);
  requestParams.headers = requestParams.headers || {};
  requestParams.headers['Authorization'] = `Bearer ${token}`;
  
  return next();
}

// Custom error handler
function handleError(requestParams, response, context, ee, next) {
  if (response.statusCode >= 400) {
    console.error(`Error ${response.statusCode}: ${response.body}`);
    
    // Log error details for analysis
    const errorLog = {
      timestamp: new Date().toISOString(),
      url: requestParams.url,
      method: requestParams.method,
      status_code: response.statusCode,
      response_body: response.body,
      user_context: {
        username: context.vars.username,
        scenario: context.vars.scenario
      }
    };
    
    logError(errorLog);
  }
  
  return next();
}

// Custom response validator
function validateResponse(requestParams, response, context, ee, next) {
  const url = requestParams.url;
  const statusCode = response.statusCode;
  const responseTime = response.timings.response;
  
  // Validate response time thresholds
  if (responseTime > 5000) {
    console.warn(`Slow response detected: ${url} took ${responseTime}ms`);
  }
  
  // Validate API responses
  if (url.includes('/api/')) {
    try {
      const data = JSON.parse(response.body);
      
      // Validate search API responses
      if (url.includes('/search')) {
        if (!data.results || !Array.isArray(data.results)) {
          console.error('Invalid search API response structure');
        }
      }
      
      // Validate course API responses
      if (url.includes('/courses/') && !url.includes('/search')) {
        if (!data.id || !data.title) {
          console.error('Invalid course API response structure');
        }
      }
      
      // Validate authentication responses
      if (url.includes('/auth/login')) {
        if (!data.access_token) {
          console.error('Invalid authentication response');
        }
      }
      
    } catch (parseError) {
      if (statusCode === 200) {
        console.error('Failed to parse JSON response:', parseError.message);
      }
    }
  }
  
  return next();
}

// Custom metrics collector
function collectCustomMetrics(requestParams, response, context, ee, next) {
  const url = requestParams.url;
  const responseTime = response.timings.response;
  const statusCode = response.statusCode;
  
  // Collect metrics by endpoint type
  if (url.includes('/api/search')) {
    ee.emit('counter', 'search.requests', 1);
    ee.emit('histogram', 'search.response_time', responseTime);
    
    if (statusCode === 200) {
      ee.emit('counter', 'search.success', 1);
    } else {
      ee.emit('counter', 'search.errors', 1);
    }
  }
  
  if (url.includes('/api/courses')) {
    ee.emit('counter', 'courses.requests', 1);
    ee.emit('histogram', 'courses.response_time', responseTime);
  }
  
  if (url.includes('/api/auth')) {
    ee.emit('counter', 'auth.requests', 1);
    ee.emit('histogram', 'auth.response_time', responseTime);
  }
  
  if (url.includes('/api/recommendations')) {
    ee.emit('counter', 'recommendations.requests', 1);
    ee.emit('histogram', 'recommendations.response_time', responseTime);
  }
  
  if (url.includes('/api/enrollments')) {
    ee.emit('counter', 'enrollments.requests', 1);
    ee.emit('histogram', 'enrollments.response_time', responseTime);
  }
  
  // Collect business metrics
  if (url.includes('/api/enrollments') && statusCode === 201) {
    ee.emit('counter', 'business.enrollments', 1);
  }
  
  if (url.includes('/api/wishlist') && statusCode === 201) {
    ee.emit('counter', 'business.wishlist_additions', 1);
  }
  
  return next();
}

// Simulate realistic user behavior
function simulateUserBehavior(context, events, done) {
  // Add random delays to simulate real user behavior
  const thinkTime = Math.random() * 3000 + 1000; // 1-4 seconds
  
  setTimeout(() => {
    // Simulate user actions like scrolling, clicking, etc.
    const actions = ['scroll', 'click', 'hover', 'type'];
    const randomAction = actions[Math.floor(Math.random() * actions.length)];
    
    context.vars.last_action = randomAction;
    context.vars.action_timestamp = Date.now();
    
    done();
  }, thinkTime);
}

// Generate realistic search queries
function generateSearchQuery(context, events, done) {
  const searchPatterns = [
    // Single word searches
    'javascript', 'python', 'react', 'angular', 'vue',
    // Multi-word searches
    'machine learning', 'web development', 'data science',
    'artificial intelligence', 'cloud computing',
    // Long-tail searches
    'learn javascript for beginners',
    'advanced python programming course',
    'react native mobile development',
    // Typos and variations
    'javascrpt', 'pyhton', 'machien learning'
  ];
  
  const randomQuery = searchPatterns[Math.floor(Math.random() * searchPatterns.length)];
  context.vars.search_query = randomQuery;
  
  return done();
}

// Simulate different device types and network conditions
function simulateDeviceAndNetwork(requestParams, context, ee, next) {
  const devices = [
    { type: 'desktop', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    { type: 'mobile', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15' },
    { type: 'tablet', userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15' }
  ];
  
  const networkConditions = [
    { type: 'fast', delay: 0 },
    { type: 'medium', delay: 100 },
    { type: 'slow', delay: 500 }
  ];
  
  const device = devices[Math.floor(Math.random() * devices.length)];
  const network = networkConditions[Math.floor(Math.random() * networkConditions.length)];
  
  requestParams.headers = requestParams.headers || {};
  requestParams.headers['User-Agent'] = device.userAgent;
  
  // Simulate network delay
  if (network.delay > 0) {
    setTimeout(() => next(), network.delay);
  } else {
    next();
  }
}

// Helper functions
function getRandomSearchTerm() {
  const terms = [
    'javascript', 'python', 'react', 'angular', 'vue', 'node.js',
    'machine learning', 'data science', 'artificial intelligence',
    'web development', 'mobile development', 'cloud computing',
    'cybersecurity', 'blockchain', 'devops', 'ui/ux design'
  ];
  return terms[Math.floor(Math.random() * terms.length)];
}

function getRandomCategory() {
  const categories = [
    'programming', 'data-science', 'business', 'design',
    'marketing', 'technology', 'health', 'language'
  ];
  return categories[Math.floor(Math.random() * categories.length)];
}

function generateJWTToken(username) {
  // Simple JWT token simulation for testing
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const payload = Buffer.from(JSON.stringify({ 
    username, 
    exp: Math.floor(Date.now() / 1000) + 3600 
  })).toString('base64');
  const signature = crypto.createHash('sha256').update(`${header}.${payload}.secret`).digest('base64');
  
  return `${header}.${payload}.${signature}`;
}

function logError(errorLog) {
  const errorLogPath = path.join(__dirname, 'error-logs.jsonl');
  const logLine = JSON.stringify(errorLog) + '\n';
  
  try {
    fs.appendFileSync(errorLogPath, logLine);
  } catch (error) {
    console.error('Failed to write error log:', error);
  }
}

function generatePerformanceRecommendations(context) {
  const recommendations = [];
  
  if (context._avgResponseTime > 2000) {
    recommendations.push('Consider implementing caching strategies to reduce response times');
  }
  
  if (context._errorRate > 0.05) {
    recommendations.push('High error rate detected - investigate server stability and error handling');
  }
  
  if (context._p95ResponseTime > 5000) {
    recommendations.push('95th percentile response time is high - optimize slow endpoints');
  }
  
  if (context._throughput < 50) {
    recommendations.push('Low throughput detected - consider scaling infrastructure');
  }
  
  return recommendations;
}

// Export functions for Artillery
module.exports = {
  generateTestData,
  generateReport,
  authenticateUser,
  handleError,
  validateResponse,
  collectCustomMetrics,
  simulateUserBehavior,
  generateSearchQuery,
  simulateDeviceAndNetwork
};