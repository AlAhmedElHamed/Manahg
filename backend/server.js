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

// Mount affiliate routes
try {
  const affiliateRoutes = require('./routes/affiliate.routes');
  app.use('/api/affiliate', affiliateRoutes);
  logger.info('Affiliate routes manually mounted at /api/affiliate');
} catch (error) {
  logger.error(`Error manually mounting affiliate routes: ${error.message}`);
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

// Explicitly register SaaS dashboard routes with correct mount paths
// This ensures these routes are available regardless of naming conventions
try {
  logger.info('Loading SaaS dashboard routes with stub implementation if needed...');
  
  // Helper function to create a stub router with mock data responses
  function createStubRouter(routeName, mockDataSamples = {}) {
    const router = express.Router();
    
    // GET collection endpoint (list all)
    router.get('/', (req, res) => {
      logger.info(`Stub ${routeName} - GET / called`);
      res.json({ 
        success: true, 
        message: `Stub implementation for ${routeName}`, 
        data: mockDataSamples.list || [], 
        meta: { total: 0, page: 1, limit: 10 } 
      });
    });
    
    // POST create endpoint
    router.post('/', (req, res) => {
      logger.info(`Stub ${routeName} - POST / called with body: ${JSON.stringify(req.body)}`);
      const mockItem = { ...mockDataSamples.single, id: Date.now().toString(36), ...req.body };
      res.status(201).json({ 
        success: true, 
        message: `Stub implementation for ${routeName} - created`, 
        data: mockItem 
      });
    });
    
    // GET single item endpoint
    router.get('/:id', (req, res) => {
      logger.info(`Stub ${routeName} - GET /:id called with id: ${req.params.id}`);
      const mockItem = { ...mockDataSamples.single, id: req.params.id };
      res.json({ 
        success: true, 
        message: `Stub implementation for ${routeName} - single item`, 
        data: mockItem 
      });
    });
    
    // PUT update endpoint
    router.put('/:id', (req, res) => {
      logger.info(`Stub ${routeName} - PUT /:id called with id: ${req.params.id}, body: ${JSON.stringify(req.body)}`);
      const mockItem = { ...mockDataSamples.single, id: req.params.id, ...req.body };
      res.json({ 
        success: true, 
        message: `Stub implementation for ${routeName} - updated`, 
        data: mockItem 
      });
    });
    
    // DELETE endpoint
    router.delete('/:id', (req, res) => {
      logger.info(`Stub ${routeName} - DELETE /:id called with id: ${req.params.id}`);
      res.json({ 
        success: true, 
        message: `Stub implementation for ${routeName} - deleted`, 
        data: { id: req.params.id } 
      });
    });
    
    // Support custom routes based on mockDataSamples.routes
    if (mockDataSamples.routes) {
      mockDataSamples.routes.forEach(route => {
        const { path, method = 'get', response } = route;
        router[method.toLowerCase()](path, (req, res) => {
          logger.info(`Stub ${routeName} - ${method.toUpperCase()} ${path} called`);
          res.json(response || { 
            success: true, 
            message: `Stub implementation for ${routeName} - custom route ${method} ${path}` 
          });
        });
      });
    }
    
    return router;
  }
  
  // Course Reports
  try {
    const courseReportRoutes = require('./routes/courseReport.routes');
    app.use('/api/course-reports', courseReportRoutes);
    logger.info('Successfully mounted actual course reports routes at /api/course-reports');
  } catch (err) {
    logger.info(`Using stub implementation for course reports: ${err.message}`);
    const mockData = {
      single: { 
        id: '1', 
        courseId: 'course123', 
        title: 'Monthly Course Report', 
        metrics: { views: 1200, completions: 85, avgProgress: 68 }, 
        createdAt: new Date().toISOString() 
      },
      list: Array(5).fill().map((_, i) => ({
        id: `${i+1}`,
        courseId: `course${i+100}`,
        title: `Report ${i+1}`,
        metrics: { views: 1000 + i*100, completions: 75 + i*5, avgProgress: 65 + i*3 },
        createdAt: new Date().toISOString()
      })),
      routes: [
        { path: '/generate', method: 'post', response: { success: true, reportId: 'gen123', status: 'processing' } },
        { path: '/summary', method: 'get', response: { success: true, data: { totalCourses: 15, avgCompletion: 78 } } }
      ]
    };
    app.use('/api/course-reports', createStubRouter('Course Reports', mockData));
    logger.info('Successfully mounted stub course reports routes at /api/course-reports');
  }
  
  // Tenant Management
  try {
    const tenantRoutes = require('./routes/tenant.routes');
    app.use('/api/tenants', tenantRoutes);
    logger.info('Successfully mounted actual tenant routes at /api/tenants');
  } catch (err) {
    logger.info(`Using stub implementation for tenant management: ${err.message}`);
    const mockData = {
      single: { 
        id: '1', 
        name: 'Acme Corporation', 
        domain: 'acme.coursefunnels.com', 
        status: 'active', 
        subscription: { plan: 'enterprise', expires: '2026-01-01' } 
      },
      list: Array(3).fill().map((_, i) => ({
        id: `${i+1}`,
        name: `Organization ${i+1}`,
        domain: `org${i+1}.coursefunnels.com`,
        status: i === 0 ? 'active' : i === 1 ? 'pending' : 'suspended',
        subscription: { plan: i === 0 ? 'enterprise' : 'professional', expires: '2026-01-01' }
      })),
      routes: [
        { path: '/form-data', method: 'get', response: { success: true, data: { plans: ['basic', 'professional', 'enterprise'] } } },
        { path: '/check-domain/:domain', method: 'get', response: { success: true, available: true } }
      ]
    };
    app.use('/api/tenants', createStubRouter('Tenant Management', mockData));
    logger.info('Successfully mounted stub tenant routes at /api/tenants');
  }
  
  // Help Documents
  try {
    const helpRoutes = require('./routes/helpDocument.routes');
    app.use('/api/help', helpRoutes);
    logger.info('Successfully mounted actual help document routes at /api/help');
  } catch (err) {
    logger.info(`Using stub implementation for help documents: ${err.message}`);
    const mockData = {
      single: { 
        id: '1', 
        title: 'Getting Started Guide', 
        content: 'This is a comprehensive guide to help you get started with our platform.',
        category: 'onboarding',
        tags: ['beginner', 'setup'],
        helpful: 42,
        notHelpful: 3 
      },
      list: Array(5).fill().map((_, i) => ({
        id: `${i+1}`,
        title: `Help Document ${i+1}`,
        content: `Content for help document ${i+1}`,
        category: i % 2 === 0 ? 'onboarding' : 'advanced',
        tags: ['tag1', 'tag2'],
        helpful: 10 + i*5,
        notHelpful: i
      })),
      routes: [
        { path: '/search', method: 'get', response: { success: true, results: [{id: '1', title: 'Search Result 1'}, {id: '2', title: 'Search Result 2'}] } },
        { path: '/categories', method: 'get', response: { success: true, categories: ['onboarding', 'advanced', 'troubleshooting'] } },
        { path: '/:id/helpful', method: 'post', response: { success: true, message: 'Feedback recorded', helpful: 43 } },
        { path: '/:id/not-helpful', method: 'post', response: { success: true, message: 'Feedback recorded', notHelpful: 4 } },
        { path: '/featured', method: 'get', response: { success: true, documents: [{id: '1', title: 'Featured Doc 1'}, {id: '2', title: 'Featured Doc 2'}] } },
        { path: '/popular', method: 'get', response: { success: true, documents: [{id: '1', title: 'Popular Doc 1'}, {id: '2', title: 'Popular Doc 2'}] } }
      ]
    };
    app.use('/api/help', createStubRouter('Help Documents', mockData));
    logger.info('Successfully mounted stub help document routes at /api/help');
  }
  
  // Financial Insights
  try {
    const financialInsightsRoutes = require('./routes/financialInsights.routes');
    app.use('/api/insights/financial', financialInsightsRoutes);
    logger.info('Successfully mounted actual financial insights routes at /api/insights/financial');
  } catch (err) {
    logger.info(`Using stub implementation for financial insights: ${err.message}`);
    const mockData = {
      routes: [
        { path: '/overview', method: 'get', response: { success: true, data: { revenue: 125000, expenses: 78000, profit: 47000, growth: 23 } } },
        { path: '/revenue', method: 'get', response: { success: true, data: { total: 125000, breakdown: { courses: 85000, memberships: 32000, other: 8000 } } } },
        { path: '/expenses', method: 'get', response: { success: true, data: { total: 78000, breakdown: { operations: 45000, marketing: 25000, other: 8000 } } } },
        { path: '/metrics', method: 'get', response: { success: true, data: { cac: 28, ltv: 450, roi: 345 } } }
      ]
    };
    app.use('/api/insights/financial', createStubRouter('Financial Insights', mockData));
    logger.info('Successfully mounted stub financial insights routes at /api/insights/financial');
  }
  
  // Student Engagement
  try {
    const studentEngagementRoutes = require('./routes/studentEngagement.routes');
    app.use('/api/insights/student-engagement', studentEngagementRoutes);
    logger.info('Successfully mounted actual student engagement routes at /api/insights/student-engagement');
  } catch (err) {
    logger.info(`Using stub implementation for student engagement: ${err.message}`);
    
    // Try alternative file name
    try {
      const engagementRoutes = require('./routes/engagement.routes');
      app.use('/api/insights/student-engagement', engagementRoutes);
      logger.info('Successfully mounted alternative student engagement routes at /api/insights/student-engagement');
    } catch (innerErr) {
      logger.info(`Using stub implementation for student engagement (alternative also failed): ${innerErr.message}`);
      const mockData = {
        routes: [
          { path: '/overview', method: 'get', response: { success: true, data: { activeStudents: 1245, avgTimeSpent: 45, completionRate: 68 } } },
          { path: '/content', method: 'get', response: { success: true, data: { mostViewed: ['Lesson 1', 'Lesson 7', 'Lesson 3'], leastViewed: ['Lesson 12', 'Lesson 9'] } } },
          { path: '/activity', method: 'get', response: { success: true, data: { daily: [45, 67, 78, 54, 89, 90, 76], weekly: [234, 345, 456, 432] } } },
          { path: '/segments', method: 'get', response: { success: true, data: { segments: ['Highly Engaged', 'Moderately Engaged', 'At Risk', 'Inactive'] } } }
        ]
      };
      app.use('/api/insights/student-engagement', createStubRouter('Student Engagement', mockData));
      logger.info('Successfully mounted stub student engagement routes at /api/insights/student-engagement');
    }
  }
  
  // Sales Insights
  try {
    const salesInsightsRoutes = require('./routes/salesInsights.routes');
    app.use('/api/insights/sales', salesInsightsRoutes);
    logger.info('Successfully mounted actual sales insights routes at /api/insights/sales');
  } catch (err) {
    logger.info(`Using stub implementation for sales insights: ${err.message}`);
    const mockData = {
      routes: [
        { path: '/overview', method: 'get', response: { success: true, data: { totalSales: 458, revenue: 125000, conversionRate: 3.5 } } },
        { path: '/trends', method: 'get', response: { success: true, data: { monthly: [12000, 15000, 18000, 14500, 19000, 22000], products: { 'Course A': 45000, 'Course B': 28000, 'Course C': 35000 } } } }
      ]
    };
    app.use('/api/insights/sales', createStubRouter('Sales Insights', mockData));
    logger.info('Successfully mounted stub sales insights routes at /api/insights/sales');
  }
  
  // Revenue Insights
  try {
    const revenueInsightsRoutes = require('./routes/revenueInsights.routes');
    app.use('/api/insights/revenue', revenueInsightsRoutes);
    logger.info('Successfully mounted actual revenue insights routes at /api/insights/revenue');
  } catch (err) {
    logger.info(`Using stub implementation for revenue insights: ${err.message}`);
    const mockData = {
      routes: [
        { path: '/overview', method: 'get', response: { success: true, data: { monthly: 42000, annual: 450000, growth: 18 } } },
        { path: '/recurring', method: 'get', response: { success: true, data: { mrr: 35000, arr: 420000, churn: 2.3 } } }
      ]
    };
    app.use('/api/insights/revenue', createStubRouter('Revenue Insights', mockData));
    logger.info('Successfully mounted stub revenue insights routes at /api/insights/revenue');
  }
  
  logger.info('Finished loading SaaS dashboard routes with stubs where needed');
} catch (error) {
  logger.error(`Error loading SaaS dashboard routes explicitly: ${error.message}`);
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

// Start server
// More explicit binding to ensure we're listening on localhost

// Add detailed error handling for server startup
const server = app.listen(PORT, 'localhost', () => {
  logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  logger.info(`Server address: ${JSON.stringify(server.address())}`);
  logger.info(`Try accessing http://localhost:${PORT}/api/health`);
});

// Error handling for the server
server.on('error', (err) => {
  logger.error(`Server error: ${err.message}`, { error: err });
  if (err.code === 'EADDRINUSE') {
    logger.error(`Port ${PORT} is already in use. Another server instance may be running.`);
  }
});

// Handle process termination gracefully
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

// For testing purposes
module.exports = { app, server };
