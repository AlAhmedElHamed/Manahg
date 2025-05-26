import React, { useCallback } from 'react';
import { useAccessControl } from '../../../contexts/AccessControlContext';

/**
 * ProtectedComponent - Renders children only if the user has the required permissions
 * 
 * @param {string} resource - The resource to check permissions for
 * @param {string} action - The action required (view, edit, create, delete)
 * @param {React.ReactNode} children - The content to render if permissions are granted
 * @param {React.ReactNode} fallback - Optional content to render if permissions are denied
 */
const ProtectedComponent = ({ 
  resource, 
  action = 'view', 
  children, 
  fallback = null 
}) => {
  const { hasPermission, isLoading } = useAccessControl();
  
  // If still loading permissions, don't render anything yet
  if (isLoading) {
    return <div className="loading-permissions">Loading...</div>;
  }
  
  // Check if user has the required permission
  if (hasPermission(resource, action)) {
    return children;
  }
  
  // Return fallback content or null
  return fallback;
};

export default ProtectedComponent;
