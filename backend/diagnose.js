// Comprehensive diagnostic script to catch all server errors
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Array to collect all errors
const allErrors = [];
const duplicateIndexWarnings = [];
const missingModulesMap = new Map();

// Function to catch and log errors
function logError(phase, error) {
  console.error(`\n----- ERROR IN ${phase} -----`);
  console.error(error);
  allErrors.push({
    phase,
    message: error.message,
    stack: error.stack,
    code: error.code
  });
  
  // Track missing modules
  if (error.code === 'MODULE_NOT_FOUND') {
    const match = error.message.match(/Cannot find module '([^']+)'/);
    if (match) {
      const module = match[1];
      if (!module.startsWith('.')) {
        // This is an npm package
        missingModulesMap.set(module, (missingModulesMap.get(module) || 0) + 1);
      }
    }
  }
}

// Override console.warn to catch duplicate index warnings
const originalWarn = console.warn;
console.warn = function(msg) {
  if (typeof msg === 'string' && msg.includes('Duplicate schema index')) {
    const match = msg.match(/Duplicate schema index on ({[^}]+})/);
    if (match) {
      duplicateIndexWarnings.push(match[1]);
    }
  }
  originalWarn.apply(console, arguments);
};

// Check MongoDB connection
async function checkMongoConnection() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    logError('MONGODB_CONNECTION', error);
  }
}

// Check all model files
function checkModels() {
  const modelsDir = path.join(__dirname, 'models');
  try {
    const files = fs.readdirSync(modelsDir);
    
    for (const file of files) {
      if (file.endsWith('.js')) {
        try {
          require(path.join(modelsDir, file));
          console.log(`Successfully loaded model: ${file}`);
        } catch (error) {
          logError(`MODEL_LOAD_${file}`, error);
        }
      }
    }
  } catch (error) {
    logError('MODELS_DIR', error);
  }
}

// Check all middleware
function checkMiddleware() {
  const middlewareDir = path.join(__dirname, 'middleware');
  try {
    const files = fs.readdirSync(middlewareDir);
    
    for (const file of files) {
      if (file.endsWith('.js')) {
        try {
          require(path.join(middlewareDir, file));
          console.log(`Successfully loaded middleware: ${file}`);
        } catch (error) {
          logError(`MIDDLEWARE_LOAD_${file}`, error);
        }
      }
    }
  } catch (error) {
    logError('MIDDLEWARE_DIR', error);
  }
}

// Check all routes
function checkRoutes() {
  const routesDir = path.join(__dirname, 'routes');
  try {
    const files = fs.readdirSync(routesDir);
    
    for (const file of files) {
      if (file.endsWith('.js')) {
        try {
          require(path.join(routesDir, file));
          console.log(`Successfully loaded route: ${file}`);
        } catch (error) {
          logError(`ROUTE_LOAD_${file}`, error);
        }
      }
    }
  } catch (error) {
    logError('ROUTES_DIR', error);
  }
}

// Check all controllers
function checkControllers() {
  const controllersDir = path.join(__dirname, 'controllers');
  try {
    const files = fs.readdirSync(controllersDir);
    
    for (const file of files) {
      if (file.endsWith('.js')) {
        try {
          require(path.join(controllersDir, file));
          console.log(`Successfully loaded controller: ${file}`);
        } catch (error) {
          logError(`CONTROLLER_LOAD_${file}`, error);
        }
      }
    }
  } catch (error) {
    logError('CONTROLLERS_DIR', error);
  }
}

// Check server startup
async function checkServerStartup() {
  try {
    // Don't actually start the server, just load the file
    require('./server');
    console.log('Server loaded successfully');
  } catch (error) {
    logError('SERVER_STARTUP', error);
  }
}

// Run all checks and generate report
async function runDiagnostics() {
  try {
    // Load environment variables if .env exists
    try {
      require('dotenv').config();
      console.log('Environment variables loaded');
    } catch (error) {
      logError('ENV_LOADING', error);
    }
    
    console.log('\n===== STARTING DIAGNOSTICS =====\n');
    
    await checkMongoConnection();
    checkModels();
    checkMiddleware();
    checkControllers();
    checkRoutes();
    await checkServerStartup();
    
    console.log('\n===== DIAGNOSTICS COMPLETE =====\n');
    
    // Print summary
    console.log(`\n===== ERROR SUMMARY (${allErrors.length} errors) =====\n`);
    if (allErrors.length === 0) {
      console.log('No errors detected!');
    } else {
      allErrors.forEach((error, index) => {
        console.log(`${index + 1}. [${error.phase}]: ${error.message}`);
      });
    }
    
    // Print duplicate index warnings
    console.log(`\n===== DUPLICATE INDEX WARNINGS (${duplicateIndexWarnings.length}) =====\n`);
    if (duplicateIndexWarnings.length > 0) {
      duplicateIndexWarnings.forEach((warning, index) => {
        console.log(`${index + 1}. Duplicate index on ${warning}`);
      });
    }
    
    // Print missing npm modules
    console.log('\n===== MISSING NPM MODULES =====\n');
    if (missingModulesMap.size === 0) {
      console.log('No missing npm modules detected!');
    } else {
      console.log('Run the following command to install all missing modules:');
      const modules = Array.from(missingModulesMap.keys()).join(' ');
      console.log(`npm install ${modules} --save`);
    }
    
  } catch (error) {
    console.error('\n===== DIAGNOSTIC SCRIPT ERROR =====\n');
    console.error(error);
  } finally {
    // Close MongoDB connection
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('\nMongoDB connection closed');
    }
  }
}

// Run diagnostics
runDiagnostics();
