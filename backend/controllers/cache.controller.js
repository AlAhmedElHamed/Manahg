/**
 * Cache Controller
 * Provides endpoints for cache management
 */

const { caching } = require('../middleware');
const { errorHandler } = require('../utils/errorHandler');

/**
 * Get cache statistics
 * @route GET /api/cache/stats
 * @access Private (Admin)
 */
exports.getCacheStats = async (req, res) => {
  try {
    // Get cache statistics
    const stats = caching.getCacheStats();
    
    return res.status(200).json({
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Clear all caches
 * @route DELETE /api/cache
 * @access Private (Admin)
 */
exports.clearAllCaches = async (req, res) => {
  try {
    // Clear all caches
    caching.clearAllCaches();
    
    return res.status(200).json({
      message: 'All caches cleared successfully',
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Clear cache for a specific prefix
 * @route DELETE /api/cache/:prefix
 * @access Private (Admin)
 */
exports.clearCacheByPrefix = async (req, res) => {
  try {
    const { prefix } = req.params;
    
    // Clear cache for the specified prefix
    caching.clearCache(prefix);
    
    return res.status(200).json({
      message: `Cache for prefix '${prefix}' cleared successfully`,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Clear school dashboard cache
 * @route DELETE /api/cache/dashboard/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.clearSchoolDashboardCache = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Generate cache key prefix for school dashboard
    const prefix = `dashboard:${req.user._id}:${schoolId}`;
    
    // Clear cache for the specified prefix
    caching.clearCache(prefix);
    
    return res.status(200).json({
      message: `Dashboard cache for school '${schoolId}' cleared successfully`,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Clear user data cache
 * @route DELETE /api/cache/user/:userId
 * @access Private (Admin, Self)
 */
exports.clearUserDataCache = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Generate cache key prefix for user data
    const prefix = `user:${userId}`;
    
    // Clear cache for the specified prefix
    caching.clearCache(prefix);
    
    return res.status(200).json({
      message: `User data cache for user '${userId}' cleared successfully`,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Clear course data cache
 * @route DELETE /api/cache/course/:courseId
 * @access Private (Admin, Course Instructor)
 */
exports.clearCourseDataCache = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Generate cache key prefix for course data
    const prefix = `course:${req.user._id}:${courseId}`;
    
    // Clear cache for the specified prefix
    caching.clearCache(prefix);
    
    return res.status(200).json({
      message: `Course data cache for course '${courseId}' cleared successfully`,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Clear analytics cache
 * @route DELETE /api/cache/analytics/:schoolId
 * @access Private (Admin, School Admin)
 */
exports.clearAnalyticsCache = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Generate cache key prefix for analytics
    const prefix = `analytics:${req.user._id}:${schoolId}`;
    
    // Clear cache for the specified prefix
    caching.clearCache(prefix);
    
    return res.status(200).json({
      message: `Analytics cache for school '${schoolId}' cleared successfully`,
      timestamp: Date.now()
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

// Export all controller functions
module.exports = exports;
