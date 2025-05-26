import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import Stepper from './Stepper';
import './MultiStepForm.css';

/**
 * MultiStepForm component for creating multi-step forms
 * 
 * @param {Object} props - Component props
 * @param {Array} props.steps - Array of step objects with label, component, and optional validation function
 * @param {Object} props.initialValues - Initial form values
 * @param {function} props.onSubmit - Function called with form data when form is submitted
 * @param {function} props.onStepChange - Function called when step changes
 * @param {boolean} props.validateOnNext - Whether to validate the current step before proceeding to the next
 * @param {string} props.nextButtonText - Text for the next button
 * @param {string} props.backButtonText - Text for the back button
 * @param {string} props.submitButtonText - Text for the submit button
 */
const MultiStepForm = ({
  steps = [],
  initialValues = {},
  onSubmit,
  onStepChange,
  validateOnNext = true,
  nextButtonText = 'Next',
  backButtonText = 'Back',
  submitButtonText = 'Submit',
  className = '',
  ...rest
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [formValues, setFormValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const isLastStep = activeStep === steps.length - 1;

  // Update form values
  const updateFormValues = useCallback((values) => {
    setFormValues(prevValues => ({
      ...prevValues,
      ...values
    }));
  }, []);

  // Validate current step
  const validateStep = useCallback((stepIndex) => {
    const step = steps[stepIndex];
    if (step && step.validate) {
      try {
        step.validate(formValues);
        setErrors(prev => ({ ...prev, [stepIndex]: null }));
        return true;
      } catch (error) {
        setErrors(prev => ({ ...prev, [stepIndex]: error.message || 'Validation failed' }));
        return false;
      }
    }
    return true;
  }, [steps, formValues]);

  // Handle next button click
  const handleNext = useCallback(() => {
    // Mark current step fields as touched
    const currentStep = steps[activeStep];
    if (currentStep && currentStep.fields) {
      const newTouched = { ...touched };
      currentStep.fields.forEach(field => {
        newTouched[field] = true;
      });
      setTouched(newTouched);
    }

    // Validate current step if required
    if (validateOnNext && !validateStep(activeStep)) {
      return;
    }

    // Move to next step
    const newActiveStep = activeStep + 1;
    setActiveStep(newActiveStep);
    
    if (onStepChange) {
      onStepChange(newActiveStep, formValues);
    }
  }, [activeStep, formValues, onStepChange, steps, touched, validateOnNext, validateStep]);

  // Handle back button click
  const handleBack = useCallback(() => {
    const newActiveStep = activeStep - 1;
    setActiveStep(newActiveStep);
    
    if (onStepChange) {
      onStepChange(newActiveStep, formValues);
    }
  }, [activeStep, formValues, onStepChange]);

  // Handle form submission
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    
    // Mark current step fields as touched
    const currentStep = steps[activeStep];
    if (currentStep && currentStep.fields) {
      const newTouched = { ...touched };
      currentStep.fields.forEach(field => {
        newTouched[field] = true;
      });
      setTouched(newTouched);
    }

    // Validate current step if required
    if (validateOnNext && !validateStep(activeStep)) {
      return;
    }

    // Submit form
    if (onSubmit) {
      onSubmit(formValues);
    }
  }, [activeStep, formValues, onSubmit, steps, touched, validateOnNext, validateStep]);

  // Simplified step data for the Stepper component
  const stepperSteps = steps.map(step => ({
    label: step.label,
    description: step.description
  }));

  // Get current step component
  const StepComponent = steps[activeStep]?.component;

  const formClasses = [
    'multi-step-form',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={formClasses} {...rest}>
      <div className="multi-step-form-stepper">
        <Stepper
          steps={stepperSteps}
          activeStep={activeStep}
          variant="numbered"
        />
      </div>
      
      <form onSubmit={handleSubmit} className="multi-step-form-content">
        {errors[activeStep] && (
          <div className="multi-step-form-error">
            {errors[activeStep]}
          </div>
        )}
        
        {StepComponent && (
          <StepComponent
            values={formValues}
            errors={errors}
            touched={touched}
            setValues={updateFormValues}
            setTouched={setTouched}
          />
        )}
        
        <div className="multi-step-form-actions">
          <button
            type="button"
            className="multi-step-form-back-button"
            disabled={activeStep === 0}
            onClick={handleBack}
          >
            {backButtonText}
          </button>
          
          {isLastStep ? (
            <button
              type="submit"
              className="multi-step-form-submit-button"
            >
              {submitButtonText}
            </button>
          ) : (
            <button
              type="button"
              className="multi-step-form-next-button"
              onClick={handleNext}
            >
              {nextButtonText}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

MultiStepForm.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      description: PropTypes.string,
      component: PropTypes.elementType.isRequired,
      validate: PropTypes.func,
      fields: PropTypes.arrayOf(PropTypes.string)
    })
  ).isRequired,
  initialValues: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onStepChange: PropTypes.func,
  validateOnNext: PropTypes.bool,
  nextButtonText: PropTypes.string,
  backButtonText: PropTypes.string,
  submitButtonText: PropTypes.string,
  className: PropTypes.string
};

export default MultiStepForm;
