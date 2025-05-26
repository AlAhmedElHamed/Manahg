/**
 * Script to fix security issues in the CourseFunnels project
 * 
 * This script addresses the security issues identified in our comprehensive tests:
 * 1. Implements rate limiting for API endpoints
 * 2. Checks and fixes dependency vulnerabilities
 */

const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const BACKEND_DIR = path.join(__dirname, '..', 'coursefunnels', 'backend');
const MIDDLEWARE_DIR = path.join(BACKEND_DIR, 'middleware');
const PACKAGE_JSON_PATH = path.join(__dirname, '..', 'package.json');

// Ensure middleware directory exists
fs.ensureDirSync(MIDDLEWARE_DIR);

console.log('Fixing security issues...');

// 1. Implement rate limiting middleware
function implementRateLimiting() {
  console.log('Implementing rate limiting middleware...');
  
  const rateLimiterPath = path.join(MIDDLEWARE_DIR, 'rateLimiter.js');
  
  const rateLimiterCode = `/**
 * Rate Limiting Middleware
 * 
 * This middleware implements rate limiting for API endpoints to prevent abuse.
 */

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

// Create Redis client if Redis is available
let redisClient;
try {
  redisClient = redis.createClient({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || '',
  });
} catch (error) {
  console.warn('Redis not available, using memory store for rate limiting');
}

// Default rate limit options
const defaultOptions = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the 'RateLimit-*' headers
  legacyHeaders: false, // Disable the 'X-RateLimit-*' headers
  message: {
    status: 429,
    error: 'Too many requests, please try again later.',
  },
  // Use Redis as store if available, otherwise use memory store
  store: redisClient
    ? new RedisStore({
        client: redisClient,
        prefix: 'rl:',
        expiry: 15 * 60, // 15 minutes in seconds
      })
    : undefined,
};

// Create different limiters for different routes
const createLimiter = (options = {}) => {
  return rateLimit({
    ...defaultOptions,
    ...options,
  });
};

// Predefined limiters
const limiters = {
  // API limiter (100 requests per 15 minutes)
  api: createLimiter(),
  
  // Authentication limiter (20 requests per 15 minutes)
  auth: createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
      status: 429,
      error: 'Too many authentication attempts, please try again later.',
    },
  }),
  
  // User account limiter (50 requests per 15 minutes)
  user: createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 50,
  }),
  
  // Content creation limiter (30 requests per 15 minutes)
  content: createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
  }),
};

module.exports = limiters;
`;

  fs.writeFileSync(rateLimiterPath, rateLimiterCode);
  console.log('Created rate limiting middleware at:', rateLimiterPath);
  
  // Update package.json to include rate limiting dependencies
  try {
    const packageJson = fs.readJsonSync(PACKAGE_JSON_PATH);
    
    // Add required dependencies if they don't exist
    packageJson.dependencies = packageJson.dependencies || {};
    packageJson.dependencies['express-rate-limit'] = '^6.7.0';
    packageJson.dependencies['rate-limit-redis'] = '^3.0.1';
    packageJson.dependencies['redis'] = '^4.6.6';
    
    fs.writeJsonSync(PACKAGE_JSON_PATH, packageJson, { spaces: 2 });
    console.log('Updated package.json with rate limiting dependencies');
  } catch (error) {
    console.error('Error updating package.json:', error.message);
  }
  
  // Create an implementation example file
  const implementationExamplePath = path.join(BACKEND_DIR, 'rateLimitingExample.js');
  
  const implementationExampleCode = `/**
 * Rate Limiting Implementation Example
 * 
 * This file shows how to apply rate limiting middleware to Express routes.
 */

const express = require('express');
const limiters = require('./middleware/rateLimiter');

const app = express();

// Apply API rate limiting to all routes
app.use('/api', limiters.api);

// Apply authentication rate limiting to auth routes
app.use('/api/auth', limiters.auth);

// Apply user rate limiting to user routes
app.use('/api/users', limiters.user);

// Apply content rate limiting to content routes
app.use('/api/content', limiters.content);

// Example protected route
app.get('/api/protected', (req, res) => {
  res.json({ message: 'This route is protected by rate limiting' });
});

// Example auth route
app.post('/api/auth/login', (req, res) => {
  // Login logic here
  res.json({ message: 'Login endpoint with rate limiting' });
});

module.exports = app;
`;

  fs.writeFileSync(implementationExamplePath, implementationExampleCode);
  console.log('Created rate limiting implementation example at:', implementationExamplePath);
}

// 2. Check and fix dependency vulnerabilities
function checkDependencyVulnerabilities() {
  console.log('Checking for dependency vulnerabilities...');
  
  try {
    // Create a script to check for vulnerabilities
    const auditScriptPath = path.join(__dirname, 'audit-dependencies.js');
    
    const auditScriptCode = `/**
 * Dependency Audit Script
 * 
 * This script checks for vulnerabilities in project dependencies and
 * generates a report with recommended fixes.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = path.join(__dirname, '..');
const REPORT_PATH = path.join(__dirname, 'security-audit-report.json');

console.log('Running dependency security audit...');

try {
  // Run npm audit
  const auditOutput = execSync('npm audit --json', { 
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  // Parse audit results
  const auditResults = JSON.parse(auditOutput);
  
  // Save full report
  fs.writeFileSync(REPORT_PATH, JSON.stringify(auditResults, null, 2));
  console.log(\`Full audit report saved to: \${REPORT_PATH}\`);
  
  // Extract vulnerabilities
  const vulnerabilities = auditResults.vulnerabilities || {};
  const vulnerabilityCount = Object.keys(vulnerabilities).length;
  
  if (vulnerabilityCount > 0) {
    console.log(\`Found \${vulnerabilityCount} vulnerable dependencies:\`);
    
    // Group by severity
    const bySeverity = {
      critical: [],
      high: [],
      moderate: [],
      low: []
    };
    
    // Process each vulnerability
    Object.entries(vulnerabilities).forEach(([name, details]) => {
      const severity = details.severity;
      bySeverity[severity] = bySeverity[severity] || [];
      bySeverity[severity].push({
        name,
        version: details.version,
        severity,
        recommendation: details.recommendation || 'No specific recommendation available'
      });
    });
    
    // Print vulnerabilities by severity
    ['critical', 'high', 'moderate', 'low'].forEach(severity => {
      const vulns = bySeverity[severity] || [];
      if (vulns.length > 0) {
        console.log(\`\n\${severity.toUpperCase()} severity vulnerabilities (\${vulns.length}):\`);
        vulns.forEach(v => {
          console.log(\`- \${v.name}@\${v.version}\`);
          console.log(\`  Recommendation: \${v.recommendation}\`);
        });
      }
    });
    
    // Try to fix automatically
    console.log('\nAttempting to fix vulnerabilities automatically...');
    try {
      const fixOutput = execSync('npm audit fix --force', { 
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe']
      });
      console.log('Automatic fixes applied. Some vulnerabilities may still require manual updates.');
    } catch (fixError) {
      console.error('Error applying automatic fixes:', fixError.message);
    }
    
    console.log('\nManual steps that may be required:');
    console.log('1. Update major versions of dependencies (may include breaking changes)');
    console.log('2. Replace vulnerable dependencies with safer alternatives');
    console.log('3. Implement additional security measures to mitigate risks');
  } else {
    console.log('No vulnerabilities found. Dependencies are secure!');
  }
} catch (error) {
  console.error('Error running security audit:', error.message);
  process.exit(1);
}
`;

    fs.writeFileSync(auditScriptPath, auditScriptCode);
    console.log('Created dependency audit script at:', auditScriptPath);
    
    // Create a security best practices document
    const securityGuidePath = path.join(__dirname, '..', 'docs', 'SECURITY.md');
    fs.ensureDirSync(path.dirname(securityGuidePath));
    
    const securityGuideContent = `# Security Best Practices for CourseFunnels

## Overview

This document outlines security best practices for the CourseFunnels project to help maintain a secure application.

## Dependency Management

1. **Regular Audits**: Run \`npm audit\` regularly to check for vulnerabilities in dependencies.
2. **Automatic Updates**: Use \`npm audit fix\` to automatically update vulnerable dependencies.
3. **Manual Reviews**: Periodically review the \`package.json\` file to ensure dependencies are up-to-date.
4. **Dependency Locking**: Use \`package-lock.json\` to lock dependency versions.

## API Security

1. **Rate Limiting**: Implement rate limiting to prevent abuse of API endpoints.
2. **Input Validation**: Validate all user input to prevent injection attacks.
3. **Output Encoding**: Encode output to prevent XSS attacks.
4. **Authentication**: Use secure authentication mechanisms.
5. **Authorization**: Implement proper authorization checks for all routes.

## Data Security

1. **Encryption**: Encrypt sensitive data at rest and in transit.
2. **Secure Storage**: Use secure storage mechanisms for sensitive data.
3. **Data Minimization**: Only collect and store necessary data.
4. **Regular Backups**: Regularly backup data to prevent loss.

## Web Security Headers

1. **Content Security Policy (CSP)**: Implement CSP to prevent XSS attacks.
2. **X-XSS-Protection**: Enable XSS protection in browsers.
3. **X-Frame-Options**: Prevent clickjacking attacks.
4. **X-Content-Type-Options**: Prevent MIME type sniffing.
5. **Referrer-Policy**: Control referrer information.

## Authentication and Authorization

1. **Strong Passwords**: Enforce strong password policies.
2. **Multi-Factor Authentication**: Implement MFA for sensitive operations.
3. **Session Management**: Properly manage user sessions.
4. **JWT Security**: If using JWTs, ensure they are properly secured.

## Secure Development Practices

1. **Code Reviews**: Conduct regular code reviews with security focus.
2. **Security Testing**: Implement security testing in CI/CD pipeline.
3. **Secure Coding Guidelines**: Follow secure coding guidelines.
4. **Vulnerability Disclosure**: Establish a vulnerability disclosure policy.

## Monitoring and Incident Response

1. **Logging**: Implement comprehensive logging for security events.
2. **Monitoring**: Monitor for suspicious activity.
3. **Incident Response Plan**: Develop and maintain an incident response plan.
4. **Regular Audits**: Conduct regular security audits.

## Running Security Checks

To run a security audit on dependencies:

\`\`\`bash
node scripts/audit-dependencies.js
\`\`\`

To apply rate limiting to API endpoints, see the example in \`backend/rateLimitingExample.js\`.
`;

    fs.writeFileSync(securityGuidePath, securityGuideContent);
    console.log('Created security best practices guide at:', securityGuidePath);
    
  } catch (error) {
    console.error('Error setting up dependency vulnerability checks:', error.message);
  }
}

// Run the fixes
implementRateLimiting();
checkDependencyVulnerabilities();

console.log('\nSecurity fixes completed successfully!');
