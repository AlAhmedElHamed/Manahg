import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { spinnerVariants } from '../../../utils/animations';
import './LoadingSpinner.css';

/**
 * LoadingSpinner Component
 * 
 * A customizable loading spinner with animation
 * 
 * @param {string} size - Size of the spinner (small, medium, large)
 * @param {string} color - Color of the spinner
 * @param {string} thickness - Thickness of the spinner line
 * @param {string} label - Accessible label for screen readers
 * @param {boolean} overlay - Whether to display the spinner with a background overlay
 */
const LoadingSpinner = ({
  size = 'medium',
  color = 'primary',
  thickness = 'normal',
  label = 'Loading...',
  overlay = false
}) => {
  const sizeClasses = {
    small: 'spinner-small',
    medium: 'spinner-medium',
    large: 'spinner-large'
  };
  
  const colorClasses = {
    primary: 'spinner-primary',
    secondary: 'spinner-secondary',
    success: 'spinner-success',
    danger: 'spinner-danger',
    warning: 'spinner-warning',
    info: 'spinner-info',
    light: 'spinner-light',
    dark: 'spinner-dark'
  };
  
  const thicknessClasses = {
    thin: 'spinner-thin',
    normal: 'spinner-normal',
    thick: 'spinner-thick'
  };
  
  const spinnerElement = (
    <div className="spinner-container">
      <motion.div
        className={`spinner ${sizeClasses[size] || ''} ${colorClasses[color] || ''} ${thicknessClasses[thickness] || ''}`}
        variants={spinnerVariants}
        animate="animate"
        aria-hidden="true"
      />
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
  
  if (overlay) {
    return (
      <div className="spinner-overlay">
        {spinnerElement}
      </div>
    );
  }
  
  return spinnerElement;
};

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  color: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark']),
  thickness: PropTypes.oneOf(['thin', 'normal', 'thick']),
  label: PropTypes.string,
  overlay: PropTypes.bool
};

export default LoadingSpinner;
