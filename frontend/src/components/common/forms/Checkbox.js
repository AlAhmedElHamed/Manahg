import React, {forwardRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Checkbox.css';

/**
 * Checkbox component for boolean input
 * @param {string} name - Checkbox name
 * @param {string} id - Checkbox ID
 * @param {boolean} checked - Whether the checkbox is checked
 * @param {string} label - Checkbox label
 * @param {string} className - Additional CSS class
 * @param {boolean} disabled - Whether the checkbox is disabled
 * @param {boolean} required - Whether the checkbox is required
 * @param {boolean} indeterminate - Whether the checkbox is in an indeterminate state
 * @param {function} onChange - Change event handler
 * @param {function} onBlur - Blur event handler
 * @param {function} onFocus - Focus event handler
 * @param {object} rest - Additional props to pass to the checkbox element
 */
const Checkbox = forwardRef(({
  name,
  id = name,
  checked = false,
  label,
  className = '',
  disabled = false,
  required = false,
  indeterminate = false,
  onChange,
  onBlur,
  onFocus,
  ...rest
}, ref) => {
  // Handle indeterminate state
  const checkboxRef = React.useRef(null);
  
  React.useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);
  
  // Combine refs
  const setRefs = (element) => {
    checkboxRef.current = element;
    
    if (ref) {
      if (typeof ref === 'function') {
        ref(element);
      } else {
        ref.current = element;
      }
    }
  };

  // Determine checkbox classes
  const checkboxClasses = [
    'form-check-input',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className="form-check checkbox">
      <input
        ref={setRefs}
        type="checkbox"
        name={name}
        id={id}
        checked={checked}
        className={checkboxClasses}
        disabled={disabled}
        required={required}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-checked={indeterminate ? 'mixed' : checked}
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

Checkbox.displayName = 'Checkbox';

Checkbox.propTypes = {
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  checked: PropTypes.bool,
  label: PropTypes.node,
  className: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  indeterminate: PropTypes.bool,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func
};

export default Checkbox;
