import React, { useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import Stepper from './Stepper';
import './Wizard.css';

/**
 * Wizard component for guided multi-step workflows
 * 
 * @param {Object} props - Component props
 * @param {Array} props.steps - Array of step objects with label, content, and optional description
 * @param {number} props.initialStep - Initial active step index
 * @param {function} props.onComplete - Function called when wizard is completed
 * @param {function} props.onStepChange - Function called when step changes
 * @param {boolean} props.linear - Whether steps must be completed in sequence
 * @param {string} props.nextButtonText - Text for the next button
 * @param {string} props.backButtonText - Text for the back button
 * @param {string} props.finishButtonText - Text for the finish button
 * @param {string} props.orientation - Orientation of the stepper (horizontal, vertical)
 * @param {string} props.variant - Variant of the stepper (default, numbered, dots)
 */
const Wizard = ({
  steps = [],
  initialStep = 0,
  onComplete,
  onStepChange,
  linear = true,
  nextButtonText = 'Next',
  backButtonText = 'Back',
  finishButtonText = 'Finish',
  orientation = 'horizontal',
  variant = 'default',
  className = '',
  ...rest
}) => {
  const [activeStep, setActiveStep] = useState(initialStep);
  const [completed, setCompleted] = useState({});

  // Check if all steps are completed
  const isLastStep = activeStep === steps.length - 1;
  
  // Simplified step data for the Stepper component
  const stepperSteps = useMemo(() => 
    steps.map(step => ({
      label: step.label,
      description: step.description
    })), [steps]);

  // Handle next button click
  const handleNext = useCallback(() => {
    const newCompleted = { ...completed };
    newCompleted[activeStep] = true;
    setCompleted(newCompleted);
    
    const newActiveStep = activeStep + 1;
    setActiveStep(newActiveStep);
    
    if (onStepChange) {
      onStepChange(newActiveStep);
    }
    
    if (newActiveStep === steps.length) {
      if (onComplete) {
        onComplete();
      }
    }
  }, [activeStep, completed, onComplete, onStepChange, steps.length]);

  // Handle back button click
  const handleBack = useCallback(() => {
    const newActiveStep = activeStep - 1;
    setActiveStep(newActiveStep);
    
    if (onStepChange) {
      onStepChange(newActiveStep);
    }
  }, [activeStep, onStepChange]);

  // Handle step click
  const handleStepClick = useCallback((step) => {
    if (!linear || (linear && isStepSkippable(step))) {
      setActiveStep(step);
      
      if (onStepChange) {
        onStepChange(step);
      }
    }
  }, [linear, onStepChange]);

  // Check if a step can be skipped (either non-linear or already completed)
  const isStepSkippable = useCallback((step) => {
    if (!linear) return true;
    
    // In linear mode, can only go to a step if all previous steps are completed
    for (let i = 0; i < step; i++) {
      if (!completed[i]) {
        return false;
      }
    }
    return true;
  }, [completed, linear]);

  const wizardClasses = [
    'wizard',
    `wizard-${orientation}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={wizardClasses} {...rest}>
      <div className="wizard-stepper">
        <Stepper
          steps={stepperSteps}
          activeStep={activeStep}
          orientation={orientation}
          variant={variant}
          onStepClick={handleStepClick}
        />
      </div>
      
      <div className="wizard-content">
        {steps[activeStep]?.content}
      </div>
      
      <div className="wizard-actions">
        <button
          className="wizard-back-button"
          disabled={activeStep === 0}
          onClick={handleBack}
        >
          {backButtonText}
        </button>
        
        <button
          className="wizard-next-button"
          onClick={handleNext}
        >
          {isLastStep ? finishButtonText : nextButtonText}
        </button>
      </div>
    </div>
  );
};

Wizard.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      description: PropTypes.string,
      content: PropTypes.node.isRequired
    })
  ).isRequired,
  initialStep: PropTypes.number,
  onComplete: PropTypes.func,
  onStepChange: PropTypes.func,
  linear: PropTypes.bool,
  nextButtonText: PropTypes.string,
  backButtonText: PropTypes.string,
  finishButtonText: PropTypes.string,
  orientation: PropTypes.oneOf(['horizontal', 'vertical']),
  variant: PropTypes.oneOf(['default', 'numbered', 'dots']),
  className: PropTypes.string
};

export default Wizard;
