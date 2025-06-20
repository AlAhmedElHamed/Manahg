// Enhanced process/browser shim
const processShim = {
  env: {},
  _eventsCount: 0,
  _maxListeners: 0
};

// Ensure it's not writable to avoid issues with code trying to modify it
Object.defineProperty(processShim, 'env', {
  value: processShim.env,
  writable: false,
  configurable: false
});

module.exports = processShim;
