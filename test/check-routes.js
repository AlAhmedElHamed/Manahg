/**
 * CourseFunnels Route Validation Test
 * 
 * This script checks if all expected routes are properly implemented in the React application.
 * It validates both existing and newly added routes.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Define paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const FRONTEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'frontend');
const APP_JS_PATH = path.join(FRONTEND_PATH, 'src', 'App.js');
const LOG_FILE = path.join(__dirname, 'logs', 'route-validation.log');

// Define expected routes
const EXPECTED_ROUTES = [
  // Core routes
  '/',
  '/dashboard',
  '/login',
  '/register',
  
  // New routes we implemented
  '/apps',
  '/courses',
  '/bundles',
  '/orders',
  '/contacts',
  '/offers',
  '/integrations',
  
  // Existing routes
  '/funnels',
  '/analytics',
  '/templates',
  '/media-library',
  '/settings',
  '/community',
  '/affiliate-program',
];

// Initialize log file
function initLog() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.writeFileSync(LOG_FILE, `CourseFunnels Route Validation Test - ${timestamp}\n`);
  fs.appendFileSync(LOG_FILE, '='.repeat(80) + '\n\n');
}

// Log message to console and file
function log(message) {
  console.log(message);
  fs.appendFileSync(LOG_FILE, message + '\n');
}

// Check if App.js exists
function checkAppJs() {
  log('Checking App.js file...');
  
  if (!fs.existsSync(APP_JS_PATH)) {
    log('❌ ERROR: App.js file not found at expected location:');
    log(`   ${APP_JS_PATH}`);
    return false;
  }
  
  log('✅ App.js file found');
  return true;
}

// Parse App.js to find defined routes
function parseRoutes() {
  log('\nParsing routes from App.js...');
  
  const appJsContent = fs.readFileSync(APP_JS_PATH, 'utf8');
  
  // Extract route paths using regex
  const routeRegex = /<Route\s+path=["']([^"']+)["']/g;
  const foundRoutes = [];
  let match;
  
  while ((match = routeRegex.exec(appJsContent)) !== null) {
    const route = match[1];
    // Normalize route (remove parameters and wildcards)
    const normalizedRoute = route
      .replace(/\/:[^\/]+/g, '') // Remove route parameters
      .replace(/\/\*/g, '')      // Remove wildcards
      .replace(/\/$/, '');       // Remove trailing slash
    
    // Only add base routes (not nested ones with parameters)
    if (!normalizedRoute.includes(':')) {
      foundRoutes.push(normalizedRoute);
    }
  }
  
  // Also look for redirects as they are valid implementations
  const redirectRegex = /<Navigate\s+to=["']([^"']+)["']/g;
  while ((match = redirectRegex.exec(appJsContent)) !== null) {
    const redirectTarget = match[1];
    // Add the source route if we can find it
    const routeContext = appJsContent.substring(Math.max(0, match.index - 100), match.index);
    const pathMatch = routeContext.match(/path=["']([^"']+)["']/);
    if (pathMatch) {
      const sourcePath = pathMatch[1];
      log(`Found redirect from ${sourcePath} to ${redirectTarget}`);
      foundRoutes.push(sourcePath);
    }
  }
  
  log(`Found ${foundRoutes.length} routes in App.js`);
  return foundRoutes;
}

// Validate expected routes against found routes
function validateRoutes(foundRoutes) {
  log('\nValidating expected routes...');
  
  let allRoutesValid = true;
  const missingRoutes = [];
  
  for (const expectedRoute of EXPECTED_ROUTES) {
    // Check if this route or a route that starts with this path exists
    const routeExists = foundRoutes.some(route => 
      route === expectedRoute || 
      (expectedRoute !== '/' && route.startsWith(expectedRoute + '/'))
    );
    
    if (routeExists) {
      log(`✅ Route ${expectedRoute} is implemented`);
    } else {
      log(`❌ Route ${expectedRoute} is NOT implemented`);
      missingRoutes.push(expectedRoute);
      allRoutesValid = false;
    }
  }
  
  return { allRoutesValid, missingRoutes };
}

// Run the test
function runTest() {
  initLog();
  log('Starting CourseFunnels Route Validation Test\n');
  
  if (!checkAppJs()) {
    log('\n❌ Test failed: App.js file not found');
    process.exit(1);
  }
  
  const foundRoutes = parseRoutes();
  const { allRoutesValid, missingRoutes } = validateRoutes(foundRoutes);
  
  log('\n=== ROUTE VALIDATION SUMMARY ===');
  
  if (allRoutesValid) {
    log('\n✅ SUCCESS: All expected routes are implemented!');
  } else {
    log('\n❌ FAILURE: Some expected routes are missing:');
    missingRoutes.forEach(route => log(`   - ${route}`));
    log('\nPlease implement the missing routes in App.js');
  }
  
  // Check for newly added routes
  log('\nChecking for newly added routes...');
  const newRoutes = ['/apps', '/courses', '/bundles', '/orders', '/contacts', '/offers', '/integrations'];
  const missingNewRoutes = newRoutes.filter(route => !foundRoutes.some(r => r === route));
  
  if (missingNewRoutes.length === 0) {
    log('✅ All newly added routes are implemented correctly!');
  } else {
    log('❌ Some newly added routes are missing:');
    missingNewRoutes.forEach(route => log(`   - ${route}`));
  }
  
  log('\nTest completed. Results saved to: ' + LOG_FILE);
  
  return allRoutesValid;
}

// Execute the test
const testPassed = runTest();
process.exit(testPassed ? 0 : 1);
