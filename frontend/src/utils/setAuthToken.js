import axios from 'axios';
import api from './api';

/**
 * Set authentication headers for both global axios and our API instance
 * @param {string} token - JWT token
 */
const setAuthToken = (token) => {
  if (token) {
    // Apply to global axios
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Apply to our API instance
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    console.log('Auth token set in axios defaults and API instance');
  } else {
    // Delete auth headers
    delete axios.defaults.headers.common['Authorization'];
    delete api.defaults.headers.common['Authorization'];
    
    console.log('Auth token removed from axios defaults and API instance');
  }
};

export default setAuthToken;
