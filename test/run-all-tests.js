/**
 * Comprehensive Test Runner for CourseFunnels Project
 * 
 * This script runs all test files in sequence and generates a combined report.
 */

const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

// Test files to run
const TEST_FILES = [
  'frontend-test.js',
  'backend-test.js',
  'phase-test.js',
  'check-routes.js',
  'check-security.js',
  'dependency-checker.js'
];

// Log directory
const LOG_DIR = path.join(__dirname, 'logs');
const REPORT_FILE = path.join(LOG_DIR, 'test-report.log');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR);
}

// Create report file
const reportStream = fs.createWriteStream(REPORT_FILE);

// Write report header
const now = new Date();
reportStream.write('=======================================================\n');
reportStream.write('   COURSEFUNNELS COMPREHENSIVE TEST REPORT\n');
reportStream.write(`   ${now.toISOString()}\n`);
reportStream.write('=======================================================\n\n');

// Console header
console.log(chalk.magenta.bold('======================================================='));
console.log(chalk.magenta.bold('   COURSEFUNNELS COMPREHENSIVE TEST RUNNER'));
console.log(chalk.magenta.bold(`   ${now.toISOString()}`));
console.log(chalk.magenta.bold('=======================================================\n'));

// Results tracking
const results = {
  total: TEST_FILES.length,
  passed: 0,
  failed: 0,
  skipped: 0
};

// Run tests sequentially
async function runTests() {
  for (let i = 0; i < TEST_FILES.length; i++) {
    const testFile = TEST_FILES[i];
    const testPath = path.join(__dirname, testFile);
    
    // Check if test file exists
    if (!fs.existsSync(testPath)) {
      console.log(chalk.yellow(`⚠️ Test file not found: ${testFile}. Skipping...`));
      reportStream.write(`⚠️ Test file not found: ${testFile}. Skipping...\n\n`);
      results.skipped++;
      continue;
    }
    
    // Log test start
    console.log(chalk.blue.bold(`\n[${i + 1}/${TEST_FILES.length}] Running test: ${testFile}...\n`));
    reportStream.write(`\n[${i + 1}/${TEST_FILES.length}] Running test: ${testFile}...\n\n`);
    
    try {
      // Run test and wait for completion
      const success = await runTestProcess(testFile, testPath);
      
      if (success) {
        results.passed++;
        console.log(chalk.green(`\n✅ Test passed: ${testFile}\n`));
        reportStream.write(`\n✅ Test passed: ${testFile}\n\n`);
      } else {
        results.failed++;
        console.log(chalk.red(`\n❌ Test failed: ${testFile}\n`));
        reportStream.write(`\n❌ Test failed: ${testFile}\n\n`);
      }
    } catch (error) {
      results.failed++;
      console.log(chalk.red(`\n❌ Error running test: ${testFile}`));
      console.log(chalk.red(error.message));
      reportStream.write(`\n❌ Error running test: ${testFile}\n`);
      reportStream.write(`${error.message}\n\n`);
    }
  }
  
  // Write summary
  const summary = `
=======================================================
   TEST SUMMARY
=======================================================
   Total tests:    ${results.total}
   Passed:         ${results.passed}
   Failed:         ${results.failed}
   Skipped:        ${results.skipped}
   Success rate:   ${Math.round((results.passed / (results.total - results.skipped)) * 100)}%
=======================================================
`;
  
  console.log(chalk.cyan.bold(summary));
  reportStream.write(summary);
  
  // Close report file
  reportStream.end();
  
  console.log(chalk.green(`Test report saved to: ${REPORT_FILE}`));
  
  // Exit with appropriate code
  process.exit(results.failed > 0 ? 1 : 0);
}

// Run a single test process
function runTestProcess(testFile, testPath) {
  return new Promise((resolve) => {
    const testProcess = spawn('node', [testPath], {
      stdio: 'pipe'
    });
    
    // Capture and forward output
    testProcess.stdout.on('data', (data) => {
      process.stdout.write(data);
      reportStream.write(data);
    });
    
    testProcess.stderr.on('data', (data) => {
      process.stderr.write(data);
      reportStream.write(`ERROR: ${data}`);
    });
    
    // Handle process completion
    testProcess.on('close', (code) => {
      resolve(code === 0);
    });
  });
}

// Run the tests
runTests().catch(error => {
  console.error(chalk.red.bold('Fatal error:'), error);
  reportStream.write(`Fatal error: ${error.message}\n`);
  reportStream.end();
  process.exit(1);
});
