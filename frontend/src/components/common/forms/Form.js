import React, {useState, useEffect, createContext, useContext, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Form.css';

// Create a form context to share form state with child components
export const FormContext = createContext({});

/**
 * Form component with built-in validation
 * @param {object} initialValues - Initial form values
 * @param {object} validationSchema - Validation schema for form fields
 * @param {function} onSubmit - Function to call on form submission
 * @param {function} onChange - Function to call when form values change
 * @param {boolean} validateOnChange - Whether to validate on field change
 * @param {boolean} validateOnBlur - Whether to validate on field blur
 * @param {boolean} validateOnSubmit - Whether to validate on form submission
 * @param {node} children - Form content
 * @param {string} className - Additional CSS class
 * @param {object} rest - Additional props to pass to the form element
 */
const Form = ({
  initialValues = {},
  validationSchema = {},
  onSubmit,
  onChange,
  validateOnChange = false,
  validateOnBlur = true,
  validateOnSubmit = true,
  children,
  className = '',
  ...rest
}) => {
  // Form state
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValid, setIsValid] = useState(false);

  // Validate a single field
  const validateField = (name, value) => {
    if (!validationSchema[name]) return '';
    
    const fieldSchema = validationSchema[name];
    let error = '';
    
    // Required validation
    if (fieldSchema.required && (!value || (Array.isArray(value) && value.length === 0))) {
      error = fieldSchema.required === true 
        ? `${name} is required` 
        : fieldSchema.required;
      return error;
    }
    
    // Min length validation
    if (fieldSchema.minLength && value && value.length < fieldSchema.minLength.value) {
      error = fieldSchema.minLength.message || `Minimum length is ${fieldSchema.minLength.value}`;
      return error;
    }
    
    // Max length validation
    if (fieldSchema.maxLength && value && value.length > fieldSchema.maxLength.value) {
      error = fieldSchema.maxLength.message || `Maximum length is ${fieldSchema.maxLength.value}`;
      return error;
    }
    
    // Pattern validation
    if (fieldSchema.pattern && value && !fieldSchema.pattern.value.test(value)) {
      error = fieldSchema.pattern.message || `Invalid format`;
      return error;
    }
    
    // Min value validation
    if (fieldSchema.min && value && parseFloat(value) < fieldSchema.min.value) {
      error = fieldSchema.min.message || `Minimum value is ${fieldSchema.min.value}`;
      return error;
    }
    
    // Max value validation
    if (fieldSchema.max && value && parseFloat(value) > fieldSchema.max.value) {
      error = fieldSchema.max.message || `Maximum value is ${fieldSchema.max.value}`;
      return error;
    }
    
    // Custom validation
    if (fieldSchema.validate) {
      const customError = fieldSchema.validate(value, values);
      if (customError) {
        error = customError;
        return error;
      }
    }
    
    return error;
  };

  // Validate all fields
  const validateForm = () => {
    const newErrors = {};
    let formIsValid = true;
    
    Object.keys(validationSchema).forEach(field => {
      const value = values[field];
      const error = validateField(field, value);
      
      if (error) {
        newErrors[field] = error;
        formIsValid = false;
      }
    });
    
    setErrors(newErrors);
    setIsValid(formIsValid);
    
    return formIsValid;
  };

  // Handle field change
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    
    setValues(prevValues => ({
      ...prevValues,
      [name]: fieldValue
    }));
    
    setTouched(prevTouched => ({
      ...prevTouched,
      [name]: true
    }));
    
    if (validateOnChange) {
      const error = validateField(name, fieldValue);
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: error
      }));
    }
    
    if (onChange) {
      onChange({
        ...values,
        [name]: fieldValue
      });
    }
  };

  // Handle field blur
  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    setTouched(prevTouched => ({
      ...prevTouched,
      [name]: true
    }));
    
    if (validateOnBlur) {
      const error = validateField(name, value);
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: error
      }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setTouched(
      Object.keys(validationSchema).reduce((acc, field) => {
        acc[field] = true;
        return acc;
      }, {})
    );
    
    let formIsValid = true;
    
    if (validateOnSubmit) {
      formIsValid = validateForm();
    }
    
    if (formIsValid && onSubmit) {
      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Reset form to initial values
  const resetForm = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  };

  // Set a specific field value
  const setFieldValue = (name, value) => {
    setValues(prevValues => ({
      ...prevValues,
      [name]: value
    }));
    
    if (validateOnChange) {
      const error = validateField(name, value);
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: error
      }));
    }
  };

  // Set a specific field error
  const setFieldError = (name, error) => {
    setErrors(prevErrors => ({
      ...prevErrors,
      [name]: error
    }));
  };

  // Set multiple field values at once
  const setMultipleValues = (newValues) => {
    setValues(prevValues => ({
      ...prevValues,
      ...newValues
    }));
    
    if (validateOnChange) {
      const newErrors = { ...errors };
      
      Object.keys(newValues).forEach(field => {
        const error = validateField(field, newValues[field]);
        newErrors[field] = error;
      });
      
      setErrors(newErrors);
    }
  };

  // Validate form when validation schema changes
  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      validateForm();
    }
  }, [validationSchema]);

  // Form context value
  const formContextValue = {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    handleChange,
    handleBlur,
    setFieldValue,
    setFieldError,
    setMultipleValues,
    resetForm,
    validateField,
    validateForm
  };

  return (
    <FormContext.Provider value={formContextValue}>
      <form 
        className={`form ${className}`} 
        onSubmit={handleSubmit} 
        noValidate
        {...rest}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
};

// Custom hook to access form context
export const useForm = () => {
  const context = useContext(FormContext);
  
  if (!context) {
    throw new Error('useForm must be used within a Form component');
  }
  
  return context;
};

Form.propTypes = {
  initialValues: PropTypes.object,
  validationSchema: PropTypes.object,
  onSubmit: PropTypes.func,
  onChange: PropTypes.func,
  validateOnChange: PropTypes.bool,
  validateOnBlur: PropTypes.bool,
  validateOnSubmit: PropTypes.bool,
  children: PropTypes.node,
  className: PropTypes.string
};

export default Form;
