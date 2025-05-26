/**
 * Mock Data Configuration Module
 * 
 * This module provides functions to control the mock data system globally
 * and for specific features. It stores configuration in localStorage to
 * persist settings across page reloads.
 */

// Default configuration
const defaultConfig = {
  enabled: process.env.REACT_APP_MOCK_DATA_ENABLED === 'true',
  features: {
    courses: true,
    users: true,
    funnels: true,
    transactions: true,
    analytics: true,
    dashboard: true
  },
  delay: {
    min: 200, // Minimum delay in ms
    max: 800  // Maximum delay in ms
  },
  errorRate: 0.05 // 5% chance of simulated error responses
};

/**
 * Get the current mock data configuration from localStorage or use default
 * @returns {Object} The current mock data configuration
 */
const getMockDataConfig = () => {
  const storedConfig = localStorage.getItem('mockDataConfig');
  return storedConfig ? JSON.parse(storedConfig) : defaultConfig;
};

/**
 * Save configuration to localStorage
 * @param {Object} config - The configuration to save
 */
const saveMockDataConfig = (config) => {
  localStorage.setItem('mockDataConfig', JSON.stringify(config));
};

/**
 * Check if mock data is enabled globally
 * @returns {boolean} True if mock data is enabled
 */
export const isMockDataEnabled = () => {
  return getMockDataConfig().enabled;
};

/**
 * Check if mock data is enabled for a specific feature
 * @param {string} feature - The feature to check
 * @returns {boolean} True if mock data is enabled for the feature
 */
export const isFeatureMockEnabled = (feature) => {
  const config = getMockDataConfig();
  return config.enabled && config.features[feature];
};

/**
 * Toggle mock data globally
 * @param {boolean} enabled - Whether mock data should be enabled
 * @returns {Object} The updated configuration
 */
export const toggleMockData = (enabled) => {
  const config = getMockDataConfig();
  config.enabled = enabled;
  saveMockDataConfig(config);
  return config;
};

/**
 * Toggle mock data for a specific feature
 * @param {string} feature - The feature to toggle
 * @param {boolean} enabled - Whether mock data should be enabled for the feature
 * @returns {Object} The updated configuration
 */
export const toggleFeatureMock = (feature, enabled) => {
  const config = getMockDataConfig();
  config.features[feature] = enabled;
  saveMockDataConfig(config);
  return config;
};

/**
 * Update mock data configuration
 * @param {Object} newConfig - The new configuration properties to update
 * @returns {Object} The updated configuration
 */
export const updateMockDataConfig = (newConfig) => {
  const config = { ...getMockDataConfig(), ...newConfig };
  saveMockDataConfig(config);
  return config;
};

/**
 * Get the current mock data configuration
 * @returns {Object} The current mock data configuration
 */
export const getMockDataSettings = () => {
  return getMockDataConfig();
};

/**
 * Simulate a network delay based on the current configuration
 * @returns {Promise} A promise that resolves after the delay
 */
export const simulateNetworkDelay = async () => {
  const { delay } = getMockDataConfig();
  const delayTime = Math.floor(Math.random() * (delay.max - delay.min + 1)) + delay.min;
  return new Promise(resolve => setTimeout(resolve, delayTime));
};

/**
 * Check if a request should simulate an error based on the error rate
 * @returns {boolean} True if the request should simulate an error
 */
export const shouldSimulateError = () => {
  const { errorRate } = getMockDataConfig();
  return Math.random() < errorRate;
};

/**
 * Reset mock data configuration to defaults
 * @returns {Object} The default configuration
 */
export const resetMockDataConfig = () => {
  saveMockDataConfig(defaultConfig);
  return defaultConfig;
};
