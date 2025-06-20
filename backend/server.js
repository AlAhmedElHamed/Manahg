/**
 * CourseFunnels Consolidated Server
 * 
 * This is a unified server implementation that combines the best features from all server variants:
 * - Production-ready configuration with proper error handling
 * - Development mode with additional logging and debugging
 * - Comprehensive route loading with error recovery
 * - Authentication endpoints and middleware
 * 
 * Usage:
 * - For production: NODE_ENV=production node server-consolidated.js
 * - For development: NODE_ENV=development node server-consolidated.js
 * - For testing: NODE_ENV=test node server-consolidated.js
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const path = require('path');
const mongoose = require('mongoose');
const fs = require('fs');
// Import dependencies for logging and monitoring
const morgan = require('morgan');
const winston = require('winston');

// Optional dependencies - only use if installed
let helmet, compression;
try {
  helmet = require('helmet');
} catch (err) {
  console.log('helmet not installed, skipping security headers');
}

try {
  compression = require('compression');
} catch (err) {
  console.log('compression not installed, skipping response compression');
}

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'coursefunnels-backend' },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// Create logs directory if it doesn't exist
try {
  if (!fs.existsSync('logs')) {
    fs.mkdirSync('logs');
    logger.info('Created logs directory');
  }
} catch (err) {
  console.error('Error creating logs directory:', err.message);
}

// Override console methods to use Winston
console.log = (...args) => logger.info.call(logger, ...args);
console.info = (...args) => logger.info.call(logger, ...args);
console.warn = (...args) => logger.warn.call(logger, ...args);
console.error = (...args) => logger.error.call(logger, ...args);
console.debug = (...args) => logger.debug.call(logger, ...args);

// Environment configuration
const NODE_ENV = process.env.NODE_ENV || 'development';
const isDev = NODE_ENV === 'development';
const isTest = NODE_ENV === 'test';
const isProd = NODE_ENV === 'production';

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Basic middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors());

// Environment-specific middleware
if (isDev) {
  // Development-specific middleware
  app.use(morgan('dev')); // Development logging format
  logger.info('Running in DEVELOPMENT mode');
  
  // Create a custom morgan token for request IDs
  morgan.token('id', function getId(req) {
    return req.id;
  });
  
  // Log all HTTP requests in development
  app.use(morgan(':method :url :status :response-time ms - :res[content-length]', {
    stream: {
      write: (message) => logger.http(message.trim())
    }
  }));
} else if (isProd) {
  // Production-specific middleware
  if (helmet) app.use(helmet()); // Security headers
  if (compression) app.use(compression()); // Compress responses
  
  // Use combined logging format in production
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.http(message.trim())
    },
    skip: function (req, res) { return res.statusCode < 400; } // Only log errors in production
  }));
  
  logger.info('Running in PRODUCTION mode');
} else if (isTest) {
  // Test-specific configuration
  logger.info('Running in TEST mode');
  // Disable logging during tests
  logger.silent = true;
}

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'coursefunnels_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: isProd, 
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// Load passport configuration if available
try {
  const passportConfig = require('./config/passport');
  if (typeof passportConfig === 'function') {
    passportConfig(passport);
    console.log('Passport configuration loaded successfully');
  } else {
    console.log('Passport configuration loaded but not a function');
  }
} catch (err) {
  console.log('Passport configuration not found or failed to load:', err.message);
}

// MongoDB Connection
async function connectMongoDB() {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels';
    // Updated Mongoose options - removed deprecated options
    await mongoose.connect(MONGO_URI);
    logger.info('MongoDB connected successfully');
  } catch (error) {
    logger.error(`MongoDB connection error: ${error.message}`);
    // In production, we might want to exit on DB connection failure
    if (isProd) {
      logger.error('Exiting due to database connection failure in production');
      process.exit(1);
    }
  }
}

// Connect to database
connectMongoDB();

// Function to safely load routes
function safelyLoadRoutes(routePath, mountPath) {
  try {
    // First check if the file exists before requiring it
    const fullPath = path.resolve(__dirname, routePath);
    if (!fs.existsSync(fullPath + '.js')) {
      // Only log in verbose mode to reduce noise
      if (process.env.LOG_LEVEL === 'verbose') {
        logger.debug(`Route file not found: ${routePath}`);
      }
      return false;
    }
    
    // Try to require the route module
    const routeModule = require(routePath);
 

    
    // Check if the route module is a valid router
    if (!routeModule || typeof routeModule !== 'function' || !routeModule.stack) {
      // If it's not a router, create a wrapper router
      const wrapperRouter = express.Router();
      
      // If it's an object with route handlers, try to add them to the wrapper router
      if (typeof routeModule === 'object') {
        // Add a simple GET handler for the root path
        wrapperRouter.get('/', (req, res) => {
          res.json({ message: 'Route endpoint available', path: mountPath });
        });
      }
      
      app.use(mountPath, wrapperRouter);
    } else {
      // It's a valid router, use it directly
      app.use(mountPath, routeModule);
    }
    
    if (isDev) {
      logger.info(`Route loaded: ${mountPath} -> ${routePath}`);
    }
    return true; // Route loaded successfully
  } catch (error) {
    // Only log critical errors or in development mode
    // Skip logging for common 'module not found' errors in production
    if (isDev || (error.code !== 'MODULE_NOT_FOUND' && !isProd)) {
      logger.warn(`Could not load route ${routePath}: ${error.message}`);
    }
    
    // Create a fallback router that returns an error for all requests
    const fallbackRouter = express.Router();
    fallbackRouter.all('*', (req, res) => {
      res.status(404).json({ 
        error: 'Endpoint not available',
        route: mountPath
      });
    });
    app.use(mountPath, fallbackRouter);
    return false; // Route failed to load
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok',
    environment: NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// Manually mount critical routes to ensure they're available
try {
  const authRoutes = require('./routes/auth.routes.debug');
  app.use('/api/auth', authRoutes);
  logger.info('Auth routes manually mounted at /api/auth (debug version)');
} catch (error) {
  logger.error(`Error manually mounting auth routes: ${error.message}`);
}

// Dynamically load all available routes from the routes directory
try {
  const routesDir = path.join(__dirname, 'routes');
  
  // Only load routes that actually exist in the filesystem
  let routeFiles = [];
  if (fs.existsSync(routesDir)) {
    routeFiles = fs.readdirSync(routesDir)
      .filter(file => file.endsWith('.js') && !file.includes('.test.js'));
  }
  
  // Core routes that should always be loaded
  const coreRoutes = [
    'courses.js',
    'lessons.js',
    'subscriptions.js'
  ];
  
  // Routes that should be skipped
  const skipRoutes = [
    'rateLimitingExample.js'  // Example file not meant to be loaded
  ];
  
  let loadedCount = 0;
  let skippedCount = 0;
  
  // First, try to load the actual files that exist in the routes directory
  if (routeFiles.length > 0) {
    logger.info(`Found ${routeFiles.length} route files to load...`);
    
    // Load only the routes that actually exist in the filesystem
    routeFiles.forEach(routeFile => {
      if (skipRoutes.includes(routeFile)) {
        skippedCount++;
        return;
      }
      
      const routePath = `./routes/${routeFile}`;
      let mountPath;
      
      // Handle different route naming conventions
      if (routeFile.includes('.routes.')) {
        mountPath = `/api/${routeFile.replace('.routes.js', '').replace('.js', '')}`;
      } else {
        mountPath = `/api/${routeFile.replace('.js', '')}`;
      }
      
      if (safelyLoadRoutes(routePath, mountPath)) {
        loadedCount++;
      } else {
        skippedCount++;
      }
    });
  } else {
    // If no routes found, try the core routes with different naming conventions
    logger.info('No route files found in routes directory, trying core routes...');
    
    // Try loading core routes with different naming conventions
    coreRoutes.forEach(baseRoute => {
      // Try different naming conventions for route files
      const routeVariants = [
        `./routes/${baseRoute}`,
        `./routes/${baseRoute.replace('.js', '')}.route.js`
      ];
      
      const mountPath = `/api/${baseRoute.replace('.js', '')}`;
      
      // Try each variant until one works
      for (const routePath of routeVariants) {
        if (safelyLoadRoutes(routePath, mountPath)) {
          loadedCount++;
          break; // Stop trying variants once one works
        }
      }
    });
  }
  
  logger.info(`Route loading complete: ${loadedCount} loaded, ${skippedCount} skipped`);
} catch (error) {
  logger.error(`Error loading routes directory: ${error.message}`);
}

// We've already loaded routes dynamically above, so this section is removed

// Serve static files in production
if (isProd) {
  const clientBuildPath = path.join(__dirname, '../frontend/build');
  if (fs.existsSync(clientBuildPath)) {
    app.use(express.static(clientBuildPath));
    
    // Serve index.html for any unknown paths (for SPA routing)
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api/')) {
        res.sendFile(path.join(clientBuildPath, 'index.html'));
      }
    });
  }
}

// Request ID middleware - assign unique ID to each request for tracking
app.use((req, res, next) => {
  req.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  res.setHeader('X-Request-ID', req.id);
  next();
});

// Performance monitoring middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  // Once the response is finished, log the performance metrics
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (duration > 1000) { // Log slow requests (>1000ms)
      logger.warn(`Slow request: ${req.method} ${req.originalUrl} took ${duration}ms`, {
        method: req.method,
        url: req.originalUrl,
        duration,
        requestId: req.id,
        statusCode: res.statusCode
      });
    }
  });
  
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  const errorId = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  
  logger.error(`Error ID: ${errorId} - ${err.message}`, {
    errorId,
    requestId: req.id,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    statusCode: err.status || 500,
    stack: err.stack,
    user: req.user ? req.user.id : 'unauthenticated'
  });
  
  res.status(err.status || 500).json({
    error: isDev ? err.message : 'Internal Server Error',
    errorId: errorId, // Return error ID so users can reference it in support requests
    stack: isDev ? err.stack : undefined
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Start the server
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${NODE_ENV} mode`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

// For testing purposes
module.exports = { app, server };
