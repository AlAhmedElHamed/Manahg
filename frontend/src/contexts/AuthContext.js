import React, {createContext, useState, useEffect, useContext, useCallback} from 'react';
import axios from 'axios';

// Import mock user data
import { mockUserAccounts } from '../utils/mockData';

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

  // Find mock users by email
  const findMockUserByEmail = (email) => {
    return mockUserAccounts.find(user => user.email === email);
  };

  const checkLoggedIn = useCallback(() => {
    try {
      // Get user data from token
      const token = localStorage.getItem('token');
      const userEmail = localStorage.getItem('userEmail');

      if (token && userEmail) {
        // Set auth header for all requests (for future real API integration)
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Find the user in mock data
        const user = findMockUserByEmail(userEmail);
        if (user) {
          console.log('User authenticated:', user.name, 'with role:', user.role);
          setCurrentUser(user);
          
          // Save user in localStorage for persistence
          localStorage.setItem('currentUser', JSON.stringify(user));
        } else {
          // If no matching user, clear token
          localStorage.removeItem('token');
          localStorage.removeItem('userEmail');
          localStorage.removeItem('currentUser');
          setCurrentUser(null);
        }
      } else {
        // Try to get user from localStorage as fallback
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          console.log('Retrieved user from localStorage:', parsedUser.name);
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

  // Login function - uses mock data instead of API calls
  const login = async (email, password) => {
    try {
      setError('');
      setLoading(true);

      // Find user in mock data
      const user = findMockUserByEmail(email);

      // Check if user exists and password matches
      if (!user) {
        throw new Error('User not found');
      }

      if (user.password !== password) {
        throw new Error('Invalid password');
      }

      // Generate mock token
      const mockToken = `mock-token-${Date.now()}`;

      // Store token and email for session persistence
      localStorage.setItem('token', mockToken);
      localStorage.setItem('userEmail', email);

      // Set user and store complete user object in localStorage
      setCurrentUser(user);
      
      // Store complete user object in localStorage for persistence across page refreshes
      localStorage.setItem('currentUser', JSON.stringify(user));
      console.log('User data saved to localStorage:', user.name, 'with role:', user.role);

      return user;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to log in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Register function - uses mock data instead of API calls
  const register = async (userData) => {
    try {
      setError('');
      setLoading(true);

      // Check if user already exists
      const existingUser = findMockUserByEmail(userData.email);
      if (existingUser) {
        throw new Error('User already exists with this email');
      }

      // Create mock user (in a real app, this would be saved to a database)
      const newUser = {
        _id: `user${mockUserAccounts.length + 1}`,
        ...userData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        permissions: []
      };

      // Generate mock token
      const mockToken = `mock-token-${Date.now()}`;

      // Store token and email
      localStorage.setItem('token', mockToken);
      localStorage.setItem('userEmail', userData.email);

      // Set user
      setCurrentUser(newUser);

      return newUser;
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to register');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    delete axios.defaults.headers.common['Authorization'];
    setCurrentUser(null);
  };

  // Reset password function - mock implementation
  const resetPassword = async (email) => {
    try {
      setError('');
      setLoading(true);

      // Check if user exists
      const user = findMockUserByEmail(email);
      if (!user) {
        throw new Error('No user found with this email');
      }

      // In a real app, this would send an email
      console.log(`Password reset requested for ${email}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return true;
    } catch (err) {
      console.error('Reset password error:', err);
      setError(err.message || 'Failed to send reset password email');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update profile function - mock implementation
  const updateProfile = async (userData) => {
    try {
      setError('');
      setLoading(true);

      if (!currentUser) {
        throw new Error('No user is logged in');
      }

      // Create updated user object
      const updatedUser = {
        ...currentUser,
        ...userData,
        updatedAt: new Date().toISOString()
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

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
