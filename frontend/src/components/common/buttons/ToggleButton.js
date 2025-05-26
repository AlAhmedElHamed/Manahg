import React, {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import './ToggleButton.css';

/**
 * ToggleButton component for toggling between two states
 * 
 * @param {Object} props - Component props
 * @param {boolean} props.checked - Whether the toggle is checked
 * @param {function} props.onChange - Change handler
 * @param {string} props.variant - Button variant (primary, secondary, success, danger, warning, info)
 * @param {string} props.size - Button size (sm, md, lg)
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {React.ReactNode} props.children - Button content
 * @param {string} props.className - Additional CSS classes
 */
const ToggleButton = ({
  checked = false,
  onChange,
  variant = 'primary',
  size = 'md',
  disabled = false,
  children,
  className = '',
  ...rest
}) => {
  const [isChecked, setIsChecked] = useState(checked);

  const handleChange = (e) => {
    if (!disabled) {
      const newChecked = !isChecked;
      setIsChecked(newChecked);
      if (onChange) {
        onChange(newChecked, e);
      }
    }
  };

  const toggleClasses = [
    'toggle-btn',
    `toggle-btn-${variant}`,
    `toggle-btn-${size}`,
    isChecked ? 'toggle-btn-checked' : '',
    disabled ? 'toggle-btn-disabled' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={toggleClasses}
      aria-pressed={isChecked}
      onClick={handleChange}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
};

ToggleButton.propTypes = {
  checked: PropTypes.bool,
  onChange: PropTypes.func,
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'info']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled: PropTypes.bool,
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};

export default ToggleButton;
