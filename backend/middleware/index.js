/**
 * Middleware Index
 * Central export point for all middleware
 */

const auth = require('./auth');
const authMiddleware = require('./auth.middleware');
const authorize = require('./authorize');
const permissions = require('./permissions');
const permissionsMiddleware = require('./permissions.middleware');
const apiAuth = require('./apiAuth');
const rateLimiter = require('./rateLimiter');
const subscriptionCheck = require('./subscriptionCheck');
const multiLevelAccess = require('./multiLevelAccess');
const schoolAdminPermissions = require('./schoolAdminPermissions');
const roleBasedAccess = require('./roleBasedAccess');
const dataIsolation = require('./dataIsolation');
const schoolRateLimiter = require('./schoolRateLimiter');
const caching = require('./caching');
const logging = require('./logging');

// Export all middleware
module.exports = {
  auth,
  authMiddleware,
  authJwt: {
    verifyToken: authMiddleware,
    isAdmin: authorize.isAdmin,
    isAdminOrSchoolAdmin: authorize.isAdminOrSchoolAdmin,
    isSchoolAdminForSchool: authorize.isSchoolAdminForSchool,
    belongsToSchool: authorize.belongsToSchool,
    isTeacher: authorize.isTeacher,
    isStudent: authorize.isStudent,
    isCourseInstructor: authorize.isCourseInstructor
  },
  permissions,
  permissionsMiddleware,
  apiAuth,
  rateLimiter,
  subscriptionCheck,
  multiLevelAccess,
  schoolAdminPermissions,
  roleBasedAccess,
  dataIsolation,
  schoolRateLimiter,
  caching,
  logging
};
