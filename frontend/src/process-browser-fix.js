// This file is a direct replacement for process/browser
// It's used to fix the "Can't resolve 'process/browser'" errors

// Export a minimal process object with the properties needed by the libraries
module.exports = {
  env: { NODE_ENV: process.env.NODE_ENV || 'development' },
  browser: true,
  nextTick: function(fn) { setTimeout(fn, 0); },
  version: '',
  versions: {},
  platform: 'browser',
  cwd: function() { return '/' },
  chdir: function() {},
  umask: function() { return 0; }
};
