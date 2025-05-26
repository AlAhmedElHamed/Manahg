/**
 * Phase Test Suite for CourseFunnels Project
 * 
 * This script tests all phases of the project to ensure all components
 * and features are properly implemented and functioning.
 */

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const { execSync } = require('child_process');

// Project paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const FRONTEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'frontend');
const BACKEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'backend');
const FRONTEND_SRC_PATH = path.join(FRONTEND_PATH, 'src');
const LOG_PATH = path.join(__dirname, 'logs');

// Ensure logs directory exists
if (!fs.existsSync(LOG_PATH)) {
  fs.mkdirSync(LOG_PATH);
}

// Log file path
const LOG_FILE = path.join(LOG_PATH, 'phase-test.log');
let logStream;

// Function to write to both console and log file
function log(message, type = 'info') {
  // Write to console with color
  if (type === 'error') {
    console.log(chalk.red(message));
  } else if (type === 'warning') {
    console.log(chalk.yellow(message));
  } else if (type === 'success') {
    console.log(chalk.green(message));
  } else if (type === 'header') {
    console.log(chalk.blue.bold(message));
  } else {
    console.log(message);
  }
  
  // Write to log file without color
  logStream.write(message + '\n');
}

// Main function
async function testPhases() {
  console.log(chalk.magenta.bold('======================================'));
  console.log(chalk.magenta.bold('   COURSEFUNNELS PHASE TEST SUITE   '));
  console.log(chalk.magenta.bold(`   ${new Date().toISOString()}`));
  console.log(chalk.magenta.bold('======================================\n'));
  
  // Initialize log file
  logStream = fs.createWriteStream(LOG_FILE);
  logStream.write(`COURSEFUNNELS PHASE TEST SUITE\n${new Date().toISOString()}\n\n`);
  
  try {
    // Test each phase
    await testPhase1();
    await testPhase2();
    await testPhase3();
    await testPhase4();
    await testPhase5();
    await testPhase6();
    await testPhase7();
    
    // Test current priority items
    await testCurrentPriority();
    
    log('\n✅ Phase tests completed!', 'success');
    log(`Results saved to: ${LOG_FILE}`, 'info');
  } catch (error) {
    log(`\n❌ Error during phase testing: ${error.message}`, 'error');
    console.error(error);
  } finally {
    // Close log file
    if (logStream) {
      logStream.end();
    }
  }
}

// Phase 1: Foundation and Core Features
async function testPhase1() {
  log('\n🔍 Testing Phase 1: Foundation and Core Features\n', 'header');
  
  // Define Phase 1 components to check
  const phase1Components = [
    { path: 'src/components/auth/Login.js', name: 'Login Component' },
    { path: 'src/components/auth/Register.js', name: 'Registration Component' },
    { path: 'src/components/auth/PasswordReset.js', name: 'Password Reset Component' },
    { path: 'src/components/dashboard/Dashboard.js', name: 'Dashboard Component' },
    { path: 'src/components/navigation/Sidebar.js', name: 'Navigation Sidebar' },
    { path: 'src/components/navigation/TopBar.js', name: 'Navigation TopBar' },
    { path: 'src/components/profile/UserProfile.js', name: 'User Profile Component' },
    { path: 'src/components/settings/AccountSettings.js', name: 'Account Settings Component' }
  ];
  
  // Check if Phase 1 components exist
  await checkComponentsExist(phase1Components);
  
  // Check for Phase 1 API endpoints
  const phase1Endpoints = [
    { method: 'post', url: '/api/auth/login', name: 'Login Endpoint' },
    { method: 'post', url: '/api/auth/register', name: 'Registration Endpoint' },
    { method: 'post', url: '/api/auth/reset-password', name: 'Password Reset Endpoint' },
    { method: 'get', url: '/api/user/profile', name: 'User Profile Endpoint' },
    { method: 'put', url: '/api/user/profile', name: 'Update Profile Endpoint' },
    { method: 'get', url: '/api/dashboard', name: 'Dashboard Data Endpoint' }
  ];
  
  // Check if Phase 1 API endpoints are defined
  await checkApiEndpointsDefined(phase1Endpoints);
}

// Phase 2: Course Creation and Management
async function testPhase2() {
  log('\n🔍 Testing Phase 2: Course Creation and Management\n', 'header');
  
  // Define Phase 2 components to check
  const phase2Components = [
    { path: 'src/components/courses/CourseCreation.js', name: 'Course Creation Component' },
    { path: 'src/components/courses/CourseEditor.js', name: 'Course Editor Component' },
    { path: 'src/components/courses/CourseList.js', name: 'Course List Component' },
    { path: 'src/components/courses/LessonEditor.js', name: 'Lesson Editor Component' },
    { path: 'src/components/media/MediaLibrary.js', name: 'Media Library Component' },
    { path: 'src/components/media/MediaUploader.js', name: 'Media Uploader Component' }
  ];
  
  // Check if Phase 2 components exist
  await checkComponentsExist(phase2Components);
  
  // Check for Phase 2 API endpoints
  const phase2Endpoints = [
    { method: 'post', url: '/api/courses', name: 'Create Course Endpoint' },
    { method: 'get', url: '/api/courses', name: 'List Courses Endpoint' },
    { method: 'get', url: '/api/courses/:id', name: 'Get Course Endpoint' },
    { method: 'put', url: '/api/courses/:id', name: 'Update Course Endpoint' },
    { method: 'delete', url: '/api/courses/:id', name: 'Delete Course Endpoint' },
    { method: 'post', url: '/api/lessons', name: 'Create Lesson Endpoint' },
    { method: 'post', url: '/api/media/upload', name: 'Media Upload Endpoint' },
    { method: 'get', url: '/api/media', name: 'Media Library Endpoint' }
  ];
  
  // Check if Phase 2 API endpoints are defined
  await checkApiEndpointsDefined(phase2Endpoints);
}

// Phase 3: Student Experience and Learning Tools
async function testPhase3() {
  log('\n🔍 Testing Phase 3: Student Experience and Learning Tools\n', 'header');
  
  // Define Phase 3 components to check
  const phase3Components = [
    { path: 'src/components/student/CoursePlayer.js', name: 'Course Player Component' },
    { path: 'src/components/student/CourseProgress.js', name: 'Course Progress Component' },
    { path: 'src/components/student/Notes.js', name: 'Notes Component' },
    { path: 'src/components/quiz/QuizCreator.js', name: 'Quiz Creator Component' },
    { path: 'src/components/quiz/QuizTaker.js', name: 'Quiz Taker Component' },
    { path: 'src/components/quiz/QuizResults.js', name: 'Quiz Results Component' },
    { path: 'src/components/certificate/CertificateDesigner.js', name: 'Certificate Designer Component' },
    { path: 'src/components/certificate/CertificateViewer.js', name: 'Certificate Viewer Component' }
  ];
  
  // Check if Phase 3 components exist
  await checkComponentsExist(phase3Components);
  
  // Check for Phase 3 API endpoints
  const phase3Endpoints = [
    { method: 'get', url: '/api/courses/:id/progress', name: 'Course Progress Endpoint' },
    { method: 'post', url: '/api/courses/:id/progress', name: 'Update Progress Endpoint' },
    { method: 'post', url: '/api/notes', name: 'Create Notes Endpoint' },
    { method: 'get', url: '/api/notes', name: 'Get Notes Endpoint' },
    { method: 'post', url: '/api/quizzes', name: 'Create Quiz Endpoint' },
    { method: 'get', url: '/api/quizzes/:id', name: 'Get Quiz Endpoint' },
    { method: 'post', url: '/api/quizzes/:id/submit', name: 'Submit Quiz Endpoint' },
    { method: 'get', url: '/api/certificates', name: 'Get Certificates Endpoint' }
  ];
  
  // Check if Phase 3 API endpoints are defined
  await checkApiEndpointsDefined(phase3Endpoints);
}

// Phase 4: Marketing and Sales Tools
async function testPhase4() {
  log('\n🔍 Testing Phase 4: Marketing and Sales Tools\n', 'header');
  
  // Define Phase 4 components to check
  const phase4Components = [
    { path: 'src/components/marketing/LandingPageBuilder.js', name: 'Landing Page Builder Component' },
    { path: 'src/components/marketing/EmailCampaigns.js', name: 'Email Campaigns Component' },
    { path: 'src/components/marketing/Coupons.js', name: 'Coupons Component' },
    { path: 'src/components/marketing/AffiliateProgram.js', name: 'Affiliate Program Component' },
    { path: 'src/components/sales/CheckoutPage.js', name: 'Checkout Page Component' },
    { path: 'src/components/sales/OrderManagement.js', name: 'Order Management Component' },
    { path: 'src/components/sales/PaymentIntegration.js', name: 'Payment Integration Component' }
  ];
  
  // Check if Phase 4 components exist
  await checkComponentsExist(phase4Components);
  
  // Check for Phase 4 API endpoints
  const phase4Endpoints = [
    { method: 'post', url: '/api/landing-pages', name: 'Create Landing Page Endpoint' },
    { method: 'get', url: '/api/landing-pages', name: 'Get Landing Pages Endpoint' },
    { method: 'post', url: '/api/email-campaigns', name: 'Create Email Campaign Endpoint' },
    { method: 'get', url: '/api/coupons', name: 'Get Coupons Endpoint' },
    { method: 'post', url: '/api/coupons', name: 'Create Coupon Endpoint' },
    { method: 'get', url: '/api/affiliates', name: 'Get Affiliates Endpoint' },
    { method: 'post', url: '/api/checkout', name: 'Checkout Endpoint' },
    { method: 'get', url: '/api/orders', name: 'Get Orders Endpoint' }
  ];
  
  // Check if Phase 4 API endpoints are defined
  await checkApiEndpointsDefined(phase4Endpoints);
}

// Phase 5: Community and Engagement
async function testPhase5() {
  log('\n🔍 Testing Phase 5: Community and Engagement\n', 'header');
  
  // Define Phase 5 components to check
  const phase5Components = [
    { path: 'src/components/community/Forum.js', name: 'Forum Component' },
    { path: 'src/components/community/DiscussionBoard.js', name: 'Discussion Board Component' },
    { path: 'src/components/community/Messaging.js', name: 'Messaging Component' },
    { path: 'src/components/community/UserGroups.js', name: 'User Groups Component' },
    { path: 'src/components/community/LiveEvents.js', name: 'Live Events Component' },
    { path: 'src/components/community/QASection.js', name: 'Q&A Section Component' },
    { path: 'src/components/gamification/Achievements.js', name: 'Achievements Component' },
    { path: 'src/components/gamification/Leaderboard.js', name: 'Leaderboard Component' }
  ];
  
  // Check if Phase 5 components exist
  await checkComponentsExist(phase5Components);
  
  // Check for Phase 5 API endpoints
  const phase5Endpoints = [
    { method: 'get', url: '/api/forum/topics', name: 'Forum Topics Endpoint' },
    { method: 'post', url: '/api/forum/topics', name: 'Create Forum Topic Endpoint' },
    { method: 'get', url: '/api/messages', name: 'Get Messages Endpoint' },
    { method: 'post', url: '/api/messages', name: 'Send Message Endpoint' },
    { method: 'get', url: '/api/groups', name: 'Get User Groups Endpoint' },
    { method: 'post', url: '/api/groups', name: 'Create User Group Endpoint' },
    { method: 'get', url: '/api/events', name: 'Get Live Events Endpoint' },
    { method: 'get', url: '/api/achievements', name: 'Get Achievements Endpoint' }
  ];
  
  // Check if Phase 5 API endpoints are defined
  await checkApiEndpointsDefined(phase5Endpoints);
}

// Phase 6: Analytics and Reporting
async function testPhase6() {
  log('\n🔍 Testing Phase 6: Analytics and Reporting\n', 'header');
  
  // Define Phase 6 components to check
  const phase6Components = [
    { path: 'src/components/analytics/Dashboard.js', name: 'Analytics Dashboard Component' },
    { path: 'src/components/analytics/CourseAnalytics.js', name: 'Course Analytics Component' },
    { path: 'src/components/analytics/SalesReports.js', name: 'Sales Reports Component' },
    { path: 'src/components/analytics/StudentProgress.js', name: 'Student Progress Analytics Component' },
    { path: 'src/components/analytics/MarketingMetrics.js', name: 'Marketing Metrics Component' },
    { path: 'src/components/analytics/CustomReports.js', name: 'Custom Reports Component' },
    { path: 'src/components/dashboard/DashboardLayout.js', name: 'Dashboard Layout Component' },
    { path: 'src/components/dashboard/Notifications.js', name: 'Notifications Component' }
  ];
  
  // Check if Phase 6 components exist
  await checkComponentsExist(phase6Components);
  
  // Check for Phase 6 API endpoints
  const phase6Endpoints = [
    { method: 'get', url: '/api/analytics/overview', name: 'Analytics Overview Endpoint' },
    { method: 'get', url: '/api/analytics/courses', name: 'Course Analytics Endpoint' },
    { method: 'get', url: '/api/analytics/sales', name: 'Sales Analytics Endpoint' },
    { method: 'get', url: '/api/analytics/students', name: 'Student Analytics Endpoint' },
    { method: 'get', url: '/api/analytics/marketing', name: 'Marketing Analytics Endpoint' },
    { method: 'post', url: '/api/reports/custom', name: 'Custom Reports Endpoint' },
    { method: 'get', url: '/api/notifications', name: 'Notifications Endpoint' },
    { method: 'put', url: '/api/dashboard/layout', name: 'Dashboard Layout Endpoint' }
  ];
  
  // Check if Phase 6 API endpoints are defined
  await checkApiEndpointsDefined(phase6Endpoints);
}

// Phase 7: Advanced Features
async function testPhase7() {
  log('\n🔍 Testing Phase 7: Advanced Features\n', 'header');
  
  // Define Phase 7 components to check
  const phase7Components = [
    // Advanced Monetization
    { path: 'src/components/monetization/SubscriptionManagement.js', name: 'Subscription Management Component' },
    { path: 'src/components/monetization/BundleOfferings.js', name: 'Bundle Offerings Component' },
    { path: 'src/components/monetization/DynamicPricing.js', name: 'Dynamic Pricing Component' },
    { path: 'src/components/monetization/UpsellCrossSellAutomation.js', name: 'Upsell/Cross-sell Automation Component' },
    { path: 'src/components/monetization/BillingInvoiceManagement.js', name: 'Billing and Invoice Management Component' },
    
    // Enterprise Features
    { path: 'src/components/enterprise/TeamCollaboration.js', name: 'Team Collaboration Component' },
    { path: 'src/components/enterprise/RolePermissions.js', name: 'Role-based Permissions Component' },
    { path: 'src/components/enterprise/AuditLogs.js', name: 'Audit Logs Component' },
    { path: 'src/components/enterprise/WhiteLabeling.js', name: 'White-labeling Component' },
    { path: 'src/components/enterprise/SSOIntegration.js', name: 'SSO Integration Component' },
    { path: 'src/components/enterprise/AdvancedAnalyticsSegmentation.js', name: 'Advanced Analytics Segmentation Component' },
    
    // Integration Ecosystem
    { path: 'src/components/integration/APIManagement.js', name: 'API Management Component' },
    { path: 'src/components/integration/WebhookManagement.js', name: 'Webhook Management Component' },
    { path: 'src/components/integration/IntegrationMarketplace.js', name: 'Integration Marketplace Component' },
    { path: 'src/components/integration/DeveloperDocumentation.js', name: 'Developer Documentation Component' },
    { path: 'src/components/integration/SDKPartners.js', name: 'SDK for Partners Component' },
    
    // Enhanced Content Delivery
    { path: 'src/components/content/CDNConfiguration.js', name: 'CDN Configuration Component' },
    { path: 'src/components/content/AdaptiveStreaming.js', name: 'Adaptive Streaming Component' },
    { path: 'src/components/content/OfflineAccess.js', name: 'Offline Access Component' },
    { path: 'src/components/content/BandwidthOptimization.js', name: 'Bandwidth Optimization Component' },
    { path: 'src/components/content/CachingStrategies.js', name: 'Caching Strategies Component' }
  ];
  
  // Check if Phase 7 components exist
  await checkComponentsExist(phase7Components);
  
  // Check for Phase 7 API endpoints
  const phase7Endpoints = [
    // Advanced Monetization endpoints
    { method: 'get', url: '/api/monetization/subscriptions', name: 'Subscription Management Endpoint' },
    { method: 'get', url: '/api/monetization/bundles', name: 'Bundle Offerings Endpoint' },
    { method: 'get', url: '/api/monetization/pricing/rules', name: 'Dynamic Pricing Endpoint' },
    { method: 'get', url: '/api/monetization/upsell', name: 'Upsell/Cross-sell Endpoint' },
    { method: 'get', url: '/api/monetization/billing/invoices', name: 'Billing and Invoice Endpoint' },
    
    // Enterprise Features endpoints
    { method: 'get', url: '/api/enterprise/teams', name: 'Team Collaboration Endpoint' },
    { method: 'get', url: '/api/enterprise/roles', name: 'Role-based Permissions Endpoint' },
    { method: 'get', url: '/api/enterprise/audit-logs', name: 'Audit Logs Endpoint' },
    { method: 'get', url: '/api/enterprise/white-labeling', name: 'White-labeling Endpoint' },
    { method: 'get', url: '/api/enterprise/sso/providers', name: 'SSO Integration Endpoint' },
    { method: 'get', url: '/api/enterprise/analytics/segments', name: 'Advanced Analytics Segmentation Endpoint' },
    
    // Integration Ecosystem endpoints
    { method: 'get', url: '/api/integration/api-keys', name: 'API Management Endpoint' },
    { method: 'get', url: '/api/integration/webhooks', name: 'Webhook Management Endpoint' },
    { method: 'get', url: '/api/integration/marketplace', name: 'Integration Marketplace Endpoint' },
    { method: 'get', url: '/api/integration/documentation', name: 'Developer Documentation Endpoint' },
    { method: 'get', url: '/api/integration/sdk', name: 'SDK for Partners Endpoint' },
    
    // Enhanced Content Delivery endpoints
    { method: 'get', url: '/api/content/cdn', name: 'CDN Configuration Endpoint' },
    { method: 'get', url: '/api/content/streaming', name: 'Adaptive Streaming Endpoint' },
    { method: 'get', url: '/api/content/offline', name: 'Offline Access Endpoint' },
    { method: 'get', url: '/api/content/bandwidth', name: 'Bandwidth Optimization Endpoint' },
    { method: 'get', url: '/api/content/caching', name: 'Caching Strategies Endpoint' }
  ];
  
  // Check if Phase 7 API endpoints are defined
  await checkApiEndpointsDefined(phase7Endpoints);
}

// Test Current Priority Items
async function testCurrentPriority() {
  log('\n🔍 Testing Current Priority: SaaS Pricing and User Roles\n', 'header');
  
  // Define Current Priority components to check
  const priorityComponents = [
    { path: 'src/components/admin/AdminDashboard.js', name: 'Admin Dashboard Component' },
    { path: 'src/components/pricing/SubscriptionTiers.js', name: 'Subscription Tiers Component' },
    { path: 'src/components/pricing/PricingTable.js', name: 'Pricing Table Component' },
    { path: 'src/components/pricing/PromotionalPricing.js', name: 'Promotional Pricing Component' },
    { path: 'src/components/subscription/SubscriptionManagement.js', name: 'Subscription Management Component' },
    { path: 'src/components/roles/RoleDefinitions.js', name: 'Role Definitions Component' },
    { path: 'src/components/roles/PermissionSystem.js', name: 'Permission System Component' },
    { path: 'src/components/roles/RoleAssignment.js', name: 'Role Assignment Component' },
    { path: 'src/components/subscription/TierIntegration.js', name: 'Tier Integration Component' }
  ];
  
  // Check if Current Priority components exist
  await checkComponentsExist(priorityComponents);
  
  // Check for Current Priority API endpoints
  const priorityEndpoints = [
    { method: 'get', url: '/api/admin/dashboard', name: 'Admin Dashboard Endpoint' },
    { method: 'get', url: '/api/pricing/tiers', name: 'Subscription Tiers Endpoint' },
    { method: 'post', url: '/api/pricing/tiers', name: 'Create Subscription Tier Endpoint' },
    { method: 'get', url: '/api/pricing/promotions', name: 'Promotional Pricing Endpoint' },
    { method: 'get', url: '/api/subscription/manage', name: 'Subscription Management Endpoint' },
    { method: 'get', url: '/api/roles', name: 'Role Definitions Endpoint' },
    { method: 'post', url: '/api/roles', name: 'Create Role Endpoint' },
    { method: 'get', url: '/api/permissions', name: 'Permissions Endpoint' },
    { method: 'post', url: '/api/roles/assign', name: 'Role Assignment Endpoint' },
    { method: 'get', url: '/api/subscription/features', name: 'Tier Features Endpoint' }
  ];
  
  // Check if Current Priority API endpoints are defined
  await checkApiEndpointsDefined(priorityEndpoints);
}

// Helper function to check if components exist
async function checkComponentsExist(components) {
  log('Checking components...', 'info');
  
  let missingComponents = [];
  let existingComponents = [];
  
  for (const component of components) {
    const componentPath = path.join(FRONTEND_PATH, component.path);
    if (fs.existsSync(componentPath)) {
      existingComponents.push(component);
      log(`✅ ${component.name} exists at ${component.path}`, 'success');
    } else {
      missingComponents.push(component);
      log(`❌ ${component.name} missing at ${component.path}`, 'error');
    }
  }
  
  if (missingComponents.length > 0) {
    log(`\n⚠️ Found ${missingComponents.length} missing components out of ${components.length} total`, 'warning');
  } else {
    log(`\n✅ All ${components.length} components exist`, 'success');
  }
  
  return {
    missing: missingComponents,
    existing: existingComponents,
    total: components.length
  };
}

// Helper function to check if API endpoints are defined in routes
async function checkApiEndpointsDefined(endpoints) {
  log('Checking API endpoints...', 'info');
  
  // Get all route files
  const routesDir = path.join(BACKEND_PATH, 'routes');
  let routeFiles = [];
  
  if (fs.existsSync(routesDir)) {
    routeFiles = await fs.readdir(routesDir);
  }
  
  // Read route files content
  let routeContents = '';
  for (const file of routeFiles) {
    if (file.endsWith('.js') || file.endsWith('.ts')) {
      const filePath = path.join(routesDir, file);
      const content = await fs.readFile(filePath, 'utf8');
      routeContents += content;
    }
  }
  
  // Also check main server file
  const serverFile = path.join(BACKEND_PATH, 'server.js');
  if (fs.existsSync(serverFile)) {
    const serverContent = await fs.readFile(serverFile, 'utf8');
    routeContents += serverContent;
  }
  
  // Check for each endpoint
  let foundEndpoints = [];
  let missingEndpoints = [];
  
  for (const endpoint of endpoints) {
    // Create regex patterns to match route definitions
    // This is a simple check and might need refinement for complex route definitions
    const patterns = [
      // Express route pattern
      new RegExp(`\\.${endpoint.method}\\(['"\`]${endpoint.url.replace(/:[^/]+/g, '[^/]+')}['"\`]`),
      // Router route pattern
      new RegExp(`router\\.${endpoint.method}\\(['"\`]${endpoint.url.replace(/:[^/]+/g, '[^/]+')}['"\`]`),
      // Alternative pattern
      new RegExp(`${endpoint.method.toUpperCase()}.*${endpoint.url.replace(/:[^/]+/g, '[^/]+')}`)
    ];
    
    let found = false;
    for (const pattern of patterns) {
      if (pattern.test(routeContents)) {
        found = true;
        break;
      }
    }
    
    if (found) {
      foundEndpoints.push(endpoint);
      log(`✅ ${endpoint.name} (${endpoint.method.toUpperCase()} ${endpoint.url}) is defined`, 'success');
    } else {
      missingEndpoints.push(endpoint);
      log(`❌ ${endpoint.name} (${endpoint.method.toUpperCase()} ${endpoint.url}) is not defined`, 'error');
    }
  }
  
  if (missingEndpoints.length > 0) {
    log(`\n⚠️ Found ${missingEndpoints.length} missing API endpoints out of ${endpoints.length} total`, 'warning');
  } else {
    log(`\n✅ All ${endpoints.length} API endpoints are defined`, 'success');
  }
  
  return {
    found: foundEndpoints,
    missing: missingEndpoints,
    total: endpoints.length
  };
}

// Helper function to get all JavaScript files recursively
async function getAllJsFiles(dir, filter = null) {
  const files = [];
  
  async function traverse(currentDir) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('node_modules') && !entry.name.startsWith('.')) {
          await traverse(fullPath);
        }
      } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.jsx'))) {
        if (!filter || filter(fullPath)) {
          files.push(fullPath);
        }
      }
    }
  }
  
  await traverse(dir);
  return files;
}

// Run the script
testPhases().catch(error => {
  console.error(chalk.red.bold('❌ Fatal error:'), error);
  if (logStream) {
    logStream.end();
  }
  process.exit(1);
});
