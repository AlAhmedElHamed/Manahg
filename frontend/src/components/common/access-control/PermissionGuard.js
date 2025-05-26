import React, { useCallback } from 'react';
import { useAccessControl } from '../../../contexts/AccessControlContext';

/**
 * PermissionGuard - Higher-order component for feature-level access control
 * 
 * @param {string} resource - The resource to check permissions for
 * @param {string} action - The action required (view, edit, create, delete)
 * @param {React.ComponentType} Component - The component to render if access is granted
 * @param {React.ComponentType} FallbackComponent - Optional component to render if access is denied
 */
const PermissionGuard = ({ 
  resource, 
  action = 'view', 
  Component,
  FallbackComponent = null
}) => {
  // Create a wrapped component that checks permissions
  const WrappedComponent = (props) => {
    const { hasPermission, isLoading } = useAccessControl();
    
    // If still loading permissions, show loading indicator
    if (isLoading) {
      return <div className="loading-permissions">Loading access control...</div>;
    }
    
    // Check if user has the required permission
    if (hasPermission(resource, action)) {
      return <Component {...props} />;
    }
    
    // Return fallback component or null
    return FallbackComponent ? <FallbackComponent {...props} /> : null;
  };
  
  return WrappedComponent;
};

export default PermissionGuard;
