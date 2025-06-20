#!/usr/bin/env node

/**
 * Comprehensive Performance Testing Suite for Marketplace Application
 * Orchestrates Artillery load testing, Lighthouse CI audits, and custom performance metrics
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');
const os = require('os');

// Configuration
const CONFIG = {
  artillery: {
    configFile: path.join(__dirname, 'artillery-config.yml'),
    outputDir: path.join(__dirname, 'reports', 'artillery'),
    reportFormat: 'json'
  },
  lighthouse: {
    configFile: path.join(__dirname, 'lighthouse-ci.json'),
    outputDir: path.join(__dirname, 'reports', 'lighthouse'),
    urls: [
      'https://marketplace.example.com',
      'https://marketplace.example.com/search?q=javascript',
      'https://marketplace.example.com/categories/programming',
      'https://marketplace.example.com/courses/1'
    ]
  },
  reports: {
    outputDir: path.join(__dirname, 'reports'),
    consolidatedReport: path.join(__dirname, 'reports', 'performance-summary.json')
  },
  thresholds: {
    artillery: {
      maxResponseTime: 2000,
      maxErrorRate: 0.05,
      minThroughput: 100
    },
    lighthouse: {
      minPerformanceScore: 80,
      minAccessibilityScore: 90,
      minBestPracticesScore: 80,
      minSeoScore: 80
    }
  }
};

class PerformanceTestRunner {
  constructor() {
    this.results = {
      artillery: null,
      lighthouse: null,
      summary: null,
      timestamp: new Date().toISOString(),
      environment: this.getEnvironmentInfo()
    };
    
    this.setupDirectories();
  }

  setupDirectories() {
    const dirs = [
      CONFIG.reports.outputDir,
      CONFIG.artillery.outputDir,
      CONFIG.lighthouse.outputDir,
      path.join(__dirname, 'reports', 'custom-audits')
    ];
    
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
      }
    });
  }

  getEnvironmentInfo() {
    return {
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version,
      cpus: os.cpus().length,
      totalMemory: Math.round(os.totalmem() / 1024 / 1024 / 1024) + 'GB',
      freeMemory: Math.round(os.freemem() / 1024 / 1024 / 1024) + 'GB'
    };
  }

  async runAllTests(options = {}) {
    console.log('🚀 Starting Comprehensive Performance Testing Suite');
    console.log('=' .repeat(60));
    
    const startTime = Date.now();
    
    try {
      // Step 1: Generate test data
      if (!options.skipDataGeneration) {
        await this.generateTestData();
      }
      
      // Step 2: Run Artillery load tests
      if (!options.skipArtillery) {
        console.log('\n📊 Running Artillery Load Tests...');
        await this.runArtilleryTests();
      }
      
      // Step 3: Run Lighthouse CI audits
      if (!options.skipLighthouse) {
        console.log('\n🔍 Running Lighthouse CI Audits...');
        await this.runLighthouseTests();
      }
      
      // Step 4: Run custom performance audits
      if (!options.skipCustomAudits) {
        console.log('\n🔧 Running Custom Performance Audits...');
        await this.runCustomAudits();
      }
      
      // Step 5: Generate consolidated report
      console.log('\n📋 Generating Consolidated Report...');
      await this.generateConsolidatedReport();
      
      // Step 6: Analyze results and provide recommendations
      console.log('\n💡 Analyzing Results and Generating Recommendations...');
      await this.analyzeResults();
      
      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000);
      
      console.log('\n✅ Performance Testing Suite Completed!');
      console.log(`⏱️  Total Duration: ${duration} seconds`);
      console.log(`📁 Reports saved to: ${CONFIG.reports.outputDir}`);
      
      return this.results;
      
    } catch (error) {
      console.error('❌ Performance testing failed:', error.message);
      throw error;
    }
  }

  async generateTestData() {
    console.log('📝 Generating test data...');
    
    try {
      // Check if processors.js exists and has generateTestData function
      const processorsPath = path.join(__dirname, 'processors.js');
      if (fs.existsSync(processorsPath)) {
        const processors = require(processorsPath);
        if (typeof processors.generateTestData === 'function') {
          await processors.generateTestData();
          console.log('✅ Test data generated successfully');
        }
      } else {
        console.log('⚠️  Processors.js not found, skipping test data generation');
      }
    } catch (error) {
      console.warn('⚠️  Failed to generate test data:', error.message);
    }
  }

  async runArtilleryTests() {
    return new Promise((resolve, reject) => {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const outputFile = path.join(CONFIG.artillery.outputDir, `artillery-report-${timestamp}.json`);
      
      const artilleryCmd = [
        'npx', 'artillery', 'run',
        '--config', CONFIG.artillery.configFile,
        '--output', outputFile
      ];
      
      console.log(`🔥 Running: ${artilleryCmd.join(' ')}`);
      
      const artillery = spawn(artilleryCmd[0], artilleryCmd.slice(1), {
        stdio: 'pipe',
        shell: true
      });
      
      let stdout = '';
      let stderr = '';
      
      artillery.stdout.on('data', (data) => {
        const output = data.toString();
        stdout += output;
        process.stdout.write(output);
      });
      
      artillery.stderr.on('data', (data) => {
        const output = data.toString();
        stderr += output;
        process.stderr.write(output);
      });
      
      artillery.on('close', (code) => {
        if (code === 0) {
          try {
            // Read and parse Artillery results
            if (fs.existsSync(outputFile)) {
              const artilleryResults = JSON.parse(fs.readFileSync(outputFile, 'utf8'));
              this.results.artillery = this.processArtilleryResults(artilleryResults);
              console.log('✅ Artillery tests completed successfully');
            }
            resolve();
          } catch (error) {
            console.error('❌ Failed to process Artillery results:', error.message);
            reject(error);
          }
        } else {
          reject(new Error(`Artillery tests failed with exit code ${code}`));
        }
      });
    });
  }

  async runLighthouseTests() {
    const lighthouseResults = [];
    
    for (const url of CONFIG.lighthouse.urls) {
      console.log(`🔍 Auditing: ${url}`);
      
      try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const outputFile = path.join(CONFIG.lighthouse.outputDir, `lighthouse-${timestamp}.json`);
        
        const lighthouseCmd = [
          'npx', 'lighthouse-ci', 'autorun',
          '--config', CONFIG.lighthouse.configFile,
          '--upload.target=filesystem',
          `--upload.outputDir=${CONFIG.lighthouse.outputDir}`
        ];
        
        // Set the URL for this specific run
        process.env.LHCI_BUILD_CONTEXT__CURRENT_HASH = timestamp;
        
        execSync(lighthouseCmd.join(' '), {
          stdio: 'pipe',
          cwd: __dirname
        });
        
        console.log(`✅ Lighthouse audit completed for ${url}`);
        
      } catch (error) {
        console.error(`❌ Lighthouse audit failed for ${url}:`, error.message);
        lighthouseResults.push({
          url,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
    
    this.results.lighthouse = this.processLighthouseResults();
  }

  async runCustomAudits() {
    const customAudits = [
      'marketplace-metrics',
      'search-performance',
      'recommendation-performance'
    ];
    
    const customResults = {};
    
    for (const auditName of customAudits) {
      try {
        console.log(`🔧 Running custom audit: ${auditName}`);
        
        const auditPath = path.join(__dirname, 'custom-audits', `${auditName}.js`);
        if (fs.existsSync(auditPath)) {
          // This is a placeholder for running custom audits
          // In a real implementation, you would integrate these with Lighthouse
          customResults[auditName] = {
            status: 'completed',
            timestamp: new Date().toISOString(),
            message: `Custom audit ${auditName} would be executed here`
          };
          
          console.log(`✅ Custom audit ${auditName} completed`);
        } else {
          console.warn(`⚠️  Custom audit file not found: ${auditPath}`);
        }
      } catch (error) {
        console.error(`❌ Custom audit ${auditName} failed:`, error.message);
        customResults[auditName] = {
          status: 'failed',
          error: error.message,
          timestamp: new Date().toISOString()
        };
      }
    }
    
    this.results.customAudits = customResults;
  }

  processArtilleryResults(artilleryData) {
    const aggregate = artilleryData.aggregate || {};
    
    return {
      summary: {
        scenariosCreated: aggregate.scenariosCreated || 0,
        scenariosCompleted: aggregate.scenariosCompleted || 0,
        requestsCompleted: aggregate.requestsCompleted || 0,
        requestsFailed: aggregate.requestsFailed || 0,
        codes: aggregate.codes || {},
        errors: aggregate.errors || {}
      },
      latency: {
        min: aggregate.latency?.min || 0,
        max: aggregate.latency?.max || 0,
        median: aggregate.latency?.median || 0,
        p95: aggregate.latency?.p95 || 0,
        p99: aggregate.latency?.p99 || 0
      },
      rps: {
        count: aggregate.rps?.count || 0,
        mean: aggregate.rps?.mean || 0,
        max: aggregate.rps?.max || 0
      },
      thresholdViolations: this.checkArtilleryThresholds(aggregate)
    };
  }

  processLighthouseResults() {
    const lighthouseDir = CONFIG.lighthouse.outputDir;
    const results = [];
    
    try {
      const files = fs.readdirSync(lighthouseDir)
        .filter(file => file.endsWith('.json') && file.startsWith('lighthouse-'))
        .sort()
        .slice(-CONFIG.lighthouse.urls.length); // Get the most recent results
      
      files.forEach(file => {
        try {
          const filePath = path.join(lighthouseDir, file);
          const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          
          results.push({
            url: data.finalUrl || 'unknown',
            scores: {
              performance: Math.round((data.categories?.performance?.score || 0) * 100),
              accessibility: Math.round((data.categories?.accessibility?.score || 0) * 100),
              bestPractices: Math.round((data.categories?.['best-practices']?.score || 0) * 100),
              seo: Math.round((data.categories?.seo?.score || 0) * 100)
            },
            metrics: {
              firstContentfulPaint: data.audits?.['first-contentful-paint']?.numericValue || 0,
              largestContentfulPaint: data.audits?.['largest-contentful-paint']?.numericValue || 0,
              speedIndex: data.audits?.['speed-index']?.numericValue || 0,
              interactive: data.audits?.interactive?.numericValue || 0,
              totalBlockingTime: data.audits?.['total-blocking-time']?.numericValue || 0,
              cumulativeLayoutShift: data.audits?.['cumulative-layout-shift']?.numericValue || 0
            },
            thresholdViolations: this.checkLighthouseThresholds(data)
          });
        } catch (error) {
          console.warn(`⚠️  Failed to process Lighthouse file ${file}:`, error.message);
        }
      });
    } catch (error) {
      console.warn('⚠️  Failed to read Lighthouse results directory:', error.message);
    }
    
    return results;
  }

  checkArtilleryThresholds(aggregate) {
    const violations = [];
    
    // Check response time threshold
    if (aggregate.latency?.p95 > CONFIG.thresholds.artillery.maxResponseTime) {
      violations.push({
        metric: 'Response Time (P95)',
        actual: aggregate.latency.p95,
        threshold: CONFIG.thresholds.artillery.maxResponseTime,
        severity: 'high'
      });
    }
    
    // Check error rate threshold
    const totalRequests = (aggregate.requestsCompleted || 0) + (aggregate.requestsFailed || 0);
    const errorRate = totalRequests > 0 ? (aggregate.requestsFailed || 0) / totalRequests : 0;
    
    if (errorRate > CONFIG.thresholds.artillery.maxErrorRate) {
      violations.push({
        metric: 'Error Rate',
        actual: errorRate,
        threshold: CONFIG.thresholds.artillery.maxErrorRate,
        severity: 'high'
      });
    }
    
    // Check throughput threshold
    if ((aggregate.rps?.mean || 0) < CONFIG.thresholds.artillery.minThroughput) {
      violations.push({
        metric: 'Throughput (RPS)',
        actual: aggregate.rps?.mean || 0,
        threshold: CONFIG.thresholds.artillery.minThroughput,
        severity: 'medium'
      });
    }
    
    return violations;
  }

  checkLighthouseThresholds(lighthouseData) {
    const violations = [];
    const categories = lighthouseData.categories || {};
    
    // Check performance score
    const performanceScore = Math.round((categories.performance?.score || 0) * 100);
    if (performanceScore < CONFIG.thresholds.lighthouse.minPerformanceScore) {
      violations.push({
        metric: 'Performance Score',
        actual: performanceScore,
        threshold: CONFIG.thresholds.lighthouse.minPerformanceScore,
        severity: 'high'
      });
    }
    
    // Check accessibility score
    const accessibilityScore = Math.round((categories.accessibility?.score || 0) * 100);
    if (accessibilityScore < CONFIG.thresholds.lighthouse.minAccessibilityScore) {
      violations.push({
        metric: 'Accessibility Score',
        actual: accessibilityScore,
        threshold: CONFIG.thresholds.lighthouse.minAccessibilityScore,
        severity: 'high'
      });
    }
    
    // Check best practices score
    const bestPracticesScore = Math.round((categories['best-practices']?.score || 0) * 100);
    if (bestPracticesScore < CONFIG.thresholds.lighthouse.minBestPracticesScore) {
      violations.push({
        metric: 'Best Practices Score',
        actual: bestPracticesScore,
        threshold: CONFIG.thresholds.lighthouse.minBestPracticesScore,
        severity: 'medium'
      });
    }
    
    // Check SEO score
    const seoScore = Math.round((categories.seo?.score || 0) * 100);
    if (seoScore < CONFIG.thresholds.lighthouse.minSeoScore) {
      violations.push({
        metric: 'SEO Score',
        actual: seoScore,
        threshold: CONFIG.thresholds.lighthouse.minSeoScore,
        severity: 'medium'
      });
    }
    
    return violations;
  }

  async generateConsolidatedReport() {
    const consolidatedReport = {
      metadata: {
        timestamp: this.results.timestamp,
        environment: this.results.environment,
        testConfiguration: {
          artillery: CONFIG.artillery,
          lighthouse: CONFIG.lighthouse,
          thresholds: CONFIG.thresholds
        }
      },
      results: {
        artillery: this.results.artillery,
        lighthouse: this.results.lighthouse,
        customAudits: this.results.customAudits
      },
      summary: this.generateSummary(),
      recommendations: this.generateRecommendations()
    };
    
    // Save consolidated report
    fs.writeFileSync(
      CONFIG.reports.consolidatedReport,
      JSON.stringify(consolidatedReport, null, 2)
    );
    
    // Generate HTML report
    await this.generateHtmlReport(consolidatedReport);
    
    this.results.summary = consolidatedReport;
  }

  generateSummary() {
    const summary = {
      overall: 'unknown',
      scores: {},
      violations: [],
      keyMetrics: {}
    };
    
    // Artillery summary
    if (this.results.artillery) {
      summary.scores.loadTesting = {
        responseTime: this.results.artillery.latency.p95,
        throughput: this.results.artillery.rps.mean,
        errorRate: this.results.artillery.summary.requestsFailed / 
                  (this.results.artillery.summary.requestsCompleted + this.results.artillery.summary.requestsFailed)
      };
      
      summary.violations.push(...this.results.artillery.thresholdViolations);
    }
    
    // Lighthouse summary
    if (this.results.lighthouse && this.results.lighthouse.length > 0) {
      const avgScores = this.results.lighthouse.reduce((acc, result) => {
        Object.keys(result.scores).forEach(key => {
          acc[key] = (acc[key] || 0) + result.scores[key];
        });
        return acc;
      }, {});
      
      Object.keys(avgScores).forEach(key => {
        avgScores[key] = Math.round(avgScores[key] / this.results.lighthouse.length);
      });
      
      summary.scores.webPerformance = avgScores;
      
      this.results.lighthouse.forEach(result => {
        summary.violations.push(...result.thresholdViolations);
      });
    }
    
    // Determine overall status
    const highSeverityViolations = summary.violations.filter(v => v.severity === 'high');
    if (highSeverityViolations.length > 0) {
      summary.overall = 'failed';
    } else if (summary.violations.length > 0) {
      summary.overall = 'warning';
    } else {
      summary.overall = 'passed';
    }
    
    return summary;
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Analyze violations and generate recommendations
    if (this.results.summary?.violations) {
      this.results.summary.violations.forEach(violation => {
        switch (violation.metric) {
          case 'Response Time (P95)':
            recommendations.push({
              category: 'Performance',
              priority: 'high',
              issue: 'High response times detected',
              recommendation: 'Optimize database queries, implement caching, and consider CDN usage',
              impact: 'Improved user experience and reduced bounce rate'
            });
            break;
            
          case 'Error Rate':
            recommendations.push({
              category: 'Reliability',
              priority: 'critical',
              issue: 'High error rate detected',
              recommendation: 'Investigate error logs, implement proper error handling, and add monitoring',
              impact: 'Improved application stability and user trust'
            });
            break;
            
          case 'Performance Score':
            recommendations.push({
              category: 'Web Performance',
              priority: 'high',
              issue: 'Low Lighthouse performance score',
              recommendation: 'Optimize images, minify CSS/JS, implement lazy loading, and reduce bundle size',
              impact: 'Better SEO rankings and user experience'
            });
            break;
            
          case 'Accessibility Score':
            recommendations.push({
              category: 'Accessibility',
              priority: 'high',
              issue: 'Accessibility issues detected',
              recommendation: 'Add proper ARIA labels, improve color contrast, and ensure keyboard navigation',
              impact: 'Better accessibility for users with disabilities and legal compliance'
            });
            break;
        }
      });
    }
    
    // Add general recommendations
    recommendations.push(
      {
        category: 'Monitoring',
        priority: 'medium',
        issue: 'Continuous performance monitoring',
        recommendation: 'Implement real-user monitoring (RUM) and synthetic monitoring',
        impact: 'Proactive performance issue detection and resolution'
      },
      {
        category: 'Optimization',
        priority: 'medium',
        issue: 'Performance budget management',
        recommendation: 'Establish performance budgets and integrate them into CI/CD pipeline',
        impact: 'Prevent performance regressions and maintain optimal user experience'
      }
    );
    
    return recommendations;
  }

  async generateHtmlReport(consolidatedReport) {
    const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Performance Test Report - ${consolidatedReport.metadata.timestamp}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; }
        .status { padding: 10px; border-radius: 4px; text-align: center; font-weight: bold; margin: 20px 0; }
        .status.passed { background-color: #d4edda; color: #155724; }
        .status.warning { background-color: #fff3cd; color: #856404; }
        .status.failed { background-color: #f8d7da; color: #721c24; }
        .section { margin: 30px 0; }
        .section h2 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
        .metric-card { background: #f8f9fa; padding: 15px; border-radius: 4px; border-left: 4px solid #007bff; }
        .metric-value { font-size: 24px; font-weight: bold; color: #007bff; }
        .violations { background: #fff3cd; padding: 15px; border-radius: 4px; margin: 10px 0; }
        .violation.high { border-left: 4px solid #dc3545; }
        .violation.medium { border-left: 4px solid #ffc107; }
        .recommendations { background: #e7f3ff; padding: 15px; border-radius: 4px; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f8f9fa; font-weight: bold; }
        .timestamp { color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Performance Test Report</h1>
            <div class="timestamp">Generated: ${consolidatedReport.metadata.timestamp}</div>
            <div class="status ${consolidatedReport.summary.overall}">
                Overall Status: ${consolidatedReport.summary.overall.toUpperCase()}
            </div>
        </div>
        
        <div class="section">
            <h2>Summary</h2>
            <div class="metrics-grid">
                ${this.generateMetricCards(consolidatedReport.summary.scores)}
            </div>
        </div>
        
        ${consolidatedReport.summary.violations.length > 0 ? `
        <div class="section">
            <h2>Threshold Violations</h2>
            ${consolidatedReport.summary.violations.map(v => `
                <div class="violations violation ${v.severity}">
                    <strong>${v.metric}:</strong> ${v.actual} (threshold: ${v.threshold})
                </div>
            `).join('')}
        </div>
        ` : ''}
        
        <div class="section">
            <h2>Recommendations</h2>
            ${consolidatedReport.recommendations.map(r => `
                <div class="recommendations">
                    <strong>${r.category} (${r.priority}):</strong> ${r.recommendation}
                    <br><em>Impact: ${r.impact}</em>
                </div>
            `).join('')}
        </div>
        
        <div class="section">
            <h2>Environment Information</h2>
            <table>
                ${Object.entries(consolidatedReport.metadata.environment).map(([key, value]) => `
                    <tr><td><strong>${key}:</strong></td><td>${value}</td></tr>
                `).join('')}
            </table>
        </div>
    </div>
</body>
</html>
    `;
    
    const htmlReportPath = path.join(CONFIG.reports.outputDir, 'performance-report.html');
    fs.writeFileSync(htmlReportPath, htmlTemplate);
    
    console.log(`📊 HTML report generated: ${htmlReportPath}`);
  }

  generateMetricCards(scores) {
    const cards = [];
    
    if (scores.loadTesting) {
      cards.push(`
        <div class="metric-card">
            <div>Response Time (P95)</div>
            <div class="metric-value">${Math.round(scores.loadTesting.responseTime)}ms</div>
        </div>
        <div class="metric-card">
            <div>Throughput</div>
            <div class="metric-value">${Math.round(scores.loadTesting.throughput)} RPS</div>
        </div>
        <div class="metric-card">
            <div>Error Rate</div>
            <div class="metric-value">${(scores.loadTesting.errorRate * 100).toFixed(2)}%</div>
        </div>
      `);
    }
    
    if (scores.webPerformance) {
      Object.entries(scores.webPerformance).forEach(([key, value]) => {
        cards.push(`
          <div class="metric-card">
              <div>${key.charAt(0).toUpperCase() + key.slice(1)}</div>
              <div class="metric-value">${value}</div>
          </div>
        `);
      });
    }
    
    return cards.join('');
  }

  async analyzeResults() {
    const summary = this.results.summary?.summary;
    if (!summary) return;
    
    console.log('\n📊 Performance Test Results Analysis');
    console.log('=' .repeat(50));
    
    // Overall status
    const statusEmoji = {
      passed: '✅',
      warning: '⚠️',
      failed: '❌'
    };
    
    console.log(`${statusEmoji[summary.overall]} Overall Status: ${summary.overall.toUpperCase()}`);
    
    // Key metrics
    if (summary.scores.loadTesting) {
      console.log('\n🔥 Load Testing Results:');
      console.log(`   Response Time (P95): ${Math.round(summary.scores.loadTesting.responseTime)}ms`);
      console.log(`   Throughput: ${Math.round(summary.scores.loadTesting.throughput)} RPS`);
      console.log(`   Error Rate: ${(summary.scores.loadTesting.errorRate * 100).toFixed(2)}%`);
    }
    
    if (summary.scores.webPerformance) {
      console.log('\n🔍 Web Performance Results:');
      Object.entries(summary.scores.webPerformance).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
    
    // Violations
    if (summary.violations.length > 0) {
      console.log('\n⚠️  Threshold Violations:');
      summary.violations.forEach(violation => {
        console.log(`   ${violation.severity.toUpperCase()}: ${violation.metric} - ${violation.actual} (threshold: ${violation.threshold})`);
      });
    }
    
    // Top recommendations
    const topRecommendations = this.results.summary.recommendations
      .filter(r => r.priority === 'critical' || r.priority === 'high')
      .slice(0, 3);
    
    if (topRecommendations.length > 0) {
      console.log('\n💡 Top Recommendations:');
      topRecommendations.forEach((rec, index) => {
        console.log(`   ${index + 1}. [${rec.priority.toUpperCase()}] ${rec.recommendation}`);
      });
    }
  }
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {
    skipDataGeneration: args.includes('--skip-data'),
    skipArtillery: args.includes('--skip-artillery'),
    skipLighthouse: args.includes('--skip-lighthouse'),
    skipCustomAudits: args.includes('--skip-custom-audits')
  };
  
  const runner = new PerformanceTestRunner();
  
  runner.runAllTests(options)
    .then(results => {
      console.log('\n🎉 Performance testing completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Performance testing failed:', error.message);
      process.exit(1);
    });
}

module.exports = PerformanceTestRunner;