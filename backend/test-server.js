/**
 * CourseFunnels Test Server
 * 
 * This is a simplified server implementation used for testing purposes.
 * It provides basic functionality for running automated tests without
 * the full production server complexity.
 * 
 * Use this file for running test suites only.
 */

// Simple test script to catch and display server startup errors
try {
  // Load the server module
  const server = require('./server');
  console.log('Server loaded successfully');
} catch (error) {
  console.error('Error during server startup:');
  console.error(error);
}
