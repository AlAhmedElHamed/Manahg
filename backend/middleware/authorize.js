const User = require('../models/user.model');

/**
 * Middleware to check if a user has a specific permission
 * @param {string} permission - The permission to check for
 * @returns {function} - Express middleware function
 */
const authorize = (permission) => {
  return async (req, res, next) => {
    try {
      // Skip check if no permission is required
      if (!permission) {
        return next();
      }

      // Get user ID from authenticated request
      const userId = req.user.id;
      
      // Find the user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if user has the required permission
      if (!user.hasPermission(permission)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
      
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ message: 'Error checking permissions', error: error.message });
    }
  };
};

/**
 * Middleware to check if a user has any of the specified permissions
 * @param {Array<string>} permissions - The permissions to check for
 * @returns {function} - Express middleware function
 */
const authorizeAny = (permissions) => {
  return async (req, res, next) => {
    try {
      // Skip check if no permissions are required
      if (!permissions || permissions.length === 0) {
        return next();
      }

      // Get user ID from authenticated request
      const userId = req.user.id;
      
      // Find the user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if user has any of the required permissions
      if (!user.hasAnyPermission(permissions)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
      
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ message: 'Error checking permissions', error: error.message });
    }
  };
};

/**
 * Middleware to check if a user has all of the specified permissions
 * @param {Array<string>} permissions - The permissions to check for
 * @returns {function} - Express middleware function
 */
const authorizeAll = (permissions) => {
  return async (req, res, next) => {
    try {
      // Skip check if no permissions are required
      if (!permissions || permissions.length === 0) {
        return next();
      }

      // Get user ID from authenticated request
      const userId = req.user.id;
      
      // Find the user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if user has all of the required permissions
      if (!user.hasAllPermissions(permissions)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
      
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ message: 'Error checking permissions', error: error.message });
    }
  };
};

/**
 * Middleware to check if a user has a specific role
 * @param {string|Array<string>} roles - The role(s) to check for
 * @returns {function} - Express middleware function
 */
const authorizeRole = (roles) => {
  return async (req, res, next) => {
    try {
      // Skip check if no roles are required
      if (!roles) {
        return next();
      }

      // Convert single role to array
      const rolesToCheck = Array.isArray(roles) ? roles : [roles];
      
      // Get user ID from authenticated request
      const userId = req.user.id;
      
      // Find the user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if user has any of the required roles
      if (!rolesToCheck.includes(user.role)) {
        return res.status(403).json({ message: 'Insufficient role permissions' });
      }
      
      next();
    } catch (error) {
      console.error('Role authorization error:', error);
      res.status(500).json({ message: 'Error checking role permissions', error: error.message });
    }
  };
};

/**
 * Middleware to check if a user is an admin or a school admin
 * @returns {function} - Express middleware function
 */
const isAdminOrSchoolAdmin = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Find the user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is an admin or a school admin
    if (user.role === 'admin' || user.role === 'school_admin' || user.isSchoolAdmin) {
      return next();
    }
    
    return res.status(403).json({ message: 'Requires admin or school admin privileges' });
  } catch (error) {
    console.error('Authorization error:', error);
    res.status(500).json({ message: 'Error checking permissions', error: error.message });
  }
};

/**
 * Middleware to check if a user is a school admin for a specific school
 * @returns {function} - Express middleware function
 */
const isSchoolAdminForSchool = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get school ID from request params
    const schoolId = req.params.id || req.params.schoolId;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Find the user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is an admin (admins can access any school)
    if (user.role === 'admin') {
      return next();
    }
    
    // Check if user is a school admin for this specific school
    if ((user.role === 'school_admin' || user.isSchoolAdmin) && 
        user.school && user.school.toString() === schoolId) {
      return next();
    }
    
    return res.status(403).json({ message: 'Insufficient permissions for this school' });
  } catch (error) {
    console.error('Authorization error:', error);
    res.status(500).json({ message: 'Error checking permissions', error: error.message });
  }
};

/**
 * Middleware to check if a user belongs to a specific school
 * @returns {function} - Express middleware function
 */
const belongsToSchool = async (req, res, next) => {
  try {
    // Get user ID from authenticated request
    const userId = req.user.id;
    
    // Get school ID from request params
    const schoolId = req.params.id || req.params.schoolId;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Find the user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is an admin (admins can access any school)
    if (user.role === 'admin') {
      return next();
    }
    
    // Check if user belongs to this school
    if (user.school && user.school.toString() === schoolId) {
      return next();
    }
    
    return res.status(403).json({ message: 'You do not belong to this school' });
  } catch (error) {
    console.error('Authorization error:', error);
    res.status(500).json({ message: 'Error checking permissions', error: error.message });
  }
};

module.exports = {
  authorize,
  authorizeAny,
  authorizeAll,
  authorizeRole,
  isAdminOrSchoolAdmin,
  isSchoolAdminForSchool,
  belongsToSchool
};
