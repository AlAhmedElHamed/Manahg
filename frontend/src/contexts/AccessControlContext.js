import React, {createContext, useContext, useState, useEffect, useCallback} from 'react';
import { useAuth } from './AuthContext';

// Create the context
const AccessControlContext = createContext();

// Custom hook for using the access control context
export const useAccessControl = () => {
  const context = useContext(AccessControlContext);
  if (!context) {
    throw new Error('useAccessControl must be used within an AccessControlProvider');
  }
  return context;
};

// Define permission levels
export const PERMISSION_LEVELS = {
  NONE: 0,
  VIEW: 1,
  EDIT: 2,
  CREATE: 3,
  DELETE: 4,
  ADMIN: 5
};

// Define role hierarchy
export const ROLES = {
  GUEST: {
    name: 'guest',
    level: 0,
    description: 'Limited access to public content only'
  },
  STUDENT: {
    name: 'student',
    level: 1,
    description: 'Access to enrolled courses and student dashboard'
  },
  INSTRUCTOR: {
    name: 'instructor',
    level: 2,
    description: 'Ability to create and manage courses'
  },
  MODERATOR: {
    name: 'moderator',
    level: 3,
    description: 'Content moderation capabilities'
  },
  ADMIN: {
    name: 'admin',
    level: 4,
    description: 'Full administrative access'
  },
  SUPER_ADMIN: {
    name: 'super_admin',
    level: 5,
    description: 'Complete system access including technical configurations'
  }
};

// Provider component
export const AccessControlProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [userRoles, setUserRoles] = useState([]);
  const [userPermissions, setUserPermissions] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [tenant, setTenant] = useState(null);

  // Fetch user roles and permissions
  useEffect(() => {
    const fetchUserAccess = async () => {
      if (!currentUser) {
        setUserRoles([ROLES.GUEST]);
        setUserPermissions({});
        setIsLoading(false);
        return;
      }

      try {
        // In a real implementation, this would be an API call
        // For now, we'll simulate it with a timeout and mock data
        setTimeout(() => {
          // Mock data based on user
          const mockRoles = currentUser.email.includes('admin') 
            ? [ROLES.ADMIN] 
            : currentUser.email.includes('instructor') 
              ? [ROLES.INSTRUCTOR] 
              : [ROLES.STUDENT];
          
          // Mock permissions
          const mockPermissions = {
            dashboard: {
              view: true,
              edit: mockRoles.some(role => role.level >= ROLES.ADMIN.level)
            },
            courses: {
              view: true,
              create: mockRoles.some(role => role.level >= ROLES.INSTRUCTOR.level),
              edit: mockRoles.some(role => role.level >= ROLES.INSTRUCTOR.level),
              delete: mockRoles.some(role => role.level >= ROLES.ADMIN.level)
            },
            users: {
              view: mockRoles.some(role => role.level >= ROLES.MODERATOR.level),
              edit: mockRoles.some(role => role.level >= ROLES.ADMIN.level),
              create: mockRoles.some(role => role.level >= ROLES.ADMIN.level),
              delete: mockRoles.some(role => role.level >= ROLES.SUPER_ADMIN.level)
            },
            settings: {
              view: mockRoles.some(role => role.level >= ROLES.ADMIN.level),
              edit: mockRoles.some(role => role.level >= ROLES.SUPER_ADMIN.level)
            }
          };
          
          setUserRoles(mockRoles);
          setUserPermissions(mockPermissions);
          
          // Set tenant based on user's organization
          setTenant(currentUser.organization || 'default');
          
          setIsLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error fetching user access:', error);
        setUserRoles([ROLES.GUEST]);
        setUserPermissions({});
        setIsLoading(false);
      }
    };

    fetchUserAccess();
  }, [currentUser]);

  // Check if user has a specific role
  const hasRole = (roleName) => {
    if (isLoading) return false;
    return userRoles.some(role => role.name === roleName);
  };

  // Check if user has a role at or above a certain level
  const hasRoleLevel = (level) => {
    if (isLoading) return false;
    return userRoles.some(role => role.level >= level);
  };

  // Check if user has a specific permission
  const hasPermission = (resource, action) => {
    if (isLoading) return false;
    
    // Super admins have all permissions
    if (hasRole(ROLES.SUPER_ADMIN.name)) return true;
    
    // Check specific permission
    return userPermissions[resource] && userPermissions[resource][action] === true;
  };

  // Check if component should be rendered based on permissions
  const canRender = (resource, requiredAction = 'view') => {
    return hasPermission(resource, requiredAction);
  };

  // Get highest role for the user
  const getHighestRole = () => {
    if (isLoading || userRoles.length === 0) return ROLES.GUEST;
    
    return userRoles.reduce((highest, current) => 
      current.level > highest.level ? current : highest, userRoles[0]);
  };

  // Switch tenant (for multi-tenant applications)
  const switchTenant = async (tenantId) => {
    // In a real implementation, this would validate the tenant switch
    // and reload permissions for the new tenant
    setTenant(tenantId);
    
    // Reload permissions for the new tenant
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      // Here we would fetch tenant-specific permissions
      setIsLoading(false);
    }, 500);
  };

  // Context value
  const value = {
    userRoles,
    userPermissions,
    isLoading,
    tenant,
    hasRole,
    hasRoleLevel,
    hasPermission,
    canRender,
    getHighestRole,
    switchTenant
  };

  return (
    <AccessControlContext.Provider value={value}>
      {children}
    </AccessControlContext.Provider>
  );
};

export default AccessControlContext;
