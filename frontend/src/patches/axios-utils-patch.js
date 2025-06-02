// Patched version of axios utils that doesn't rely on process/browser
'use strict';

// Define some of the key axios utility functions that need process.browser
function isStandardBrowserEnv() {
  return true; // Always return true for browser environment
}

function isFunction(val) {
  return typeof val === 'function';
}

function isObject(val) {
  return val !== null && typeof val === 'object';
}

function isPlainObject(val) {
  if (Object.prototype.toString.call(val) !== '[object Object]') {
    return false;
  }
  const prototype = Object.getPrototypeOf(val);
  return prototype === null || prototype === Object.prototype;
}

function isDate(val) {
  return Object.prototype.toString.call(val) === '[object Date]';
}

function isURLSearchParams(val) {
  return typeof val !== 'undefined' && val instanceof URLSearchParams;
}

function isFormData(val) {
  return typeof FormData !== 'undefined' && val instanceof FormData;
}

function forEach(obj, fn) {
  if (obj === null || typeof obj === 'undefined') {
    return;
  }
  if (typeof obj !== 'object') {
    obj = [obj];
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      fn.call(null, obj[i], i, obj);
    }
  } else {
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        fn.call(null, obj[key], key, obj);
      }
    }
  }
}

function merge() {
  const result = {};
  function assignValue(val, key) {
    if (isPlainObject(result[key]) && isPlainObject(val)) {
      result[key] = merge(result[key], val);
    } else if (isPlainObject(val)) {
      result[key] = merge({}, val);
    } else if (Array.isArray(val)) {
      result[key] = val.slice();
    } else {
      result[key] = val;
    }
  }

  for (let i = 0; i < arguments.length; i++) {
    forEach(arguments[i], assignValue);
  }
  return result;
}

// Create utils object with all functions
const utils = {
  isStandardBrowserEnv: isStandardBrowserEnv,
  isFunction: isFunction,
  isObject: isObject,
  isPlainObject: isPlainObject,
  isDate: isDate,
  isURLSearchParams: isURLSearchParams,
  isFormData: isFormData,
  forEach: forEach,
  merge: merge
};

// Export both as named exports and default export
module.exports = utils;
module.exports.default = utils;

// Also export individual functions as named exports
Object.keys(utils).forEach(function(key) {
  module.exports[key] = utils[key];
});
