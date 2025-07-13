/**
 * CourseFunnels Core Server Implementation
 * 
 * This file contains the core server implementation with enhanced error handling
 * and all routes properly loaded. It was created as an improved version of server.js
 * with better stability and error recovery.
 * 
 * This file is used by server.js and is not meant to be run directly.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const path = require('path');
const mongoose = require('mongoose');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// Enable CORS with simple configuration
app.use(cors());

// Add specific CORS headers for all responses
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS preflight request');
    return res.status(204).end();
  }
  
  next();
});

// Regular middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'your_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Load passport configuration with error handling
try {
  require('./config/passport');
  console.log('Passport configuration loaded successfully');
} catch (error) {
  console.error('Error loading passport configuration:', error.message);
}

// MongoDB Connection
const connectMongoDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels';
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Connect to database
connectMongoDB();

// Define routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to CourseFunnels API' });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  console.log('Test endpoint accessed');
  res.json({ message: 'Backend API is working!' });
});

// Function to safely load routes
const safelyLoadRoutes = (routePath, mountPath) => {
  try {
    const router = require(routePath);
    app.use(mountPath, router);
    console.log(`Routes loaded successfully: ${mountPath}`);
    return true;
  } catch (error) {
    console.error(`Error loading routes ${mountPath}:`, error.message);
    return false;
  }
};

// Core API Routes
safelyLoadRoutes('./routes/auth.routes', '/api/auth');
safelyLoadRoutes('./routes/courses.routes', '/api/courses');

// Content Management Routes
safelyLoadRoutes('./routes/landing-pages.routes', '/api/landing-pages');
safelyLoadRoutes('./routes/funnels.routes', '/api/funnels');
safelyLoadRoutes('./routes/content-dripping.routes', '/api/content-dripping');
safelyLoadRoutes('./routes/offline-content.routes', '/api/offline-content');
safelyLoadRoutes('./routes/content-import-export.routes', '/api/content-import-export');
safelyLoadRoutes('./routes/content-version.routes', '/api/content-versions');

// E-commerce Routes
safelyLoadRoutes('./routes/subscription-tiers', '/api/subscription-tiers');
safelyLoadRoutes('./routes/subscription.routes', '/api/subscriptions');
safelyLoadRoutes('./routes/coupon.routes', '/api/coupons');
safelyLoadRoutes('./routes/payment.routes', '/api/payment');
safelyLoadRoutes('./routes/billing.routes', '/api/billing');
safelyLoadRoutes('./routes/bundle.routes', '/api/bundles');
safelyLoadRoutes('./routes/offer.routes', '/api/offers');
safelyLoadRoutes('./routes/order.routes', '/api/orders');

// Social Learning Routes
safelyLoadRoutes('./routes/studyGroup.routes', '/api/study-groups');
safelyLoadRoutes('./routes/liveStudySession.routes', '/api/live-sessions');
safelyLoadRoutes('./routes/discussion.routes', '/api');
safelyLoadRoutes('./routes/forum.routes', '/api/forum');
safelyLoadRoutes('./routes/message.routes', '/api/messages');

// Assessment Routes
safelyLoadRoutes('./routes/questionBank.routes', '/api/question-banks');
safelyLoadRoutes('./routes/quizPreview.routes', '/api');
safelyLoadRoutes('./routes/quizAttempt.routes', '/api');
safelyLoadRoutes('./routes/proctoring.routes', '/api');
safelyLoadRoutes('./routes/aiEssayGrading.routes', '/api');

// Gamification Routes
safelyLoadRoutes('./routes/gamification.routes', '/api/gamification');
safelyLoadRoutes('./routes/achievement.routes', '/api/achievements');
safelyLoadRoutes('./routes/userLevel.routes', '/api/levels');

// Certificate Routes
safelyLoadRoutes('./routes/certificateVerification.routes', '/api');
safelyLoadRoutes('./routes/certificateMarketplace.routes', '/api');
safelyLoadRoutes('./routes/batchCertificate.routes', '/api');

// Analytics Routes
safelyLoadRoutes('./routes/analytics.routes', '/api/analytics');
safelyLoadRoutes('./routes/auditLog.routes', '/api/audit-logs');
safelyLoadRoutes('./routes/audit.routes', '/api/audit');

// AI Features Routes
safelyLoadRoutes('./routes/aiContent.routes', '/api/ai');
safelyLoadRoutes('./routes/feedbackTemplate.routes', '/api/feedback-templates');

// Media Routes
safelyLoadRoutes('./routes/media.enhanced.routes', '/api/media/enhanced');
safelyLoadRoutes('./routes/videoAccessRoutes', '/api/videos');

// Integration Routes
safelyLoadRoutes('./routes/integration.routes', '/api/integrations');

// User Management Routes
safelyLoadRoutes('./routes/portfolio.routes', '/api/portfolios');
safelyLoadRoutes('./routes/contact.routes', '/api/contacts');
safelyLoadRoutes('./routes/affiliate.routes', '/api/affiliates');
safelyLoadRoutes('./routes/role.routes', '/api/roles');
safelyLoadRoutes('./routes/team.routes', '/api/teams');

// School Routes
safelyLoadRoutes('./routes/school.routes', '/api');

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Full CourseFunnels backend with all features loaded`);
});
