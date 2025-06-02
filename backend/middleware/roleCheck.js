/**
 * Role checking middleware for Course Funnels
 */
const User = require('../models/user.model');

/**
 * Check if user has a specific role
 * @param {string|Array<string>} roles - Role or roles to check
 * @returns {function} Express middleware function
 */
exports.checkRole = (roles) => {
  // Convert single role to array for consistent handling
  const rolesToCheck = Array.isArray(roles) ? roles : [roles];
  
  return async (req, res, next) => {
    try {
      // Get user ID from authenticated request
      const userId = req.user && req.user.id;
      
      if (!userId) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Find the user and populate roles
      const user = await User.findById(userId).populate('roles');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Get user role names
      const userRoles = user.roles.map(role => role.name);
      
      // Check if user has any of the required roles
      const hasRole = rolesToCheck.some(role => userRoles.includes(role));
      
      if (!hasRole) {
        return res.status(403).json({ 
          message: 'Access denied', 
          required: rolesToCheck,
          current: userRoles 
        });
      }
      
      // User has required role, proceed
      next();
    } catch (error) {
      console.error('Role check error:', error);
      res.status(500).json({ message: 'Error checking user role' });
    }
  };
};

/**
 * Admin role check middleware
 */
exports.isAdmin = exports.checkRole('admin');

/**
 * Instructor role check middleware
 */
exports.isInstructor = exports.checkRole('instructor');

/**
 * Student role check middleware
 */
exports.isStudent = exports.checkRole('student');

/**
 * Check if user is admin or instructor
 */
exports.isAdminOrInstructor = exports.checkRole(['admin', 'instructor']);

/**
 * Check if user is allowed to manage a specific school
 */
exports.canManageSchool = async (req, res, next) => {
  try {
    const userId = req.user && req.user.id;
    const schoolId = req.params.schoolId || req.body.schoolId;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Find the user
    const user = await User.findById(userId).populate('roles');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user role names
    const userRoles = user.roles.map(role => role.name);
    
    // Admins can manage any school
    if (userRoles.includes('admin')) {
      return next();
    }
    
    // School admins can only manage their school
    if (userRoles.includes('schoolAdmin') && user.school && user.school.toString() === schoolId) {
      return next();
    }
    
    return res.status(403).json({ message: 'You do not have permission to manage this school' });
    
  } catch (error) {
    console.error('School management role check error:', error);
    res.status(500).json({ message: 'Error checking school management permissions' });
  }
};
