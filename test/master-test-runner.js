/**
 * CourseFunnels Master Test Runner
 * 
 * A centralized tool for running all tests across the platform:
 * - Unit tests
 * - Integration tests
 * - End-to-end tests
 * - Performance tests
 * - Security tests
 * 
 * Features:
 * - Configurable test selection
 * - Detailed logging
 * - Report generation
 * - Historical test tracking
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Create a simple color utility since chalk is now ESM-only
const colors = {
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  cyan: (text) => `\x1b[36m${text}\x1b[0m`,
  gray: (text) => `\x1b[90m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`
};

const Table = require('cli-table3');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const moment = require('moment');

// Parse command line arguments
const argv = yargs(hideBin(process.argv))
  .option('type', {
    alias: 't',
    description: 'Type of tests to run',
    type: 'array',
    choices: ['unit', 'integration', 'e2e', 'performance', 'security', 'all'],
    default: ['all']
  })
  .option('verbose', {
    alias: 'v',
    description: 'Run with verbose logging',
    type: 'boolean',
    default: false
  })
  .option('report', {
    alias: 'r',
    description: 'Generate HTML report',
    type: 'boolean',
    default: true
  })
  .option('ci', {
    description: 'Running in CI environment',
    type: 'boolean',
    default: false
  })
  .help()
  .alias('help', 'h')
  .argv;

// Configuration
const CONFIG = {
  rootDir: path.resolve(__dirname, '..'),
  testDir: path.resolve(__dirname),
  logsDir: path.resolve(__dirname, '..', 'logs', 'tests'),
  reportsDir: path.resolve(__dirname, '..', 'reports'),
  historyFile: path.resolve(__dirname, '..', 'logs', 'test-history.json'),
  testTypes: {
    unit: {
      command: 'npx jest --config=jest.config.js',
      dir: path.resolve(__dirname, 'unit')
    },
    integration: {
      command: 'npx mocha',
      dir: path.resolve(__dirname, 'integration')
    },
    e2e: {
      command: 'npx cypress run',
      dir: path.resolve(__dirname, 'e2e')
    },
    performance: {
      command: 'npx artillery run',
      dir: path.resolve(__dirname, 'performance')
    },
    security: {
      command: 'npx zap-cli quick-scan',
      dir: path.resolve(__dirname, 'security')
    }
  },
  mochaOptions: '--timeout 60000 --exit',
  jestOptions: '--coverage'
};

// Create required directories
[CONFIG.logsDir, CONFIG.reportsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Test run metadata
const runId = moment().format('YYYYMMDD-HHmmss');
const logFile = path.join(CONFIG.logsDir, `test-run-${runId}.log`);
const reportFile = path.join(CONFIG.reportsDir, `test-report-${runId}.html`);

// Create log file stream
const logStream = fs.createWriteStream(logFile);

// Logging utility
const logger = {
  log: (message) => {
    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss.SSS');
    const logMessage = `[${timestamp}] ${message}\n`;
    
    // Write to console
    console.log(message);
    
    // Write to log file
    logStream.write(logMessage);
  },
  success: (message) => {
    const formattedMessage = colors.green(`✅ ${message}`);
    logger.log(formattedMessage);
  },
  error: (message) => {
    const formattedMessage = colors.red(`❌ ${message}`);
    logger.log(formattedMessage);
  },
  warning: (message) => {
    const formattedMessage = colors.yellow(`⚠️ ${message}`);
    logger.log(formattedMessage);
  },
  info: (message) => {
    const formattedMessage = colors.blue(`ℹ️ ${message}`);
    logger.log(formattedMessage);
  },
  header: (message) => {
    const separator = '='.repeat(message.length + 10);
    logger.log('\n' + separator);
    logger.log(`===== ${message} =====`);
    logger.log(separator + '\n');
  },
  debug: (message) => {
    if (argv.verbose) {
      const formattedMessage = colors.gray(`🔍 ${message}`);
      logger.log(formattedMessage);
    }
  }
};

// Test results tracking
const testResults = {
  runId,
  timestamp: new Date().toISOString(),
  environment: process.env.NODE_ENV || 'development',
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: 0
  },
  types: {}
};

// Load test history
const loadTestHistory = () => {
  try {
    if (fs.existsSync(CONFIG.historyFile)) {
      return JSON.parse(fs.readFileSync(CONFIG.historyFile, 'utf8'));
    }
  } catch (error) {
    logger.warning(`Failed to load test history: ${error.message}`);
  }
  
  return { runs: [] };
};

// Save test history
const saveTestHistory = (results) => {
  try {
    const history = loadTestHistory();
    
    // Add current run to history
    history.runs.push({
      runId: results.runId,
      timestamp: results.timestamp,
      environment: results.environment,
      summary: results.summary
    });
    
    // Keep only the last 50 runs
    if (history.runs.length > 50) {
      history.runs = history.runs.slice(history.runs.length - 50);
    }
    
    // Save history
    fs.writeFileSync(CONFIG.historyFile, JSON.stringify(history, null, 2));
    logger.debug('Test history updated successfully');
  } catch (error) {
    logger.warning(`Failed to save test history: ${error.message}`);
  }
};

// Generate HTML report
const generateHtmlReport = (results) => {
  try {
    const template = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>CourseFunnels Test Report - ${results.runId}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 20px; }
        h1, h2, h3 { color: #2c3e50; }
        .summary { display: flex; gap: 20px; margin-bottom: 30px; }
        .summary-card { background: #f8f9fa; border-radius: 8px; padding: 15px; flex: 1; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
        .success { color: #28a745; }
        .error { color: #dc3545; }
        .warning { color: #ffc107; }
        .info { color: #17a2b8; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f2f2f2; }
        tr:hover { background-color: #f5f5f5; }
        .failed { background-color: rgba(255, 0, 0, 0.1); }
        .passed { background-color: rgba(0, 255, 0, 0.1); }
        .badge { display: inline-block; padding: 3px 7px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .badge-success { background: #d4edda; color: #155724; }
        .badge-danger { background: #f8d7da; color: #721c24; }
        .badge-warning { background: #fff3cd; color: #856404; }
        .badge-info { background: #d1ecf1; color: #0c5460; }
        .test-details { margin-top: 40px; }
      </style>
    </head>
    <body>
      <h1>CourseFunnels Test Report</h1>
      <p>Run ID: ${results.runId}<br>
      Timestamp: ${new Date(results.timestamp).toLocaleString()}<br>
      Environment: ${results.environment}</p>
      
      <h2>Summary</h2>
      <div class="summary">
        <div class="summary-card">
          <h3>Total Tests</h3>
          <p>${results.summary.total}</p>
        </div>
        <div class="summary-card">
          <h3 class="success">Passed</h3>
          <p>${results.summary.passed}</p>
        </div>
        <div class="summary-card">
          <h3 class="error">Failed</h3>
          <p>${results.summary.failed}</p>
        </div>
        <div class="summary-card">
          <h3 class="warning">Skipped</h3>
          <p>${results.summary.skipped}</p>
        </div>
        <div class="summary-card">
          <h3 class="info">Duration</h3>
          <p>${formatDuration(results.summary.duration)}</p>
        </div>
      </div>
      
      <h2>Test Types</h2>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Total</th>
            <th>Passed</th>
            <th>Failed</th>
            <th>Skipped</th>
            <th>Duration</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${Object.keys(results.types).map(type => {
            const typeResult = results.types[type];
            const status = typeResult.failed > 0 ? 'Failed' : 'Passed';
            const statusClass = typeResult.failed > 0 ? 'badge-danger' : 'badge-success';
            return `
              <tr class="${typeResult.failed > 0 ? 'failed' : 'passed'}">
                <td>${type}</td>
                <td>${typeResult.total}</td>
                <td>${typeResult.passed}</td>
                <td>${typeResult.failed}</td>
                <td>${typeResult.skipped}</td>
                <td>${formatDuration(typeResult.duration)}</td>
                <td><span class="badge ${statusClass}">${status}</span></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
      
      <h2>Test Details</h2>
      <div class="test-details">
        ${Object.keys(results.types).map(type => {
          const typeResult = results.types[type];
          return `
            <h3>${type} Tests</h3>
            <table>
              <thead>
                <tr>
                  <th>Test</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                ${typeResult.details.map(detail => {
                  const statusClass = detail.status === 'passed' ? 'badge-success' : 
                                    detail.status === 'failed' ? 'badge-danger' : 'badge-warning';
                  const statusText = detail.status.charAt(0).toUpperCase() + detail.status.slice(1);
                  return `
                    <tr class="${detail.status}">
                      <td>${detail.name}</td>
                      <td><span class="badge ${statusClass}">${statusText}</span></td>
                      <td>${formatDuration(detail.duration)}</td>
                      <td>${detail.error || ''}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          `;
        }).join('')}
      </div>
    </body>
    </html>
    `;
    
    fs.writeFileSync(reportFile, template);
    logger.success(`HTML report generated: ${reportFile}`);
  } catch (error) {
    logger.error(`Failed to generate HTML report: ${error.message}`);
  }
};

// Format duration in milliseconds to a readable format
const formatDuration = (ms) => {
  if (ms < 1000) {
    return `${ms}ms`;
  } else if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)}s`;
  } else {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(2);
    return `${minutes}m ${seconds}s`;
  }
};

// Get test files for a specific type
const getTestFiles = (type) => {
  const typeConfig = CONFIG.testTypes[type];
  
  if (!typeConfig) {
    logger.error(`Unknown test type: ${type}`);
    return [];
  }
  
  if (!fs.existsSync(typeConfig.dir)) {
    logger.warning(`Test directory does not exist: ${typeConfig.dir}`);
    return [];
  }
  
  let pattern;
  switch (type) {
    case 'unit':
      pattern = '.spec.js';
      break;
    case 'integration':
      pattern = '.test.js';
      break;
    case 'e2e':
      pattern = '.cy.js';
      break;
    case 'performance':
      pattern = '.perf.js';
      break;
    case 'security':
      pattern = '.sec.js';
      break;
    default:
      pattern = '.js';
  }
  
  return fs.readdirSync(typeConfig.dir)
    .filter(file => file.endsWith(pattern))
    .map(file => path.join(typeConfig.dir, file));
};

// Run a single test file
const runTestFile = (type, testFile) => {
  const typeConfig = CONFIG.testTypes[type];
  const fileName = path.basename(testFile);
  
  logger.debug(`Running ${fileName}`);
  
  const startTime = Date.now();
  
  try {
    let command = typeConfig.command;
    
    // Customize command based on test type
    switch (type) {
      case 'unit':
        command = `${command} ${CONFIG.jestOptions} ${testFile}`;
        break;
      case 'integration':
        command = `${command} ${CONFIG.mochaOptions} ${testFile}`;
        break;
      case 'e2e':
        command = `${command} --spec ${testFile}`;
        break;
      case 'performance':
        command = `${command} ${testFile}`;
        break;
      case 'security':
        command = `${command} --url ${testFile}`;
        break;
      default:
        command = `${command} ${testFile}`;
    }
    
    execSync(command, {
      stdio: argv.verbose ? 'inherit' : 'pipe',
      env: {
        ...process.env,
        NODE_ENV: 'test'
      }
    });
    
    const duration = Date.now() - startTime;
    
    // Initialize type results if not exists
    if (!testResults.types[type]) {
      testResults.types[type] = {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        duration: 0,
        details: []
      };
    }
    
    // Update type results
    testResults.types[type].total++;
    testResults.types[type].passed++;
    testResults.types[type].duration += duration;
    
    // Add test details
    testResults.types[type].details.push({
      name: fileName,
      status: 'passed',
      duration
    });
    
    // Update summary
    testResults.summary.total++;
    testResults.summary.passed++;
    testResults.summary.duration += duration;
    
    logger.success(`${fileName} completed successfully (${formatDuration(duration)})`);
    return true;
  } catch (error) {
    const duration = Date.now() - startTime;
    
    // Initialize type results if not exists
    if (!testResults.types[type]) {
      testResults.types[type] = {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        duration: 0,
        details: []
      };
    }
    
    // Update type results
    testResults.types[type].total++;
    testResults.types[type].failed++;
    testResults.types[type].duration += duration;
    
    // Add test details
    testResults.types[type].details.push({
      name: fileName,
      status: 'failed',
      duration,
      error: error.message
    });
    
    // Update summary
    testResults.summary.total++;
    testResults.summary.failed++;
    testResults.summary.duration += duration;
    
    logger.error(`${fileName} failed: ${error.message} (${formatDuration(duration)})`);
    return false;
  }
};

// Run all tests for a specific type
const runTestType = (type) => {
  logger.header(`Running ${type} Tests`);
  
  const testFiles = getTestFiles(type);
  
  if (testFiles.length === 0) {
    logger.warning(`No ${type} test files found`);
    return;
  }
  
  logger.info(`Found ${testFiles.length} ${type} test files`);
  
  // Run each test file
  for (const testFile of testFiles) {
    runTestFile(type, testFile);
  }
  
  logger.info(`${type} tests completed`);
};

// Run all tests
const runAllTests = () => {
  logger.header('Starting Test Run');
  logger.info(`Run ID: ${runId}`);
  logger.info(`Log File: ${logFile}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  
  const typesToRun = argv.type.includes('all') 
    ? Object.keys(CONFIG.testTypes)
    : argv.type;
  
  logger.info(`Test Types: ${typesToRun.join(', ')}`);
  
  // Run each test type
  for (const type of typesToRun) {
    if (CONFIG.testTypes[type]) {
      runTestType(type);
    } else {
      logger.warning(`Unknown test type: ${type}`);
    }
  }
  
  // Print summary
  printSummary();
  
  // Save test history
  saveTestHistory(testResults);
  
  // Generate HTML report
  if (argv.report) {
    generateHtmlReport(testResults);
  }
  
  logger.header('Test Run Completed');
};

// Print test summary
const printSummary = () => {
  logger.header('Test Summary');
  
  // Create a table for the summary
  const summaryTable = new Table({
    head: ['Type', 'Total', 'Passed', 'Failed', 'Skipped', 'Duration'],
    style: { head: ['cyan'] }
  });
  
  // Add rows for each test type
  Object.keys(testResults.types).forEach(type => {
    const typeResult = testResults.types[type];
    summaryTable.push([
      type,
      typeResult.total,
      colors.green(typeResult.passed),
      colors.red(typeResult.failed),
      colors.yellow(typeResult.skipped),
      formatDuration(typeResult.duration)
    ]);
  });
  
  // Add total row
  summaryTable.push([
    colors.bold('Total'),
    colors.bold(testResults.summary.total),
    colors.bold(colors.green(testResults.summary.passed)),
    colors.bold(colors.red(testResults.summary.failed)),
    colors.bold(colors.yellow(testResults.summary.skipped)),
    colors.bold(formatDuration(testResults.summary.duration))
  ]);
  
  // Print the table
  console.log(summaryTable.toString());
  
  // Write the table to the log file
  logStream.write(`\nTest Summary:\n`);
  logStream.write(`Total: ${testResults.summary.total}\n`);
  logStream.write(`Passed: ${testResults.summary.passed}\n`);
  logStream.write(`Failed: ${testResults.summary.failed}\n`);
  logStream.write(`Skipped: ${testResults.summary.skipped}\n`);
  logStream.write(`Duration: ${formatDuration(testResults.summary.duration)}\n`);
};

// Main function
const main = async () => {
  try {
    // Start test run
    runAllTests();
    
    // Close log stream
    logStream.end();
    
    // Exit with appropriate code
    process.exit(testResults.summary.failed > 0 ? 1 : 0);
  } catch (error) {
    logger.error(`Test run failed: ${error.message}`);
    
    // Close log stream
    logStream.end();
    
    // Exit with error
    process.exit(1);
  }
};

// Run the main function
main();
