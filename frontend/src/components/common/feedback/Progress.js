import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './Progress.css';

/**
 * Progress indicator component
 * 
 * @param {Object} props - Component props
 * @param {number} props.value - Current progress value (0-100)
 * @param {string} props.variant - Progress variant (primary, secondary, success, danger, warning, info)
 * @param {string} props.size - Progress size (sm, md, lg)
 * @param {boolean} props.showLabel - Whether to show the progress label
 * @param {boolean} props.striped - Whether to show striped effect
 * @param {boolean} props.animated - Whether to animate the stripes
 * @param {string} props.className - Additional CSS classes
 */
const Progress = ({
  value = 0,
  variant = 'primary',
  size = 'md',
  showLabel = false,
  striped = false,
  animated = false,
  className = '',
  ...rest
}) => {
  // Ensure value is between 0 and 100
  const normalizedValue = Math.min(Math.max(0, value), 100);
  
  const progressClasses = [
    'progress',
    `progress-${size}`,
    className
  ].filter(Boolean).join(' ');

  const barClasses = [
    'progress-bar',
    `progress-bar-${variant}`,
    striped ? 'progress-bar-striped' : '',
    animated ? 'progress-bar-animated' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={progressClasses} role="progressbar" aria-valuenow={normalizedValue} aria-valuemin="0" aria-valuemax="100" {...rest}>
      <div 
        className={barClasses} 
        style={{ width: `${normalizedValue}%` }}
      >
        {showLabel && <span className="progress-label">{Math.round(normalizedValue)}%</span>}
      </div>
    </div>
  );
};

Progress.propTypes = {
  value: PropTypes.number,
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'info']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  showLabel: PropTypes.bool,
  striped: PropTypes.bool,
  animated: PropTypes.bool,
  className: PropTypes.string
};

export default Progress;
