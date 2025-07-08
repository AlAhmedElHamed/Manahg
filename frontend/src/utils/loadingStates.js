/**
 * Comprehensive Loading States Utility
 * 
 * This utility provides:
 * - Consistent loading indicators across all dashboards
 * - Multiple loading state types (initial, refreshing, submitting, etc.)
 * - Skeleton loading components
 * - Progress indicators
 * - Loading state management hooks
 */

import React, { useState, useCallback, useEffect } from 'react';
import { FaSpinner, FaSync, FaCheck, FaExclamationTriangle } from 'react-icons/fa';
import './LoadingStates.css';

// Loading state types
export const LOADING_TYPES = {
  INITIAL: 'INITIAL',
  REFRESHING: 'REFRESHING',
  SUBMITTING: 'SUBMITTING',
  LOADING_MORE: 'LOADING_MORE',
  SAVING: 'SAVING',
  DELETING: 'DELETING'
};

// Loading state status
export const LOADING_STATUS = {
  IDLE: 'IDLE',
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR'
};

/**
 * Custom hook for managing loading states
 * @param {Object} options - Configuration options
 */
export const useLoadingState = (options = {}) => {
  const {
    initialLoading = false,
    autoReset = true,
    resetDelay = 2000
  } = options;
  
  const [loadingStates, setLoadingStates] = useState({
    [LOADING_TYPES.INITIAL]: initialLoading,
    [LOADING_TYPES.REFRESHING]: false,
    [LOADING_TYPES.SUBMITTING]: false,
    [LOADING_TYPES.LOADING_MORE]: false,
    [LOADING_TYPES.SAVING]: false,
    [LOADING_TYPES.DELETING]: false
  });
  
  const [status, setStatus] = useState(LOADING_STATUS.IDLE);
  const [message, setMessage] = useState('');
  
  const setLoading = useCallback((type, isLoading, statusMessage = '') => {
    setLoadingStates(prev => ({
      ...prev,
      [type]: isLoading
    }));
    
    if (isLoading) {
      setStatus(LOADING_STATUS.LOADING);
      setMessage(statusMessage);
    } else {
      setStatus(LOADING_STATUS.IDLE);
      setMessage('');
    }
  }, []);
  
  const setSuccess = useCallback((successMessage = 'Success!') => {
    setStatus(LOADING_STATUS.SUCCESS);
    setMessage(successMessage);
    
    if (autoReset) {
      setTimeout(() => {
        setStatus(LOADING_STATUS.IDLE);
        setMessage('');
      }, resetDelay);
    }
  }, [autoReset, resetDelay]);
  
  const setError = useCallback((errorMessage = 'An error occurred') => {
    setStatus(LOADING_STATUS.ERROR);
    setMessage(errorMessage);
    
    // Reset all loading states on error
    setLoadingStates({
      [LOADING_TYPES.INITIAL]: false,
      [LOADING_TYPES.REFRESHING]: false,
      [LOADING_TYPES.SUBMITTING]: false,
      [LOADING_TYPES.LOADING_MORE]: false,
      [LOADING_TYPES.SAVING]: false,
      [LOADING_TYPES.DELETING]: false
    });
  }, []);
  
  const reset = useCallback(() => {
    setLoadingStates({
      [LOADING_TYPES.INITIAL]: false,
      [LOADING_TYPES.REFRESHING]: false,
      [LOADING_TYPES.SUBMITTING]: false,
      [LOADING_TYPES.LOADING_MORE]: false,
      [LOADING_TYPES.SAVING]: false,
      [LOADING_TYPES.DELETING]: false
    });
    setStatus(LOADING_STATUS.IDLE);
    setMessage('');
  }, []);
  
  const isAnyLoading = Object.values(loadingStates).some(Boolean);
  
  return {
    loadingStates,
    status,
    message,
    isAnyLoading,
    setLoading,
    setSuccess,
    setError,
    reset
  };
};

/**
 * Spinner component with different variants
 */
export const Spinner = ({ size = 'medium', color = 'primary', className = '' }) => {
  const sizeClasses = {
    small: 'spinner-small',
    medium: 'spinner-medium',
    large: 'spinner-large'
  };
  
  const colorClasses = {
    primary: 'spinner-primary',
    secondary: 'spinner-secondary',
    success: 'spinner-success',
    warning: 'spinner-warning',
    danger: 'spinner-danger'
  };
  
  return (
    <FaSpinner 
      className={`spinner ${sizeClasses[size]} ${colorClasses[color]} ${className}`}
    />
  );
};

/**
 * Loading overlay component
 */
export const LoadingOverlay = ({ 
  isVisible, 
  message = 'Loading...', 
  type = LOADING_TYPES.INITIAL,
  children 
}) => {
  if (!isVisible) return children;
  
  const getIcon = () => {
    switch (type) {
      case LOADING_TYPES.REFRESHING:
        return <FaSync className="loading-icon loading-icon-spin" />;
      case LOADING_TYPES.SAVING:
        return <Spinner size="medium" color="success" />;
      case LOADING_TYPES.DELETING:
        return <Spinner size="medium" color="danger" />;
      default:
        return <Spinner size="large" color="primary" />;
    }
  };
  
  return (
    <div className="loading-overlay-container">
      {children}
      <div className="loading-overlay">
        <div className="loading-content">
          {getIcon()}
          <p className="loading-message">{message}</p>
        </div>
      </div>
    </div>
  );
};

/**
 * Skeleton loading component for cards
 */
export const SkeletonCard = ({ width = '100%', height = '200px', className = '' }) => {
  return (
    <div 
      className={`skeleton-card ${className}`}
      style={{ width, height }}
    >
      <div className="skeleton-header">
        <div className="skeleton-avatar"></div>
        <div className="skeleton-text skeleton-text-title"></div>
      </div>
      <div className="skeleton-body">
        <div className="skeleton-text skeleton-text-line"></div>
        <div className="skeleton-text skeleton-text-line"></div>
        <div className="skeleton-text skeleton-text-line skeleton-text-short"></div>
      </div>
    </div>
  );
};

/**
 * Skeleton loading component for tables
 */
export const SkeletonTable = ({ rows = 5, columns = 4, className = '' }) => {
  return (
    <div className={`skeleton-table ${className}`}>
      <div className="skeleton-table-header">
        {Array.from({ length: columns }, (_, index) => (
          <div key={index} className="skeleton-table-header-cell">
            <div className="skeleton-text skeleton-text-header"></div>
          </div>
        ))}
      </div>
      <div className="skeleton-table-body">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div key={rowIndex} className="skeleton-table-row">
            {Array.from({ length: columns }, (_, colIndex) => (
              <div key={colIndex} className="skeleton-table-cell">
                <div className="skeleton-text skeleton-text-cell"></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Progress bar component
 */
export const ProgressBar = ({ 
  progress = 0, 
  showPercentage = true, 
  color = 'primary',
  size = 'medium',
  className = '' 
}) => {
  const colorClasses = {
    primary: 'progress-primary',
    secondary: 'progress-secondary',
    success: 'progress-success',
    warning: 'progress-warning',
    danger: 'progress-danger'
  };
  
  const sizeClasses = {
    small: 'progress-small',
    medium: 'progress-medium',
    large: 'progress-large'
  };
  
  return (
    <div className={`progress-container ${sizeClasses[size]} ${className}`}>
      <div className={`progress-bar ${colorClasses[color]}`}>
        <div 
          className="progress-fill"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        ></div>
      </div>
      {showPercentage && (
        <span className="progress-percentage">
          {Math.round(progress)}%
        </span>
      )}
    </div>
  );
};

/**
 * Status indicator component
 */
export const StatusIndicator = ({ status, message, className = '' }) => {
  const getStatusIcon = () => {
    switch (status) {
      case LOADING_STATUS.LOADING:
        return <Spinner size="small" />;
      case LOADING_STATUS.SUCCESS:
        return <FaCheck className="status-icon status-success" />;
      case LOADING_STATUS.ERROR:
        return <FaExclamationTriangle className="status-icon status-error" />;
      default:
        return null;
    }
  };
  
  const getStatusClass = () => {
    switch (status) {
      case LOADING_STATUS.LOADING:
        return 'status-loading';
      case LOADING_STATUS.SUCCESS:
        return 'status-success';
      case LOADING_STATUS.ERROR:
        return 'status-error';
      default:
        return 'status-idle';
    }
  };
  
  if (status === LOADING_STATUS.IDLE && !message) {
    return null;
  }
  
  return (
    <div className={`status-indicator ${getStatusClass()} ${className}`}>
      {getStatusIcon()}
      {message && <span className="status-message">{message}</span>}
    </div>
  );
};

/**
 * Loading button component
 */
export const LoadingButton = ({ 
  children, 
  loading = false, 
  loadingText = 'Loading...', 
  disabled = false,
  onClick,
  className = '',
  ...props 
}) => {
  return (
    <button
      className={`loading-button ${loading ? 'loading' : ''} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <>
          <Spinner size="small" className="button-spinner" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
};

/**
 * Higher-order component for adding loading states
 */
export const withLoadingStates = (WrappedComponent, options = {}) => {
  return function LoadingStateComponent(props) {
    const loadingState = useLoadingState(options);
    
    return (
      <WrappedComponent
        {...props}
        loadingState={loadingState}
      />
    );
  };
};

export default {
  useLoadingState,
  Spinner,
  LoadingOverlay,
  SkeletonCard,
  SkeletonTable,
  ProgressBar,
  StatusIndicator,
  LoadingButton,
  withLoadingStates,
  LOADING_TYPES,
  LOADING_STATUS
};