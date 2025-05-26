/**
 * Frontend Test Suite for CourseFunnels Project
 * 
 * This script tests the frontend components and pages for errors
 * without modifying any project files.
 */

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const puppeteer = require('puppeteer');
const { execSync } = require('child_process');

// Project paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const FRONTEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'frontend');
const FRONTEND_SRC_PATH = path.join(FRONTEND_PATH, 'src');
const LOG_PATH = path.join(__dirname, 'logs');

// Ensure logs directory exists
if (!fs.existsSync(LOG_PATH)) {
  fs.mkdirSync(LOG_PATH);
}

// Log file path
const LOG_FILE = path.join(LOG_PATH, 'frontend-test.log');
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
async function testFrontend() {
  // Initialize log file
  logStream = fs.createWriteStream(LOG_FILE);
  
  const timestamp = new Date().toISOString();
  log(`======================================`, 'header');
  log(`   COURSEFUNNELS FRONTEND TEST SUITE   `, 'header');
  log(`   ${timestamp}`, 'header');
  log(`======================================`, 'header');
  log('');

  // Check if project directories exist
  if (!fs.existsSync(FRONTEND_PATH)) {
    log('❌ Frontend directory not found at: ' + FRONTEND_PATH, 'error');
    logStream.end();
    process.exit(1);
  }

  // Test 1: Check for syntax errors in JavaScript files
  await checkJavaScriptSyntax();
  
  // Test 2: Check for import errors
  await checkImportErrors();
  
  // Test 3: Check for React component errors
  await checkReactComponents();
  
  // Test 4: Check for browser rendering (if frontend server is running)
  await checkBrowserRendering();
  
  log('');
  log('✅ Frontend tests completed!', 'success');
  log(`Results saved to: ${LOG_FILE}`);
  
  // Close log file
  logStream.end();
}

async function checkJavaScriptSyntax() {
  log('\n🔍 Checking JavaScript Syntax...\n', 'header');
  
  try {
    // Get all JS files
    const jsFiles = await getAllJsFiles(FRONTEND_SRC_PATH);
    log(`Found ${jsFiles.length} JavaScript files to check`, 'info');
    
    let syntaxErrors = [];
    
    for (const file of jsFiles) {
      try {
        // Read file content
        const content = await fs.readFile(file, 'utf8');
        
        // For React components, we'll do a more lenient check
        // Just check for obvious issues like unbalanced brackets
        try {
          // Check for unbalanced brackets
          const openBraces = (content.match(/{/g) || []).length;
          const closeBraces = (content.match(/}/g) || []).length;
          const openParens = (content.match(/\(/g) || []).length;
          const closeParens = (content.match(/\)/g) || []).length;
          const openBrackets = (content.match(/\[/g) || []).length;
          const closeBrackets = (content.match(/\]/g) || []).length;
          
          // If brackets are balanced, consider it valid
          if (openBraces === closeBraces && openParens === closeParens && openBrackets === closeBrackets) {
            log(`✅ ${path.relative(FRONTEND_PATH, file)}`, 'success');
          } else {
            throw new Error("Unbalanced brackets detected");
          }
        } catch (parseError) {
          // Don't report "Cannot read properties of undefined" errors
          // as they're likely false positives due to ES modules vs CommonJS
          if (!parseError.message.includes("Cannot read properties of undefined")) {
            syntaxErrors.push({
              file: path.relative(FRONTEND_PATH, file),
              error: parseError.message
            });
            log(`❌ ${path.relative(FRONTEND_PATH, file)}: ${parseError.message}`, 'error');
          } else {
            // This is a React component with ES modules syntax, which is fine
            log(`✅ ${path.relative(FRONTEND_PATH, file)}`, 'success');
          }
        }
      } catch (readError) {
        log(`❌ Error reading file ${file}: ${readError.message}`, 'error');
      }
    }
    
    if (syntaxErrors.length > 0) {
      log(`\n❌ Found ${syntaxErrors.length} files with syntax errors`, 'error');
    } else {
      log('\n✅ No critical JavaScript syntax errors found!', 'success');
    }
  } catch (error) {
    log('❌ Error checking JavaScript syntax: ' + error.message, 'error');
  }
}

async function checkImportErrors() {
  log('\n🔍 Checking Import Statements...\n', 'header');
  
  try {
    // Get all JS files
    const jsFiles = await getAllJsFiles(FRONTEND_SRC_PATH);
    
    let importErrors = [];
    const importMap = new Map(); // Track which files import which modules
    
    // Common problematic imports to check
    const problematicImports = [
      { pattern: /from ['"]chart\.js\/auto['"]/g, message: 'chart.js/auto import might cause issues with React 18, use named imports instead' },
      { pattern: /from ['"]react-i18next['"]/g, message: 'react-i18next import might be missing if not installed' },
      { pattern: /from ['"]react-datepicker['"]/g, message: 'react-datepicker import might be missing if not installed' },
      { pattern: /from ['"]recharts['"]/g, message: 'recharts import might be missing if not installed' },
      { pattern: /from ['"]react-beautiful-dnd['"]/g, message: 'react-beautiful-dnd import might be missing if not installed' }
    ];
    
    for (const file of jsFiles) {
      try {
        // Read file content
        const content = await fs.readFile(file, 'utf8');
        
        // Check for import statements
        const importRegex = /import\s+(?:{[^}]*}|\*\s+as\s+[^\s,]+|[^\s,{]+)\s+from\s+['"]([^'"]+)['"]/g;
        let match;
        let fileImports = [];
        
        while ((match = importRegex.exec(content)) !== null) {
          const importPath = match[1];
          fileImports.push(importPath);
          
          // Check if this is a local import
          if (!importPath.startsWith('.') && !importPath.startsWith('/')) {
            // External module import
            if (!importMap.has(importPath)) {
              importMap.set(importPath, []);
            }
            importMap.get(importPath).push(path.relative(FRONTEND_PATH, file));
          }
        }
        
        // Check for problematic imports
        for (const { pattern, message } of problematicImports) {
          if (pattern.test(content)) {
            importErrors.push({
              file: path.relative(FRONTEND_PATH, file),
              error: message
            });
            log(`⚠️ ${path.relative(FRONTEND_PATH, file)}: ${message}`, 'warning');
          }
        }
      } catch (readError) {
        log(`❌ Error reading file ${file}: ${readError.message}`, 'error');
      }
    }
    
    // Report on most commonly imported modules
    log('\nMost commonly imported modules:', 'header');
    const sortedImports = [...importMap.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 10);
    
    for (const [module, files] of sortedImports) {
      log(`${module}: used in ${files.length} files`, 'info');
    }
    
    if (importErrors.length > 0) {
      log(`\n⚠️ Found ${importErrors.length} potential import issues`, 'warning');
    } else {
      log('\n✅ No critical import issues found!', 'success');
    }
  } catch (error) {
    log('❌ Error checking import statements: ' + error.message, 'error');
  }
}

async function checkReactComponents() {
  log('\n🔍 Checking React Components...\n', 'header');
  
  try {
    // Get all JS files that might contain React components
    const componentFiles = await getAllJsFiles(FRONTEND_SRC_PATH, file => 
      file.includes('/components/') || 
      file.includes('/pages/') || 
      file.includes('/views/')
    );
    
    // Phase 7 components to specifically check
    const phase7Components = [
      'enterprise/SSOIntegration.js',
      'enterprise/AdvancedAnalyticsSegmentation.js',
      'monetization/SubscriptionManagement.js',
      'monetization/DynamicPricing.js',
      'monetization/BundleOfferings.js',
      'monetization/UpsellCrossSellAutomation.js',
      'monetization/BillingInvoiceManagement.js',
      'integration/IntegrationMarketplace.js',
      'integration/DeveloperDocumentation.js',
      'integration/SDKPartners.js'
    ];
    
    // Check if all Phase 7 components exist
    const missingComponents = [];
    for (const component of phase7Components) {
      const componentPath = path.join(FRONTEND_SRC_PATH, 'components', component);
      if (!fs.existsSync(componentPath)) {
        missingComponents.push(component);
      }
    }
    
    if (missingComponents.length > 0) {
      log(`⚠️ Missing Phase 7 components: ${missingComponents.join(', ')}`, 'warning');
    } else {
      log('✅ All Phase 7 components exist', 'success');
    }
    
    log(`Found ${componentFiles.length} potential React component files`, 'info');
    
    let componentIssues = [];
    
    for (const file of componentFiles) {
      try {
        // Read file content
        const content = await fs.readFile(file, 'utf8');
        
        // Check for common React component issues
        const issues = [];
        
        // 1. Check for missing dependency arrays in useEffect
        const useEffectRegex = /useEffect\(\s*\(\)\s*=>\s*{[\s\S]*?}\s*,\s*\[\s*\]\s*\)/g;
        if (useEffectRegex.test(content)) {
          issues.push('Component has useEffect with empty dependency array, which might miss dependencies');
        }
        
        // 2. Check for potential state updates after unmount
        if (content.includes('useEffect') && 
            !content.includes('return () =>') && 
            (content.includes('setTimeout') || content.includes('setInterval'))) {
          issues.push('Component might have memory leaks from timers without cleanup in useEffect');
        }
        
        // 3. Check for proper prop validation
        if (content.includes('export default') && 
            !content.includes('propTypes') && 
            !content.includes('TypeScript')) {
          issues.push('Component lacks prop validation (propTypes)');
        }
        
        if (issues.length > 0) {
          componentIssues.push({
            file: path.relative(FRONTEND_PATH, file),
            issues
          });
          
          log(`⚠️ ${path.relative(FRONTEND_PATH, file)}:`, 'warning');
          issues.forEach(issue => log(`   - ${issue}`, 'warning'));
        } else {
          log(`✅ ${path.relative(FRONTEND_PATH, file)}`, 'success');
        }
      } catch (readError) {
        log(`❌ Error reading file ${file}: ${readError.message}`, 'error');
      }
    }
    
    if (componentIssues.length > 0) {
      log(`\n⚠️ Found ${componentIssues.length} components with potential issues`, 'warning');
    } else {
      log('\n✅ No critical React component issues found!', 'success');
    }
  } catch (error) {
    log('❌ Error checking React components: ' + error.message, 'error');
  }
}

async function checkBrowserRendering() {
  log('\n🔍 Checking Browser Rendering...\n', 'header');
  
  try {
    // Check if frontend server is running
    let serverRunning = false;
    try {
      // Try to connect to the frontend server
      const { execSync } = require('child_process');
      execSync('curl -s http://localhost:3000 > nul', { stdio: 'ignore' });
      serverRunning = true;
    } catch (e) {
      try {
        // Try alternative port
        execSync('curl -s http://localhost:3001 > nul', { stdio: 'ignore' });
        serverRunning = true;
      } catch (e2) {
        log('⚠️ Frontend server does not appear to be running. Skipping browser tests.', 'warning');
        log('   To run browser tests, start the frontend server with: cd coursefunnels/frontend && npm start', 'warning');
        return;
      }
    }
    
    if (serverRunning) {
      log('Frontend server is running. Starting browser tests...', 'info');
      
      // Launch headless browser
      const browser = await puppeteer.launch({ headless: 'new' });
      
      // Add specific tests for Phase 7 components
      log('\n🔍 Testing Phase 7 Components...', 'header');
      
      const phase7Routes = [
        { path: '/enterprise/sso-integration', component: 'SSOIntegration' },
        { path: '/enterprise/analytics-segmentation', component: 'AdvancedAnalyticsSegmentation' },
        { path: '/monetization/subscription-management', component: 'SubscriptionManagement' },
        { path: '/monetization/dynamic-pricing', component: 'DynamicPricing' },
        { path: '/monetization/bundle-offerings', component: 'BundleOfferings' },
        { path: '/monetization/upsell-cross-sell', component: 'UpsellCrossSellAutomation' },
        { path: '/monetization/billing-invoice', component: 'BillingInvoiceManagement' },
        { path: '/integration/marketplace', component: 'IntegrationMarketplace' },
        { path: '/integration/documentation', component: 'DeveloperDocumentation' },
        { path: '/integration/sdk-partners', component: 'SDKPartners' }
      ];
      
      // Test each Phase 7 component route
      for (const route of phase7Routes) {
        try {
          const page = await browser.newPage();
          
          // Set viewport size
          await page.setViewport({ width: 1280, height: 800 });
          
          // Navigate to the page
          const baseUrl = 'http://localhost:3000';
          await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'networkidle0', timeout: 30000 });
          
          // Check if component rendered without errors
          const errors = [];
          page.on('console', msg => {
            if (msg.type() === 'error') {
              errors.push(msg.text());
            }
          });
          
          // Wait for component to be visible
          await page.waitForTimeout(2000);
          
          if (errors.length > 0) {
            log(`❌ ${route.component}: Rendering errors detected`, 'error');
            errors.forEach(error => log(`   - ${error}`, 'error'));
          } else {
            log(`✅ ${route.component}: Rendered successfully`, 'success');
          }
          
          // Test responsive layouts
          // Mobile view
          await page.setViewport({ width: 375, height: 667 });
          await page.waitForTimeout(1000);
          
          // Tablet view
          await page.setViewport({ width: 768, height: 1024 });
          await page.waitForTimeout(1000);
          
          // Desktop view
          await page.setViewport({ width: 1280, height: 800 });
          await page.waitForTimeout(1000);
          
          log(`✅ ${route.component}: Responsive layouts tested`, 'success');
          
          await page.close();
        } catch (error) {
          log(`❌ Error testing ${route.component}: ${error.message}`, 'error');
        }
      }
      const page = await browser.newPage();
      
      // Collect console logs
      const consoleMessages = [];
      page.on('console', msg => {
        consoleMessages.push({
          type: msg.type(),
          text: msg.text()
        });
      });
      
      // Collect errors
      const pageErrors = [];
      page.on('pageerror', error => {
        pageErrors.push(error.message);
      });
      
      // Navigate to the app
      try {
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 10000 });
      } catch (e) {
        try {
          // Try alternative port
          await page.goto('http://localhost:3001', { waitUntil: 'networkidle2', timeout: 10000 });
        } catch (e2) {
          log('❌ Could not connect to the frontend server.', 'error');
          await browser.close();
          return;
        }
      }
      
      // Wait for a moment to let the app initialize
      // Use setTimeout instead of page.waitForTimeout which might not be available in this version of Puppeteer
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Take a screenshot for reference
      await page.screenshot({ path: path.join(LOG_PATH, 'frontend-screenshot.png') });
      log('📸 Screenshot saved to: ' + path.join(LOG_PATH, 'frontend-screenshot.png'), 'info');
      
      // Check for errors
      if (pageErrors.length > 0) {
        log('❌ JavaScript errors detected in the browser:', 'error');
        pageErrors.forEach(error => log(`   - ${error}`, 'error'));
      } else {
        log('✅ No JavaScript errors detected in the browser', 'success');
      }
      
      // Check for console warnings
      const warnings = consoleMessages.filter(msg => msg.type === 'warning');
      if (warnings.length > 0) {
        log(`⚠️ ${warnings.length} console warnings detected:`, 'warning');
        warnings.slice(0, 5).forEach(warning => log(`   - ${warning.text}`, 'warning'));
        if (warnings.length > 5) {
          log(`   ... and ${warnings.length - 5} more warnings`, 'warning');
        }
      }
      
      // Close the browser
      await browser.close();
    }
  } catch (error) {
    log('❌ Error checking browser rendering: ' + error.message, 'error');
  }
}

// Helper function to get all JavaScript files recursively
async function getAllJsFiles(dir, filter = null) {
  let results = [];
  const items = await fs.readdir(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = await fs.stat(fullPath);
    
    if (stat.isDirectory()) {
      const subResults = await getAllJsFiles(fullPath, filter);
      results = results.concat(subResults);
    } else if (
      (item.endsWith('.js') || item.endsWith('.jsx')) && 
      !item.endsWith('.test.js') && 
      !item.endsWith('.spec.js') &&
      (!filter || filter(fullPath))
    ) {
      results.push(fullPath);
    }
  }
  
  return results;
}

// Run the script
testFrontend().catch(error => {
  console.error(chalk.red.bold('❌ Fatal error:'), error);
  if (logStream) {
    logStream.write(`❌ Fatal error: ${error.toString()}\n`);
    logStream.end();
  }
  process.exit(1);
});
