import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import AuthService from '../services/auth.service';

// Create the auth context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const checkLoggedIn = useCallback(async () => {
    try {
      // Check both localStorage and sessionStorage for the token
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');

      if (token) {
        // Set auth header for all requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Get current user from API
        const user = await AuthService.getCurrentUser();
        if (user) {
          console.log('User authenticated:', user.name, 'with role:', user.role);
          setCurrentUser(user);
          
          // Save user data in the same storage as the token
          const storageType = localStorage.getItem('token') ? localStorage : sessionStorage;
          storageType.setItem('currentUser', JSON.stringify(user));
          console.log(`User data saved to ${localStorage.getItem('token') ? 'localStorage' : 'sessionStorage'}`);
        } else {
          // If no user returned, clear tokens from both storage types
          localStorage.removeItem('token');
          localStorage.removeItem('currentUser');
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('currentUser');
          setCurrentUser(null);
        }
      } else {
        // Try to get user from either storage as fallback
        const storedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          console.log('Retrieved user from storage:', parsedUser.name);
          setCurrentUser(parsedUser);
        } else {
          setCurrentUser(null);
        }
      }
    } catch (err) {
      console.error('Auth check error:', err);
      // Clear token if invalid
      localStorage.removeItem('token');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('currentUser');
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check for logged in user on mount
  useEffect(() => {
    checkLoggedIn();
  }, [checkLoggedIn]);

  // Login function - uses AuthService to make API calls
  const login = async (email, password, rememberMe = false) => {
    try {
      setError('');
      setLoading(true);

      // Call AuthService login method
      const response = await AuthService.login(email, password, rememberMe);
      
      if (!response || !response.user) {
        throw new Error('Login failed');
      }
      
      const user = response.user;
      
      // Token is already set in localStorage or sessionStorage by AuthService based on rememberMe
      
      // Set user in state
      setCurrentUser(user);
      
      // Store user object in the same storage as the token for persistence
      const storageType = rememberMe ? localStorage : sessionStorage;
      storageType.setItem('currentUser', JSON.stringify(user));
      console.log(`User data saved to ${rememberMe ? 'localStorage' : 'sessionStorage'}:`, user.name, 'with role:', user.role);

      return user;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to log in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Register function - uses AuthService to make API calls
  const register = async (userData) => {
    try {
      setError('');
      setLoading(true);

      // Call AuthService register method
      const response = await AuthService.register(userData);
      
      if (!response || !response.user) {
        throw new Error('Registration failed');
      }
      
      // Login after successful registration
      await login(userData.email, userData.password);
      
      // User and token are set by the login function

      // Add logout function to AuthContext
      const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userEmail');
        delete axios.defaults.headers.common['Authorization'];
        setCurrentUser(null);
      };

      return response.user;
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to register');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await AuthService.logout();
      setCurrentUser(null);
      
      // Clear any auth data from both storage options to ensure complete logout
      console.log('Clearing auth data from both localStorage and sessionStorage');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Reset password function - uses AuthService
  const resetPassword = async (email) => {
    try {
      setError('');
      setLoading(true);

      // Call AuthService resetPassword method
      await AuthService.resetPassword(email);
      
      console.log(`Password reset requested for ${email}`);
      
      return true;
    } catch (err) {
      console.error('Reset password error:', err);
      setError(err.message || 'Failed to send reset password email');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update profile function - uses AuthService
  const updateProfile = async (userData) => {
    try {
      setError('');
      setLoading(true);

      if (!currentUser) {
        throw new Error('No user is logged in');
      }

      // Call AuthService updateProfile method
      const updatedUser = await AuthService.updateProfile(userData);

      // Update user
      setCurrentUser(updatedUser);

      return updatedUser;
    } catch (err) {
      console.error('Update profile error:', err);
      setError(err.message || 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function is already defined above

  // Check if user has permission
  const hasPermission = (permission) => {
    if (!currentUser || !currentUser.permissions) return false;
    return currentUser.permissions.includes(permission);
  };

  // Context value
  const value = {
    currentUser,
    loading,
    error,
    login,
    register,
    logout,
    resetPassword,
    updateProfile,
    hasPermission
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
