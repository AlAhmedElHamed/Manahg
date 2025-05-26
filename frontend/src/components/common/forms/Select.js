import React, {forwardRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Select.css';

/**
 * Select component for dropdown selections
 * @param {string} name - Select name
 * @param {string} id - Select ID
 * @param {string|number} value - Selected value
 * @param {array} options - Array of options
 * @param {string} placeholder - Placeholder text
 * @param {string} className - Additional CSS class
 * @param {string} size - Select size (sm, md, lg)
 * @param {boolean} disabled - Whether the select is disabled
 * @param {boolean} required - Whether the select is required
 * @param {boolean} multiple - Whether multiple options can be selected
 * @param {function} onChange - Change event handler
 * @param {function} onBlur - Blur event handler
 * @param {function} onFocus - Focus event handler
 * @param {object} rest - Additional props to pass to the select element
 */
const Select = forwardRef(({
  name,
  id = name,
  value = '',
  options = [],
  placeholder = 'Select an option',
  className = '',
  size = 'md',
  disabled = false,
  required = false,
  multiple = false,
  onChange,
  onBlur,
  onFocus,
  ...rest
}, ref) => {
  // Determine select classes
  const selectClasses = [
    'form-control',
    'form-select',
    size === 'sm' ? 'form-control-sm' : '',
    size === 'lg' ? 'form-control-lg' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className="select-container">
      <select
        ref={ref}
        name={name}
        id={id}
        value={value}
        className={selectClasses}
        disabled={disabled}
        required={required}
        multiple={multiple}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-required={required ? 'true' : undefined}
        {...rest}
      >
        {placeholder && !multiple && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        
        {options.map((option) => {
          // Handle different option formats
          const optionValue = typeof option === 'object' ? option.value : option;
          const optionLabel = typeof option === 'object' ? option.label : option;
          const optionDisabled = typeof option === 'object' ? option.disabled : false;
          const optionGroup = typeof option === 'object' ? option.group : null;
          
          if (optionGroup) {
            return (
              <optgroup key={optionGroup} label={optionGroup}>
                {option.options.map((groupOption) => {
                  const groupOptionValue = typeof groupOption === 'object' ? groupOption.value : groupOption;
                  const groupOptionLabel = typeof groupOption === 'object' ? groupOption.label : groupOption;
                  const groupOptionDisabled = typeof groupOption === 'object' ? groupOption.disabled : false;
                  
                  return (
                    <option
                      key={groupOptionValue}
                      value={groupOptionValue}
                      disabled={groupOptionDisabled}
                    >
                      {groupOptionLabel}
                    </option>
                  );
                })}
              </optgroup>
            );
          }
          
          return (
            <option
              key={optionValue}
              value={optionValue}
              disabled={optionDisabled}
            >
              {optionLabel}
            </option>
          );
        })}
      </select>
      
      <div className="select-arrow"></div>
    </div>
  );
});

Select.displayName = 'Select';

Select.propTypes = {
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.array
  ]),
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.number,
      PropTypes.shape({
        value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        label: PropTypes.node.isRequired,
        disabled: PropTypes.bool,
        group: PropTypes.string
      }),
      PropTypes.shape({
        group: PropTypes.string.isRequired,
        options: PropTypes.arrayOf(
          PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number,
            PropTypes.shape({
              value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
              label: PropTypes.node.isRequired,
              disabled: PropTypes.bool
            })
          ])
        ).isRequired
      })
    ])
  ),
  placeholder: PropTypes.string,
  className: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  multiple: PropTypes.bool,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func
};

export default Select;
