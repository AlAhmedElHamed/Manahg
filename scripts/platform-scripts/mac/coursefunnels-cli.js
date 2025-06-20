#!/usr/bin/env node

/**
 * CourseFunnels CLI (Mac Version)
 * 
 * A unified command-line interface for managing the CourseFunnels project
 * Optimized for macOS
 */

const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const os = require('os');

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  underscore: '\x1b[4m',
  blink: '\x1b[5m',
  reverse: '\x1b[7m',
  hidden: '\x1b[8m',
  
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m'
};

// Project paths
const PROJECT_ROOT = path.resolve(path.join(__dirname, '..', '..', '..'));
const BACKEND_PATH = path.join(PROJECT_ROOT, 'backend');
const FRONTEND_PATH = path.join(PROJECT_ROOT, 'frontend');
const TEST_PATH = path.join(PROJECT_ROOT, 'test');

// Check if required directories exist
function checkDirectories() {
  if (!fs.existsSync(BACKEND_PATH)) {
    console.error(`${colors.red}ERROR: Backend directory not found at ${BACKEND_PATH}${colors.reset}`);
    return false;
  }
  
  if (!fs.existsSync(FRONTEND_PATH)) {
    console.error(`${colors.red}ERROR: Frontend directory not found at ${FRONTEND_PATH}${colors.reset}`);
    return false;
  }
  
  return true;
}

// Check if Node.js is installed
function checkNodejs() {
  try {
    const nodeVersion = execSync('node -v').toString().trim();
    console.log(`${colors.green}Node.js Version: ${nodeVersion}${colors.reset}`);
    return true;
  } catch (error) {
    console.error(`${colors.red}ERROR: Node.js is not installed or not in PATH.${colors.reset}`);
    console.error(`${colors.yellow}Please install Node.js from https://nodejs.org/${colors.reset}`);
    return false;
  }
}

// Create a readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Helper function to run a command
function runCommand(command, args, cwd, onData, onError, onClose) {
  const proc = spawn(command, args, { cwd, shell: true });
  
  if (onData) {
    proc.stdout.on('data', onData);
  } else {
    proc.stdout.on('data', (data) => {
      process.stdout.write(data);
    });
  }
  
  if (onError) {
    proc.stderr.on('data', onError);
  } else {
    proc.stderr.on('data', (data) => {
      process.stderr.write(data);
    });
  }
  
  if (onClose) {
    proc.on('close', onClose);
  } else {
    proc.on('close', (code) => {
      if (code !== 0) {
        console.log(`${colors.red}Process exited with code ${code}${colors.reset}`);
      }
    });
  }
  
  return proc;
}

// Start CourseFunnels (Frontend + Backend)
function startCourseFunnels() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} STARTING COURSEFUNNELS ${colors.reset}\n`);
  
  if (!checkDirectories() || !checkNodejs()) {
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  console.log(`\n${colors.cyan}Installing Backend dependencies...${colors.reset}`);
  try {
    process.chdir(BACKEND_PATH);
    execSync('npm install', { stdio: 'inherit' });
    
    console.log(`\n${colors.cyan}Installing additional backend dependencies...${colors.reset}`);
    execSync('npm install archiver axios bcryptjs cors csv-parser csv-writer dotenv ethers exceljs express express-rate-limit express-session express-validator extract-zip fluent-ffmpeg google-auth-library handlebars helmet jsonwebtoken jwk-to-pem moment-timezone mongoose morgan multer node-cache nodemailer passport passport-facebook passport-google-oauth20 pdfkit pg qrcode rate-limit-redis saml2-js sharp slugify speakeasy uuid winston --save', { stdio: 'inherit' });
    
    console.log(`${colors.green}Backend dependencies installed successfully.${colors.reset}`);
  } catch (error) {
    console.error(`${colors.red}ERROR: Failed to install Backend dependencies.${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Check if server.js exists
  console.log(`\n${colors.cyan}Checking server.js configuration...${colors.reset}`);
  if (fs.existsSync(path.join(BACKEND_PATH, 'server.js'))) {
    console.log(`${colors.green}Server file exists and will be used.${colors.reset}`);
  } else {
    console.error(`${colors.red}ERROR: server.js not found in backend directory.${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Start backend server
  console.log(`\n${colors.cyan}Starting Backend server...${colors.reset}`);
  const backendProcess = runCommand('node', ['server.js'], BACKEND_PATH);
  
  // Wait a bit before starting frontend
  setTimeout(() => {
    // Start frontend server
    console.log(`\n${colors.cyan}Starting Frontend server...${colors.reset}`);
    const frontendProcess = runCommand('npm', ['start'], FRONTEND_PATH);
    
    console.log(`\n${colors.green}CourseFunnels is now running!${colors.reset}`);
    console.log(`${colors.cyan}Backend: http://localhost:5000${colors.reset}`);
    console.log(`${colors.cyan}Frontend: http://localhost:3000${colors.reset}`);
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log(`\n${colors.yellow}Shutting down CourseFunnels...${colors.reset}`);
      backendProcess.kill();
      frontendProcess.kill();
      process.exit(0);
    });
  }, 3000);
}

// Start Backend Only
function startBackend() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} STARTING BACKEND SERVER ${colors.reset}\n`);
  
  if (!checkDirectories() || !checkNodejs()) {
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Check if server.js exists
  console.log(`\n${colors.cyan}Checking server.js configuration...${colors.reset}`);
  if (fs.existsSync(path.join(BACKEND_PATH, 'server.js'))) {
    console.log(`${colors.green}Server file exists and will be used.${colors.reset}`);
  } else {
    console.error(`${colors.red}ERROR: server.js not found in backend directory.${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Start backend server
  console.log(`\n${colors.cyan}Starting Backend server...${colors.reset}`);
  const backendProcess = runCommand('node', ['server.js'], BACKEND_PATH);
  
  console.log(`\n${colors.green}Backend server is now running!${colors.reset}`);
  console.log(`${colors.cyan}Backend: http://localhost:5000${colors.reset}`);
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}Shutting down Backend server...${colors.reset}`);
    backendProcess.kill();
    process.exit(0);
  });
}

// Start Frontend Only
function startFrontend() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} STARTING FRONTEND SERVER ${colors.reset}\n`);
  
  if (!checkDirectories() || !checkNodejs()) {
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Start frontend server
  console.log(`\n${colors.cyan}Starting Frontend server...${colors.reset}`);
  const frontendProcess = runCommand('npm', ['start'], FRONTEND_PATH);
  
  console.log(`\n${colors.green}Frontend server is now running!${colors.reset}`);
  console.log(`${colors.cyan}Frontend: http://localhost:3000${colors.reset}`);
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}Shutting down Frontend server...${colors.reset}`);
    frontendProcess.kill();
    process.exit(0);
  });
}

// Run Tests
function runTests() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} RUNNING TESTS ${colors.reset}\n`);
  
  if (!checkDirectories() || !checkNodejs()) {
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Run backend tests
  console.log(`\n${colors.cyan}Running Backend tests...${colors.reset}`);
  try {
    execSync('npm test', { cwd: BACKEND_PATH, stdio: 'inherit' });
    console.log(`${colors.green}Backend tests completed.${colors.reset}`);
  } catch (error) {
    console.error(`${colors.red}ERROR: Backend tests failed.${colors.reset}`);
    console.error(`${colors.red}${error.message}${colors.reset}`);
  }
  
  // Run frontend tests
  console.log(`\n${colors.cyan}Running Frontend tests...${colors.reset}`);
  try {
    execSync('npm test', { cwd: FRONTEND_PATH, stdio: 'inherit' });
    console.log(`${colors.green}Frontend tests completed.${colors.reset}`);
  } catch (error) {
    console.error(`${colors.red}ERROR: Frontend tests failed.${colors.reset}`);
    console.error(`${colors.red}${error.message}${colors.reset}`);
  }
  
  // Run integration tests if they exist
  if (fs.existsSync(TEST_PATH)) {
    console.log(`\n${colors.cyan}Running Integration tests...${colors.reset}`);
    try {
      execSync('npm test', { cwd: TEST_PATH, stdio: 'inherit' });
      console.log(`${colors.green}Integration tests completed.${colors.reset}`);
    } catch (error) {
      console.error(`${colors.red}ERROR: Integration tests failed.${colors.reset}`);
      console.error(`${colors.red}${error.message}${colors.reset}`);
    }
  }
  
  rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
    showMainMenu();
  });
}

// Check Project Structure
function checkProjectStructure() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} CHECKING PROJECT STRUCTURE ${colors.reset}\n`);
  
  // Check backend
  console.log(`\n${colors.cyan}Checking Backend structure...${colors.reset}`);
  if (!fs.existsSync(BACKEND_PATH)) {
    console.error(`${colors.red}✗ Backend directory not found${colors.reset}`);
  } else {
    console.log(`${colors.green}✓ Backend directory found${colors.reset}`);
    
    // Check for essential backend files
    const backendFiles = ['package.json', 'server.js'];
    backendFiles.forEach(file => {
      if (fs.existsSync(path.join(BACKEND_PATH, file))) {
        console.log(`${colors.green}✓ ${file} found${colors.reset}`);
      } else {
        console.error(`${colors.red}✗ ${file} not found${colors.reset}`);
      }
    });
    
    // Check backend dependencies
    if (fs.existsSync(path.join(BACKEND_PATH, 'node_modules'))) {
      console.log(`${colors.green}✓ Backend dependencies installed${colors.reset}`);
    } else {
      console.error(`${colors.red}✗ Backend dependencies not installed${colors.reset}`);
    }
  }
  
  // Check frontend
  console.log(`\n${colors.cyan}Checking Frontend structure...${colors.reset}`);
  if (!fs.existsSync(FRONTEND_PATH)) {
    console.error(`${colors.red}✗ Frontend directory not found${colors.reset}`);
  } else {
    console.log(`${colors.green}✓ Frontend directory found${colors.reset}`);
    
    // Check for essential frontend files
    const frontendFiles = ['package.json', 'src', 'public'];
    frontendFiles.forEach(file => {
      if (fs.existsSync(path.join(FRONTEND_PATH, file))) {
        console.log(`${colors.green}✓ ${file} found${colors.reset}`);
      } else {
        console.error(`${colors.red}✗ ${file} not found${colors.reset}`);
      }
    });
    
    // Check frontend dependencies
    if (fs.existsSync(path.join(FRONTEND_PATH, 'node_modules'))) {
      console.log(`${colors.green}✓ Frontend dependencies installed${colors.reset}`);
    } else {
      console.error(`${colors.red}✗ Frontend dependencies not installed${colors.reset}`);
    }
  }
  
  rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
    showMainMenu();
  });
}

// Main menu
function showMainMenu() {
  console.clear();
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} COURSEFUNNELS CLI ${colors.reset}\n`);
  console.log(`${colors.cyan}Please select an option:${colors.reset}\n`);
  console.log(`${colors.green}1.${colors.reset} Start CourseFunnels (Frontend + Backend)`);
  console.log(`${colors.green}2.${colors.reset} Start Backend Only`);
  console.log(`${colors.green}3.${colors.reset} Start Frontend Only`);
  console.log(`${colors.green}4.${colors.reset} Run Tests`);
  console.log(`${colors.green}5.${colors.reset} Check Project Structure`);
  console.log(`${colors.green}0.${colors.reset} Exit\n`);
  
  rl.question(`${colors.cyan}Enter your choice: ${colors.reset}`, (choice) => {
    switch (choice) {
      case '1':
        startCourseFunnels();
        break;
      case '2':
        startBackend();
        break;
      case '3':
        startFrontend();
        break;
      case '4':
        runTests();
        break;
      case '5':
        checkProjectStructure();
        break;
      case '0':
        console.log(`\n${colors.green}Goodbye!${colors.reset}`);
        rl.close();
        process.exit(0);
        break;
      default:
        console.log(`\n${colors.red}Invalid choice. Please try again.${colors.reset}`);
        setTimeout(showMainMenu, 1000);
        break;
    }
  });
}

// Call the main menu function
showMainMenu();
