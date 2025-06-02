// This is a minimal implementation of the process/browser module
module.exports = {
  env: {
    NODE_ENV: process.env.NODE_ENV || 'development'
  },
  browser: true,
  nextTick: function(fn) { setTimeout(fn, 0); },
  version: '',
  versions: {},
  platform: 'browser',
  cwd: function() { return '/' },
  chdir: function() {},
  umask: function() { return 0; }
};
