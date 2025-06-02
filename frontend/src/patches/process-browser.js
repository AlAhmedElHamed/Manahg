// Enhanced process/browser shim with all properties needed by dependencies
const processShim = {
  env: { NODE_ENV: process.env.NODE_ENV || 'development' },
  browser: true,
  nextTick: function(fn) { setTimeout(fn, 0); },
  version: '0.0.0',
  versions: {
    node: '0.0.0',
    v8: '0.0.0',
    uv: '0.0.0',
    zlib: '0.0.0',
    brotli: '0.0.0',
    ares: '0.0.0',
    modules: '0',
    nghttp2: '0.0.0',
    napi: '0',
    llhttp: '0.0.0',
    openssl: '0.0.0',
    cldr: '0.0.0',
    icu: '0.0.0',
    tz: '0.0.0',
    unicode: '0.0.0',
    electron: '0.0.0'
  },
  platform: 'browser',
  arch: 'x64',
  title: 'browser',
  argv: [],
  argv0: '',
  execArgv: [],
  pid: 1,
  ppid: 0,
  execPath: '/browser',
  debugPort: 0,
  cwd: function() { return '/' },
  chdir: function() {},
  umask: function() { return 0; },
  hrtime: function(time) {
    const now = performance.now();
    const milli = Math.floor(now);
    const micro = Math.floor((now % 1) * 1000);
    if (!time) return [milli, micro];
    return [milli - time[0], micro - time[1]];
  },
  release: {
    name: 'browser',
    sourceUrl: '',
    headersUrl: '',
    libUrl: ''
  },
  features: {},
  binding: function() { return {} },
  _events: {},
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
