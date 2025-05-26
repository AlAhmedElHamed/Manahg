import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Toast.css';

/**
 * Toast notification component
 * 
 * @param {Object} props - Component props
 * @param {string} props.variant - Toast variant (success, error, warning, info)
 * @param {string} props.title - Toast title
 * @param {string} props.message - Toast message
 * @param {number} props.duration - Duration in milliseconds before auto-dismiss
 * @param {function} props.onClose - Function called when toast is closed
 * @param {boolean} props.isVisible - Whether the toast is visible
 * @param {string} props.position - Position of the toast
 */
const Toast = ({
  variant = 'info',
  title,
  message,
  duration = 5000,
  onClose,
  isVisible = true,
  position = 'top-right',
  ...rest
}) => {
  const [visible, setVisible] = useState(isVisible);

  useEffect(() => {
    setVisible(isVisible);
  }, [isVisible]);

  useEffect(() => {
    if (visible && duration !== 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration]);

  const handleClose = () => {
    setVisible(false);
    if (onClose) {
      onClose();
    }
  };

  const toastClasses = [
    'toast',
    `toast-${variant}`,
    `toast-${position}`,
    visible ? 'toast-visible' : 'toast-hidden'
  ].filter(Boolean).join(' ');

  // Icons based on variant
  const getIcon = () => {
    switch (variant) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  return (
    <div className={toastClasses} role="alert" aria-live="assertive" {...rest}>
      <div className="toast-icon">{getIcon()}</div>
      <div className="toast-content">
        {title && <div className="toast-title">{title}</div>}
        {message && <div className="toast-message">{message}</div>}
      </div>
      <button className="toast-close" onClick={handleClose} aria-label="Close">
        ✕
      </button>
    </div>
  );
};

Toast.propTypes = {
  variant: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
  title: PropTypes.string,
  message: PropTypes.string,
  duration: PropTypes.number,
  onClose: PropTypes.func,
  isVisible: PropTypes.bool,
  position: PropTypes.oneOf([
    'top-right', 
    'top-left', 
    'bottom-right', 
    'bottom-left', 
    'top-center', 
    'bottom-center'
  ])
};

export default Toast;
