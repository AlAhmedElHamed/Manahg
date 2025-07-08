/**
 * Enhanced Error Handling Utility
 * 
 * This utility provides:
 * - Consistent error handling patterns across all dashboards
 * - User-friendly error messages with internationalization support
 * - Error logging and reporting
 * - Fallback data strategies
 * - Error recovery mechanisms
 */

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

// Error types
export const ERROR_TYPES = {
  NETWORK: 'NETWORK',
  AUTHENTICATION: 'AUTHENTICATION',
  AUTHORIZATION: 'AUTHORIZATION',
  VALIDATION: 'VALIDATION',
  SERVER: 'SERVER',
  TIMEOUT: 'TIMEOUT',
  UNKNOWN: 'UNKNOWN'
};

// Error severity levels
export const ERROR_SEVERITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

/**
 * Classify error based on error object
 * @param {Error} error - Error object
 * @returns {Object} Error classification
 */
const classifyError = (error) => {
  if (!error) {
    return { type: ERROR_TYPES.UNKNOWN, severity: ERROR_SEVERITY.LOW };
  }

  // Network errors
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
    return { type: ERROR_TYPES.NETWORK, severity: ERROR_SEVERITY.MEDIUM };
  }

  // HTTP status code based classification
  if (error.response?.status) {
    const status = error.response.status;
    
    if (status === 401) {
      return { type: ERROR_TYPES.AUTHENTICATION, severity: ERROR_SEVERITY.HIGH };
    }
    
    if (status === 403) {
      return { type: ERROR_TYPES.AUTHORIZATION, severity: ERROR_SEVERITY.HIGH };
    }
    
    if (status >= 400 && status < 500) {
      return { type: ERROR_TYPES.VALIDATION, severity: ERROR_SEVERITY.MEDIUM };
    }
    
    if (status >= 500) {
      return { type: ERROR_TYPES.SERVER, severity: ERROR_SEVERITY.HIGH };
    }
  }

  // Timeout errors
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return { type: ERROR_TYPES.TIMEOUT, severity: ERROR_SEVERITY.MEDIUM };
  }

  return { type: ERROR_TYPES.UNKNOWN, severity: ERROR_SEVERITY.LOW };
};

/**
 * Get user-friendly error message
 * @param {Error} error - Error object
 * @param {Function} t - Translation function
 * @returns {string} User-friendly error message
 */
const getUserFriendlyMessage = (error, t) => {
  const { type } = classifyError(error);
  
  const messages = {
    [ERROR_TYPES.NETWORK]: t('errors.network', 'Network connection error. Please check your internet connection and try again.'),
    [ERROR_TYPES.AUTHENTICATION]: t('errors.authentication', 'Your session has expired. Please log in again.'),
    [ERROR_TYPES.AUTHORIZATION]: t('errors.authorization', 'You do not have permission to access this resource.'),
    [ERROR_TYPES.VALIDATION]: t('errors.validation', 'Invalid data provided. Please check your input and try again.'),
    [ERROR_TYPES.SERVER]: t('errors.server', 'Server error occurred. Please try again later.'),
    [ERROR_TYPES.TIMEOUT]: t('errors.timeout', 'Request timed out. Please try again.'),
    [ERROR_TYPES.UNKNOWN]: t('errors.unknown', 'An unexpected error occurred. Please try again.')
  };
  
  return messages[type] || messages[ERROR_TYPES.UNKNOWN];
};

/**
 * Log error for monitoring and debugging
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 */
const logError = (error, context = {}) => {
  const { type, severity } = classifyError(error);
  
  const errorLog = {
    timestamp: new Date().toISOString(),
    type,
    severity,
    message: error.message,
    stack: error.stack,
    context,
    userAgent: navigator.userAgent,
    url: window.location.href
  };
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.group(`🚨 Error [${severity}] - ${type}`);
    console.error('Error:', error);
    console.log('Context:', context);
    console.log('Full Log:', errorLog);
    console.groupEnd();
  }
  
  // In production, you would send this to your error monitoring service
  // Example: Sentry, LogRocket, Bugsnag, etc.
  if (process.env.NODE_ENV === 'production' && severity !== ERROR_SEVERITY.LOW) {
    // sendToErrorMonitoring(errorLog);
  }
};

/**
 * Custom hook for enhanced error handling
 * @param {Object} options - Configuration options
 */
export const useEnhancedErrorHandling = (options = {}) => {
  const { t } = useTranslation('common');
  const {
    fallbackData = null,
    onError = null,
    enableLogging = true,
    context = {}
  } = options;
  
  const [error, setError] = useState(null);
  const [hasError, setHasError] = useState(false);
  
  const handleError = useCallback((err, additionalContext = {}) => {
    const fullContext = { ...context, ...additionalContext };
    
    // Log error if enabled
    if (enableLogging) {
      logError(err, fullContext);
    }
    
    // Set error state
    setError({
      original: err,
      classification: classifyError(err),
      userMessage: getUserFriendlyMessage(err, t),
      context: fullContext,
      timestamp: new Date().toISOString()
    });
    setHasError(true);
    
    // Call custom error handler if provided
    if (onError) {
      onError(err, fullContext);
    }
  }, [t, context, enableLogging, onError]);
  
  const clearError = useCallback(() => {
    setError(null);
    setHasError(false);
  }, []);
  
  const retry = useCallback((retryFunction) => {
    clearError();
    if (retryFunction) {
      retryFunction();
    }
  }, [clearError]);
  
  return {
    error,
    hasError,
    handleError,
    clearError,
    retry,
    fallbackData
  };
};

/**
 * Higher-order component for error boundary
 * @param {React.Component} WrappedComponent - Component to wrap
 * @param {Object} options - Configuration options
 */
export const withErrorHandling = (WrappedComponent, options = {}) => {
  return function ErrorHandledComponent(props) {
    const errorHandling = useEnhancedErrorHandling(options);
    
    return (
      <WrappedComponent
        {...props}
        errorHandling={errorHandling}
      />
    );
  };
};

/**
 * Error boundary component
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    logError(error, { errorInfo, component: 'ErrorBoundary' });
  }
  
  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>We're sorry, but something unexpected happened.</p>
          <button onClick={() => window.location.reload()}>
            Refresh Page
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}

/**
 * Async error handler wrapper
 * @param {Function} asyncFunction - Async function to wrap
 * @param {Object} options - Configuration options
 */
export const withAsyncErrorHandling = (asyncFunction, options = {}) => {
  return async (...args) => {
    try {
      return await asyncFunction(...args);
    } catch (error) {
      const { onError, fallbackValue = null } = options;
      
      logError(error, { function: asyncFunction.name, args });
      
      if (onError) {
        onError(error);
      }
      
      return fallbackValue;
    }
  };
};

/**
 * Create error-safe API service wrapper
 * @param {Object} service - API service object
 * @param {Object} options - Configuration options
 */
export const createErrorSafeService = (service, options = {}) => {
  const { defaultFallback = null, enableLogging = true } = options;
  
  const wrappedService = {};
  
  Object.keys(service).forEach(methodName => {
    if (typeof service[methodName] === 'function') {
      wrappedService[methodName] = withAsyncErrorHandling(
        service[methodName].bind(service),
        {
          fallbackValue: defaultFallback,
          onError: enableLogging ? (error) => {
            logError(error, { service: service.constructor.name, method: methodName });
          } : null
        }
      );
    } else {
      wrappedService[methodName] = service[methodName];
    }
  });
  
  return wrappedService;
};

export default {
  useEnhancedErrorHandling,
  withErrorHandling,
  ErrorBoundary,
  withAsyncErrorHandling,
  createErrorSafeService,
  ERROR_TYPES,
  ERROR_SEVERITY
};