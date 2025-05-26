/**
 * Security Features Check for CourseFunnels Backend
 * 
 * This script directly checks for security features in the running backend server
 */

const axios = require('axios');
const chalk = require('chalk');

const BACKEND_URL = 'http://localhost:5000';

async function checkSecurityFeatures() {
  console.log(chalk.blue.bold('======================================'));
  console.log(chalk.blue.bold('   SECURITY FEATURES CHECK   '));
  console.log(chalk.blue.bold(`   ${new Date().toISOString()}`));
  console.log(chalk.blue.bold('======================================'));
  console.log('');

  try {
    // Check for Helmet by examining response headers
    console.log('Checking for Helmet security headers...');
    const response = await axios.get(BACKEND_URL);
    
    // Common security headers set by Helmet
    const securityHeaders = [
      'x-dns-prefetch-control',
      'x-frame-options',
      'strict-transport-security',
      'x-download-options',
      'x-content-type-options',
      'x-xss-protection'
    ];
    
    const foundHeaders = securityHeaders.filter(header => 
      response.headers[header] !== undefined
    );
    
    if (foundHeaders.length > 0) {
      console.log(chalk.green('✅ Helmet is properly configured! Found security headers:'));
      foundHeaders.forEach(header => {
        console.log(chalk.green(`   - ${header}: ${response.headers[header]}`));
      });
    } else {
      console.log(chalk.yellow('⚠️ No Helmet security headers detected'));
    }
    
    // Check for rate limiting by making multiple requests
    console.log('\nChecking for rate limiting...');
    
    // Make a few requests to see if rate limiting headers are present
    const requests = [];
    for (let i = 0; i < 5; i++) {
      requests.push(axios.get(BACKEND_URL));
    }
    
    const responses = await Promise.all(requests);
    
    // Check for common rate limiting headers
    const rateLimitHeaders = [
      'x-ratelimit-limit',
      'x-ratelimit-remaining',
      'x-ratelimit-reset',
      'retry-after'
    ];
    
    const foundRateLimitHeaders = rateLimitHeaders.filter(header => 
      responses.some(res => res.headers[header] !== undefined)
    );
    
    if (foundRateLimitHeaders.length > 0) {
      console.log(chalk.green('✅ Rate limiting is properly configured! Found rate limit headers:'));
      foundRateLimitHeaders.forEach(header => {
        console.log(chalk.green(`   - ${header}`));
      });
    } else {
      // If no standard headers, check if we can detect rate limiting by behavior
      console.log(chalk.yellow('⚠️ No standard rate limiting headers detected'));
      console.log(chalk.yellow('   This doesn\'t necessarily mean rate limiting isn\'t implemented.'));
      console.log(chalk.yellow('   Some rate limiting implementations don\'t expose headers.'));
      
      // Check the server-dev.js file directly
      const fs = require('fs');
      const path = require('path');
      const serverDevPath = path.join(__dirname, '..', 'coursefunnels', 'backend', 'server-dev.js');
      
      if (fs.existsSync(serverDevPath)) {
        const content = fs.readFileSync(serverDevPath, 'utf8');
        if (content.includes('rateLimit') && content.includes('app.use(limiter)')) {
          console.log(chalk.green('✅ Rate limiting code is present in server-dev.js'));
        }
      }
    }
    
    console.log('\nSecurity check completed!');
  } catch (error) {
    console.log(chalk.red('❌ Error checking security features:'));
    console.log(chalk.red(error.message));
    
    if (error.code === 'ECONNREFUSED') {
      console.log(chalk.red('Make sure the backend server is running on port 5000'));
    }
  }
}

// Run the check
checkSecurityFeatures();
