/**
 * API Client Service
 * 
 * This module provides a configured Axios instance for making API calls to the backend.
 * It handles common concerns like:
 * - Base URL configuration
 * - Authentication token management
 * - Request/response interceptors
 * - Common error handling
 */

import axios from 'axios';

// Get the API URL from environment or use default
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create a configured axios instance
const apiClient = axios.create({
  baseURL: `${API_URL}/api`, // Added /api prefix to standardize API calls
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor for authentication
apiClient.interceptors.request.use(config => {
  // Get token from localStorage (or wherever you store it)
  const token = localStorage.getItem('token');
  
  // If token exists, add it to the headers
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, error => {
  return Promise.reject(error);
});

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    // Handle common error scenarios
    if (error.response) {
      // Server responded with an error status
      switch (error.response.status) {
        case 401:
          // Unauthorized - token expired or invalid
          console.error('Authentication error:', error.response.data);
          // Could redirect to login or refresh token here
          localStorage.removeItem('token'); // Clear invalid token
          break;
        
        case 403:
          // Forbidden - user doesn't have permission
          console.error('Permission denied:', error.response.data);
          break;
          
        case 404:
          // Not found
          console.error('Resource not found:', error.response.data);
          break;
          
        case 500:
          // Server error
          console.error('Server error:', error.response.data);
          break;
          
        default:
          console.error(`API error (${error.response.status}):`, error.response.data);
      }
    } else if (error.request) {
      // Request was made but no response received (network error)
      console.error('Network error - no response received:', error.request);
    } else {
      // Error in setting up the request
      console.error('Request configuration error:', error.message);
    }
    
    // Pass the error along to be handled by the caller
    return Promise.reject(error);
  }
);

export default apiClient;
