/**
 * LazyLoader.js
 * Utility for lazy loading components and optimizing resource loading
 */

import React, { Suspense, lazy } from 'react';

/**
 * Creates a lazy-loaded component with a custom loading fallback
 * @param {Function} importFunc - Dynamic import function for the component
 * @param {React.Component} Fallback - Fallback component to show while loading
 * @returns {React.Component} Lazy-loaded component
 */
export const lazyLoad = (importFunc, Fallback = DefaultLoadingFallback) => {
  const LazyComponent = lazy(importFunc);
  
  return props => (
    <Suspense fallback={<Fallback />}>
      <LazyComponent {...props} />
    </Suspense>
  );
};

/**
 * Default loading fallback component
 */
const DefaultLoadingFallback = () => (
  <div className="lazy-loading-fallback">
    <div className="loading-spinner"></div>
    <p>Loading...</p>
  </div>
);

/**
 * Optimized image component with lazy loading and placeholder
 */
export const OptimizedImage = ({ 
  src, 
  alt, 
  width, 
  height, 
  className = '', 
  placeholderSrc = null,
  onLoad = () => {},
  onError = () => {}
}) => {
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);
  
  const handleLoad = () => {
    setLoaded(true);
    onLoad();
  };
  
  const handleError = (e) => {
    setError(true);
    onError(e);
  };
  
  const placeholder = placeholderSrc || `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}'%3E%3C/svg%3E`;
  
  return (
    <div className={`optimized-image-container ${className}`} style={{ width, height }}>
      {!loaded && !error && (
        <div className="image-placeholder" style={{ width, height }}>
          <img 
            src={placeholder} 
            alt={alt} 
            width={width} 
            height={height}
          />
        </div>
      )}
      
      <img 
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        onLoad={handleLoad}
        onError={handleError}
        style={{ opacity: loaded ? 1 : 0 }}
        className={`optimized-image ${loaded ? 'loaded' : ''}`}
      />
      
      {error && (
        <div className="image-error" style={{ width, height }}>
          <span>Failed to load image</span>
        </div>
      )}
    </div>
  );
};

/**
 * Intersection Observer hook for lazy loading elements when they enter viewport
 * @param {Object} options - Intersection Observer options
 * @returns {[React.RefObject, boolean]} - [ref to observe, isIntersecting]
 */
export const useIntersectionObserver = (options = {}) => {
  const [isIntersecting, setIsIntersecting] = React.useState(false);
  const ref = React.useRef(null);
  
  React.useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);
    
    if (ref.current) {
      observer.observe(ref.current);
    }
    
    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options]);
  
  return [ref, isIntersecting];
};

/**
 * Lazy loads data when component enters viewport
 * @param {Function} dataFetchFunc - Function to fetch data
 * @param {Object} options - Intersection Observer options
 * @returns {[React.RefObject, any, boolean, Error]} - [ref, data, loading, error]
 */
export const useLazyData = (dataFetchFunc, options = {}) => {
  const [ref, isIntersecting] = useIntersectionObserver(options);
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const fetchedRef = React.useRef(false);
  
  React.useEffect(() => {
    if (isIntersecting && !fetchedRef.current) {
      fetchedRef.current = true;
      setLoading(true);
      
      dataFetchFunc()
        .then(result => {
          setData(result);
          setLoading(false);
        })
        .catch(err => {
          setError(err);
          setLoading(false);
        });
    }
  }, [isIntersecting, dataFetchFunc]);
  
  return [ref, data, loading, error];
};

/**
 * Debounce function to limit the rate at which a function can fire
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait
 * @returns {Function} - Debounced function
 */
export const debounce = (func, wait) => {
  let timeout;
  
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle function to limit the rate at which a function can fire
 * @param {Function} func - Function to throttle
 * @param {number} limit - Milliseconds to limit
 * @returns {Function} - Throttled function
 */
export const throttle = (func, limit) => {
  let inThrottle;
  
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
};

/**
 * Memoize function to cache expensive function calls
 * @param {Function} fn - Function to memoize
 * @returns {Function} - Memoized function
 */
export const memoize = (fn) => {
  const cache = new Map();
  
  return (...args) => {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = fn(...args);
    cache.set(key, result);
    
    return result;
  };
};
