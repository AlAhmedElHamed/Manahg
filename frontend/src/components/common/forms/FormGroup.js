import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { useForm } from './Form';
import './FormGroup.css';

/**
 * FormGroup component for organizing form controls
 * @param {string} name - Field name
 * @param {node} label - Field label
 * @param {boolean} required - Whether the field is required
 * @param {node} children - Form control(s)
 * @param {node} helpText - Helper text for the field
 * @param {string} className - Additional CSS class
 * @param {string} labelClassName - Additional CSS class for label
 * @param {string} feedbackClassName - Additional CSS class for feedback
 * @param {boolean} showValidFeedback - Whether to show feedback for valid fields
 * @param {string} validFeedback - Custom valid feedback message
 * @param {string} invalidFeedback - Custom invalid feedback message
 * @param {string} layout - Layout of the form group (vertical or horizontal)
 * @param {object} rest - Additional props
 */
const FormGroup = ({
  name,
  label,
  required = false,
  children,
  helpText,
  className = '',
  labelClassName = '',
  feedbackClassName = '',
  showValidFeedback = false,
  validFeedback = 'Looks good!',
  invalidFeedback,
  layout = 'vertical',
  ...rest
}) => {
  // Get form context
  const form = useForm();
  
  // Check if field has been touched and has an error
  const isTouched = form.touched[name];
  const error = form.errors[name];
  const isInvalid = isTouched && error;
  const isValid = isTouched && !error;
  
  // Clone children and add form-specific props
  const formChildren = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        name,
        value: form.values[name] || '',
        onChange: form.handleChange,
        onBlur: form.handleBlur,
        'aria-invalid': isInvalid ? 'true' : undefined,
        'aria-describedby': `${name}-feedback`,
        className: `${child.props.className || ''} ${isInvalid ? 'is-invalid' : ''} ${isValid ? 'is-valid' : ''}`.trim(),
        required
      });
    }
    return child;
  });

  // Determine form group classes
  const formGroupClasses = [
    'form-group',
    layout === 'horizontal' ? 'form-group-horizontal' : '',
    className
  ].filter(Boolean).join(' ');

  // Determine label classes
  const labelClasses = [
    'form-label',
    labelClassName
  ].filter(Boolean).join(' ');

  return (
    <div className={formGroupClasses} {...rest}>
      {label && (
        <label htmlFor={name} className={labelClasses}>
          {label}
          {required && <span className="required-indicator">*</span>}
        </label>
      )}
      
      <div className="form-control-container">
        {formChildren}
        
        {helpText && (
          <div className="form-text" id={`${name}-help`}>
            {helpText}
          </div>
        )}
        
        {isInvalid && (
          <div 
            className={`invalid-feedback ${feedbackClassName}`}
            id={`${name}-feedback`}
          >
            {invalidFeedback || error}
          </div>
        )}
        
        {isValid && showValidFeedback && (
          <div 
            className={`valid-feedback ${feedbackClassName}`}
            id={`${name}-feedback`}
          >
            {validFeedback}
          </div>
        )}
      </div>
    </div>
  );
};

FormGroup.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.node,
  required: PropTypes.bool,
  children: PropTypes.node,
  helpText: PropTypes.node,
  className: PropTypes.string,
  labelClassName: PropTypes.string,
  feedbackClassName: PropTypes.string,
  showValidFeedback: PropTypes.bool,
  validFeedback: PropTypes.string,
  invalidFeedback: PropTypes.string,
  layout: PropTypes.oneOf(['vertical', 'horizontal'])
};

export default FormGroup;
