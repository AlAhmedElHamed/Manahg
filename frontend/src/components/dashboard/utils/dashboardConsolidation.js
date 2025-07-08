/**
 * Dashboard Consolidation Utility
 * 
 * This utility helps manage and optimize multiple dashboard components by:
 * - Providing shared state management
 * - Implementing common data fetching patterns
 * - Offering reusable UI components
 * - Managing performance optimizations
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import performanceMonitor from '../../../utils/performanceMonitor';

/**
 * Custom hook for dashboard data fetching with performance monitoring
 * @param {Function} fetchFunction - Function to fetch dashboard data
 * @param {Array} dependencies - Dependencies for useEffect
 * @param {Object} options - Configuration options
 */
export const useDashboardData = (fetchFunction, dependencies = [], options = {}) => {
  const {
    enablePerformanceMonitoring = true,
    retryAttempts = 3,
    retryDelay = 1000,
    fallbackData = null,
    cacheKey = null,
    cacheDuration = 5 * 60 * 1000 // 5 minutes
  } = options;

  const [data, setData] = useState(fallbackData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  // Cache management
  const cache = useMemo(() => {
    if (typeof window !== 'undefined' && window.dashboardCache) {
      return window.dashboardCache;
    }
    if (typeof window !== 'undefined') {
      window.dashboardCache = new Map();
      return window.dashboardCache;
    }
    return new Map();
  }, []);

  const fetchWithRetry = useCallback(async (attempt = 1) => {
    try {
      setLoading(true);
      setError(null);

      // Check cache first
      if (cacheKey && cache.has(cacheKey)) {
        const cachedData = cache.get(cacheKey);
        const now = Date.now();
        
        if (now - cachedData.timestamp < cacheDuration) {
          setData(cachedData.data);
          setLoading(false);
          setLastFetch(cachedData.timestamp);
          return cachedData.data;
        }
      }

      let result;
      if (enablePerformanceMonitoring) {
        result = await performanceMonitor.monitorApiCall(
          `dashboard_${cacheKey || 'data'}`,
          fetchFunction()
        );
      } else {
        result = await fetchFunction();
      }

      // Cache the result
      if (cacheKey) {
        cache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
      }

      setData(result);
      setLastFetch(Date.now());
      setLoading(false);
      return result;
    } catch (err) {
      console.error(`Dashboard data fetch error (attempt ${attempt}):`, err);
      
      if (attempt < retryAttempts) {
        setTimeout(() => {
          fetchWithRetry(attempt + 1);
        }, retryDelay * attempt);
      } else {
        setError(err.message || 'Failed to fetch dashboard data');
        setLoading(false);
        
        // Use fallback data if available
        if (fallbackData) {
          setData(fallbackData);
        }
      }
    }
  }, [fetchFunction, retryAttempts, retryDelay, fallbackData, cacheKey, cacheDuration, cache, enablePerformanceMonitoring]);

  useEffect(() => {
    fetchWithRetry();
  }, dependencies);

  const refetch = useCallback(() => {
    // Clear cache for this key
    if (cacheKey && cache.has(cacheKey)) {
      cache.delete(cacheKey);
    }
    return fetchWithRetry();
  }, [fetchWithRetry, cacheKey, cache]);

  return {
    data,
    loading,
    error,
    refetch,
    lastFetch
  };
};

/**
 * Common dashboard statistics formatter
 */
export const formatDashboardStats = {
  currency: (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount || 0);
  },
  
  number: (num) => {
    return new Intl.NumberFormat('en-US').format(num || 0);
  },
  
  percentage: (value, decimals = 1) => {
    return `${(value || 0).toFixed(decimals)}%`;
  },
  
  compactNumber: (num) => {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(num || 0);
  },
  
  relativeTime: (date) => {
    if (!date) return 'N/A';
    
    const now = new Date();
    const targetDate = new Date(date);
    const diffInSeconds = Math.floor((now - targetDate) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  }
};

/**
 * Dashboard error boundary utility
 */
export const createDashboardErrorBoundary = (fallbackComponent) => {
  return class DashboardErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
      console.error('Dashboard Error:', error, errorInfo);
      
      // Log to performance monitor if available
      if (performanceMonitor) {
        performanceMonitor.startTiming('dashboard_error');
        performanceMonitor.endTiming('dashboard_error');
      }
    }

    render() {
      if (this.state.hasError) {
        return fallbackComponent || (
          <div className="dashboard-error">
            <h2>Something went wrong with the dashboard</h2>
            <button onClick={() => this.setState({ hasError: false, error: null })}>
              Try Again
            </button>
          </div>
        );
      }

      return this.props.children;
    }
  };
};

/**
 * Common dashboard loading states
 */
export const DashboardLoadingStates = {
  skeleton: (rows = 3) => (
    <div className="dashboard-skeleton">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row">
          <div className="skeleton-item"></div>
          <div className="skeleton-item"></div>
          <div className="skeleton-item"></div>
        </div>
      ))}
    </div>
  ),
  
  spinner: (message = 'Loading dashboard...') => (
    <div className="dashboard-loading">
      <div className="loading-spinner"></div>
      <p>{message}</p>
    </div>
  ),
  
  progressive: (loadedItems, totalItems) => (
    <div className="dashboard-progressive-loading">
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${(loadedItems / totalItems) * 100}%` }}
        ></div>
      </div>
      <p>Loading {loadedItems} of {totalItems} components...</p>
    </div>
  )
};

/**
 * Dashboard refresh utility
 */
export const useDashboardRefresh = (refreshFunctions = []) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    
    try {
      await Promise.all(refreshFunctions.map(fn => fn()));
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Dashboard refresh error:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshFunctions]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(refresh, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refresh]);

  return {
    refresh,
    isRefreshing,
    lastRefresh
  };
};

/**
 * Dashboard analytics tracking
 */
export const trackDashboardEvent = (eventName, properties = {}) => {
  // This would integrate with your analytics service
  if (typeof window !== 'undefined' && window.analytics) {
    window.analytics.track(`Dashboard: ${eventName}`, {
      timestamp: new Date().toISOString(),
      ...properties
    });
  }
  
  // Also log to performance monitor
  if (performanceMonitor) {
    console.log(`Dashboard Event: ${eventName}`, properties);
  }
};

export default {
  useDashboardData,
  formatDashboardStats,
  createDashboardErrorBoundary,
  DashboardLoadingStates,
  useDashboardRefresh,
  trackDashboardEvent
};