// This is a shim for the process/browser module
module.exports = {
  env: {
    NODE_ENV: process.env.NODE_ENV || 'development'
  },
  browser: true
};
