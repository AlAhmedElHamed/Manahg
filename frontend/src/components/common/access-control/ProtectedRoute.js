import React, { useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useAccessControl } from '../../../contexts/AccessControlContext';

/**
 * ProtectedRoute - Route-level access control component
 * 
 * @param {string} resource - The resource to check permissions for
 * @param {string} action - The action required (view, edit, create, delete)
 * @param {React.ReactNode} children - The route content to render if permissions are granted
 * @param {string} redirectTo - Where to redirect if access is denied (defaults to /login)
 */
const ProtectedRoute = ({ 
  resource, 
  action = 'view', 
  children, 
  redirectTo = '/login' 
}) => {
  const { hasPermission, isLoading } = useAccessControl();
  
  // If still loading permissions, show loading indicator
  if (isLoading) {
    return <div className="loading-permissions">Loading access control...</div>;
  }
  
  // Check if user has the required permission
  if (hasPermission(resource, action)) {
    return children;
  }
  
  // Redirect to specified route if access is denied
  return <Navigate to={redirectTo} replace />;
};

export default ProtectedRoute;
