import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './Spinner.css';

/**
 * Spinner component for loading states
 * 
 * @param {Object} props - Component props
 * @param {string} props.variant - Spinner variant (primary, secondary, success, danger, warning, info, light, dark)
 * @param {string} props.size - Spinner size (sm, md, lg)
 * @param {string} props.type - Spinner type (border, grow, dots)
 * @param {boolean} props.fullScreen - Whether to display the spinner as a full screen overlay
 * @param {string} props.label - Accessibility label for the spinner
 * @param {string} props.className - Additional CSS classes
 */
const Spinner = ({
  variant = 'primary',
  size = 'md',
  type = 'border',
  fullScreen = false,
  label = 'Loading...',
  className = '',
  ...rest
}) => {
  const spinnerClasses = [
    `spinner-${type}`,
    `spinner-${type}-${size}`,
    `text-${variant}`,
    className
  ].filter(Boolean).join(' ');

  const spinner = (
    <div 
      className={spinnerClasses} 
      role="status"
      {...rest}
    >
      {type === 'dots' && (
        <>
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </>
      )}
      <span className="visually-hidden">{label}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="spinner-fullscreen">
        {spinner}
      </div>
    );
  }

  return spinner;
};

Spinner.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  type: PropTypes.oneOf(['border', 'grow', 'dots']),
  fullScreen: PropTypes.bool,
  label: PropTypes.string,
  className: PropTypes.string
};

export default Spinner;
