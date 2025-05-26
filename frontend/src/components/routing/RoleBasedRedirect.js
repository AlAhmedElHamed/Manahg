import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

/**
 * RoleBasedRedirect - Redirects users to their appropriate dashboard based on their role
 * 
 * Updated to use the new URL structure:
 * - superadmin → /saas/dashboard (previously /dashboard/superadmin)
 * - admin → /admin/dashboard (previously /dashboard/admin)
 * - instructor → /instructor/dashboard (previously /dashboard/instructor)
 * - affiliate → /affiliate/dashboard (previously /dashboard/affiliate)
 * - student/user → /student/dashboard (previously /dashboard/student)
 * - school → /school/dashboard (new role)
 */
const RoleBasedRedirect = () => {
  const { currentUser } = useAuth();
  const [userInfo, setUserInfo] = useState(currentUser);
  
  // Find the stored user if not available directly from AuthContext
  useEffect(() => {
    // First try to use the currentUser from context
    if (currentUser) {
      console.log('RoleBasedRedirect: Using user from context:', currentUser.name, 'with role:', currentUser.role);
      setUserInfo(currentUser);
      return;
    }
    
    // If not available, try localStorage
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        console.log('RoleBasedRedirect: Using user from localStorage:', parsedUser.name, 'with role:', parsedUser.role);
        setUserInfo(parsedUser);
      } else {
        console.error('RoleBasedRedirect: No user found in localStorage');
        setUserInfo(null);
      }
    } catch (err) {
      console.error('Error parsing stored user', err);
      setUserInfo(null);
    }
  }, [currentUser]);
  
  useEffect(() => {
    // Log user information for debugging
    console.log('RoleBasedRedirect: User info', userInfo ? 
      `${userInfo.name} (${userInfo.role || 'no role'})` : 'No user info');
    
    // Add extra metadata to the page's URL for tracking role
    if (userInfo && userInfo.role) {
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set('role', userInfo.role);
      window.history.replaceState({}, '', newUrl);
    }
  }, [userInfo]);
  
  // Get the target dashboard URL based on role
  const getDashboardUrl = () => {
    // Make sure we have user info
    if (!userInfo) {
      console.log('No user info available for redirection');
      return null;
    }
    
    console.log('RoleBasedRedirect: Getting dashboard URL for role:', userInfo.role);
    
    // Determine the appropriate dashboard URL based on role using new URL structure
    switch(userInfo.role) {
      case 'superadmin':
        console.log('Redirecting superadmin to SaaS dashboard');
        return '/saas/dashboard';
      case 'admin':
        return '/admin/dashboard';
      case 'instructor':
        return '/instructor/dashboard';
      case 'affiliate':
        return '/affiliate/dashboard';
      case 'school':
        console.log('Redirecting school admin to School dashboard');
        return '/school/dashboard';
      case 'user':
        console.log('Handling user with "user" role - directing to student dashboard');
        return '/student/dashboard';
      case 'student':
      case 'demo':
      default:
        return '/student/dashboard';
    }
  };
  
  const dashboardUrl = getDashboardUrl();
  
  // If we can't determine the dashboard URL, show an error
  if (!dashboardUrl) {
    return (
      <div className="dashboard-error">
        <h2>User information not available</h2>
        <p>Please try logging in again</p>
      </div>
    );
  }
  
  // Redirect to the appropriate dashboard
  console.log('Redirecting to:', dashboardUrl);
  return <Navigate to={dashboardUrl} replace />;
};

export default RoleBasedRedirect;
