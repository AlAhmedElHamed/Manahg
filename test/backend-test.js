/**
 * Backend Test Suite for CourseFunnels Project
 * 
 * This script tests the backend API endpoints and server configuration
 * without modifying any project files.
 */

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const axios = require('axios');
const { execSync } = require('child_process');

// Project paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BACKEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'backend');
const LOG_PATH = path.join(__dirname, 'logs');

// Ensure logs directory exists
if (!fs.existsSync(LOG_PATH)) {
  fs.mkdirSync(LOG_PATH);
}

// Log file path
const LOG_FILE = path.join(LOG_PATH, 'backend-test.log');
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

// Backend server URL
const BACKEND_URL = 'http://localhost:5000';

// Main function
async function testBackend() {
  // Initialize log file
  logStream = fs.createWriteStream(LOG_FILE);
  
  const timestamp = new Date().toISOString();
  log(`======================================`, 'header');
  log(`   COURSEFUNNELS BACKEND TEST SUITE   `, 'header');
  log(`   ${timestamp}`, 'header');
  log(`======================================`, 'header');
  log('');

  // Check if project directories exist
  if (!fs.existsSync(BACKEND_PATH)) {
    log('❌ Backend directory not found at: ' + BACKEND_PATH, 'error');
    logStream.end();
    process.exit(1);
  }

  // Test 1: Check server configuration
  await checkServerConfiguration();
  
  // Test 2: Check API endpoints
  await checkApiEndpoints();
  
  // Test 3: Check database configuration
  await checkDatabaseConfiguration();
  
  // Test 4: Check security configuration
  await checkSecurityConfiguration();
  
  log('');
  log('✅ Backend tests completed!', 'success');
  log(`Results saved to: ${LOG_FILE}`);
  
  // Close log file
  logStream.end();
}

async function checkServerConfiguration() {
  log('\n🔍 Checking Server Configuration...\n', 'header');
  
  try {
    // Check if server.js exists
    const serverJsPath = path.join(BACKEND_PATH, 'server.js');
    const serverDevJsPath = path.join(BACKEND_PATH, 'server-dev.js');
    
    if (!fs.existsSync(serverJsPath) && !fs.existsSync(serverDevJsPath)) {
      log('❌ No server.js or server-dev.js file found!', 'error');
      return;
    }
    
    // Check server file content
    const serverFilePath = fs.existsSync(serverDevJsPath) ? serverDevJsPath : serverJsPath;
    const serverContent = await fs.readFile(serverFilePath, 'utf8');
    
    // Check for essential server components
    const checks = [
      { name: 'Express import', pattern: /require\(['"]express['"]\)/, message: 'Express framework is properly imported' },
      { name: 'CORS configuration', pattern: /cors/, message: 'CORS middleware is configured' },
      { name: 'JSON parsing', pattern: /express\.json\(\)/, message: 'JSON body parsing is enabled' },
      { name: 'Port configuration', pattern: /(process\.env\.PORT|PORT)/, message: 'Port configuration is present' },
      { name: 'Route definitions', pattern: /app\.(get|post|put|delete)/, message: 'API routes are defined' },
      { name: 'Server start', pattern: /app\.listen/, message: 'Server listen method is called' }
    ];
    
    for (const check of checks) {
      if (check.pattern.test(serverContent)) {
        log(`✅ ${check.message}`, 'success');
      } else {
        log(`⚠️ ${check.message} - Not found`, 'warning');
      }
    }
    
    // Check if server is running
    try {
      // Try to connect to the backend server
      const response = await axios.get(BACKEND_URL, { timeout: 5000 });
      log('✅ Backend server is running and responding', 'success');
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        log('⚠️ Backend server does not appear to be running. Some tests will be skipped.', 'warning');
        log('   To run all tests, start the backend server with: cd coursefunnels/backend && node server-dev.js', 'warning');
      } else {
        log(`⚠️ Backend server responded with error: ${error.message}`, 'warning');
      }
    }
  } catch (error) {
    log('❌ Error checking server configuration: ' + error.message, 'error');
  }
}

async function checkApiEndpoints() {
  log('\n🔍 Checking API Endpoints...\n', 'header');
  
  // Define expected endpoints to test
  const endpoints = [
    { method: 'get', url: '/', description: 'Root endpoint' },
    { method: 'get', url: '/api/affiliate/stats', description: 'Affiliate stats endpoint' },
    { method: 'get', url: '/api/affiliate/payments', description: 'Affiliate payments endpoint' },
    
    // Phase 7 - Advanced Monetization endpoints
    { method: 'get', url: '/api/monetization/subscriptions', description: 'Subscription tiers endpoint' },
    { method: 'get', url: '/api/monetization/pricing/rules', description: 'Dynamic pricing rules endpoint' },
    { method: 'get', url: '/api/monetization/bundles', description: 'Bundle offerings endpoint' },
    { method: 'get', url: '/api/monetization/upsell', description: 'Upsell/cross-sell campaigns endpoint' },
    { method: 'get', url: '/api/monetization/billing/invoices', description: 'Billing and invoices endpoint' },
    
    // Phase 7 - Enterprise Features endpoints
    { method: 'get', url: '/api/enterprise/teams', description: 'Team collaboration endpoint' },
    { method: 'get', url: '/api/enterprise/roles', description: 'Role-based permissions endpoint' },
    { method: 'get', url: '/api/enterprise/audit-logs', description: 'Audit logs endpoint' },
    { method: 'get', url: '/api/enterprise/white-labeling', description: 'White-labeling options endpoint' },
    { method: 'get', url: '/api/enterprise/sso/providers', description: 'SSO integration providers endpoint' },
    { method: 'get', url: '/api/enterprise/analytics/segments', description: 'Advanced analytics segmentation endpoint' },
    
    // Phase 7 - Integration Ecosystem endpoints
    { method: 'get', url: '/api/integration/marketplace', description: 'Integration marketplace endpoint' },
    { method: 'get', url: '/api/integration/documentation', description: 'Developer documentation endpoint' },
    { method: 'get', url: '/api/integration/sdk', description: 'SDK for partners endpoint' },
    { method: 'get', url: '/api/integration/webhooks', description: 'Webhook configuration endpoint' },
    { method: 'get', url: '/api/integration/api-keys', description: 'API authentication endpoint' },
    
    // Phase 7 - Enhanced Content Delivery endpoints
    { method: 'get', url: '/api/content/cdn', description: 'CDN configuration endpoint' },
    { method: 'get', url: '/api/content/streaming', description: 'Adaptive streaming endpoint' },
    { method: 'get', url: '/api/content/offline', description: 'Offline access endpoint' },
    { method: 'get', url: '/api/content/bandwidth', description: 'Bandwidth optimization endpoint' },
    { method: 'get', url: '/api/content/caching', description: 'Caching strategies endpoint' }
  ];
  
  let serverRunning = true;
  
  // Try to ping the server first
  try {
    await axios.get(BACKEND_URL, { timeout: 3000 });
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      serverRunning = false;
      log('⚠️ Backend server is not running. Skipping API endpoint tests.', 'warning');
      return;
    }
  }
  
  if (serverRunning) {
    for (const endpoint of endpoints) {
      try {
        const response = await axios[endpoint.method](`${BACKEND_URL}${endpoint.url}`, { timeout: 5000 });
        log(`✅ ${endpoint.description} (${endpoint.method.toUpperCase()} ${endpoint.url}) - Status: ${response.status}`, 'success');
        
        // Check response structure
        if (response.data) {
          log(`   Response contains ${Object.keys(response.data).length} top-level keys`, 'info');
        }
      } catch (error) {
        if (error.response) {
          log(`⚠️ ${endpoint.description} (${endpoint.method.toUpperCase()} ${endpoint.url}) - Status: ${error.response.status}`, 'warning');
        } else {
          log(`❌ ${endpoint.description} (${endpoint.method.toUpperCase()} ${endpoint.url}) - Error: ${error.message}`, 'error');
        }
      }
    }
  }
}

async function checkDatabaseConfiguration() {
  log('\n🔍 Checking Database Configuration...\n', 'header');
  
  try {
    // Look for database configuration files
    const dbConfigPaths = [
      path.join(BACKEND_PATH, 'config', 'db.js'),
      path.join(BACKEND_PATH, 'config', 'database.js'),
      path.join(BACKEND_PATH, 'db.js'),
      path.join(BACKEND_PATH, 'database.js')
    ];
    
    let dbConfigFound = false;
    let dbType = null;
    
    for (const configPath of dbConfigPaths) {
      if (fs.existsSync(configPath)) {
        dbConfigFound = true;
        const configContent = await fs.readFile(configPath, 'utf8');
        
        // Determine database type
        if (configContent.includes('mongoose')) {
          dbType = 'MongoDB';
        } else if (configContent.includes('pg') || configContent.includes('postgres')) {
          dbType = 'PostgreSQL';
        } else if (configContent.includes('mysql')) {
          dbType = 'MySQL';
        } else if (configContent.includes('sqlite')) {
          dbType = 'SQLite';
        }
        
        log(`✅ Database configuration found at: ${path.relative(PROJECT_ROOT, configPath)}`, 'success');
        if (dbType) {
          log(`   Database type: ${dbType}`, 'info');
        }
        
        // Check for environment variables
        if (configContent.includes('process.env')) {
          log('   Configuration uses environment variables', 'info');
          
          // Check if .env file exists
          const envPath = path.join(BACKEND_PATH, '.env');
          if (fs.existsSync(envPath)) {
            log('✅ .env file exists', 'success');
          } else {
            log('⚠️ No .env file found, environment variables may need to be set manually', 'warning');
          }
        }
        
        break;
      }
    }
    
    if (!dbConfigFound) {
      // Check server.js for inline database configuration
      const serverJsPath = path.join(BACKEND_PATH, 'server.js');
      const serverDevJsPath = path.join(BACKEND_PATH, 'server-dev.js');
      
      const serverPath = fs.existsSync(serverJsPath) ? serverJsPath : 
                         fs.existsSync(serverDevJsPath) ? serverDevJsPath : null;
      
      if (serverPath) {
        const serverContent = await fs.readFile(serverPath, 'utf8');
        
        if (serverContent.includes('mongoose') || 
            serverContent.includes('pg') || 
            serverContent.includes('mysql') || 
            serverContent.includes('sqlite')) {
          log('   Database configuration appears to be inline in the server file', 'info');
        } else {
          log('⚠️ No database configuration found', 'warning');
        }
      } else {
        log('⚠️ No database configuration found', 'warning');
      }
    }
    
    // Check for model files
    const modelDirs = [
      path.join(BACKEND_PATH, 'models'),
      path.join(BACKEND_PATH, 'model')
    ];
    
    let modelsFound = false;
    
    for (const modelDir of modelDirs) {
      if (fs.existsSync(modelDir)) {
        const modelFiles = await fs.readdir(modelDir);
        const jsModelFiles = modelFiles.filter(file => file.endsWith('.js'));
        
        if (jsModelFiles.length > 0) {
          modelsFound = true;
          log(`✅ Found ${jsModelFiles.length} model files in ${path.relative(PROJECT_ROOT, modelDir)}`, 'success');
          
          // List model files
          jsModelFiles.forEach(file => {
            log(`   - ${file}`, 'info');
          });
        }
      }
    }
    
    if (!modelsFound) {
      log('⚠️ No model files found', 'warning');
    }
  } catch (error) {
    log('❌ Error checking database configuration: ' + error.message, 'error');
  }
}

async function checkSecurityConfiguration() {
  log('\n🔍 Checking Security Configuration...\n', 'header');
  
  try {
    // Check for authentication middleware
    const authDirs = [
      path.join(BACKEND_PATH, 'middleware', 'auth.js'),
      path.join(BACKEND_PATH, 'middlewares', 'auth.js'),
      path.join(BACKEND_PATH, 'middleware', 'authenticate.js'),
      path.join(BACKEND_PATH, 'middlewares', 'authenticate.js')
    ];
    
    let authMiddlewareFound = false;
    
    for (const authPath of authDirs) {
      if (fs.existsSync(authPath)) {
        authMiddlewareFound = true;
        log(`✅ Authentication middleware found at: ${path.relative(PROJECT_ROOT, authPath)}`, 'success');
        
        // Check middleware content
        const authContent = await fs.readFile(authPath, 'utf8');
        
        if (authContent.includes('jwt')) {
          log('   Uses JWT authentication', 'info');
        }
        
        if (authContent.includes('passport')) {
          log('   Uses Passport.js for authentication', 'info');
        }
        
        break;
      }
    }
    
    if (!authMiddlewareFound) {
      // Check server.js for inline auth configuration
      const serverJsPath = path.join(BACKEND_PATH, 'server.js');
      const serverDevJsPath = path.join(BACKEND_PATH, 'server-dev.js');
      
      const serverPath = fs.existsSync(serverJsPath) ? serverJsPath : 
                         fs.existsSync(serverDevJsPath) ? serverDevJsPath : null;
      
      if (serverPath) {
        const serverContent = await fs.readFile(serverPath, 'utf8');
        
        if (serverContent.includes('jwt') || serverContent.includes('passport')) {
          log('   Authentication appears to be configured inline in the server file', 'info');
        } else {
          log('⚠️ No authentication middleware found', 'warning');
        }
      } else {
        log('⚠️ No authentication middleware found', 'warning');
      }
    }
    
    // Check for CORS configuration
    const serverJsPath = path.join(BACKEND_PATH, 'server.js');
    const serverDevJsPath = path.join(BACKEND_PATH, 'server-dev.js');
    
    const serverPath = fs.existsSync(serverJsPath) ? serverJsPath : 
                       fs.existsSync(serverDevJsPath) ? serverDevJsPath : null;
    
    if (serverPath) {
      const serverContent = await fs.readFile(serverPath, 'utf8');
      
      if (serverContent.includes('cors')) {
        log('✅ CORS is configured', 'success');
        
        // Check CORS configuration
        if (serverContent.includes('origin:') || serverContent.includes('origin =')) {
          log('   CORS has origin restrictions', 'info');
        } else {
          log('⚠️ CORS may not have origin restrictions', 'warning');
        }
      } else {
        log('⚠️ CORS configuration not found', 'warning');
      }
      
      // Check for helmet (security headers)
      if (serverContent.includes('helmet')) {
        log('✅ Helmet security middleware is configured', 'success');
        // Check if helmet is properly applied
        if (serverContent.includes('app.use(helmet')) {
          log('   Helmet is properly applied with app.use(helmet())', 'info');
        }
      } else {
        log('⚠️ Helmet security middleware not found', 'warning');
      }
      
      // Check for rate limiting
      if (serverContent.includes('rate-limit') || serverContent.includes('rateLimit')) {
        log('✅ Rate limiting is configured', 'success');
        // Check if rate limiting is properly applied
        if (serverContent.includes('app.use(limiter)')) {
          log('   Rate limiting is properly applied', 'info');
        }
      } else {
        log('⚠️ Rate limiting not found', 'warning');
      }
    }
  } catch (error) {
    log('❌ Error checking security configuration: ' + error.message, 'error');
  }
}

// Run the script
testBackend().catch(error => {
  console.error(chalk.red.bold('❌ Fatal error:'), error);
  if (logStream) {
    logStream.write(`❌ Fatal error: ${error.toString()}\n`);
    logStream.end();
  }
  process.exit(1);
});
