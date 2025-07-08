/**
 * Optimized Data Fetching Utility
 * 
 * This utility provides:
 * - Centralized data fetching with caching
 * - Request deduplication to prevent redundant API calls
 * - Consistent error handling and retry logic
 * - Performance monitoring and optimization
 * - Loading state management
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import performanceMonitor from './performanceMonitor';

// Cache for storing API responses
const cache = new Map();
const pendingRequests = new Map();

// Default cache duration (5 minutes)
const DEFAULT_CACHE_DURATION = 5 * 60 * 1000;

/**
 * Cache key generator
 * @param {string} endpoint - API endpoint
 * @param {Object} params - Request parameters
 * @returns {string} Cache key
 */
const generateCacheKey = (endpoint, params = {}) => {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((result, key) => {
      result[key] = params[key];
      return result;
    }, {});
  return `${endpoint}:${JSON.stringify(sortedParams)}`;
};

/**
 * Check if cached data is still valid
 * @param {Object} cacheEntry - Cache entry
 * @returns {boolean} Whether cache is valid
 */
const isCacheValid = (cacheEntry) => {
  if (!cacheEntry) return false;
  return Date.now() - cacheEntry.timestamp < cacheEntry.duration;
};

/**
 * Optimized fetch function with caching and deduplication
 * @param {Function} fetchFunction - Function to fetch data
 * @param {string} cacheKey - Cache key
 * @param {number} cacheDuration - Cache duration in milliseconds
 * @returns {Promise} Promise with data
 */
const optimizedFetch = async (fetchFunction, cacheKey, cacheDuration = DEFAULT_CACHE_DURATION) => {
  // Check cache first
  const cachedData = cache.get(cacheKey);
  if (isCacheValid(cachedData)) {
    return cachedData.data;
  }

  // Check if request is already pending
  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  // Create new request
  const requestPromise = (async () => {
    try {
      performanceMonitor.startTiming(`fetch_${cacheKey}`);
      const data = await fetchFunction();
      
      // Cache the result
      cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
        duration: cacheDuration
      });
      
      performanceMonitor.endTiming(`fetch_${cacheKey}`);
      return data;
    } catch (error) {
      console.error(`Error fetching ${cacheKey}:`, error);
      throw error;
    } finally {
      pendingRequests.delete(cacheKey);
    }
  })();

  pendingRequests.set(cacheKey, requestPromise);
  return requestPromise;
};

/**
 * Custom hook for optimized data fetching
 * @param {Function} fetchFunction - Function to fetch data
 * @param {Array} dependencies - Dependencies for useEffect
 * @param {Object} options - Configuration options
 */
export const useOptimizedFetch = (fetchFunction, dependencies = [], options = {}) => {
  const {
    cacheKey,
    cacheDuration = DEFAULT_CACHE_DURATION,
    retryAttempts = 3,
    retryDelay = 1000,
    fallbackData = null,
    onError = null,
    onSuccess = null
  } = options;

  const [data, setData] = useState(fallbackData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const retryCountRef = useRef(0);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const result = await optimizedFetch(
        fetchFunction,
        cacheKey || `default_${Date.now()}`,
        cacheDuration
      );

      setData(result);
      retryCountRef.current = 0;
      
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      
      // Retry logic
      if (retryCountRef.current < retryAttempts) {
        retryCountRef.current++;
        setTimeout(() => {
          fetchData(isRefresh);
        }, retryDelay * retryCountRef.current);
        return;
      }

      setError(err);
      
      // Use fallback data if available
      if (fallbackData !== null) {
        setData(fallbackData);
      }
      
      if (onError) {
        onError(err);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchFunction, cacheKey, cacheDuration, retryAttempts, retryDelay, fallbackData, onError, onSuccess]);

  const refresh = useCallback(() => {
    // Clear cache for this key
    if (cacheKey) {
      cache.delete(cacheKey);
    }
    fetchData(true);
  }, [fetchData, cacheKey]);

  useEffect(() => {
    fetchData();
  }, dependencies);

  return {
    data,
    loading,
    error,
    refreshing,
    refresh
  };
};

/**
 * Batch fetch multiple data sources
 * @param {Array} fetchConfigs - Array of fetch configurations
 * @returns {Object} Hook return object
 */
export const useBatchFetch = (fetchConfigs) => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrors({});

      const promises = fetchConfigs.map(async (config) => {
        try {
          const result = await optimizedFetch(
            config.fetchFunction,
            config.cacheKey,
            config.cacheDuration
          );
          return { key: config.key, data: result, error: null };
        } catch (error) {
          return { key: config.key, data: config.fallbackData || null, error };
        }
      });

      const results = await Promise.all(promises);
      
      const newData = {};
      const newErrors = {};
      
      results.forEach(({ key, data, error }) => {
        newData[key] = data;
        if (error) {
          newErrors[key] = error;
        }
      });

      setData(newData);
      setErrors(newErrors);
    } catch (error) {
      console.error('Batch fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchConfigs]);

  const refresh = useCallback(() => {
    // Clear cache for all keys
    fetchConfigs.forEach(config => {
      if (config.cacheKey) {
        cache.delete(config.cacheKey);
      }
    });
    fetchAll(true);
  }, [fetchAll, fetchConfigs]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    data,
    loading,
    errors,
    refreshing,
    refresh
  };
};

/**
 * Clear all cache entries
 */
export const clearCache = () => {
  cache.clear();
  pendingRequests.clear();
};

/**
 * Clear specific cache entry
 * @param {string} cacheKey - Cache key to clear
 */
export const clearCacheEntry = (cacheKey) => {
  cache.delete(cacheKey);
  pendingRequests.delete(cacheKey);
};

/**
 * Get cache statistics
 * @returns {Object} Cache statistics
 */
export const getCacheStats = () => {
  const totalEntries = cache.size;
  const validEntries = Array.from(cache.values()).filter(isCacheValid).length;
  const pendingRequests = pendingRequests.size;
  
  return {
    totalEntries,
    validEntries,
    expiredEntries: totalEntries - validEntries,
    pendingRequests
  };
};

export default {
  useOptimizedFetch,
  useBatchFetch,
  clearCache,
  clearCacheEntry,
  getCacheStats
};