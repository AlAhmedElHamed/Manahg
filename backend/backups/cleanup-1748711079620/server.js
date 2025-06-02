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
require('./config/passport');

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

// API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/courses', require('./routes/courses.routes'));
app.use('/api/landing-pages', require('./routes/landing-pages.routes'));
app.use('/api/funnels', require('./routes/funnels.routes'));
app.use('/api/subscription-tiers', require('./routes/subscription-tiers'));
app.use('/api/subscriptions', require('./routes/subscription.routes'));
app.use('/api/coupons', require('./routes/coupon.routes'));
app.use('/api/study-groups', require('./routes/studyGroup.routes'));
app.use('/api/live-sessions', require('./routes/liveStudySession.routes'));
app.use('/api/portfolios', require('./routes/portfolio.routes'));
app.use('/api/audit-logs', require('./routes/auditLog.routes'));
app.use('/api/content-dripping', require('./routes/content-dripping.routes'));
app.use('/api/offline-content', require('./routes/offline-content.routes'));
app.use('/api/content-import-export', require('./routes/content-import-export.routes'));
app.use('/api/content-versions', require('./routes/content-version.routes'));
app.use('/api/payment', require('./routes/payment.routes'));
app.use('/api/billing', require('./routes/billing.routes'));
app.use('/api/analytics', require('./routes/analytics.routes'));
app.use('/api/bundles', require('./routes/bundle.routes'));
app.use('/api/offers', require('./routes/offer.routes'));
app.use('/api/integrations', require('./routes/integration.routes'));
app.use('/api/media/enhanced', require('./routes/media.enhanced.routes'));
app.use('/api/videos', require('./routes/videoAccessRoutes'));
app.use('/api/question-banks', require('./routes/questionBank.routes'));
app.use('/api', require('./routes/quizPreview.routes'));
app.use('/api', require('./routes/quizAttempt.routes'));
app.use('/api', require('./routes/proctoring.routes'));
// Routes already registered with specific prefixes
app.use('/api/gamification', require('./routes/gamification.routes'));
app.use('/api/achievements', require('./routes/achievement.routes'));
app.use('/api/levels', require('./routes/userLevel.routes'));
app.use('/api/ai', require('./routes/aiContent.routes'));
app.use('/api/feedback-templates', require('./routes/feedbackTemplate.routes'));
app.use('/api', require('./routes/certificateVerification.routes'));
app.use('/api', require('./routes/aiEssayGrading.routes'));
app.use('/api', require('./routes/certificateMarketplace.routes'));
app.use('/api', require('./routes/batchCertificate.routes'));
app.use('/api', require('./routes/discussion.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/contacts', require('./routes/contact.routes'));
app.use('/api/affiliates', require('./routes/affiliate.routes'));
app.use('/api/messages', require('./routes/message.routes'));
app.use('/api/forum', require('./routes/forum.routes'));
app.use('/api/roles', require('./routes/role.routes'));
app.use('/api/teams', require('./routes/team.routes'));
app.use('/api/audit', require('./routes/audit.routes'));

// School routes
app.use('/api', require('./routes/school.routes'));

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
});