import React from 'react';
import PropTypes from 'prop-types';
import './StyledInput.css';

/**
 * StyledInput Component
 * 
 * A reusable input component with enhanced styling for both light and dark modes
 */
const StyledInput = ({
  type = 'text',
  id,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  icon,
  togglePassword,
  showPassword,
  label,
  className = '',
  autocomplete
}) => {
  return (
    <div className={`styled-input-group ${className}`}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className="styled-input-wrapper">
        {icon && (
          <div className="styled-input-icon" data-testid={`icon-${name}`}>
            {icon}
          </div>
        )}
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={icon ? 'with-icon' : ''}
          autoComplete={autocomplete || (type === 'password' ? (name.includes('confirm') ? 'new-password' : 'current-password') : type === 'email' ? 'email' : undefined)}
        />
        {togglePassword && (
          <button 
            type="button" 
            className="styled-password-toggle" 
            onClick={togglePassword}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <span role="img" aria-label="Hide password">👁️</span> : <span role="img" aria-label="Show password">👁️‍🗨️</span>}
          </button>
        )}
      </div>
    </div>
  );
};

StyledInput.propTypes = {
  type: PropTypes.string,
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  icon: PropTypes.element,
  togglePassword: PropTypes.func,
  showPassword: PropTypes.bool,
  label: PropTypes.string,
  className: PropTypes.string,
  autocomplete: PropTypes.string
};

export default StyledInput;
