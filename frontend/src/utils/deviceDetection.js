/**
 * Device Detection Utilities
 * 
 * Utility functions for detecting device capabilities and characteristics
 */

/**
 * Detect if the current device is a touch device
 * @returns {boolean} True if the device supports touch events
 */
export const isTouchDevice = () => {
  if (typeof window === 'undefined') return false;
  
  return (('ontouchstart' in window) ||
     (navigator.maxTouchPoints > 0) ||
     (navigator.msMaxTouchPoints > 0));
};

/**
 * Detect if the current device is a mobile device based on screen size
 * @returns {boolean} True if the device is likely a mobile device
 */
export const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  
  return window.innerWidth <= 768;
};

/**
 * Get the device orientation
 * @returns {string} 'portrait' or 'landscape'
 */
export const getDeviceOrientation = () => {
  if (typeof window === 'undefined') return 'landscape';
  
  return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
};

/**
 * Detect if the current browser is Internet Explorer
 * @returns {boolean} True if the browser is Internet Explorer
 */
export const isIE = () => {
  if (typeof window === 'undefined') return false;
  
  return /*@cc_on!@*/false || !!document.documentMode;
};

/**
 * Detect if the current browser is Safari
 * @returns {boolean} True if the browser is Safari
 */
export const isSafari = () => {
  if (typeof window === 'undefined') return false;
  
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
};
