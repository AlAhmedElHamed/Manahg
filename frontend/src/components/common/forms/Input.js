import React, {forwardRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Input.css';

/**
 * Input component for text input fields
 * @param {string} type - Input type (text, email, password, etc.)
 * @param {string} name - Input name
 * @param {string} id - Input ID
 * @param {string} value - Input value
 * @param {string} placeholder - Input placeholder
 * @param {string} className - Additional CSS class
 * @param {string} size - Input size (sm, md, lg)
 * @param {boolean} disabled - Whether the input is disabled
 * @param {boolean} readOnly - Whether the input is read-only
 * @param {boolean} required - Whether the input is required
 * @param {function} onChange - Change event handler
 * @param {function} onBlur - Blur event handler
 * @param {function} onFocus - Focus event handler
 * @param {node} prefix - Content to display before the input
 * @param {node} suffix - Content to display after the input
 * @param {object} rest - Additional props to pass to the input element
 */
const Input = forwardRef(({
  type = 'text',
  name,
  id = name,
  value = '',
  placeholder = '',
  className = '',
  size = 'md',
  disabled = false,
  readOnly = false,
  required = false,
  onChange,
  onBlur,
  onFocus,
  prefix,
  suffix,
  ...rest
}, ref) => {
  // Determine input classes
  const inputClasses = [
    'form-control',
    size === 'sm' ? 'form-control-sm' : '',
    size === 'lg' ? 'form-control-lg' : '',
    prefix ? 'has-prefix' : '',
    suffix ? 'has-suffix' : '',
    className
  ].filter(Boolean).join(' ');

  // Determine container classes
  const containerClasses = [
    'input-container',
    prefix ? 'with-prefix' : '',
    suffix ? 'with-suffix' : '',
    disabled ? 'disabled' : '',
    readOnly ? 'readonly' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      {prefix && <div className="input-prefix">{prefix}</div>}
      
      <input
        ref={ref}
        type={type}
        name={name}
        id={id}
        value={value}
        placeholder={placeholder}
        className={inputClasses}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-required={required ? 'true' : undefined}
        {...rest}
      />
      
      {suffix && <div className="input-suffix">{suffix}</div>}
    </div>
  );
});

Input.displayName = 'Input';

Input.propTypes = {
  type: PropTypes.string,
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  placeholder: PropTypes.string,
  className: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  required: PropTypes.bool,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func,
  prefix: PropTypes.node,
  suffix: PropTypes.node
};

export default Input;
