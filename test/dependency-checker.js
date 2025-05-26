/**
 * Dependency Checker for CourseFunnels Project
 * 
 * This script checks for missing or incompatible dependencies in the project
 * without modifying any project files.
 */

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const { execSync } = require('child_process');

// Project paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const FRONTEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'frontend');
const BACKEND_PATH = path.join(PROJECT_ROOT, 'coursefunnels', 'backend');
const LOG_PATH = path.join(__dirname, 'logs');

// Ensure logs directory exists
if (!fs.existsSync(LOG_PATH)) {
  fs.mkdirSync(LOG_PATH);
}

// Log file path
const LOG_FILE = path.join(LOG_PATH, 'dependency-check.log');
let logStream;

// Function to write to both console and log file
function log(message, type = 'info') {
  // Write to console with color
  if (type === 'error') {
    console.log(chalk.red(message));
  } else if (type === 'warning') {
    console.log(chalk.yellow(message));
  } else if (type === 'success') {
    console.log(chalk.green(message));
  } else if (type === 'header') {
    console.log(chalk.blue.bold(message));
  } else {
    console.log(message);
  }
  
  // Write to log file without color
  logStream.write(message + '\n');
}

// Critical dependencies that should be checked
const CRITICAL_FRONTEND_DEPS = [
  'react',
  'react-dom',
  'react-router-dom',
  'axios',
  'i18next',
  'react-i18next',
  'chart.js',
  'react-chartjs-2',
  'react-datepicker',
  'react-beautiful-dnd',
  'recharts',
  'react-quill'
];

const CRITICAL_BACKEND_DEPS = [
  'express',
  'cors',
  'mongoose',
  'pg',
  'dotenv',
  'bcryptjs',
  'jsonwebtoken',
  'multer',
  'passport',
  'express-session'
];

// Main function
async function checkDependencies() {
  // Initialize log file
  logStream = fs.createWriteStream(LOG_FILE);
  
  const timestamp = new Date().toISOString();
  log(`======================================`, 'header');
  log(`   COURSEFUNNELS DEPENDENCY CHECKER   `, 'header');
  log(`   ${timestamp}`, 'header');
  log(`======================================`, 'header');
  log('');

  // Check if project directories exist
  if (!fs.existsSync(FRONTEND_PATH)) {
    log('❌ Frontend directory not found at: ' + FRONTEND_PATH, 'error');
    logStream.end();
    process.exit(1);
  }

  if (!fs.existsSync(BACKEND_PATH)) {
    log('❌ Backend directory not found at: ' + BACKEND_PATH, 'error');
    logStream.end();
    process.exit(1);
  }

  // Check frontend dependencies
  await checkFrontendDependencies();
  
  // Check backend dependencies
  await checkBackendDependencies();
  
  // Check for version conflicts
  await checkVersionConflicts();
  
  log('');
  log('✅ Dependency check completed!', 'success');
  log(`Results saved to: ${LOG_FILE}`);
  
  // Close log file
  logStream.end();
}

async function checkFrontendDependencies() {
  log('\n📦 Checking Frontend Dependencies...\n', 'header');
  
  try {
    const packageJsonPath = path.join(FRONTEND_PATH, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    
    const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    let missingDeps = [];
    
    for (const dep of CRITICAL_FRONTEND_DEPS) {
      if (!deps[dep]) {
        missingDeps.push(dep);
      } else {
        log(`✅ ${dep}: ${deps[dep]}`, 'success');
      }
    }
    
    if (missingDeps.length > 0) {
      log('\n❌ Missing Frontend Dependencies:', 'error');
      missingDeps.forEach(dep => log(`   - ${dep}`, 'error'));
      log('\nTo fix, run:', 'warning');
      log(`cd ${FRONTEND_PATH} && npm install ${missingDeps.join(' ')} --save --legacy-peer-deps`, 'warning');
    } else {
      log('\n✅ All critical frontend dependencies are installed!', 'success');
    }
    
    // Check node_modules existence
    const nodeModulesPath = path.join(FRONTEND_PATH, 'node_modules');
    if (!fs.existsSync(nodeModulesPath)) {
      log('\n❌ Frontend node_modules directory not found!', 'error');
      log('\nTo fix, run:', 'warning');
      log(`cd ${FRONTEND_PATH} && npm install --legacy-peer-deps`, 'warning');
    }
  } catch (error) {
    log('❌ Error checking frontend dependencies: ' + error.message, 'error');
  }
}

async function checkBackendDependencies() {
  log('\n📦 Checking Backend Dependencies...\n', 'header');
  
  try {
    const packageJsonPath = path.join(BACKEND_PATH, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    
    const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    let missingDeps = [];
    
    for (const dep of CRITICAL_BACKEND_DEPS) {
      if (!deps[dep]) {
        missingDeps.push(dep);
      } else {
        log(`✅ ${dep}: ${deps[dep]}`, 'success');
      }
    }
    
    if (missingDeps.length > 0) {
      log('\n❌ Missing Backend Dependencies:', 'error');
      missingDeps.forEach(dep => log(`   - ${dep}`, 'error'));
      log('\nTo fix, run:', 'warning');
      log(`cd ${BACKEND_PATH} && npm install ${missingDeps.join(' ')} --save`, 'warning');
    } else {
      log('\n✅ All critical backend dependencies are installed!', 'success');
    }
    
    // Check node_modules existence
    const nodeModulesPath = path.join(BACKEND_PATH, 'node_modules');
    if (!fs.existsSync(nodeModulesPath)) {
      log('\n❌ Backend node_modules directory not found!', 'error');
      log('\nTo fix, run:', 'warning');
      log(`cd ${BACKEND_PATH} && npm install`, 'warning');
    }
  } catch (error) {
    log('❌ Error checking backend dependencies: ' + error.message, 'error');
  }
}

async function checkVersionConflicts() {
  log('\n🔍 Checking for Version Conflicts...\n', 'header');
  
  try {
    const frontendPackageJsonPath = path.join(FRONTEND_PATH, 'package.json');
    const frontendPackageJson = await fs.readJson(frontendPackageJsonPath);
    
    // Check React version
    const reactVersion = frontendPackageJson.dependencies.react;
    if (reactVersion && reactVersion.includes('19')) {
      log('❌ React version 19 detected, which may cause compatibility issues!', 'error');
      log('   Recommended: Downgrade to React 18.2.0', 'warning');
      log(`   To fix, run: cd ${FRONTEND_PATH} && npm install react@18.2.0 react-dom@18.2.0 --save --legacy-peer-deps`, 'warning');
    } else if (reactVersion && reactVersion.includes('18')) {
      log('✅ React version 18 detected, which is recommended for compatibility.', 'success');
    }
    
    // Check for other potential conflicts
    const potentialConflicts = [
      { name: 'react-router-dom', recommendedVersion: '^6.0.0', message: 'Version 7+ may have breaking changes' },
      { name: 'chart.js', recommendedVersion: '^3.9.1', message: 'Version 4+ requires different import syntax' }
    ];
    
    for (const conflict of potentialConflicts) {
      const installedVersion = frontendPackageJson.dependencies[conflict.name];
      if (installedVersion) {
        // Simple version check (this is a basic check, could be improved)
        const majorVersion = installedVersion.match(/\d+/)[0];
        const recommendedMajor = conflict.recommendedVersion.match(/\d+/)[0];
        
        if (Number(majorVersion) > Number(recommendedMajor)) {
          log(`⚠️ ${conflict.name} version ${installedVersion} detected.`, 'warning');
          log(`   Note: ${conflict.message}`, 'warning');
          log(`   Recommended: ${conflict.recommendedVersion}`, 'warning');
        }
      }
    }
  } catch (error) {
    log('❌ Error checking version conflicts: ' + error.message, 'error');
  }
}

// Run the script
checkDependencies().catch(error => {
  console.error(chalk.red.bold('❌ Fatal error:'), error);
  if (logStream) {
    logStream.write(`❌ Fatal error: ${error.toString()}\n`);
    logStream.end();
  }
  process.exit(1);
});
