#!/usr/bin/env node

/**
 * CourseFunnels CLI (Windows Version)
 * 
 * A unified command-line interface for managing the CourseFunnels project
 * Optimized for Windows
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
  // On Windows, we need to use cmd.exe to run commands
  const proc = spawn('cmd.exe', ['/c', command, ...args], { cwd, shell: true });
  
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
  
  // Run the batch file
  console.log(`\n${colors.cyan}Starting CourseFunnels using batch file...${colors.reset}`);
  const batchPath = path.join(PROJECT_ROOT, 'scripts', 'platform-scripts', 'win', 'start-coursefunnels.bat');
  
  try {
    // Check if batch file exists
    if (!fs.existsSync(batchPath)) {
      console.error(`${colors.red}ERROR: Batch file not found at ${batchPath}${colors.reset}`);
      rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
        showMainMenu();
      });
      return;
    }
    
    // Execute the batch file
    execSync(`start "" "${batchPath}"`, { stdio: 'inherit' });
    
    console.log(`\n${colors.green}CourseFunnels has been started in a new window.${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  } catch (error) {
    console.error(`${colors.red}ERROR: Failed to start CourseFunnels.${colors.reset}`);
    console.error(`${colors.red}${error.message}${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  }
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
    return false;
  }
  
  // Start backend server
  console.log(`\n${colors.cyan}Starting Backend server...${colors.reset}`);
  
  try {
    // Create a new command prompt window to run the backend server
    execSync(`start "CourseFunnels Backend" cmd /c "cd /d "${BACKEND_PATH}" && node server.js && pause"`, { stdio: 'inherit' });
    
    console.log(`\n${colors.green}Backend server has been started in a new window.${colors.reset}`);
    console.log(`${colors.cyan}Backend: http://localhost:5000${colors.reset}`);
    
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  } catch (error) {
    console.error(`${colors.red}ERROR: Failed to start Backend server.${colors.reset}`);
    console.error(`${colors.red}${error.message}${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  }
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
  
  try {
    // Create a new command prompt window to run the frontend server
    execSync(`start "CourseFunnels Frontend" cmd /c "cd /d "${FRONTEND_PATH}" && npm start && pause"`, { stdio: 'inherit' });
    
    console.log(`\n${colors.green}Frontend server has been started in a new window.${colors.reset}`);
    console.log(`${colors.cyan}Frontend: http://localhost:3000${colors.reset}`);
    
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  } catch (error) {
    console.error(`${colors.red}ERROR: Failed to start Frontend server.${colors.reset}`);
    console.error(`${colors.red}${error.message}${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  }
}

// Fix Dependencies
function fixDependencies() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} FIXING DEPENDENCIES ${colors.reset}\n`);
  
  if (!checkDirectories() || !checkNodejs()) {
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
    return;
  }
  
  // Run the batch file
  console.log(`\n${colors.cyan}Fixing dependencies using batch file...${colors.reset}`);
  const batchPath = path.join(PROJECT_ROOT, 'win', 'fix-dependencies.bat');
  
  try {
    // Check if batch file exists
    if (!fs.existsSync(batchPath)) {
      console.error(`${colors.red}ERROR: Batch file not found at ${batchPath}${colors.reset}`);
      rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
        showMainMenu();
      });
      return;
    }
    
    // Execute the batch file
    execSync(`start "" "${batchPath}"`, { stdio: 'inherit' });
    
    console.log(`\n${colors.green}Dependency fix has been started in a new window.${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  } catch (error) {
    console.error(`${colors.red}ERROR: Failed to fix dependencies.${colors.reset}`);
    console.error(`${colors.red}${error.message}${colors.reset}`);
    rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
      showMainMenu();
    });
  }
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
  
  // Create test directory if it doesn't exist
  if (!fs.existsSync(TEST_PATH)) {
    fs.mkdirSync(TEST_PATH, { recursive: true });
  }
  
  // Display test menu
  console.log(`\n${colors.cyan}Select test type:${colors.reset}`);
  console.log(`${colors.white}1. Run Backend Tests${colors.reset}`);
  console.log(`${colors.white}2. Run Frontend Tests${colors.reset}`);
  console.log(`${colors.white}3. Run All Tests${colors.reset}`);
  console.log(`${colors.white}4. Return to Main Menu${colors.reset}`);
  
  rl.question(`\n${colors.yellow}Enter your choice (1-4): ${colors.reset}`, (choice) => {
    switch (choice) {
      case '1':
        console.log(`\n${colors.cyan}Running Backend Tests...${colors.reset}`);
        try {
          execSync(`start "CourseFunnels Backend Tests" cmd /c "cd /d "${BACKEND_PATH}" && npm test && pause"`, { stdio: 'inherit' });
          console.log(`\n${colors.green}Backend Tests have been started in a new window.${colors.reset}`);
          rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
            showMainMenu();
          });
        } catch (error) {
          console.error(`${colors.red}ERROR: Failed to run Backend tests.${colors.reset}`);
          rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
            showMainMenu();
          });
        }
        break;
      case '2':
        console.log(`\n${colors.cyan}Running Frontend Tests...${colors.reset}`);
        try {
          execSync(`start "CourseFunnels Frontend Tests" cmd /c "cd /d "${FRONTEND_PATH}" && npm test && pause"`, { stdio: 'inherit' });
          console.log(`\n${colors.green}Frontend Tests have been started in a new window.${colors.reset}`);
          rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
            showMainMenu();
          });
        } catch (error) {
          console.error(`${colors.red}ERROR: Failed to run Frontend tests.${colors.reset}`);
          rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
            showMainMenu();
          });
        }
        break;
      case '3':
        console.log(`\n${colors.cyan}Running All Tests...${colors.reset}`);
        try {
          execSync(`start "CourseFunnels Backend Tests" cmd /c "cd /d "${BACKEND_PATH}" && npm test && pause"`, { stdio: 'inherit' });
          execSync(`start "CourseFunnels Frontend Tests" cmd /c "cd /d "${FRONTEND_PATH}" && npm test && pause"`, { stdio: 'inherit' });
          console.log(`\n${colors.green}All Tests have been started in new windows.${colors.reset}`);
          rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
            showMainMenu();
          });
        } catch (error) {
          console.error(`${colors.red}ERROR: Failed to run tests.${colors.reset}`);
          rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
            showMainMenu();
          });
        }
        break;
      case '4':
      default:
        showMainMenu();
        break;
    }
  });
}

// Check Project Structure
function checkProjectStructure() {
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} CHECKING PROJECT STRUCTURE ${colors.reset}\n`);
  
  let issues = 0;
  
  // Check backend directory
  if (!fs.existsSync(BACKEND_PATH)) {
    console.log(`${colors.red}✗ Backend directory not found at ${BACKEND_PATH}${colors.reset}`);
    issues++;
  } else {
    console.log(`${colors.green}✓ Backend directory found${colors.reset}`);
    
    // Install additional backend dependencies
    console.log('Installing additional backend dependencies...');
    execSync(`npm install archiver axios bcryptjs cors csv-parser csv-writer dotenv ethers exceljs express express-rate-limit express-session express-validator extract-zip fluent-ffmpeg google-auth-library handlebars helmet jsonwebtoken jwk-to-pem moment-timezone mongoose morgan multer node-cache nodemailer passport passport-facebook passport-google-oauth20 pdfkit pg qrcode rate-limit-redis saml2-js sharp slugify speakeasy uuid winston --save`, { cwd: BACKEND_PATH, stdio: 'inherit' });
    
    // Check for essential backend files
    const backendFiles = ['package.json', 'server.js'];
    backendFiles.forEach(file => {
      if (!fs.existsSync(path.join(BACKEND_PATH, file))) {
        console.log(`${colors.yellow}⚠ Missing backend file: ${file}${colors.reset}`);
        issues++;
      } else {
        console.log(`${colors.green}✓ Backend file found: ${file}${colors.reset}`);
      }
    });
  }
  
  // Check frontend directory
  if (!fs.existsSync(FRONTEND_PATH)) {
    console.log(`${colors.red}✗ Frontend directory not found at ${FRONTEND_PATH}${colors.reset}`);
    issues++;
  } else {
    console.log(`${colors.green}✓ Frontend directory found${colors.reset}`);
    
    // Check for essential frontend files
    const frontendFiles = ['package.json', 'src', 'public'];
    frontendFiles.forEach(file => {
      if (!fs.existsSync(path.join(FRONTEND_PATH, file))) {
        console.log(`${colors.yellow}⚠ Missing frontend file/directory: ${file}${colors.reset}`);
        issues++;
      } else {
        console.log(`${colors.green}✓ Frontend file/directory found: ${file}${colors.reset}`);
      }
    });
  }
  
  // Summary
  if (issues === 0) {
    console.log(`\n${colors.green}✓ Project structure looks good! No issues found.${colors.reset}`);
  } else {
    console.log(`\n${colors.yellow}⚠ Found ${issues} issue(s) with the project structure.${colors.reset}`);
  }
  
  rl.question(`\n${colors.yellow}Press Enter to return to the main menu...${colors.reset}`, () => {
    showMainMenu();
  });
}

// Main menu
function showMainMenu() {
  console.clear();
  console.log(`\n${colors.bgBlue}${colors.white}${colors.bright} COURSEFUNNELS CLI - WINDOWS VERSION ${colors.reset}\n`);
  console.log(`${colors.cyan}Select an option:${colors.reset}`);
  console.log(`${colors.white}1. Start CourseFunnels (Frontend + Backend)${colors.reset}`);
  console.log(`${colors.white}2. Start Backend Only${colors.reset}`);
  console.log(`${colors.white}3. Start Frontend Only${colors.reset}`);
  console.log(`${colors.white}4. Fix Dependencies${colors.reset}`);
  console.log(`${colors.white}5. Run Tests${colors.reset}`);
  console.log(`${colors.white}6. Check Project Structure${colors.reset}`);
  console.log(`${colors.white}7. Exit${colors.reset}`);
  
  rl.question(`\n${colors.yellow}Enter your choice (1-7): ${colors.reset}`, (choice) => {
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
        fixDependencies();
        break;
      case '5':
        runTests();
        break;
      case '6':
        checkProjectStructure();
        break;
      case '7':
        console.log(`\n${colors.green}Exiting CourseFunnels CLI. Goodbye!${colors.reset}`);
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
