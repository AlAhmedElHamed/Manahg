/**
 * Integration Test Runner
 * 
 * Runs all integration tests for the CourseFunnels platform.
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const chalk = require('chalk');

// Configuration
const CONFIG = {
  testDir: path.join(__dirname),
  logDir: path.join(__dirname, '..', 'logs'),
  logFile: path.join(__dirname, '..', 'logs', 'integration-tests.log'),
  mochaOptions: '--timeout 60000 --exit'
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
    logger.log(`===== ${message} =====`);
    logger.log(separator + '\n');
  }
};

// Test results tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  details: []
};

// Get all test files
const getTestFiles = () => {
  return fs.readdirSync(CONFIG.testDir)
    .filter(file => file.endsWith('.test.js'))
    .map(file => path.join(CONFIG.testDir, file));
};

// Run a single test file
const runTestFile = (testFile) => {
  const fileName = path.basename(testFile);
  logger.header(`Running ${fileName}`);
  
  try {
    execSync(`npx mocha ${testFile} ${CONFIG.mochaOptions}`, {
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'test'
      }
    });
    
    testResults.passed++;
    testResults.details.push({
      file: fileName,
      status: 'passed'
    });
    
    logger.success(`${fileName} completed successfully`);
    return true;
  } catch (error) {
    testResults.failed++;
    testResults.details.push({
      file: fileName,
      status: 'failed',
      error: error.message
    });
    
    logger.error(`${fileName} failed: ${error.message}`);
    return false;
  }
};

// Run all tests
const runAllTests = () => {
  logger.header('Starting Integration Tests');
  
  const testFiles = getTestFiles();
  testResults.total = testFiles.length;
  
  logger.info(`Found ${testFiles.length} test files`);
  
  // Run each test file
  for (const testFile of testFiles) {
    runTestFile(testFile);
  }
  
  // Print summary
  printSummary();
};

// Print test summary
const printSummary = () => {
  logger.header('Integration Test Summary');
  
  logger.log(`Total: ${testResults.total}`);
  logger.log(chalk.green(`Passed: ${testResults.passed}`));
  logger.log(chalk.red(`Failed: ${testResults.failed}`));
  logger.log(chalk.yellow(`Skipped: ${testResults.skipped}`));
  
  logger.log('\nDetails:');
  testResults.details.forEach(detail => {
    const status = detail.status === 'passed'
      ? chalk.green('PASSED')
      : detail.status === 'failed'
        ? chalk.red('FAILED')
        : chalk.yellow('SKIPPED');
    
    logger.log(`${status} - ${detail.file}`);
    
    if (detail.error) {
      logger.log(`  ${chalk.red(detail.error)}`);
    }
  });
  
  logger.header('Integration Tests Completed');
};

// Run the tests
runAllTests();
