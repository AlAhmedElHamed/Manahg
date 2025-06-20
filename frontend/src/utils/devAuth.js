/**
 * Development Authentication Helper
 * This provides a simplified authentication mechanism for development and testing
 */

import { defaultUserAccounts, generateNewUser } from './defaultUserAccounts';

// Store the current authenticated user
let currentUser = null;

// Check if we have a stored user in localStorage
const initFromStorage = () => {
  try {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedToken.startsWith('dev-jwt-token-') && storedUser) {
      const userData = JSON.parse(storedUser);
      // Find the user in our default accounts to ensure it's valid
      const validUser = defaultUserAccounts.find(u => u._id === userData._id);
      if (validUser) {
        // Don't include the password in the current user
        const { password, ...userWithoutPassword } = validUser;
        currentUser = userWithoutPassword;
        console.log('Dev Auth: Restored user session for', currentUser.name);
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error('Dev Auth: Error initializing from storage', error);
    return false;
  }
};

// Initialize from storage
initFromStorage();

const devAuth = {
  /**
   * Login with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Object} Login result with token and user data
   */
  login(email, password) {
    // Find user by email
    const user = defaultUserAccounts.find(u => u.email === email);
    
    // Check if user exists and password matches
    if (!user || user.password !== password) {
      return {
        success: false,
        message: 'Invalid email or password',
        user: null,
        token: null
      };
    }
    
    // Create a token (in a real app, this would be a JWT)
    const token = `dev-jwt-token-${user._id}-${Date.now()}`;
    
    // Store in localStorage
    localStorage.setItem('token', token);
    
    // Don't include the password in the current user
    const { password: pwd, ...userWithoutPassword } = user;
    currentUser = userWithoutPassword;
    
    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    
    return {
      success: true,
      message: 'Login successful',
      user: userWithoutPassword,
      token
    };
  },
  
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Object} Registration result with token and user data
   */
  register(userData) {
    // Check if email already exists
    const existingUser = defaultUserAccounts.find(u => u.email === userData.email);
    
    if (existingUser) {
      return {
        success: false,
        message: 'Email already in use',
        user: null,
        token: null
      };
    }
    
    // Create new user
    const newUser = generateNewUser({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'student'
    });
    
    // Add to defaultUserAccounts (in a real app, this would be saved to a database)
    defaultUserAccounts.push(newUser);
    
    // Create a token
    const token = `dev-jwt-token-${newUser._id}-${Date.now()}`;
    
    // Store in localStorage
    localStorage.setItem('token', token);
    
    // Don't include the password in the current user
    const { password, ...userWithoutPassword } = newUser;
    currentUser = userWithoutPassword;
    
    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    
    return {
      success: true,
      message: 'Registration successful',
      user: userWithoutPassword,
      token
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
    
    // Otherwise try to get from localStorage
    if (initFromStorage()) {
      return currentUser;
    }
    
    // No authenticated user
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
    return {
      success: true,
      message: 'Logout successful'
    };
  }
};

export default devAuth;
