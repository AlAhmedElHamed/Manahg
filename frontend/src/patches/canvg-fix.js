// This is a simplified version of the canvg module to fix process/browser issues

// Simple environment detection
const isBrowser = typeof window !== 'undefined';
const isNode = !isBrowser;

// Export a minimal implementation that doesn't rely on process/browser
module.exports = {
  // Basic environment detection
  isBrowser,
  isNode,
  
  // Mock the necessary functionality
  Canvg: class Canvg {
    constructor(canvas, svg, options = {}) {
      this.canvas = canvas;
      this.svg = svg;
      this.options = options;
    }
    
    start() {
      console.log('Canvg start called with patched implementation');
      return this;
    }
    
    stop() {
      console.log('Canvg stop called with patched implementation');
      return this;
    }
    
    render() {
      console.log('Canvg render called with patched implementation');
      return Promise.resolve(this);
    }
  }
};
