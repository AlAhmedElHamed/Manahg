import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './Icon.css';

/**
 * Icon component for consistent icon usage throughout the application
 * @param {string} name - Icon name to display
 * @param {string} size - Size of the icon (sm, md, lg, xl)
 * @param {string} color - Color of the icon
 * @param {string} className - Additional classes to apply
 * @param {function} onClick - Click handler for the icon
 */
const Icon = ({ name, size, color, className, onClick }) => {
  const sizeClass = size ? `icon-${size}` : 'icon-md';
  const colorClass = color ? `icon-color-${color}` : '';
  const clickableClass = onClick ? 'icon-clickable' : '';
  
  return (
    <span 
      className={`icon icon-${name} ${sizeClass} ${colorClass} ${clickableClass} ${className || ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={name}
    >
      {/* Icon content will be rendered via CSS */}
    </span>
  );
};

Icon.propTypes = {
  name: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  color: PropTypes.string,
  className: PropTypes.string,
  onClick: PropTypes.func
};

Icon.defaultProps = {
  size: 'md',
  color: null,
  className: '',
  onClick: null
};

export default Icon;
