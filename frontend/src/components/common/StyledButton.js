import React from 'react';
import PropTypes from 'prop-types';
import './StyledButton.css';

/**
 * StyledButton Component
 * 
 * A reusable button component with enhanced styling for both light and dark modes
 */
const StyledButton = ({
  type = 'button',
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  children,
  className = '',
  icon
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`styled-button ${variant} ${size} ${fullWidth ? 'full-width' : ''} ${className}`}
    >
      {icon && <span className="button-icon">{icon}</span>}
      <span className="button-text">{children}</span>
    </button>
  );
};

StyledButton.propTypes = {
  type: PropTypes.string,
  onClick: PropTypes.func,
  disabled: PropTypes.bool,
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline', 'text', 'social']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  fullWidth: PropTypes.bool,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  icon: PropTypes.element
};

export default StyledButton;
