const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/manahg', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Import middleware for access control, data isolation, rate limiting, caching, and logging
const { roleBasedAccess, dataIsolation, schoolRateLimiter, caching, logging } = require('./middleware');

// Apply logging middleware for enhanced monitoring
app.use(logging.logHttpRequests());
app.use(logging.logApiUsageBySchool());
app.use(logging.logSchoolAdminActions());
app.use(logging.logSecurityEvents());

// Apply graceful rate limit handler to provide better error responses
app.use(schoolRateLimiter.gracefulRateLimitHandler());

// Apply school-specific rate limiting to all API routes
app.use('/api/', schoolRateLimiter.createSchoolRateLimiter());

// Apply subscription tier-based feature quotas
app.use('/api/', schoolRateLimiter.createFeatureQuotaLimiter());

// Apply role-based access controls and rate limits to all API routes
// Skip auth routes as they need to be accessible for login/registration
app.use('/api/', (req, res, next) => {
  // Skip auth-related routes
  if (req.path.startsWith('/auth/') || req.path === '/auth') {
    return next();
  }
  
  // Apply role-based access controls
  roleBasedAccess.enforceRoleBasedAccess()(req, res, next);
});

// Apply role-based rate limits to all API routes
app.use('/api/', roleBasedAccess.enforceRoleLimits());

// Apply feature access controls based on subscription
app.use('/api/', roleBasedAccess.enforceFeatureAccess());

// Apply cross-school data isolation to all API routes
// Skip auth-related routes as they need to be accessible for login/registration
app.use('/api/', (req, res, next) => {
  // Skip auth-related routes
  if (req.path.startsWith('/auth/') || req.path === '/auth') {
    return next();
  }
  
  // Apply data isolation middleware
  dataIsolation.enforceSchoolDataIsolation()(req, res, next);
});

// Filter response data based on school
app.use('/api/', dataIsolation.filterResponseBySchool());

// Validate cross-school references for POST and PUT requests
app.use('/api/', (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    return dataIsolation.validateCrossSchoolReferences()(req, res, next);
  }
  return next();
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const courseRoutes = require('./routes/course.routes');
const lessonRoutes = require('./routes/lesson.routes');
const quizRoutes = require('./routes/quiz.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const apiKeyRoutes = require('./routes/apiKey.routes');
const webhookRoutes = require('./routes/webhook.routes');
const oauthRoutes = require('./routes/oauth.routes');
const customEndpointRoutes = require('./routes/customEndpoint.routes');
const docsRoutes = require('./routes/docs.routes');
const teacherInvitationRoutes = require('./routes/teacherInvitation.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const rateLimitMonitoringRoutes = require('./routes/rateLimitMonitoring.routes');
const rateLimitMonitoringController = require('./controllers/rateLimitMonitoring.controller');
const cacheRoutes = require('./routes/cache.routes');
const dbOptimizationRoutes = require('./routes/dbOptimization.routes');
const monitoringRoutes = require('./routes/monitoring.routes');
const dataMigrationRoutes = require('./routes/dataMigration.routes');
const dataImportExportRoutes = require('./routes/dataImportExport.routes');
const historicalDataMigrationRoutes = require('./routes/historicalDataMigration.routes');
const ltiProviderRoutes = require('./routes/ltiProvider.routes');
const ltiContentRoutes = require('./routes/ltiContent.routes');
const schoolAnalyticsRoutes = require('./routes/schoolAnalytics.routes');
const crossSchoolAnalyticsRoutes = require('./routes/crossSchoolAnalytics.routes');
const predictiveAnalyticsRoutes = require('./routes/predictiveAnalytics.routes');
const customReportsRoutes = require('./routes/customReports.routes');
const mobileApiRoutes = require('./routes/mobileApi.routes');
const notificationRoutes = require('./routes/notification.routes');
const marketplaceRoutes = require('./routes/marketplace.routes');
const systemManagementRoutes = require('./routes/systemManagement.routes');

// Newly implemented API routes
const financialInsightsRoutes = require('./routes/financialInsights.routes');
const studentEngagementRoutes = require('./routes/studentEngagement.routes');
const helpDocumentRoutes = require('./routes/helpDocument.routes');
const courseReportRoutes = require('./routes/courseReport.routes');
const tenantRoutes = require('./routes/tenant.routes');

// Dashboard routes
// adminDashboardRoutes already imported above
const studentDashboardRoutes = require('./routes/studentDashboard.routes');
const instructorDashboardRoutes = require('./routes/instructorDashboard.routes');
const schoolAdminDashboardRoutes = require('./routes/schoolAdminDashboard.routes');
const superAdminDashboardRoutes = require('./routes/superAdminDashboard.routes');

// Instructor specific routes
const instructorAssessmentToolsRoutes = require('./routes/instructorAssessmentTools.routes');
const courseBuilderRoutes = require('./routes/courseBuilder.routes');

// Core Analytics and User Management routes
const coreAnalyticsRoutes = require('./routes/coreAnalytics.routes');
const userManagementRoutes = require('./routes/userManagement.routes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/api-keys', apiKeyRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/oauth', oauthRoutes);
app.use('/api/custom-endpoints', customEndpointRoutes);
app.use('/api/docs', docsRoutes);
app.use('/api/teacher-invitations', teacherInvitationRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/rate-limits', rateLimitMonitoringRoutes);
app.use('/api/cache', cacheRoutes);
app.use('/api/db-optimization', dbOptimizationRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/data-migration', dataMigrationRoutes);
app.use('/api/data-import-export', dataImportExportRoutes);
app.use('/api/historical-migration', historicalDataMigrationRoutes);
app.use('/api/lti', ltiProviderRoutes);
app.use('/api/lti-content', ltiContentRoutes);
app.use('/api/analytics/school', schoolAnalyticsRoutes);
app.use('/api/analytics/cross-school', crossSchoolAnalyticsRoutes);
app.use('/api/analytics/predictive', predictiveAnalyticsRoutes);
app.use('/api/analytics/reports', customReportsRoutes);

// Mobile API and Notification routes
app.use('/api/mobile', mobileApiRoutes);
app.use('/api/notifications', notificationRoutes);

// Marketplace routes
app.use('/api/marketplace', marketplaceRoutes);

// Dashboard routes
// app.use('/api/admin/dashboard', adminDashboardRoutes); // Already registered above
app.use('/api/student/dashboard', studentDashboardRoutes);
app.use('/api/student/courses', studentDashboardRoutes); // For continue-learning endpoint
app.use('/api/instructor/dashboard', instructorDashboardRoutes);
app.use('/api/instructor/analytics', instructorDashboardRoutes); // For course-performance endpoint
app.use('/api/instructor', instructorDashboardRoutes); // For students endpoint
app.use('/api/school-admin', schoolAdminDashboardRoutes);
app.use('/api/superadmin', superAdminDashboardRoutes);

// Instructor specific routes
app.use('/api/instructor/assignments', instructorAssessmentToolsRoutes);
app.use('/api/instructor/quizzes', instructorAssessmentToolsRoutes);
app.use('/api/instructor/courses', courseBuilderRoutes);

// Core Analytics routes
app.use('/api/analytics', coreAnalyticsRoutes);

// User Management routes
app.use('/api/users', userManagementRoutes);

// System Management routes
app.use('/api/system-management', systemManagementRoutes);

// SaaS Dashboard API routes
app.use('/api/course-reports', courseReportRoutes);
app.use('/api/help', helpDocumentRoutes);
app.use('/api/insights/financial', financialInsightsRoutes);
app.use('/api/insights/student-engagement', studentEngagementRoutes);
app.use('/api/tenants', tenantRoutes);

// Admin routes
const adminRoutes = require('./routes/admin.routes');
const adminRolePermissionsRoutes = require('./routes/adminRolePermissions.routes');
const adminEmailMarketingRoutes = require('./routes/adminEmailMarketing.routes');
const adminEcommerceRoutes = require('./routes/adminEcommerce.routes');
const adminCommunityRoutes = require('./routes/adminCommunity.routes');
const adminSettingsRoutes = require('./routes/adminSettings.routes');
const adminDashboardRoutes = require('./routes/adminDashboard.routes');
const adminCourseManagementController = require('./controllers/adminCourseManagement.controller');
const adminAnalyticsController = require('./controllers/adminAnalytics.controller');
app.use('/api/admin', adminRoutes);
app.use('/api/admin/roles', adminRolePermissionsRoutes);
app.use('/api/admin/email-marketing', adminEmailMarketingRoutes);
app.use('/api/admin/ecommerce', adminEcommerceRoutes);
app.use('/api/admin/community', adminCommunityRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);

// Admin course management routes
app.get('/api/admin/courses/bulk-operations', adminCourseManagementController.bulkCourseOperations);
app.post('/api/admin/courses/bulk-operations', adminCourseManagementController.bulkCourseOperations);
app.get('/api/admin/courses/approval-queue', adminCourseManagementController.getCourseApprovalQueue);
app.post('/api/admin/courses/approval-queue/:courseId/review', adminCourseManagementController.reviewCourseApproval);
app.get('/api/admin/courses/categories/tree', adminCourseManagementController.getCourseCategories);
app.post('/api/admin/courses/categories', adminCourseManagementController.createCourseCategory);
app.get('/api/admin/courses/content-moderation', adminCourseManagementController.getContentModerationQueue);
app.post('/api/admin/courses/content-moderation/:courseId', adminCourseManagementController.moderateCourseContent);

// Admin analytics routes
app.post('/api/admin/reports/custom', adminAnalyticsController.createCustomReport);
app.get('/api/admin/reports/scheduled', adminAnalyticsController.getScheduledReports);
app.post('/api/admin/reports/scheduled', adminAnalyticsController.createScheduledReport);
app.get('/api/admin/reports/export/:reportId', adminAnalyticsController.exportReport);
app.get('/api/admin/analytics/real-time', adminAnalyticsController.getRealTimeAnalytics);
app.get('/api/admin/analytics/comparative', adminAnalyticsController.getComparativeAnalytics);
app.get('/api/admin/analytics/platform', adminAnalyticsController.getPlatformAnalytics);
app.get('/api/admin/system/performance', adminAnalyticsController.getSystemPerformance);
app.get('/api/admin/analytics/engagement', adminAnalyticsController.getUserEngagementAnalytics);
app.get('/api/admin/analytics/revenue', adminAnalyticsController.getRevenueAnalytics);

// Record API usage for monitoring
app.use('/api/', rateLimitMonitoringController.recordApiUsageMiddleware());

// Apply caching middleware to improve performance
// Cache school dashboard data
app.use('/api/schools/:schoolId/dashboard', caching.cacheSchoolDashboard());

// Cache analytics data
app.use('/api/analytics', caching.cacheAnalytics());

// Cache user data
app.use('/api/users', caching.cacheUserData());

// Cache course data
app.use('/api/courses', caching.cacheCourseData());

// Cache general API responses
app.use('/api/', caching.cacheApiResponse(60, 'api'));

// Invalidate cache on data mutations
app.use('/api/schools', caching.invalidateCache('dashboard'));
app.use('/api/courses', caching.invalidateCache('course'));
app.use('/api/users', caching.invalidateCache('user'));
app.use('/api/analytics', caching.invalidateCache('analytics'));

// Dynamic custom endpoints
const CustomEndpoint = require('./models/customEndpoint.model');
const { executeCustomEndpoint } = require('./controllers/customEndpoint.controller');

// Register all custom endpoints
const registerCustomEndpoints = async () => {
  try {
    const customEndpoints = await CustomEndpoint.find({ active: true });
    
    customEndpoints.forEach(endpoint => {
      const method = endpoint.method.toLowerCase();
      const path = `/api/custom${endpoint.path}`;
      
      app[method](path, (req, res) => executeCustomEndpoint(endpoint, req, res));
      console.log(`Registered custom endpoint: ${endpoint.method} ${path}`);
    });
  } catch (error) {
    console.error('Error registering custom endpoints:', error);
  }
};

// Call the function to register custom endpoints
registerCustomEndpoints();

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
