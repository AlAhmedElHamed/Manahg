/**
 * Manahg Unified Server
 * 
 * This is a single, comprehensive server implementation that combines all functionality
 * from previous server variants (server.js, server-consolidated.js, server-core.js, 
 * server-auth.js, server-dev.js, server-dev-template.js).
 * 
 * Features:
 * - Environment-specific configuration (production, development, testing)
 * - Comprehensive logging and error handling
 * - Dynamic route loading with error recovery
 * - Authentication endpoints and middleware
 * - Mock data for development
 * - Health check endpoint
 * - Graceful shutdown handling
 * 
 * Usage:
 * - For production: NODE_ENV=production node server-unified.js
 * - For development: NODE_ENV=development node server-unified.js
 * - For testing: NODE_ENV=test node server-unified.js
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const path = require('path');
const mongoose = require('mongoose');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Environment configuration
const NODE_ENV = process.env.NODE_ENV || 'development';
const isDev = NODE_ENV === 'development';
const isTest = NODE_ENV === 'test';
const isProd = NODE_ENV === 'production' && !isTest;

// Try to load optional dependencies
let morgan, winston, helmet, compression, rateLimit;
try {
  morgan = require('morgan');
} catch (err) {
  console.log('Morgan not installed, skipping request logging');
}

try {
  winston = require('winston');
} catch (err) {
  console.log('Winston not installed, using console for logging');
}

try {
  helmet = require('helmet');
} catch (err) {
  console.log('Helmet not installed, skipping security headers');
}

try {
  compression = require('compression');
} catch (err) {
  console.log('Compression not installed, skipping response compression');
}

try {
  rateLimit = require('express-rate-limit');
} catch (err) {
  console.log('Express-rate-limit not installed, skipping rate limiting');
}

// Configure logger
const logger = winston ? winston.createLogger({
  level: isDev ? 'debug' : 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'manahg-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
}) : console;

// Override console methods to use Winston if available
if (winston) {
  console.log = (...args) => logger.info(args.join(' '));
  console.info = (...args) => logger.info(args.join(' '));
  console.warn = (...args) => logger.warn(args.join(' '));
  console.error = (...args) => logger.error(args.join(' '));
  console.debug = (...args) => logger.debug(args.join(' '));
}

// Request ID middleware
app.use((req, res, next) => {
  req.id = uuidv4();
  next();
});

// Environment-specific middleware
if (isDev) {
  // Development-specific middleware
  if (morgan) {
    app.use(morgan('dev', {
      stream: {
        write: (message) => {
          logger.info(message.trim());
        }
      }
    }));
  }
  
  logger.info('Running in DEVELOPMENT mode');
} else if (isProd) {
  // Production-specific middleware
  if (helmet) app.use(helmet()); // Security headers
  if (compression) app.use(compression()); // Compress responses
  
  if (morgan) {
    app.use(morgan('combined', {
      stream: {
        write: (message) => {
          logger.info(message.trim());
        }
      },
      skip: (req, res) => res.statusCode < 400
    }));
  }
  
  logger.info('Running in PRODUCTION mode');
} else if (isTest) {
  // Test-specific configuration
  logger.info('Running in TEST mode');
}

// CORS middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting (if available)
if (rateLimit) {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes'
  });
  app.use('/api/', limiter);
}

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'manahg-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProd,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Performance monitoring middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (duration > 1000) { // Log requests that take more than 1 second
      logger.warn(`Slow request: ${req.method} ${req.originalUrl} took ${duration}ms`);
    }
  });
  next();
});

// MongoDB Connection
const connectMongoDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/manahg';
    // Updated Mongoose options - removed deprecated options
    await mongoose.connect(mongoURI);
    logger.info('MongoDB connected successfully');
  } catch (err) {
    logger.error(`MongoDB connection error: ${err.message}`);
    // Don't exit in development mode to allow working without MongoDB
    if (!isDev) {
      process.exit(1);
    }
  }
};

// Connect to database (except in test mode with --no-db flag)
if (!(isTest && process.argv.includes('--no-db'))) {
  connectMongoDB();
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok',
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
    requestId: req.id
  });
});

// Function to safely load routes
const safelyLoadRoutes = (routePath, mountPath) => {
  try {
    const router = require(routePath);
    app.use(mountPath, router);
    logger.info(`Loaded routes from ${routePath} at ${mountPath}`);
    return true;
  } catch (err) {
    logger.error(`Failed to load routes from ${routePath}: ${err.message}`);
    
    // In development mode, provide more details about the error
    if (isDev) {
      logger.debug(err.stack);
    }
    
    // Create a stub router for development mode
    if (isDev) {
      const stubRouter = createStubRouter(routePath);
      app.use(mountPath, stubRouter);
      logger.info(`Using stub implementation for ${routePath}`);
    }
    
    return false;
  }
};

// Helper function to create a stub router with mock data responses
const createStubRouter = (routeName, mockDataSamples = {}) => {
  const router = express.Router();
  
  // Extract the base name from the route path
  const baseName = path.basename(routeName, '.routes.js');
  
  // Default mock data based on route name
  const defaultMockData = {
    [`get${baseName.charAt(0).toUpperCase() + baseName.slice(1)}`]: {
      id: 'mock-id',
      name: `Mock ${baseName}`,
      createdAt: new Date().toISOString()
    },
    [`get${baseName.charAt(0).toUpperCase() + baseName.slice(1)}s`]: [
      {
        id: 'mock-id-1',
        name: `Mock ${baseName} 1`,
        createdAt: new Date().toISOString()
      },
      {
        id: 'mock-id-2',
        name: `Mock ${baseName} 2`,
        createdAt: new Date().toISOString()
      }
    ]
  };
  
  // Combine default mock data with provided samples
  const mockData = { ...defaultMockData, ...mockDataSamples };
  
  // Create GET endpoints
  router.get('/', (req, res) => {
    const pluralKey = `get${baseName.charAt(0).toUpperCase() + baseName.slice(1)}s`;
    res.json({ [baseName + 's']: mockData[pluralKey] || [] });
  });
  
  router.get('/:id', (req, res) => {
    const singularKey = `get${baseName.charAt(0).toUpperCase() + baseName.slice(1)}`;
    const mockItem = { ...mockData[singularKey] || {}, id: req.params.id };
    res.json({ [baseName]: mockItem });
  });
  
  // Create POST endpoint
  router.post('/', (req, res) => {
    const newItem = {
      id: `mock-${Date.now()}`,
      ...req.body,
      createdAt: new Date().toISOString()
    };
    res.status(201).json({ [baseName]: newItem });
  });
  
  // Create PUT endpoint
  router.put('/:id', (req, res) => {
    const updatedItem = {
      id: req.params.id,
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    res.json({ [baseName]: updatedItem });
  });
  
  // Create DELETE endpoint
  router.delete('/:id', (req, res) => {
    res.json({ success: true, message: `${baseName} deleted successfully` });
  });
  
  return router;
};

// Load all routes dynamically
const routesDir = path.join(__dirname, 'routes');
if (fs.existsSync(routesDir)) {
  fs.readdirSync(routesDir).forEach(file => {
    if (file.endsWith('.routes.js') || file.endsWith('.route.js')) {
      const routePath = `./routes/${file}`;
      const routeName = file.replace(/\.routes\.js$|\.route\.js$/i, '');
      const mountPath = `/api/${routeName.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`;
      safelyLoadRoutes(routePath, mountPath);
    }
  });
} else {
  logger.warn(`Routes directory not found: ${routesDir}`);
}

// Load specific core routes
const coreRoutes = [
  { path: './routes/auth.routes', mount: '/api/auth' },
  { path: './routes/courses.routes', mount: '/api/courses' },
  { path: './routes/users.routes', mount: '/api/users' },
  { path: './routes/schools.routes', mount: '/api/schools' },
  // New explicit route registrations for previously missing endpoints
  { path: './routes/assignments.routes', mount: '/api/assignments' },
  { path: './routes/quizzes.routes', mount: '/api/quizzes' },
  { path: './routes/settings.routes', mount: '/api/settings' },
  { path: './routes/profile.routes', mount: '/api/profile' },
  { path: './routes/notification.routes', mount: '/api/notifications' },
  { path: './routes/reports.routes', mount: '/api/reports' },
  { path: './routes/search.routes', mount: '/api/search' },
  { path: './routes/instructors.routes', mount: '/api/instructors' },
  { path: './routes/categories.routes', mount: '/api/categories' },
  { path: './routes/billing.routes', mount: '/api/billing' },
  { path: './routes/batchCertificate.routes', mount: '/api/batch-certificate' },
  { path: './routes/certificateVerification.routes', mount: '/api/certificate-verification' },
  { path: './routes/content-dripping.routes', mount: '/api/content-dripping' },
  
  // Instructor dashboard and related routes
  { path: './routes/instructorDashboard.routes', mount: '/api/instructor/dashboard' },
  { path: './routes/instructorAnalytics.routes', mount: '/api/instructor/analytics' },
  { path: './routes/instructorAssessmentTools.routes', mount: '/api/instructor/assessments' },
  { path: './routes/instructorCommunicationTools.routes', mount: '/api/instructor/communication' },
  { path: './routes/instructorCourseManagement.routes', mount: '/api/instructor/courses' },
  { path: './routes/instructorStudentManagement.routes', mount: '/api/instructor/students' },
  { path: './routes/instructorMarketing.routes', mount: '/api/instructor/marketing' }
];

coreRoutes.forEach(route => {
  if (!safelyLoadRoutes(route.path, route.mount)) {
    logger.warn(`Failed to load core route: ${route.path}`);
  }
});

// Mock API endpoints for development mode
if (isDev) {
  // Affiliate endpoints
  app.get('/api/affiliate/stats', (req, res) => {
    res.json({
      availableBalance: 250.75,
      pendingCommissions: 125.50,
      totalEarnings: 876.25,
      referrals: [
        { id: 'ref123', date: '2025-05-01', amount: 45.00, status: 'Approved' },
        { id: 'ref124', date: '2025-05-03', amount: 65.25, status: 'Approved' },
        { id: 'ref125', date: '2025-05-07', amount: 30.50, status: 'Pending' }
      ]
    });
  });

  app.get('/api/affiliate/payments', (req, res) => {
    res.json({
      payments: [
        { id: 'pay123', date: '2025-04-01', amount: 250.00, method: 'PayPal', status: 'Completed' },
        { id: 'pay124', date: '2025-03-01', amount: 175.50, method: 'Bank Transfer', status: 'Completed' }
      ],
      paymentMethods: [
        { id: 'pm1', type: 'paypal', email: 'user@example.com', isDefault: true },
        { id: 'pm2', type: 'bank', accountName: 'John Doe', accountNumber: '****1234', bankName: 'Example Bank', isDefault: false }
      ]
    });
  });

  // Add more mock endpoints as needed for development
}

// Serve static assets in production
if (isProd) {
  const clientBuildPath = path.join(__dirname, '../frontend/build');
  if (fs.existsSync(clientBuildPath)) {
    app.use(express.static(clientBuildPath));
    
    // Serve index.html for any unknown paths (for SPA routing)
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api/')) {
        res.sendFile(path.join(clientBuildPath, 'index.html'));
      } else {
        res.status(404).json({ error: 'API endpoint not found' });
      }
    });
  } else {
    logger.warn(`Frontend build directory not found: ${clientBuildPath}`);
  }
}

// Error handling middleware
app.use((err, req, res, next) => {
  const errorId = uuidv4();
  logger.error(`Error ID: ${errorId}, Message: ${err.message}`, { 
    errorId,
    stack: err.stack,
    requestId: req.id,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip
  });
  
  res.status(err.status || 500).json({
    error: {
      message: isDev ? err.message : 'Internal Server Error',
      errorId: errorId
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Resource not found' });
});

// Start the server
const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} in ${NODE_ENV} mode`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received. Shutting down gracefully...');
  server.close(() => {
    logger.info('HTTP server closed');
    mongoose.connection.close(false, () => {
      logger.info('MongoDB connection closed');
      process.exit(0);
    });
  });
});

module.exports = app; // Export for testing
