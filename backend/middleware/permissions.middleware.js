/**
 * Middleware for role-based access control
 * Checks if the authenticated user has the required role(s) to access a resource
 */
const checkRole = (roles) => {
  return (req, res, next) => {
    // Ensure roles parameter is an array
    if (!Array.isArray(roles)) {
      roles = [roles];
    }

    // Check if user exists and has a role that matches the required roles
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const hasRole = roles.includes(req.user.role);
    
    if (!hasRole) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to perform this action' 
      });
    }

    next();
  };
};

/**
 * Middleware for permission-based access control
 * Checks if the authenticated user has the required permission(s) to access a resource
 */
const checkPermission = (permissions) => {
  return (req, res, next) => {
    // Ensure permissions parameter is an array
    if (!Array.isArray(permissions)) {
      permissions = [permissions];
    }

    // Check if user exists and has permissions
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // If user is admin, grant all permissions
    if (req.user.role === 'admin') {
      return next();
    }

    // Check if user has any of the required permissions
    const userPermissions = req.user.permissions || [];
    const hasPermission = permissions.some(permission => userPermissions.includes(permission));
    
    if (!hasPermission) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to perform this action' 
      });
    }

    next();
  };
};

module.exports = {
  checkRole,
  checkPermission
};
