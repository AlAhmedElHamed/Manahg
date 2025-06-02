/**
 * Comprehensive health check for CourseFunnels backend services
 * This script tests all major components of the backend to ensure they're working correctly
 */

require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const API_BASE_URL = `http://localhost:${process.env.PORT || 5000}`;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels';

// Results tracking
const results = {
  database: { status: 'pending', details: {} },
  routes: { status: 'pending', details: {} },
  services: { status: 'pending', details: {} },
  models: { status: 'pending', details: {} },
  controllers: { status: 'pending', details: {} },
  utils: { status: 'pending', details: {} }
};

// Helper to print colored output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function printHeader(text) {
  console.log(`\n${colors.cyan}=== ${text} ===${colors.reset}`);
}

function printSuccess(text) {
  console.log(`${colors.green}✓ ${text}${colors.reset}`);
}

function printWarning(text) {
  console.log(`${colors.yellow}⚠ ${text}${colors.reset}`);
}

function printError(text) {
  console.log(`${colors.red}✗ ${text}${colors.reset}`);
}

function printInfo(text) {
  console.log(`${colors.blue}ℹ ${text}${colors.reset}`);
}

// 1. Check database connection
async function checkDatabase() {
  printHeader('Database Connection Check');
  
  try {
    await mongoose.connect(MONGO_URI);
    printSuccess('Connected to MongoDB successfully');
    
    // Check available collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    printInfo(`Found ${collections.length} collections in the database`);
    
    if (collections.length > 0) {
      printInfo('Collections: ' + collections.map(c => c.name).join(', '));
    } else {
      printWarning('No collections found in the database');
    }
    
    results.database.status = 'success';
    results.database.details.collections = collections.length;
    
    await mongoose.disconnect();
    printSuccess('Disconnected from MongoDB');
  } catch (error) {
    printError(`Failed to connect to MongoDB: ${error.message}`);
    results.database.status = 'error';
    results.database.details.error = error.message;
  }
}

// 2. Check API routes
async function checkRoutes() {
  printHeader('API Routes Check');
  
  const endpoints = [
    { path: '/', name: 'Root endpoint' },
    { path: '/api/test', name: 'Test endpoint' }
  ];
  
  let successCount = 0;
  
  for (const endpoint of endpoints) {
    try {
      const response = await axios.get(`${API_BASE_URL}${endpoint.path}`);
      printSuccess(`${endpoint.name} (${endpoint.path}) is working - Status: ${response.status}`);
      successCount++;
    } catch (error) {
      if (error.response) {
        printError(`${endpoint.name} (${endpoint.path}) failed - Status: ${error.response.status}`);
      } else {
        printError(`${endpoint.name} (${endpoint.path}) failed - ${error.message}`);
      }
    }
  }
  
  results.routes.status = successCount === endpoints.length ? 'success' : 'partial';
  results.routes.details.tested = endpoints.length;
  results.routes.details.successful = successCount;
}

// 3. Check all route files
function checkRouteFiles() {
  printHeader('Route Files Check');
  
  const routesDir = path.join(__dirname, '..', 'routes');
  const routeFiles = fs.readdirSync(routesDir).filter(file => file.endsWith('.js'));
  
  printInfo(`Found ${routeFiles.length} route files`);
  
  const categorizedRoutes = {
    core: [],
    content: [],
    ecommerce: [],
    social: [],
    assessment: [],
    gamification: [],
    certificate: [],
    analytics: [],
    ai: [],
    media: [],
    integration: [],
    user: [],
    school: []
  };
  
  // Categorize routes
  routeFiles.forEach(file => {
    if (['auth.routes.js', 'courses.routes.js'].includes(file)) {
      categorizedRoutes.core.push(file);
    } else if (file.includes('content') || file.includes('funnel') || file.includes('landing')) {
      categorizedRoutes.content.push(file);
    } else if (file.includes('payment') || file.includes('subscription') || file.includes('order') || file.includes('coupon')) {
      categorizedRoutes.ecommerce.push(file);
    } else if (file.includes('study') || file.includes('forum') || file.includes('discussion') || file.includes('message')) {
      categorizedRoutes.social.push(file);
    } else if (file.includes('quiz') || file.includes('question') || file.includes('proctor')) {
      categorizedRoutes.assessment.push(file);
    } else if (file.includes('gamification') || file.includes('achievement') || file.includes('level')) {
      categorizedRoutes.gamification.push(file);
    } else if (file.includes('certificate')) {
      categorizedRoutes.certificate.push(file);
    } else if (file.includes('analytics') || file.includes('audit')) {
      categorizedRoutes.analytics.push(file);
    } else if (file.includes('ai')) {
      categorizedRoutes.ai.push(file);
    } else if (file.includes('media') || file.includes('video')) {
      categorizedRoutes.media.push(file);
    } else if (file.includes('integration')) {
      categorizedRoutes.integration.push(file);
    } else if (file.includes('user') || file.includes('portfolio') || file.includes('contact') || file.includes('role')) {
      categorizedRoutes.user.push(file);
    } else if (file.includes('school')) {
      categorizedRoutes.school.push(file);
    }
  });
  
  // Print categorized routes
  Object.entries(categorizedRoutes).forEach(([category, files]) => {
    if (files.length > 0) {
      printInfo(`${category.charAt(0).toUpperCase() + category.slice(1)} routes (${files.length}): ${files.join(', ')}`);
    }
  });
  
  results.routes.details.fileCount = routeFiles.length;
  results.routes.details.categories = Object.fromEntries(
    Object.entries(categorizedRoutes).map(([k, v]) => [k, v.length])
  );
}

// 4. Check service files
function checkServiceFiles() {
  printHeader('Service Files Check');
  
  const servicesDir = path.join(__dirname, '..', 'services');
  
  if (!fs.existsSync(servicesDir)) {
    printWarning('Services directory not found');
    results.services.status = 'warning';
    results.services.details.error = 'Directory not found';
    return;
  }
  
  const serviceFiles = fs.readdirSync(servicesDir).filter(file => file.endsWith('.js'));
  printInfo(`Found ${serviceFiles.length} service files`);
  
  if (serviceFiles.length > 0) {
    serviceFiles.forEach(file => {
      try {
        // Try to require the service to check if it loads without errors
        const servicePath = path.join(servicesDir, file);
        require(servicePath);
        printSuccess(`Service ${file} loaded successfully`);
      } catch (error) {
        printError(`Service ${file} failed to load: ${error.message}`);
      }
    });
  }
  
  results.services.status = 'success';
  results.services.details.fileCount = serviceFiles.length;
}

// 5. Check model files
function checkModelFiles() {
  printHeader('Model Files Check');
  
  const modelsDir = path.join(__dirname, '..', 'models');
  const modelFiles = fs.readdirSync(modelsDir).filter(file => file.endsWith('.js'));
  
  printInfo(`Found ${modelFiles.length} model files`);
  
  // Group models by category
  const modelCategories = {
    user: [],
    course: [],
    payment: [],
    content: [],
    assessment: [],
    social: [],
    analytics: [],
    certificate: [],
    other: []
  };
  
  modelFiles.forEach(file => {
    if (file.includes('user') || file.includes('profile')) {
      modelCategories.user.push(file);
    } else if (file.includes('course') || file.includes('lesson')) {
      modelCategories.course.push(file);
    } else if (file.includes('payment') || file.includes('order') || file.includes('subscription')) {
      modelCategories.payment.push(file);
    } else if (file.includes('content') || file.includes('page') || file.includes('funnel')) {
      modelCategories.content.push(file);
    } else if (file.includes('quiz') || file.includes('question')) {
      modelCategories.assessment.push(file);
    } else if (file.includes('group') || file.includes('forum') || file.includes('discussion')) {
      modelCategories.social.push(file);
    } else if (file.includes('analytics') || file.includes('stat')) {
      modelCategories.analytics.push(file);
    } else if (file.includes('certificate')) {
      modelCategories.certificate.push(file);
    } else {
      modelCategories.other.push(file);
    }
  });
  
  // Print model categories
  Object.entries(modelCategories).forEach(([category, files]) => {
    if (files.length > 0) {
      printInfo(`${category.charAt(0).toUpperCase() + category.slice(1)} models (${files.length}): ${files.join(', ')}`);
    }
  });
  
  results.models.status = 'success';
  results.models.details.fileCount = modelFiles.length;
  results.models.details.categories = Object.fromEntries(
    Object.entries(modelCategories).map(([k, v]) => [k, v.length])
  );
}

// 6. Check controller files
function checkControllerFiles() {
  printHeader('Controller Files Check');
  
  const controllersDir = path.join(__dirname, '..', 'controllers');
  const controllerFiles = fs.readdirSync(controllersDir).filter(file => file.endsWith('.js'));
  
  printInfo(`Found ${controllerFiles.length} controller files`);
  
  // Check for advanced feature controllers
  const advancedFeatures = [
    { name: 'AI Content Generation', files: ['aiContent.controller.js'] },
    { name: 'Blockchain Certificates', files: ['certificateVerification.controller.js', 'blockchain.controller.js'] },
    { name: 'LTI Provider', files: ['ltiProvider.controller.js'] },
    { name: 'Predictive Analytics', files: ['predictiveAnalytics.controller.js'] },
    { name: 'Custom Reports', files: ['reports.controller.js', 'customReports.controller.js'] },
    { name: 'School Analytics', files: ['schoolAnalytics.controller.js'] },
    { name: 'Cross-school Comparison', files: ['crossSchoolAnalytics.controller.js'] },
    { name: 'Mobile API', files: ['mobileApi.controller.js'] },
    { name: 'Live Study Sessions', files: ['liveStudySession.controller.js'] },
    { name: 'Gamification', files: ['gamification.controller.js', 'achievement.controller.js'] },
    { name: 'Proctoring', files: ['proctoring.controller.js'] },
    { name: 'Question Banks', files: ['questionBank.controller.js'] },
    { name: 'Timed Assessments', files: ['quizAttempt.controller.js'] },
    { name: 'Student Portfolios', files: ['portfolio.controller.js'] },
    { name: 'Feedback Templates', files: ['feedbackTemplate.controller.js'] },
    { name: 'Social Learning', files: ['studyGroup.controller.js', 'discussion.controller.js'] }
  ];
  
  advancedFeatures.forEach(feature => {
    const hasFeature = feature.files.some(file => 
      controllerFiles.includes(file) || 
      controllerFiles.some(cf => cf.toLowerCase().includes(file.toLowerCase().replace('.controller.js', '')))
    );
    
    if (hasFeature) {
      printSuccess(`Found ${feature.name} feature`);
    } else {
      printWarning(`${feature.name} feature not found`);
    }
  });
  
  results.controllers.status = 'success';
  results.controllers.details.fileCount = controllerFiles.length;
}

// 7. Check utility files
function checkUtilFiles() {
  printHeader('Utility Files Check');
  
  const utilsDir = path.join(__dirname, '..', 'utils');
  const utilFiles = fs.readdirSync(utilsDir).filter(file => file.endsWith('.js'));
  
  printInfo(`Found ${utilFiles.length} utility files`);
  
  // Check for key utility files
  const keyUtils = [
    { name: 'Certificate Utils', files: ['certificateUtils.js'] },
    { name: 'Email Service', files: ['email.service.js', 'emailService.js'] },
    { name: 'LTI Utils', files: ['lti.js', 'ltiUtils.js'] },
    { name: 'Analytics Helpers', files: ['analyticsHelpers.js'] },
    { name: 'Blockchain Utils', files: ['blockchainUtils.js'] },
    { name: 'AI Helpers', files: ['aiHelpers.js'] },
    { name: 'PDF Generation', files: ['pdfGenerator.js'] }
  ];
  
  keyUtils.forEach(util => {
    const hasUtil = util.files.some(file => 
      utilFiles.includes(file) || 
      utilFiles.some(uf => uf.toLowerCase().includes(file.toLowerCase().replace('.js', '')))
    );
    
    if (hasUtil) {
      printSuccess(`Found ${util.name}`);
    } else {
      printWarning(`${util.name} not found`);
    }
  });
  
  results.utils.status = 'success';
  results.utils.details.fileCount = utilFiles.length;
}

// Main function to run all checks
async function runAllChecks() {
  console.log(`${colors.magenta}CourseFunnels Backend Health Check${colors.reset}`);
  console.log(`Running at: ${new Date().toLocaleString()}`);
  
  await checkDatabase();
  await checkRoutes();
  checkRouteFiles();
  checkServiceFiles();
  checkModelFiles();
  checkControllerFiles();
  checkUtilFiles();
  
  // Print summary
  printHeader('Summary');
  
  Object.entries(results).forEach(([category, result]) => {
    const icon = result.status === 'success' ? '✓' : result.status === 'partial' ? '⚠' : '✗';
    const color = result.status === 'success' ? colors.green : result.status === 'partial' ? colors.yellow : colors.red;
    
    console.log(`${color}${icon} ${category.charAt(0).toUpperCase() + category.slice(1)}: ${result.status}${colors.reset}`);
  });
  
  console.log(`\n${colors.magenta}Health check completed${colors.reset}`);
}

// Run all checks
runAllChecks().catch(error => {
  console.error('Error running health check:', error);
});
