/**
 * Multi-Level Access Control Middleware
 * Provides advanced access control based on user roles, school affiliations, and hierarchical permissions
 */

const School = require('../models/school.model');
const Course = require('../models/course.model');
const User = require('../models/user.model');

/**
 * Permission levels for different roles in the system
 * Higher numbers indicate more access privileges
 */
const PERMISSION_LEVELS = {
  // Platform-level roles
  'admin': 100,
  'platform_manager': 90,
  'content_reviewer': 80,
  
  // School-level roles
  'school_admin': 70,
  'school_manager': 60,
  
  // Teaching roles
  'department_head': 50,
  'lead_teacher': 40,
  'teacher': 30,
  
  // Student roles
  'teaching_assistant': 20,
  'student': 10,
  
  // Default
  'guest': 0
};

/**
 * Check if user has minimum permission level required
 * @param {Number} requiredLevel - Minimum permission level required
 * @returns {Function} - Express middleware function
 */
exports.requirePermissionLevel = (requiredLevel) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Get user's role and determine permission level
      const role = req.user.role || 'guest';
      const userLevel = PERMISSION_LEVELS[role] || 0;
      
      // Check if user has sufficient permission level
      if (userLevel >= requiredLevel) {
        return next();
      }
      
      // Permission denied
      return res.status(403).json({ 
        message: 'Insufficient permission level',
        required: requiredLevel,
        current: userLevel
      });
    } catch (error) {
      console.error('Permission level check error:', error);
      res.status(500).json({ message: 'Server error during permission check' });
    }
  };
};

/**
 * Check if user belongs to the same school as the resource
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.requireSameSchool = (getSchoolId) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users can access any school's resources
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get school ID from request using the provided function
      const schoolId = await getSchoolId(req);
      
      if (!schoolId) {
        return res.status(400).json({ message: 'School ID could not be determined' });
      }
      
      // Check if user belongs to the school
      if (!req.user.school || req.user.school.toString() !== schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have access to resources from this school' });
      }
      
      // User belongs to the school, grant access
      return next();
    } catch (error) {
      console.error('School access check error:', error);
      res.status(500).json({ message: 'Server error during school access check' });
    }
  };
};

/**
 * Check if user has hierarchical access to a resource
 * This allows users to access resources they own or resources owned by users below them in the hierarchy
 * @param {Function} getResourceOwnerId - Function to extract resource owner ID from request
 * @returns {Function} - Express middleware function
 */
exports.requireHierarchicalAccess = (getResourceOwnerId) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users have access to all resources
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get resource owner ID from request using the provided function
      const ownerId = await getResourceOwnerId(req);
      
      if (!ownerId) {
        return res.status(400).json({ message: 'Resource owner could not be determined' });
      }
      
      // If user is the owner, grant access
      if (req.user._id.toString() === ownerId.toString()) {
        return next();
      }
      
      // Get user's permission level
      const userLevel = PERMISSION_LEVELS[req.user.role] || 0;
      
      // If user is not the owner, check if they have hierarchical access
      const owner = await User.findById(ownerId).select('role school');
      
      if (!owner) {
        return res.status(404).json({ message: 'Resource owner not found' });
      }
      
      const ownerLevel = PERMISSION_LEVELS[owner.role] || 0;
      
      // Check if user has higher permission level than the owner
      if (userLevel > ownerLevel) {
        // If both users are in the same school, grant access
        if (req.user.school && owner.school && 
            req.user.school.toString() === owner.school.toString()) {
          return next();
        }
        
        // School admins can access resources from their school
        if (req.user.role === 'school_admin' && 
            owner.school && req.user.school && 
            owner.school.toString() === req.user.school.toString()) {
          return next();
        }
      }
      
      // Hierarchical access denied
      return res.status(403).json({ message: 'You do not have hierarchical access to this resource' });
    } catch (error) {
      console.error('Hierarchical access check error:', error);
      res.status(500).json({ message: 'Server error during hierarchical access check' });
    }
  };
};

/**
 * Check if user has specific permission for a school
 * @param {String} permission - Permission to check
 * @param {Function} getSchoolId - Function to extract school ID from request
 * @returns {Function} - Express middleware function
 */
exports.requireSchoolPermission = (permission, getSchoolId) => {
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
      
      // Check if user belongs to the school
      if (!req.user.school || req.user.school.toString() !== schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have access to resources from this school' });
      }
      
      // School-specific permission mapping
      const schoolRolePermissions = {
        'school_admin': ['*'], // School admin has all school permissions
        'school_manager': [
          'manage:school:teachers', 'manage:school:students', 
          'view:school:analytics', 'manage:school:courses'
        ],
        'department_head': [
          'manage:school:teachers', 'view:school:students', 
          'view:school:analytics', 'manage:school:courses'
        ],
        'lead_teacher': [
          'view:school:teachers', 'view:school:students', 
          'manage:school:courses'
        ],
        'teacher': [
          'view:school:teachers', 'view:school:students', 
          'view:school:courses', 'manage:own:courses'
        ]
      };
      
      // Get permissions for the user's school role
      const userPermissions = schoolRolePermissions[req.user.schoolRole] || [];
      
      // Check if the user has the required permission
      if (userPermissions.includes('*') || userPermissions.includes(permission)) {
        return next();
      }
      
      // Check user's explicit permissions array if available
      if (req.user.permissions && req.user.permissions.includes(permission)) {
        return next();
      }
      
      // Permission denied
      return res.status(403).json({ 
        message: 'You do not have the required school permission',
        required: permission
      });
    } catch (error) {
      console.error('School permission check error:', error);
      res.status(500).json({ message: 'Server error during school permission check' });
    }
  };
};

/**
 * Check if user has cross-school access
 * This is for platform-level users who need to access resources across multiple schools
 * @param {Number} requiredLevel - Minimum permission level required for cross-school access
 * @returns {Function} - Express middleware function
 */
exports.allowCrossSchoolAccess = (requiredLevel = 90) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Get user's role and determine permission level
      const role = req.user.role || 'guest';
      const userLevel = PERMISSION_LEVELS[role] || 0;
      
      // Check if user has sufficient permission level for cross-school access
      if (userLevel >= requiredLevel) {
        // Add a flag to the request to indicate cross-school access is allowed
        req.crossSchoolAccess = true;
        return next();
      }
      
      // No cross-school access, continue with normal flow
      req.crossSchoolAccess = false;
      return next();
    } catch (error) {
      console.error('Cross-school access check error:', error);
      res.status(500).json({ message: 'Server error during cross-school access check' });
    }
  };
};

/**
 * Ensure data isolation between schools
 * This middleware adds school filtering to database queries
 * @param {String} modelName - Name of the model to apply school filtering to
 * @returns {Function} - Express middleware function
 */
exports.ensureSchoolDataIsolation = (modelName) => {
  return async (req, res, next) => {
    try {
      // If cross-school access is allowed, skip data isolation
      if (req.crossSchoolAccess === true) {
        return next();
      }
      
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users can access all data
      if (req.user.role === 'admin') {
        return next();
      }
      
      // If user has no school, they can only access their own data
      if (!req.user.school) {
        // Add user ID filter to the request query
        req.query = {
          ...req.query,
          user: req.user._id
        };
        return next();
      }
      
      // Add school filter to the request query
      req.query = {
        ...req.query,
        school: req.user.school
      };
      
      // Continue with the request
      return next();
    } catch (error) {
      console.error('School data isolation error:', error);
      res.status(500).json({ message: 'Server error during school data isolation' });
    }
  };
};

// Export all middleware functions
module.exports = {
  ...exports,
  PERMISSION_LEVELS
};
