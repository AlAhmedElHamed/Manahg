import React, {useEffect, useState, useCallback} from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import setAuthToken from '../../utils/setAuthToken';
import AuthService from '../../services/auth.service';
import PropTypes from 'prop-types';

const PrivateRoute = ({ element, children, requiredRole }) => {
  const { t } = useTranslation(['courses', 'common']);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasRequiredRole, setHasRequiredRole] = useState(true); // Default to true if no role required
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  
const checkAuth = useCallback(async () => {
      try {
        // Use AuthService to check if user is authenticated
        const isAuth = AuthService.isAuthenticated();
        console.log('Authentication check:', isAuth ? 'Authenticated' : 'Not authenticated');
        
        if (isAuth) {
          // Get the current user using AuthService
          const user = await AuthService.getCurrentUser();
          console.log('Current user:', user?.name || 'Unknown');
          console.log('User role:', user?.role || 'No role');
          
          setCurrentUser(user);
          
          // Make sure token is set in axios headers
          const token = localStorage.getItem('token');
          if (token) {
            setAuthToken(token);
          }
          
          setIsAuthenticated(true);
          
          // Check if user has required role (if specified)
          if (requiredRole) {
            console.log(`Checking if user has required role: ${Array.isArray(requiredRole) ? requiredRole.join(', ') : requiredRole}`);
            
            // Handle array of roles
            if (Array.isArray(requiredRole)) {
              // Special case: demo users can access student dashboard
              if (user?.role === 'demo' && requiredRole.includes('student')) {
                console.log('Demo user accessing student dashboard - access granted');
                setHasRequiredRole(true);
              }
              // Regular role check
              else if (requiredRole.includes(user?.role) || (user?.role === 'superadmin')) {
                console.log(`User has one of the required roles: ${requiredRole.join(', ')} - access granted`);
                setHasRequiredRole(true);
              } else {
                console.log(`User role ${user?.role} not in required roles: ${requiredRole.join(', ')} - access denied`);
                setHasRequiredRole(false);
              }
            }
            // Handle string role requirements
            else {
              // For superadmin role, check if user is superadmin
              if (requiredRole === 'superadmin' && user?.role === 'superadmin') {
                console.log('User is superadmin and route requires superadmin - access granted');
                setHasRequiredRole(true);
              }
              // For admin routes, both admin and superadmin can access
              else if (requiredRole === 'admin' && (user?.role === 'admin' || user?.role === 'superadmin')) {
                console.log('User is admin or superadmin and route requires admin - access granted');
                setHasRequiredRole(true);
              }
              // For other roles, check exact match
              else if (user?.role === requiredRole) {
                console.log(`User has exact required role: ${requiredRole} - access granted`);
                setHasRequiredRole(true);
              }
              // Otherwise, deny access
              else {
                console.log(`User role ${user?.role} does not match required role: ${requiredRole} - access denied`);
                setHasRequiredRole(false);
              }
            }
          } else {
            // No specific role required
            console.log('No specific role required for this route - access granted');
            setHasRequiredRole(true);
          }
        } else {
          setIsAuthenticated(false);
          setHasRequiredRole(false);
        }
      } catch (err) {
        console.error('Auth check error:', err);
        setIsAuthenticated(false);
        setHasRequiredRole(false);
      } finally {
        setLoading(false);
      }
    }, [t, requiredRole]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="spinner"></div>
        <p>{t('common:common.loading')}</p>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If authenticated but doesn't have required role, redirect to unauthorized page
  if (!hasRequiredRole) {
    return (
      <div className="unauthorized-access">
        <h2>{t('common:common.unauthorized')}</h2>
        <p>{t('common:common.unauthorized_message')}</p>
        <p>
          {t('common:common.required_role')}: <strong>{Array.isArray(requiredRole) ? requiredRole.join(', ') : requiredRole}</strong><br />
          {t('common:common.your_role')}: <strong>{currentUser?.role || 'none'}</strong>
        </p>
        <button 
          className="btn btn-primary" 
          onClick={() => window.history.back()}
        >
          {t('common:common.go_back')}
        </button>
      </div>
    );
  }

  // If authenticated and has required role, render the element or children
  if (isAuthenticated && hasRequiredRole) {
    // If element prop is provided, render it
    if (element) {
      return element;
    }
    // If children are provided, render them
    if (children) {
      return children;
    }
    // If neither element nor children are provided, render the Outlet for nested routes
    return <Outlet />;
  }
};

// PropTypes validation
PrivateRoute.propTypes = {
  element: PropTypes.element,
  children: PropTypes.node,
  requiredRole: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string)
  ])
};

// Default props
PrivateRoute.defaultProps = {
  element: null,
  children: null,
  requiredRole: null
};

export default PrivateRoute;

