// This is a patched version of axios utils to fix process/browser issues

// Define a simple isBuffer function that doesn't rely on process/browser
function isBuffer(val) {
  return val !== null && 
         !isUndefined(val) && 
         val.constructor !== null && 
         !isUndefined(val.constructor) &&
         typeof val.constructor.isBuffer === 'function' && 
         val.constructor.isBuffer(val);
}

function isUndefined(val) {
  return typeof val === 'undefined';
}

function isObject(val) {
  return val !== null && typeof val === 'object';
}

function isPlainObject(val) {
  if (toString.call(val) !== '[object Object]') {
    return false;
  }

  const prototype = Object.getPrototypeOf(val);
  return prototype === null || prototype === Object.prototype;
}

function isDate(val) {
  return toString.call(val) === '[object Date]';
}

function isFile(val) {
  return toString.call(val) === '[object File]';
}

function isBlob(val) {
  return toString.call(val) === '[object Blob]';
}

function isFunction(val) {
  return toString.call(val) === '[object Function]';
}

function isStream(val) {
  return isObject(val) && isFunction(val.pipe);
}

function isURLSearchParams(val) {
  return toString.call(val) === '[object URLSearchParams]';
}

function trim(str) {
  return str.trim ? str.trim() : str.replace(/^\s+|\s+$/g, '');
}

function isStandardBrowserEnv() {
  if (typeof navigator !== 'undefined' && (
    navigator.product === 'ReactNative' ||
    navigator.product === 'NativeScript' ||
    navigator.product === 'NS')
  ) {
    return false;
  }
  return (
    typeof window !== 'undefined' &&
    typeof document !== 'undefined'
  );
}

module.exports = {
  isBuffer,
  isUndefined,
  isObject,
  isPlainObject,
  isDate,
  isFile,
  isBlob,
  isFunction,
  isStream,
  isURLSearchParams,
  trim,
  isStandardBrowserEnv
};
