/**
 * Admin middleware for restricting access to admin-only routes
 */
const User = require('../models/user.model');

/**
 * Middleware to check if a user is an admin
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const isAdmin = async (req, res, next) => {
  try {
    // Skip check if user is already verified as admin in the request
    if (req.isAdmin === true) {
      return next();
    }
    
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
    
    // Check if user has admin role
    const isUserAdmin = user.roles.some(role => role.name === 'admin');
    
    if (!isUserAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    // Set flag in request object to avoid redundant checks
    req.isAdmin = true;
    
    // Admin check passed, proceed to next middleware
    next();
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({ message: 'Error checking admin status' });
  }
};

/**
 * Middleware to check if a user is a school admin
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const isSchoolAdmin = async (req, res, next) => {
  try {
    // Skip check if user is already verified as school admin in the request
    if (req.isSchoolAdmin === true) {
      return next();
    }
    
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
    
    // Check if user has admin or schoolAdmin role
    const isUserAdmin = user.roles.some(role => role.name === 'admin' || role.name === 'schoolAdmin');
    
    if (!isUserAdmin) {
      return res.status(403).json({ message: 'Admin or School Admin access required' });
    }
    
    // Set flag in request object to avoid redundant checks
    req.isSchoolAdmin = true;
    
    // Admin check passed, proceed to next middleware
    next();
  } catch (error) {
    console.error('School admin check error:', error);
    res.status(500).json({ message: 'Error checking admin status' });
  }
};

/**
 * Middleware to check if a user is an admin for a specific school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const isSchoolAdminForSchool = async (req, res, next) => {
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
    
    // Check if user has admin role (admins can access any school)
    const isUserAdmin = user.roles.some(role => role.name === 'admin');
    
    if (isUserAdmin) {
      return next();
    }
    
    // Get school ID from request params or body
    const schoolId = req.params.schoolId || req.body.schoolId || req.query.schoolId;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Check if user is school admin for this specific school
    const isUserSchoolAdmin = user.roles.some(role => role.name === 'schoolAdmin') && 
                               user.school && 
                               user.school.toString() === schoolId;
    
    if (!isUserSchoolAdmin) {
      return res.status(403).json({ message: 'You do not have permission to manage this school' });
    }
    
    // School admin check passed, proceed to next middleware
    next();
  } catch (error) {
    console.error('School admin check error:', error);
    res.status(500).json({ message: 'Error checking school admin status' });
  }
};

module.exports = {
  isAdmin,
  isSchoolAdmin,
  isSchoolAdminForSchool
};
