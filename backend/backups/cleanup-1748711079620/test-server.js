// Simple test script to catch and display server startup errors
try {
  // Load the server module
  const server = require('./server');
  console.log('Server loaded successfully');
} catch (error) {
  console.error('Error during server startup:');
  console.error(error);
}
