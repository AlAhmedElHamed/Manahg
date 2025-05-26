/**
 * Integration Test Suite for CourseFunnels Project
 * 
 * This script tests the integration between related components to ensure
 * they work together correctly.
 */

const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');
const chalk = require('chalk');

// Configuration
const CONFIG = {
  frontendDir: path.join(__dirname, '..', 'coursefunnels', 'frontend'),
  backendDir: path.join(__dirname, '..', 'coursefunnels', 'backend'),
  logDir: path.join(__dirname, 'logs'),
  logFile: path.join(__dirname, 'logs', 'integration-test.log')
};

// Ensure log directory exists
if (!fs.existsSync(CONFIG.logDir)) {
  fs.mkdirSync(CONFIG.logDir, { recursive: true });
}

// Create log file stream
const logStream = fs.createWriteStream(CONFIG.logFile);

// Logging utility
const logger = {
  log: (message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(message);
    logStream.write(logMessage);
  },
  success: (message) => {
    const formattedMessage = chalk.green(`✅ ${message}`);
    logger.log(formattedMessage);
  },
  error: (message) => {
    const formattedMessage = chalk.red(`❌ ${message}`);
    logger.log(formattedMessage);
  },
  warning: (message) => {
    const formattedMessage = chalk.yellow(`⚠️ ${message}`);
    logger.log(formattedMessage);
  },
  info: (message) => {
    const formattedMessage = chalk.blue(`ℹ️ ${message}`);
    logger.log(formattedMessage);
  },
  header: (message) => {
    const separator = '='.repeat(message.length + 10);
    logger.log('\n' + separator);
    logger.log(`     ${message}`);
    logger.log(separator + '\n');
  }
};

// Test results tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  warnings: 0,
  startTime: null,
  endTime: null,
  duration: null
};

// Start the test suite
async function runTests() {
  testResults.startTime = new Date();
  
  logger.header('COURSEFUNNELS INTEGRATION TEST SUITE');
  logger.log(`Test started at: ${testResults.startTime.toISOString()}`);
  
  try {
    // Test User Role Management Flow
    await testUserRoleManagementFlow();
    
    // Test Admin Dashboard Navigation
    await testAdminDashboardNavigation();
    
  } catch (error) {
    logger.error(`Fatal error in test suite: ${error.message}`);
    logger.error(error.stack);
  } finally {
    // Calculate test duration
    testResults.endTime = new Date();
    testResults.duration = (testResults.endTime - testResults.startTime) / 1000;
    
    // Print summary
    printSummary();
    
    // Close log stream
    logStream.end();
  }
}

// Test User Role Management Flow
async function testUserRoleManagementFlow() {
  logger.header('USER ROLE MANAGEMENT FLOW TEST');
  
  try {
    logger.info('Testing integration between RolePermissions, UserManagement, and TeamCollaboration components...');
    
    // Check if the EnterpriseUserManagement component exists
    const enterpriseUserManagementPath = path.join(CONFIG.frontendDir, 'src/components/enterprise/EnterpriseUserManagement.js');
    testResults.total++;
    
    if (fs.existsSync(enterpriseUserManagementPath)) {
      logger.success('EnterpriseUserManagement component exists');
      testResults.passed++;
      
      // Check if the component imports all required components
      const content = fs.readFileSync(enterpriseUserManagementPath, 'utf8');
      
      const requiredImports = [
        'RolePermissions',
        'TeamCollaboration',
        'UserManagement'
      ];
      
      let missingImports = [];
      
      for (const importName of requiredImports) {
        testResults.total++;
        if (!content.includes(`import ${importName} from`)) {
          missingImports.push(importName);
          logger.error(`EnterpriseUserManagement is missing import for ${importName}`);
          testResults.failed++;
        } else {
          logger.success(`EnterpriseUserManagement correctly imports ${importName}`);
          testResults.passed++;
        }
      }
      
      if (missingImports.length > 0) {
        logger.error(`EnterpriseUserManagement is missing ${missingImports.length} required imports`);
      } else {
        logger.success('EnterpriseUserManagement has all required imports');
      }
      
      // Check if the component renders all required components
      testResults.total++;
      const rendersAllComponents = 
        content.includes('<RolePermissions') && 
        content.includes('<TeamCollaboration') && 
        content.includes('<UserManagement');
      
      if (rendersAllComponents) {
        logger.success('EnterpriseUserManagement renders all required components');
        testResults.passed++;
      } else {
        logger.error('EnterpriseUserManagement does not render all required components');
        testResults.failed++;
      }
      
      // Check if the component passes required props
      testResults.total++;
      const passesRequiredProps = 
        content.includes('organizationId={organizationId}') && 
        (content.includes('onPermissionUpdate={') || content.includes('onRoleUpdate={')) && 
        content.includes('onUserUpdate={');
      
      if (passesRequiredProps) {
        logger.success('EnterpriseUserManagement passes required props to child components');
        testResults.passed++;
      } else {
        logger.error('EnterpriseUserManagement does not pass all required props to child components');
        testResults.failed++;
      }
      
    } else {
      logger.error('EnterpriseUserManagement component does not exist');
      testResults.failed++;
    }
    
    // Check if all required components have proper PropTypes
    const componentPaths = [
      { name: 'RolePermissions', path: path.join(CONFIG.frontendDir, 'src/components/enterprise/RolePermissions.js') },
      { name: 'TeamCollaboration', path: path.join(CONFIG.frontendDir, 'src/components/enterprise/TeamCollaboration.js') },
      { name: 'UserManagement', path: path.join(CONFIG.frontendDir, 'src/components/enterprise/UserManagement.js') }
    ];
    
    for (const component of componentPaths) {
      testResults.total++;
      
      if (fs.existsSync(component.path)) {
        const content = fs.readFileSync(component.path, 'utf8');
        
        if (content.includes('PropTypes') && content.includes('defaultProps')) {
          logger.success(`${component.name} has proper PropTypes and defaultProps`);
          testResults.passed++;
        } else {
          logger.error(`${component.name} is missing proper PropTypes or defaultProps`);
          testResults.failed++;
        }
      } else {
        logger.error(`${component.name} component does not exist at ${component.path}`);
        testResults.failed++;
      }
    }
    
  } catch (error) {
    logger.error(`Error in User Role Management Flow test: ${error.message}`);
    testResults.failed++;
  }
}

// Test Admin Dashboard Navigation
async function testAdminDashboardNavigation() {
  logger.header('ADMIN DASHBOARD NAVIGATION TEST');
  
  try {
    logger.info('Testing Admin Dashboard Navigation functionality...');
    
    // Check if the AdminDashboard component exists
    const adminDashboardPath = path.join(CONFIG.frontendDir, 'src/components/admin/AdminDashboard.js');
    testResults.total++;
    
    if (fs.existsSync(adminDashboardPath)) {
      logger.success('AdminDashboard component exists');
      testResults.passed++;
      
      // Check if the AdminDashboardNavigation component exists
      const adminNavPath = path.join(CONFIG.frontendDir, 'src/components/admin/AdminDashboardNavigation.js');
      testResults.total++;
      
      if (fs.existsSync(adminNavPath)) {
        logger.success('AdminDashboardNavigation component exists');
        testResults.passed++;
        
        // Check if the components have proper imports and integration
        const dashboardContent = fs.readFileSync(adminDashboardPath, 'utf8');
        const navContent = fs.readFileSync(adminNavPath, 'utf8');
        
        // Check if AdminDashboard imports AdminDashboardNavigation
        testResults.total++;
        if (dashboardContent.includes('import AdminDashboardNavigation from')) {
          logger.success('AdminDashboard correctly imports AdminDashboardNavigation');
          testResults.passed++;
        } else {
          logger.error('AdminDashboard does not import AdminDashboardNavigation');
          testResults.failed++;
        }
        
        // Check if AdminDashboard renders AdminDashboardNavigation
        testResults.total++;
        if (dashboardContent.includes('<AdminDashboardNavigation')) {
          logger.success('AdminDashboard renders AdminDashboardNavigation');
          testResults.passed++;
        } else {
          logger.error('AdminDashboard does not render AdminDashboardNavigation');
          testResults.failed++;
        }
        
        // Check if AdminDashboard passes required props to AdminDashboardNavigation
        testResults.total++;
        if (dashboardContent.includes('activeSection={') && 
            dashboardContent.includes('onSectionChange={') && 
            dashboardContent.includes('userRole={')) {
          logger.success('AdminDashboard passes required props to AdminDashboardNavigation');
          testResults.passed++;
        } else {
          logger.error('AdminDashboard does not pass all required props to AdminDashboardNavigation');
          testResults.failed++;
        }
        
        // Check if AdminDashboardNavigation has proper PropTypes
        testResults.total++;
        if (navContent.includes('PropTypes') && navContent.includes('defaultProps')) {
          logger.success('AdminDashboardNavigation has proper PropTypes and defaultProps');
          testResults.passed++;
        } else {
          logger.error('AdminDashboardNavigation is missing proper PropTypes or defaultProps');
          testResults.failed++;
        }
        
        // Check if AdminDashboardNavigation handles section changes
        testResults.total++;
        if (navContent.includes('onSectionChange(') || navContent.includes('handleSectionClick')) {
          logger.success('AdminDashboardNavigation handles section changes');
          testResults.passed++;
        } else {
          logger.error('AdminDashboardNavigation does not handle section changes');
          testResults.failed++;
        }
        
        // Check if AdminDashboard renders different content based on active section
        testResults.total++;
        if (dashboardContent.includes('renderContent') || 
            (dashboardContent.includes('switch') && dashboardContent.includes('activeSection'))) {
          logger.success('AdminDashboard renders different content based on active section');
          testResults.passed++;
        } else {
          logger.error('AdminDashboard does not render different content based on active section');
          testResults.failed++;
        }
        
      } else {
        logger.error('AdminDashboardNavigation component does not exist');
        testResults.failed++;
      }
      
    } else {
      logger.error('AdminDashboard component does not exist');
      testResults.failed++;
    }
    
  } catch (error) {
    logger.error(`Error in Admin Dashboard Navigation test: ${error.message}`);
    testResults.failed++;
  }
}

// Print test summary
function printSummary() {
  const successRate = testResults.total > 0 
    ? Math.round((testResults.passed / testResults.total) * 100) 
    : 0;
  
  logger.header('TEST SUMMARY');
  logger.log(`Total tests:      ${testResults.total}`);
  logger.log(`Passed:           ${testResults.passed}`);
  logger.log(`Failed:           ${testResults.failed}`);
  logger.log(`Warnings:         ${testResults.warnings}`);
  logger.log(`Skipped:          ${testResults.skipped}`);
  logger.log(`Success rate:     ${successRate}%`);
  logger.log(`Duration:         ${testResults.duration.toFixed(2)} seconds`);
  logger.log(`Started:          ${testResults.startTime.toISOString()}`);
  logger.log(`Completed:        ${testResults.endTime.toISOString()}`);
  logger.log(`Log file:         ${CONFIG.logFile}`);
  
  if (testResults.failed > 0) {
    logger.error('Some tests failed! Check the log for details.');
    process.exitCode = 1;
  } else if (testResults.warnings > 0) {
    logger.warning('All tests passed but with warnings. Check the log for details.');
    process.exitCode = 0;
  } else {
    logger.success('All tests passed successfully!');
    process.exitCode = 0;
  }
}

// Run the test suite
runTests().catch(error => {
  logger.error(`Unhandled error in test suite: ${error.message}`);
  logger.error(error.stack);
  process.exit(1);
});
