/**
 * Middleware for checking user roles
 */

/**
 * Check if user has a specific role
 * @param {string|Array<string>} roles - Role or array of roles to check
 * @returns {function} Express middleware function
 */
const checkRole = (roles) => {
  // Convert single role to array
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    // Check if user exists and has a role
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'Access denied: No role assigned' });
    }
    
    // Check if user's role is in the allowed roles
    if (allowedRoles.includes(req.user.role)) {
      return next();
    }
    
    return res.status(403).json({ 
      message: `Access denied: Role '${req.user.role}' not authorized` 
    });
  };
};

/**
 * Check if user is an admin
 * @returns {function} Express middleware function
 */
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ message: 'Access denied: Authentication required' });
  }
  
  if (req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({ message: 'Access denied: Admin role required' });
};

/**
 * Check if user is an instructor
 * @returns {function} Express middleware function
 */
const isInstructor = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ message: 'Access denied: Authentication required' });
  }
  
  if (req.user.role === 'instructor' || req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({ message: 'Access denied: Instructor role required' });
};

/**
 * Check if user is a student
 * @returns {function} Express middleware function
 */
const isStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ message: 'Access denied: Authentication required' });
  }
  
  if (req.user.role === 'student' || req.user.role === 'instructor' || req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({ message: 'Access denied: Student role required' });
};

module.exports = {
  checkRole,
  isAdmin,
  isInstructor,
  isStudent
};
