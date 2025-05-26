/**
 * Mock Authentication Helper
 * This provides a simplified authentication mechanism for development and testing
 */

import { mockUserAccounts } from './mockData';

// Store the current authenticated user
let currentUser = null;

// Check if we have a stored user in localStorage
const initFromStorage = () => {
  try {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedToken.startsWith('mock-jwt-token-') && storedUser) {
      const userData = JSON.parse(storedUser);
      // Find the user in our mock accounts to ensure it's valid
      const validUser = mockUserAccounts.find(u => u._id === userData._id);
      if (validUser) {
        // Don't include the password in the current user
        const { password, ...userWithoutPassword } = validUser;
        currentUser = userWithoutPassword;
        console.log('Mock Auth: Restored user session for', currentUser.name);
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error('Mock Auth: Error initializing from storage', error);
    return false;
  }
};

// Initialize from storage
initFromStorage();

const mockAuth = {
  /**
   * Login with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Object} Login result with token and user data
   */
  login(email, password) {
    // Find user by email
    const user = mockUserAccounts.find(u => u.email === email);
    
    // Check if user exists and password matches
    if (!user || user.password !== password) {
      console.log('Mock Auth: Login failed - Invalid credentials');
      return {
        success: false,
        message: 'Invalid credentials'
      };
    }
    
    // Create a mock token
    const token = `mock-jwt-token-${user._id}-${Date.now()}`;
    
    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;
    currentUser = userWithoutPassword;
    
    // Store in localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    
    console.log('Mock Auth: Login successful for', user.name);
    
    return {
      success: true,
      token,
      user: userWithoutPassword
    };
  },
  
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Object} Registration result with token and user data
   */
  register(userData) {
    const { name, email, password } = userData;
    
    // Check if user already exists
    const existingUser = mockUserAccounts.find(u => u.email === email);
    
    if (existingUser) {
      console.log('Mock Auth: Registration failed - User already exists');
      return {
        success: false,
        message: 'User already exists'
      };
    }
    
    // Create new user
    const newUser = {
      _id: `user${mockUserAccounts.length + 1}`,
      name,
      email,
      password,
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Add to mock users
    mockUserAccounts.push(newUser);
    
    // Create a mock token
    const token = `mock-jwt-token-${newUser._id}-${Date.now()}`;
    
    // Return user data without password
    const { password: _, ...userWithoutPassword } = newUser;
    currentUser = userWithoutPassword;
    
    // Store in localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    
    console.log('Mock Auth: Registration successful for', newUser.name);
    
    return {
      success: true,
      token,
      user: userWithoutPassword
    };
  },
  
  /**
   * Get the current authenticated user
   * @returns {Object|null} Current user or null if not authenticated
   */
  getCurrentUser() {
    // If we have a current user, return it
    if (currentUser) {
      return currentUser;
    }
    
    // Try to initialize from storage
    if (initFromStorage()) {
      return currentUser;
    }
    
    return null;
  },
  
  /**
   * Check if the user is authenticated
   * @returns {boolean} True if authenticated, false otherwise
   */
  isAuthenticated() {
    return currentUser !== null;
  },
  
  /**
   * Logout the current user
   */
  logout() {
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('Mock Auth: Logged out');
  }
};

export default mockAuth;
