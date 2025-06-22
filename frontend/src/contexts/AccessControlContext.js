import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
 


// Create the context
const AccessControlContext = createContext();

// Permission levels
const PERMISSION_LEVELS = {
  READ: 1,
  WRITE: 2,
  CREATE: 3,
  DELETE: 4,
  ADMIN: 5
};

// Role definitions
const ROLES = {
  STUDENT: { name: 'student', level: 1, description: 'Student access' },
  TEACHER: { name: 'teacher', level: 2, description: 'Teacher access' },
  ADMIN: { name: 'admin', level: 3, description: 'Administrator access' },
  SUPER_ADMIN: { name: 'super_admin', level: 4, description: 'Super administrator access including technical configurations' }
};

// Custom hook for using the access control context
export const useAccessControl = () => {
  const context = useContext(AccessControlContext);
  if (!context) {
    throw new Error('useAccessControl must be used within an AccessControlProvider');
  }
  return context;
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
          const mockPermissions = {
            courses: { read: true, write: mockRoles.some(role => role.level >= ROLES.TEACHER.level), delete: mockRoles.some(role => role.level >= ROLES.ADMIN.level) },
            users: { read: mockRoles.some(role => role.level >= ROLES.TEACHER.level), write: mockRoles.some(role => role.level >= ROLES.ADMIN.level), delete: mockRoles.some(role => role.level >= ROLES.SUPER_ADMIN.level) },
            analytics: { read: mockRoles.some(role => role.level >= ROLES.TEACHER.level), write: mockRoles.some(role => role.level >= ROLES.ADMIN.level), delete: false }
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

export { ROLES };
export default AccessControlContext;
