import React, {forwardRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Radio.css';

/**
 * Radio component for option selection
 * @param {string} name - Radio name
 * @param {string} id - Radio ID
 * @param {string|number} value - Radio value
 * @param {boolean} checked - Whether the radio is checked
 * @param {string} label - Radio label
 * @param {string} className - Additional CSS class
 * @param {boolean} disabled - Whether the radio is disabled
 * @param {boolean} required - Whether the radio is required
 * @param {function} onChange - Change event handler
 * @param {function} onBlur - Blur event handler
 * @param {function} onFocus - Focus event handler
 * @param {object} rest - Additional props to pass to the radio element
 */
const Radio = forwardRef(({
  name,
  id = `${name}-${value}`,
  value,
  checked = false,
  label,
  className = '',
  disabled = false,
  required = false,
  onChange,
  onBlur,
  onFocus,
  ...rest
}, ref) => {
  // Determine radio classes
  const radioClasses = [
    'form-check-input',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className="form-check radio">
      <input
        ref={ref}
        type="radio"
        name={name}
        id={id}
        value={value}
        checked={checked}
        className={radioClasses}
        disabled={disabled}
        required={required}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-required={required ? 'true' : undefined}
        {...rest}
      />
      
      {label && (
        <label className="form-check-label" htmlFor={id}>
          {label}
        </label>
      )}
    </div>
  );
});

Radio.displayName = 'Radio';

Radio.propTypes = {
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  checked: PropTypes.bool,
  label: PropTypes.node,
  className: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func
};

export default Radio;
