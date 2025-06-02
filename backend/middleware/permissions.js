/**
 * Permissions Middleware
 * Handles role-based access control for API requests
 */

/**
 * Check if the user has the required permission
 * @param {String} permission - The permission to check
 * @returns {Function} - Express middleware function
 */
exports.checkPermission = (permission) => {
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

      // Check API key permissions if request is authenticated with an API key
      if (req.apiKey) {
        if (req.apiKey.permissions && req.apiKey.permissions.includes(permission)) {
          return next();
        }
        return res.status(403).json({ message: 'API key does not have the required permissions' });
      }

      // Check OAuth token scopes if request is authenticated with OAuth
      if (req.oauthToken) {
        // Map permissions to OAuth scopes
        const scopeMap = {
          'read_courses': 'read',
          'write_courses': 'write',
          'read_users': 'read',
          'write_users': 'write',
          'read_analytics': 'read',
          'view_api_stats': 'admin',
          // Add more mappings as needed
        };

        const requiredScope = scopeMap[permission] || 'admin';
        
        if (req.oauthToken.scopes && req.oauthToken.scopes.includes(requiredScope)) {
          return next();
        }
        return res.status(403).json({ message: 'OAuth token does not have the required scopes' });
      }

      // Check user role permissions for regular users
      const rolePermissions = {
        'admin': ['*'], // Admin has all permissions
        'instructor': [
          'read_courses', 'write_courses', 
          'read_lessons', 'write_lessons',
          'read_quizzes', 'write_quizzes',
          'read_analytics', 'read_students'
        ],
        'student': [
          'read_courses', 'read_lessons', 'read_quizzes'
        ]
      };

      // Get permissions for the user's role
      const userPermissions = rolePermissions[req.user.role] || [];
      
      // Check if the user has the required permission
      if (userPermissions.includes('*') || userPermissions.includes(permission)) {
        return next();
      }

      // Permission denied
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ message: 'Server error during permission check' });
    }
  };
};

/**
 * Check if the user is the owner of a resource
 * @param {Function} getResourceOwnerId - Function to get the owner ID from the request
 * @returns {Function} - Express middleware function
 */
exports.checkOwnership = (getResourceOwnerId) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      // Admin users can access any resource
      if (req.user.role === 'admin') {
        return next();
      }

      // Get the owner ID of the resource
      const ownerId = await getResourceOwnerId(req);
      
      // Check if the user is the owner
      if (ownerId && ownerId.toString() === req.user._id.toString()) {
        return next();
      }

      // Not the owner
      return res.status(403).json({ message: 'You do not have permission to access this resource' });
    } catch (error) {
      console.error('Ownership check error:', error);
      res.status(500).json({ message: 'Server error during ownership check' });
    }
  };
};
