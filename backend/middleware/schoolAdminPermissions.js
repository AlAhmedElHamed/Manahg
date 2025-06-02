/**
 * School Administrator Permissions Middleware
 * Provides specialized permission checks for school administrators
 */

const School = require('../models/school.model');
const User = require('../models/user.model');
const { multiLevelAccess } = require('./index');
const accessControl = require('../utils/accessControl');

/**
 * Check if user is a primary admin for a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.isPrimaryAdmin = (getSchoolId) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users have all permissions
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get school ID from request using the provided function
      const schoolId = await getSchoolId(req);
      
      if (!schoolId) {
        return res.status(400).json({ message: 'School ID could not be determined' });
      }
      
      // Find the school
      const school = await School.findById(schoolId);
      
      if (!school) {
        return res.status(404).json({ message: 'School not found' });
      }
      
      // Check if user is the primary admin
      if (school.primaryAdmin && school.primaryAdmin.toString() === req.user._id.toString()) {
        return next();
      }
      
      // Not a primary admin
      return res.status(403).json({ message: 'This action requires primary admin privileges' });
    } catch (error) {
      console.error('Primary admin check error:', error);
      res.status(500).json({ message: 'Server error during permission check' });
    }
  };
};

/**
 * Check if user is in the admins array for a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.isInAdminsArray = (getSchoolId) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users have all permissions
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get school ID from request using the provided function
      const schoolId = await getSchoolId(req);
      
      if (!schoolId) {
        return res.status(400).json({ message: 'School ID could not be determined' });
      }
      
      // Find the school
      const school = await School.findById(schoolId);
      
      if (!school) {
        return res.status(404).json({ message: 'School not found' });
      }
      
      // Check if user is in the admins array
      if (school.admins && school.admins.some(adminId => adminId.toString() === req.user._id.toString())) {
        return next();
      }
      
      // Not in admins array
      return res.status(403).json({ message: 'This action requires school admin privileges' });
    } catch (error) {
      console.error('Admins array check error:', error);
      res.status(500).json({ message: 'Server error during permission check' });
    }
  };
};

/**
 * Check if user has specific permission for a resource within a school
 * @param {String} permission - Required permission
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @param {Function} getResourceId - Function to extract resource ID from request (optional)
 * @returns {Function} - Express middleware function
 */
exports.hasResourcePermission = (permission, getSchoolId, getResourceId = null) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users have all permissions
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get school ID from request using the provided function
      const schoolId = await getSchoolId(req);
      
      if (!schoolId) {
        return res.status(400).json({ message: 'School ID could not be determined' });
      }
      
      // Find the school
      const school = await School.findById(schoolId);
      
      if (!school) {
        return res.status(404).json({ message: 'School not found' });
      }
      
      // Check if user is the primary admin (primary admins have all permissions)
      if (school.primaryAdmin && school.primaryAdmin.toString() === req.user._id.toString()) {
        return next();
      }
      
      // Check if user is in the admins array
      const isSchoolAdmin = school.admins && 
        school.admins.some(adminId => adminId.toString() === req.user._id.toString());
      
      // If user is a school admin, check their specific permissions
      if (isSchoolAdmin) {
        // Find the user to get their permissions
        const user = await User.findById(req.user._id).select('permissions schoolPermissions');
        
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        // Check if user has the required permission
        // First check global permissions
        if (user.permissions && user.permissions.includes(permission)) {
          return next();
        }
        
        // Then check school-specific permissions
        if (user.schoolPermissions && user.schoolPermissions[schoolId]) {
          const schoolPerms = user.schoolPermissions[schoolId];
          if (schoolPerms.includes('*') || schoolPerms.includes(permission)) {
            return next();
          }
        }
        
        // If resource-specific check is needed
        if (getResourceId) {
          const resourceId = await getResourceId(req);
          
          if (resourceId && user.schoolPermissions && 
              user.schoolPermissions[schoolId] && 
              user.schoolPermissions[schoolId][resourceId]) {
            
            const resourcePerms = user.schoolPermissions[schoolId][resourceId];
            if (resourcePerms.includes('*') || resourcePerms.includes(permission)) {
              return next();
            }
          }
        }
      }
      
      // Permission denied
      return res.status(403).json({ 
        message: 'You do not have the required permission for this action',
        required: permission
      });
    } catch (error) {
      console.error('Resource permission check error:', error);
      res.status(500).json({ message: 'Server error during permission check' });
    }
  };
};

/**
 * Check if user can manage teachers in a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.canManageTeachers = (getSchoolId) => {
  return exports.hasResourcePermission('manage:school:teachers', getSchoolId);
};

/**
 * Check if user can manage students in a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.canManageStudents = (getSchoolId) => {
  return exports.hasResourcePermission('manage:school:students', getSchoolId);
};

/**
 * Check if user can manage courses in a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.canManageCourses = (getSchoolId) => {
  return exports.hasResourcePermission('manage:school:courses', getSchoolId);
};

/**
 * Check if user can view analytics for a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.canViewAnalytics = (getSchoolId) => {
  return exports.hasResourcePermission('view:school:analytics', getSchoolId);
};

/**
 * Check if user can manage subscription for a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.canManageSubscription = (getSchoolId) => {
  return exports.hasResourcePermission('manage:school:subscription', getSchoolId);
};

/**
 * Check if user can manage billing for a school
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.canManageBilling = (getSchoolId) => {
  return exports.hasResourcePermission('manage:school:billing', getSchoolId);
};

// Export all middleware functions
module.exports = exports;
