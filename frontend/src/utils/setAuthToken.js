import axios from 'axios';

/**
 * Set global axios defaults for authentication headers
 * @param {string} token - JWT token
 */
const setAuthToken = (token) => {
  if (token) {
    // Apply to every request
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    console.log('Auth token set in axios defaults');
  } else {
    // Delete auth headers
    delete axios.defaults.headers.common['Authorization'];
    console.log('Auth token removed from axios defaults');
  }
};

export default setAuthToken;
