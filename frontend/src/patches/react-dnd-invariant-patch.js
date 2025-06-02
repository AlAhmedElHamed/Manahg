// Patched version of @react-dnd/invariant
'use strict';

Object.defineProperty(exports, '__esModule', {
  value: true
});
exports.default = invariant;
exports.invariant = invariant;

// Simple implementation that doesn't rely on process/browser
function invariant(condition, format) {
  if (condition) {
    return;
  }
  
  var error = new Error('Invariant Violation: ' + format);
  error.name = 'Invariant Violation';
  throw error;
}
