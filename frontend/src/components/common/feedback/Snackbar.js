import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Snackbar.css';

/**
 * Snackbar component for brief messages
 * 
 * @param {Object} props - Component props
 * @param {string} props.message - Snackbar message
 * @param {string} props.variant - Snackbar variant (default, success, error, warning, info)
 * @param {number} props.duration - Duration in milliseconds before auto-dismiss
 * @param {function} props.onClose - Function called when snackbar is closed
 * @param {boolean} props.isVisible - Whether the snackbar is visible
 * @param {string} props.position - Position of the snackbar
 * @param {string} props.actionText - Text for the action button
 * @param {function} props.onActionClick - Function called when action button is clicked
 */
const Snackbar = ({
  message,
  variant = 'default',
  duration = 5000,
  onClose,
  isVisible = true,
  position = 'bottom-center',
  actionText,
  onActionClick,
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

  const handleActionClick = (e) => {
    if (onActionClick) {
      onActionClick(e);
    }
    handleClose();
  };

  const snackbarClasses = [
    'snackbar',
    `snackbar-${variant}`,
    `snackbar-${position}`,
    visible ? 'snackbar-visible' : 'snackbar-hidden'
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={snackbarClasses} 
      role="alert" 
      aria-live="polite"
      {...rest}
    >
      <div className="snackbar-message">{message}</div>
      {actionText && (
        <button className="snackbar-action" onClick={handleActionClick}>
          {actionText}
        </button>
      )}
      <button className="snackbar-close" onClick={handleClose} aria-label="Close">
        ✕
      </button>
    </div>
  );
};

Snackbar.propTypes = {
  message: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(['default', 'success', 'error', 'warning', 'info']),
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
  ]),
  actionText: PropTypes.string,
  onActionClick: PropTypes.func
};

export default Snackbar;
