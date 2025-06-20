# Marketplace Performance Testing Suite

A comprehensive performance testing framework for the marketplace application, featuring load testing, web performance auditing, and custom marketplace-specific metrics.

## 🚀 Features

- **Load Testing** with Artillery for API and user journey testing
- **Web Performance Auditing** with Lighthouse CI for Core Web Vitals
- **Custom Audits** for marketplace-specific performance metrics
- **Automated Reporting** with HTML and JSON outputs
- **CI/CD Integration** ready configurations
- **Real-time Monitoring** capabilities
- **Performance Budgets** and threshold management

## 📋 Prerequisites

- Node.js 16+ and npm 8+
- Chrome/Chromium browser (for Lighthouse)
- Access to the marketplace application

## 🛠️ Installation

### Quick Setup

```bash
# Clone and navigate to performance directory
cd performance

# Install dependencies and global tools
npm run setup
```

### Manual Setup

```bash
# Install local dependencies
npm install

# Install global tools
npm install -g artillery lighthouse @lhci/cli

# Create report directories
mkdir -p reports/artillery reports/lighthouse reports/custom-audits
```

## 🎯 Quick Start

### Run All Tests

```bash
# Run complete performance testing suite
npm test

# Run with custom options
node run-performance-tests.js --skip-data
```

### Individual Test Types

```bash
# Load testing only
npm run test:artillery

# Web performance auditing only
npm run test:lighthouse

# Custom audits only
npm run test:custom

# Quick test (skip data generation)
npm run test:quick
```

## 📊 Test Types

### 1. Load Testing (Artillery)

Tests API performance and user journey scalability.

**Configuration**: `artillery-config.yml`

**Test Scenarios**:
- Anonymous browsing
- User authentication flows
- Search functionality
- Course enrollment process
- Vendor dashboard operations
- Admin operations

**Key Metrics**:
- Response times (P50, P95, P99)
- Throughput (requests per second)
- Error rates
- Concurrent user handling

```bash
# Run Artillery tests
npm run artillery:run

# Quick load test
npm run artillery:quick
```

### 2. Web Performance Auditing (Lighthouse)

Measures Core Web Vitals and web performance best practices.

**Configuration**: `lighthouse-ci.json`

**Audited Pages**:
- Homepage
- Search results
- Category pages
- Course detail pages
- User dashboard
- Vendor dashboard

**Key Metrics**:
- Performance Score
- Accessibility Score
- Best Practices Score
- SEO Score
- Core Web Vitals (LCP, FID, CLS)

```bash
# Run Lighthouse audits
npm run lighthouse:audit

# Desktop-specific audit
npm run lighthouse:desktop

# Mobile-specific audit
npm run lighthouse:mobile
```

### 3. Custom Audits

Marketplace-specific performance measurements.

**Available Audits**:
- `marketplace-metrics.js` - Overall marketplace performance
- `search-performance.js` - Search functionality performance
- `recommendation-performance.js` - Recommendation engine performance

**Custom Metrics**:
- Search response times
- Recommendation loading speed
- Course enrollment flow performance
- Cache hit rates
- Third-party service impact

## ⚙️ Configuration

### Environment Variables

```bash
# Set target URL
export MARKETPLACE_URL=https://your-marketplace.com

# Set test duration
export TEST_DURATION=600

# Set concurrent users
export CONCURRENT_USERS=50

# Enable debug mode
export DEBUG_MODE=true
```

### Artillery Configuration

Edit `artillery-config.yml` to customize:

```yaml
config:
  target: 'https://your-marketplace.com'
  phases:
    - duration: 60
      arrivalRate: 5
      name: "Warm up"
    - duration: 300
      arrivalRate: 5
      rampTo: 50
      name: "Ramp up"
    - duration: 600
      arrivalRate: 50
      name: "Sustained load"
```

### Lighthouse Configuration

Edit `lighthouse-ci.json` to customize:

```json
{
  "ci": {
    "collect": {
      "url": ["https://your-marketplace.com"],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.8}]
      }
    }
  }
}
```

### Performance Thresholds

Customize thresholds in `run-performance-tests.js`:

```javascript
const CONFIG = {
  thresholds: {
    artillery: {
      maxResponseTime: 2000,
      maxErrorRate: 0.05,
      minThroughput: 100
    },
    lighthouse: {
      minPerformanceScore: 80,
      minAccessibilityScore: 90
    }
  }
};
```

## 📈 Reports and Analysis

### Generated Reports

1. **HTML Report**: `reports/performance-report.html`
   - Visual dashboard with charts and metrics
   - Threshold violations and recommendations
   - Environment information

2. **JSON Report**: `reports/performance-summary.json`
   - Machine-readable results
   - Detailed metrics and raw data
   - CI/CD integration friendly

3. **Artillery Reports**: `reports/artillery/`
   - Load testing results
   - Response time distributions
   - Error analysis

4. **Lighthouse Reports**: `reports/lighthouse/`
   - Web performance audits
   - Core Web Vitals
   - Optimization opportunities

### Viewing Reports

```bash
# Open HTML report in browser
npm run report:open

# Serve reports on local server
npm run report:serve
```

### Report Analysis

The test runner automatically analyzes results and provides:

- **Overall Status**: Pass/Warning/Fail based on thresholds
- **Key Metrics**: Response times, throughput, error rates
- **Threshold Violations**: Which metrics exceeded limits
- **Recommendations**: Specific optimization suggestions

## 🔄 CI/CD Integration

### GitHub Actions

Add to your workflow:

```yaml
- name: Run Performance Tests
  run: |
    cd performance
    npm install
    npm test
    
- name: Upload Performance Reports
  uses: actions/upload-artifact@v3
  with:
    name: performance-reports
    path: performance/reports/
```

### Jenkins Pipeline

```groovy
stage('Performance Testing') {
    steps {
        dir('performance') {
            sh 'npm install'
            sh 'npm test'
        }
    }
    post {
        always {
            publishHTML([
                allowMissing: false,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'performance/reports',
                reportFiles: 'performance-report.html',
                reportName: 'Performance Report'
            ])
        }
    }
}
```

### Performance Gates

Fail builds on performance regressions:

```bash
# Exit with error code if thresholds are violated
node run-performance-tests.js || exit 1
```

## 🔧 Advanced Usage

### Custom Test Data

Generate realistic test data:

```bash
# Generate test data CSV
npm run generate-data
```

Customize data generation in `processors.js`:

```javascript
function generateTestData() {
  // Custom data generation logic
  const users = generateUsers(1000);
  const courses = generateCourses(500);
  // ...
}
```

### Monitoring Mode

Continuous performance monitoring:

```bash
# Start performance monitoring
npm run monitor:start
```

### Benchmarking

Compare performance across versions:

```bash
# Run benchmark suite
npm run benchmark
```

### Configuration Validation

Validate test configurations:

```bash
# Validate all configurations
npm run validate
```

## 🎛️ Command Line Options

```bash
node run-performance-tests.js [options]

Options:
  --skip-data           Skip test data generation
  --skip-artillery      Skip Artillery load tests
  --skip-lighthouse     Skip Lighthouse audits
  --skip-custom-audits  Skip custom audits
  --config <file>       Use custom configuration file
  --output <dir>        Custom output directory
  --verbose             Enable verbose logging
  --help                Show help information
```

## 📊 Performance Budgets

Define performance budgets in `package.json`:

```json
{
  "performance": {
    "budgets": {
      "javascript": "500KB",
      "css": "100KB",
      "images": "1MB",
      "total": "2MB"
    },
    "metrics": {
      "firstContentfulPaint": 2000,
      "largestContentfulPaint": 3000,
      "interactive": 4000
    }
  }
}
```

## 🚨 Troubleshooting

### Common Issues

1. **Chrome not found**
   ```bash
   # Install Chrome/Chromium
   # Ubuntu/Debian
   sudo apt-get install chromium-browser
   
   # macOS
   brew install --cask google-chrome
   ```

2. **Artillery connection errors**
   ```bash
   # Check target URL accessibility
   curl -I https://your-marketplace.com
   
   # Verify network connectivity
   ping your-marketplace.com
   ```

3. **Lighthouse timeouts**
   ```bash
   # Increase timeout in lighthouse-ci.json
   "settings": {
     "maxWaitForLoad": 45000
   }
   ```

4. **Memory issues**
   ```bash
   # Increase Node.js memory limit
   export NODE_OPTIONS="--max-old-space-size=4096"
   ```

### Debug Mode

```bash
# Enable debug logging
DEBUG=* node run-performance-tests.js

# Artillery debug
DEBUG=artillery:* npm run artillery:run

# Lighthouse debug
LIGHTHOUSE_DEBUG=1 npm run lighthouse:audit
```

### Log Analysis

Check logs in:
- `reports/artillery/` - Artillery execution logs
- `reports/lighthouse/` - Lighthouse audit logs
- Console output for real-time debugging

## 📚 Best Practices

### Test Environment

1. **Dedicated Environment**: Use a dedicated performance testing environment
2. **Consistent Data**: Use consistent test data across runs
3. **Network Conditions**: Test under various network conditions
4. **Resource Monitoring**: Monitor server resources during tests

### Test Design

1. **Realistic Scenarios**: Model real user behavior
2. **Gradual Load**: Ramp up load gradually
3. **Think Time**: Include realistic delays between actions
4. **Error Handling**: Test error scenarios and recovery

### Continuous Testing

1. **Regular Execution**: Run tests regularly (daily/weekly)
2. **Trend Analysis**: Track performance trends over time
3. **Threshold Management**: Adjust thresholds based on requirements
4. **Alert Integration**: Integrate with monitoring and alerting systems

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Update documentation
5. Submit a pull request

### Adding Custom Audits

1. Create audit file in `custom-audits/`
2. Follow Lighthouse audit structure
3. Add to `lighthouse-ci.json` configuration
4. Update documentation

### Extending Test Scenarios

1. Add scenarios to `artillery-config.yml`
2. Update `processors.js` for custom functions
3. Add corresponding test data generation
4. Document new scenarios

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Documentation**: Check this README and inline comments
- **Issues**: Report bugs and feature requests on GitHub
- **Discussions**: Join community discussions
- **Wiki**: Additional documentation and examples

---

**Happy Performance Testing! 🚀**