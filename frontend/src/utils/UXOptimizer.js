/**
 * UXOptimizer.js
 * Utility for optimizing user experience with improved loading states,
 * error handling, mobile responsiveness, and accessibility
 */

import React, { useState, useEffect } from 'react';
import './UXOptimizer.css';

/**
 * Loading state component with customizable appearance
 */
export const LoadingState = ({ 
  message = 'Loading...', 
  size = 'medium', 
  overlay = false,
  fullscreen = false,
  theme = 'light'
}) => {
  const containerClass = `loading-state ${size} ${theme} ${overlay ? 'overlay' : ''} ${fullscreen ? 'fullscreen' : ''}`;
  
  return (
    <div className={containerClass} role="alert" aria-live="polite">
      <div className="loading-spinner"></div>
      <p className="loading-message">{message}</p>
    </div>
  );
};

/**
 * Error state component with retry functionality
 */
export const ErrorState = ({
  message = 'Something went wrong',
  details = null,
  onRetry = null,
  theme = 'light',
  icon = true
}) => {
  return (
    <div className={`error-state ${theme}`} role="alert">
      {icon && <div className="error-icon">!</div>}
      <div className="error-content">
        <h4 className="error-message">{message}</h4>
        {details && <p className="error-details">{details}</p>}
        {onRetry && (
          <button 
            className="retry-button" 
            onClick={onRetry}
            aria-label="Retry"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Empty state component for when there's no data
 */
export const EmptyState = ({
  message = 'No data available',
  description = null,
  actionLabel = null,
  onAction = null,
  icon = null,
  theme = 'light'
}) => {
  return (
    <div className={`empty-state ${theme}`} role="status">
      {icon && <div className="empty-icon">{icon}</div>}
      <div className="empty-content">
        <h4 className="empty-message">{message}</h4>
        {description && <p className="empty-description">{description}</p>}
        {actionLabel && onAction && (
          <button 
            className="action-button" 
            onClick={onAction}
            aria-label={actionLabel}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Toast notification system for success/error messages
 */
export const useToast = () => {
  const [toasts, setToasts] = useState([]);
  
  const addToast = (message, type = 'info', duration = 5000) => {
    const id = Date.now();
    const newToast = { id, message, type, duration };
    
    setToasts(prevToasts => [...prevToasts, newToast]);
    
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    
    return id;
  };
  
  const removeToast = (id) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  };
  
  const ToastContainer = () => {
    return (
      <div className="toast-container" role="log" aria-live="polite">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`toast ${toast.type}`}
            role="alert"
          >
            <div className="toast-content">
              <span className="toast-message">{toast.message}</span>
            </div>
            <button 
              className="toast-close" 
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    );
  };
  
  return {
    addToast,
    removeToast,
    ToastContainer,
    success: (message, duration) => addToast(message, 'success', duration),
    error: (message, duration) => addToast(message, 'error', duration),
    info: (message, duration) => addToast(message, 'info', duration),
    warning: (message, duration) => addToast(message, 'warning', duration)
  };
};

/**
 * Hook for handling async operations with loading and error states
 */
export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  
  const execute = async (...params) => {
    setStatus('pending');
    setData(null);
    setError(null);
    
    try {
      const response = await asyncFunction(...params);
      setData(response);
      setStatus('success');
      return response;
    } catch (error) {
      setError(error);
      setStatus('error');
      throw error;
    }
  };
  
  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate]);
  
  return {
    execute,
    status,
    data,
    error,
    isLoading: status === 'pending',
    isSuccess: status === 'success',
    isError: status === 'error',
    isIdle: status === 'idle'
  };
};

/**
 * Responsive container that adapts to screen size
 */
export const ResponsiveContainer = ({ 
  children, 
  breakpoints = { sm: 576, md: 768, lg: 992, xl: 1200 },
  className = ''
}) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  const getBreakpointClass = () => {
    if (windowWidth < breakpoints.sm) return 'xs';
    if (windowWidth < breakpoints.md) return 'sm';
    if (windowWidth < breakpoints.lg) return 'md';
    if (windowWidth < breakpoints.xl) return 'lg';
    return 'xl';
  };
  
  return (
    <div className={`responsive-container ${getBreakpointClass()} ${className}`}>
      {children}
    </div>
  );
};

/**
 * Accessibility helper for keyboard navigation
 */
export const AccessibilityProvider = ({ children }) => {
  const [isUsingKeyboard, setIsUsingKeyboard] = useState(false);
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Tab') {
        setIsUsingKeyboard(true);
        document.body.classList.add('keyboard-user');
      }
    };
    
    const handleMouseDown = () => {
      setIsUsingKeyboard(false);
      document.body.classList.remove('keyboard-user');
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);
  
  return (
    <div className={`accessibility-provider ${isUsingKeyboard ? 'keyboard-focus' : ''}`}>
      {children}
    </div>
  );
};

/**
 * Error boundary component to catch and display errors
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to monitoring service
    console.error('Error caught by boundary:', error, errorInfo);
    
    // You could add error reporting service here
    // reportError(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-boundary">
          <h3>Something went wrong</h3>
          <p>The application encountered an unexpected error.</p>
          <button 
            onClick={() => window.location.reload()}
            aria-label="Reload page"
          >
            Reload Page
          </button>
          {this.props.showDetails && this.state.error && (
            <details className="error-details">
              <summary>Error Details</summary>
              <pre>{this.state.error.toString()}</pre>
              <pre>{this.state.errorInfo?.componentStack}</pre>
            </details>
          )}
        </div>
      );
    }
    
    return this.props.children;
  }
}

/**
 * Focus trap for modals and dialogs
 */
export const FocusTrap = ({ children, active = true }) => {
  const containerRef = React.useRef(null);
  
  useEffect(() => {
    if (!active) return;
    
    const container = containerRef.current;
    if (!container) return;
    
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };
    
    container.addEventListener('keydown', handleKeyDown);
    firstElement?.focus();
    
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [active]);
  
  return (
    <div ref={containerRef} className="focus-trap">
      {children}
    </div>
  );
};

/**
 * Skeleton loading component for content placeholders
 */
export const SkeletonLoader = ({ 
  type = 'text', 
  lines = 1, 
  width = '100%', 
  height = '20px',
  circle = false,
  className = ''
}) => {
  const renderLines = () => {
    const elements = [];
    
    for (let i = 0; i < lines; i++) {
      const style = {
        width: typeof width === 'object' ? width[i] || '100%' : width,
        height: typeof height === 'object' ? height[i] || '20px' : height,
        marginBottom: i < lines - 1 ? '10px' : '0'
      };
      
      elements.push(
        <div 
          key={i} 
          className={`skeleton-item ${circle ? 'circle' : ''}`} 
          style={style}
          aria-hidden="true"
        />
      );
    }
    
    return elements;
  };
  
  const getTypeClass = () => {
    switch (type) {
      case 'card': return 'skeleton-card';
      case 'image': return 'skeleton-image';
      case 'button': return 'skeleton-button';
      case 'text':
      default: return 'skeleton-text';
    }
  };
  
  return (
    <div className={`skeleton-loader ${getTypeClass()} ${className}`} role="status" aria-busy="true">
      {renderLines()}
      <span className="sr-only">Loading...</span>
    </div>
  );
};

/**
 * Responsive grid layout component
 */
export const ResponsiveGrid = ({ 
  children, 
  columns = { xs: 1, sm: 2, md: 3, lg: 4, xl: 5 },
  gap = '20px',
  className = ''
}) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  const getColumnCount = () => {
    if (windowWidth < 576) return columns.xs;
    if (windowWidth < 768) return columns.sm;
    if (windowWidth < 992) return columns.md;
    if (windowWidth < 1200) return columns.lg;
    return columns.xl;
  };
  
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${getColumnCount()}, 1fr)`,
    gap
  };
  
  return (
    <div className={`responsive-grid ${className}`} style={gridStyle}>
      {children}
    </div>
  );
};

/**
 * Scroll to top button that appears when scrolling down
 */
export const ScrollToTop = ({ 
  threshold = 300, 
  smooth = true, 
  children = null,
  className = ''
}) => {
  const [visible, setVisible] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.pageYOffset > threshold);
    };
    
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [threshold]);
  
  const scrollToTop = () => {
    if (smooth) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } else {
      window.scrollTo(0, 0);
    }
  };
  
  if (!visible) return null;
  
  return (
    <button 
      className={`scroll-to-top ${className}`} 
      onClick={scrollToTop}
      aria-label="Scroll to top"
    >
      {children || '↑'}
    </button>
  );
};
