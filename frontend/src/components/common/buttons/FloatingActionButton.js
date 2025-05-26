import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './FloatingActionButton.css';

/**
 * FloatingActionButton component for primary actions
 * 
 * @param {Object} props - Component props
 * @param {string} props.variant - Button variant (primary, secondary, success, danger, warning, info)
 * @param {string} props.size - Button size (sm, md, lg)
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {function} props.onClick - Click handler
 * @param {React.ReactNode} props.children - Button content (typically an icon)
 * @param {string} props.position - Position of the FAB (bottom-right, bottom-left, top-right, top-left)
 * @param {string} props.className - Additional CSS classes
 */
const FloatingActionButton = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  children,
  position = 'bottom-right',
  className = '',
  ...rest
}) => {
  const fabClasses = [
    'fab',
    `fab-${variant}`,
    `fab-${size}`,
    `fab-${position}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={fabClasses}
      disabled={disabled}
      onClick={onClick}
      aria-label="floating action button"
      {...rest}
    >
      {children}
    </button>
  );
};

FloatingActionButton.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'info']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node.isRequired,
  position: PropTypes.oneOf(['bottom-right', 'bottom-left', 'top-right', 'top-left', 'center']),
  className: PropTypes.string
};

export default FloatingActionButton;
