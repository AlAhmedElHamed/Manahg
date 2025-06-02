// Patched version of canvg that doesn't rely on process/browser
'use strict';

// Simple stubs for the canvg module
class Canvg {
  constructor() {}
  start() {}
  stop() {}
  resize() {}
}

const presets = {
  'default': {},
  'node': {},
  'offscreen': {}
};

// Create a stub for all the methods that might be called
Canvg.prototype.fork = function() { return new Canvg(); };
Canvg.prototype.render = function() { return Promise.resolve(); };
Canvg.prototype.getCanvas = function() { return { width: 0, height: 0 }; };
Canvg.prototype.getImage = function() { return null; };

// Factory function
function createCanvas() {
  return { width: 0, height: 0, getContext: () => ({}) };
}

// Export the required components with named and default exports
Object.defineProperty(exports, '__esModule', { value: true });

exports.Canvg = Canvg;
exports.presets = presets;
exports.createCanvas = createCanvas;
exports.default = Canvg;
