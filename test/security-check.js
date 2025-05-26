/**
 * Security Configuration Check for CourseFunnels Project
 * 
 * This script specifically checks for security enhancements in the server-dev.js file
 */

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

// Project paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BACKEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'backend');
const SERVER_DEV_PATH = path.join(BACKEND_PATH, 'server-dev.js');

// Check if server-dev.js exists
if (!fs.existsSync(SERVER_DEV_PATH)) {
  console.log(chalk.red('❌ server-dev.js file not found!'));
  process.exit(1);
}

// Read server-dev.js content
const serverContent = fs.readFileSync(SERVER_DEV_PATH, 'utf8');

console.log(chalk.blue.bold('======================================'));
console.log(chalk.blue.bold('   SECURITY CONFIGURATION CHECK   '));
console.log(chalk.blue.bold(`   ${new Date().toISOString()}`));
console.log(chalk.blue.bold('======================================'));
console.log('');

// Check for Helmet
if (serverContent.includes('helmet')) {
  console.log(chalk.green('✅ Helmet security middleware is configured'));
  
  // Check if helmet is being used
  if (serverContent.includes('app.use(helmet())')) {
    console.log(chalk.green('   Helmet is properly applied with app.use(helmet())'));
  }
} else {
  console.log(chalk.yellow('⚠️ Helmet security middleware not found'));
}

// Check for rate limiting
if (serverContent.includes('rate-limit') || serverContent.includes('rateLimit')) {
  console.log(chalk.green('✅ Rate limiting is configured'));
  
  // Check if rate limiting is being used
  if (serverContent.includes('app.use(limiter)')) {
    console.log(chalk.green('   Rate limiting is properly applied with app.use(limiter)'));
  }
  
  // Check rate limiting configuration
  if (serverContent.includes('windowMs') && serverContent.includes('max:')) {
    console.log(chalk.green('   Rate limiting has proper configuration (windowMs and max)'));
  }
} else {
  console.log(chalk.yellow('⚠️ Rate limiting not found'));
}

console.log('');
console.log(chalk.green('Security check completed!'));
