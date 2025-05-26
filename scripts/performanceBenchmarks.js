/**
 * Performance Benchmark Script
 * Compares performance between real API calls and mock data
 * 
 * Usage: node performanceBenchmarks.js
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

// Pages to test
const PAGES_TO_TEST = [
  { name: 'Course List', path: '/examples/course-list' },
  { name: 'Admin Dashboard', path: '/admin/dashboard' },
  { name: 'Student Dashboard', path: '/student/dashboard' },
  { name: 'Instructor Dashboard', path: '/instructor/dashboard' },
  { name: 'Funnel Builder', path: '/funnels/builder' },
  { name: 'Analytics Dashboard', path: '/analytics/dashboard' }
];

// Number of test runs for each page
const TEST_RUNS = 5;

// Base URL for testing
const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

// Results storage
const results = {
  mockData: {},
  realData: {}
};

/**
 * Run performance tests for a specific page
 * @param {Object} page - Puppeteer page object
 * @param {string} pageName - Name of the page being tested
 * @param {string} pagePath - URL path of the page
 * @param {boolean} useMockData - Whether to use mock data
 * @returns {Object} Performance metrics
 */
async function runPageTest(page, pageName, pagePath, useMockData) {
  console.log(chalk.blue(`Testing ${pageName} with ${useMockData ? 'mock' : 'real'} data...`));
  
  // Configure mock data setting
  await page.evaluate((enabled) => {
    const config = {
      enabled,
      features: {
        courses: enabled,
        users: enabled,
        funnels: enabled,
        transactions: enabled,
        analytics: enabled,
        dashboard: enabled
      },
      delay: {
        min: 0,
        max: 10
      },
      errorRate: 0
    };
    localStorage.setItem('mockDataConfig', JSON.stringify(config));
  }, useMockData);
  
  // Collect metrics for multiple runs
  const runResults = [];
  
  for (let i = 0; i < TEST_RUNS; i++) {
    // Navigate to the page and collect performance metrics
    const navigationStart = Date.now();
    
    await page.goto(`${BASE_URL}${pagePath}`, { waitUntil: 'networkidle0' });
    
    const navigationEnd = Date.now();
    const navigationTime = navigationEnd - navigationStart;
    
    // Get performance metrics from browser
    const performanceMetrics = await page.evaluate(() => {
      const perfEntries = performance.getEntriesByType('navigation')[0];
      const paintEntries = performance.getEntriesByType('paint');
      
      const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
      const firstContentfulPaint = paintEntries.find(entry => entry.name === 'first-contentful-paint');
      
      return {
        domContentLoaded: perfEntries.domContentLoadedEventEnd - perfEntries.domContentLoadedEventStart,
        loadEvent: perfEntries.loadEventEnd - perfEntries.loadEventStart,
        firstPaint: firstPaint ? firstPaint.startTime : null,
        firstContentfulPaint: firstContentfulPaint ? firstContentfulPaint.startTime : null,
        domInteractive: perfEntries.domInteractive,
        domComplete: perfEntries.domComplete,
        requestCount: performance.getEntriesByType('resource').length
      };
    });
    
    // Count network requests
    const networkRequests = await page.evaluate(() => {
      return performance.getEntriesByType('resource').length;
    });
    
    // Measure memory usage
    const memoryInfo = await page.evaluate(() => {
      return performance.memory ? {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize
      } : null;
    });
    
    // Add results for this run
    runResults.push({
      navigationTime,
      performanceMetrics,
      networkRequests,
      memoryInfo,
      run: i + 1
    });
    
    console.log(chalk.green(`  Run ${i + 1}: Navigation time: ${navigationTime}ms`));
  }
  
  // Calculate averages
  const avgNavigationTime = runResults.reduce((sum, run) => sum + run.navigationTime, 0) / TEST_RUNS;
  const avgFirstPaint = runResults.reduce((sum, run) => sum + (run.performanceMetrics.firstPaint || 0), 0) / TEST_RUNS;
  const avgFirstContentfulPaint = runResults.reduce((sum, run) => sum + (run.performanceMetrics.firstContentfulPaint || 0), 0) / TEST_RUNS;
  const avgNetworkRequests = runResults.reduce((sum, run) => sum + run.networkRequests, 0) / TEST_RUNS;
  
  return {
    pageName,
    pagePath,
    avgNavigationTime,
    avgFirstPaint,
    avgFirstContentfulPaint,
    avgNetworkRequests,
    detailedRuns: runResults
  };
}

/**
 * Run all performance tests
 */
async function runTests() {
  console.log(chalk.yellow('Starting performance benchmarks...'));
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    // Test with mock data
    console.log(chalk.magenta('\nTesting with MOCK DATA:'));
    for (const pageConfig of PAGES_TO_TEST) {
      const page = await browser.newPage();
      results.mockData[pageConfig.name] = await runPageTest(
        page, 
        pageConfig.name, 
        pageConfig.path, 
        true
      );
      await page.close();
    }
    
    // Test with real data
    console.log(chalk.magenta('\nTesting with REAL DATA:'));
    for (const pageConfig of PAGES_TO_TEST) {
      const page = await browser.newPage();
      results.realData[pageConfig.name] = await runPageTest(
        page, 
        pageConfig.name, 
        pageConfig.path, 
        false
      );
      await page.close();
    }
    
    // Generate report
    generateReport(results);
    
  } finally {
    await browser.close();
  }
}

/**
 * Generate performance report
 * @param {Object} results - Test results
 */
function generateReport(results) {
  console.log(chalk.yellow('\n=== PERFORMANCE BENCHMARK REPORT ===\n'));
  
  // Create comparison table
  console.log(chalk.cyan('Navigation Time Comparison (lower is better):\n'));
  console.log('| Page | Mock Data | Real Data | Difference | % Improvement |');
  console.log('|------|-----------|-----------|------------|---------------|');
  
  let totalMockTime = 0;
  let totalRealTime = 0;
  
  for (const pageName of PAGES_TO_TEST.map(p => p.name)) {
    const mockResult = results.mockData[pageName];
    const realResult = results.realData[pageName];
    
    if (mockResult && realResult) {
      const difference = realResult.avgNavigationTime - mockResult.avgNavigationTime;
      const percentImprovement = ((difference / realResult.avgNavigationTime) * 100).toFixed(2);
      
      totalMockTime += mockResult.avgNavigationTime;
      totalRealTime += realResult.avgNavigationTime;
      
      console.log(
        `| ${pageName.padEnd(4)} | ${mockResult.avgNavigationTime.toFixed(2)}ms | ${realResult.avgNavigationTime.toFixed(2)}ms | ${difference.toFixed(2)}ms | ${percentImprovement}% |`
      );
    }
  }
  
  // Overall improvement
  const totalDifference = totalRealTime - totalMockTime;
  const totalPercentImprovement = ((totalDifference / totalRealTime) * 100).toFixed(2);
  
  console.log('|------|-----------|-----------|------------|---------------|');
  console.log(
    `| TOTAL | ${totalMockTime.toFixed(2)}ms | ${totalRealTime.toFixed(2)}ms | ${totalDifference.toFixed(2)}ms | ${totalPercentImprovement}% |`
  );
  
  // Network requests comparison
  console.log(chalk.cyan('\nNetwork Requests Comparison:\n'));
  console.log('| Page | Mock Data | Real Data | Difference |');
  console.log('|------|-----------|-----------|------------|');
  
  for (const pageName of PAGES_TO_TEST.map(p => p.name)) {
    const mockResult = results.mockData[pageName];
    const realResult = results.realData[pageName];
    
    if (mockResult && realResult) {
      const difference = realResult.avgNetworkRequests - mockResult.avgNetworkRequests;
      
      console.log(
        `| ${pageName.padEnd(4)} | ${mockResult.avgNetworkRequests.toFixed(0)} | ${realResult.avgNetworkRequests.toFixed(0)} | ${difference.toFixed(0)} |`
      );
    }
  }
  
  // Save detailed results to file
  const reportDir = path.join(__dirname, '../reports');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  
  const reportPath = path.join(reportDir, `performance-benchmark-${new Date().toISOString().replace(/:/g, '-')}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  
  console.log(chalk.green(`\nDetailed report saved to: ${reportPath}`));
  console.log(chalk.yellow('\n=== END OF REPORT ===\n'));
}

// Run the tests
runTests().catch(error => {
  console.error(chalk.red('Error running performance tests:'), error);
  process.exit(1);
});
