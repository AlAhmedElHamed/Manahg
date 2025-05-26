import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './Stepper.css';

/**
 * Stepper component for multi-step processes
 * 
 * @param {Object} props - Component props
 * @param {Array} props.steps - Array of step objects with label and optional description
 * @param {number} props.activeStep - Index of the active step (0-based)
 * @param {string} props.orientation - Orientation of the stepper (horizontal, vertical)
 * @param {string} props.variant - Variant of the stepper (default, numbered, dots)
 * @param {boolean} props.alternativeLabel - Whether to place labels below icons
 * @param {function} props.onStepClick - Function called when a step is clicked
 */
const Stepper = ({
  steps = [],
  activeStep = 0,
  orientation = 'horizontal',
  variant = 'default',
  alternativeLabel = false,
  onStepClick,
  className = '',
  ...rest
}) => {
  const stepperClasses = [
    'stepper',
    `stepper-${orientation}`,
    alternativeLabel && orientation === 'horizontal' ? 'stepper-alternative-label' : '',
    className
  ].filter(Boolean).join(' ');

  const handleStepClick = (index) => {
    if (onStepClick) {
      onStepClick(index);
    }
  };

  const renderStepIcon = (index) => {
    const isActive = index === activeStep;
    const isCompleted = index < activeStep;
    
    if (variant === 'numbered') {
      return (
        <div className={`step-icon ${isActive ? 'step-active' : ''} ${isCompleted ? 'step-completed' : ''}`}>
          {isCompleted ? '✓' : index + 1}
        </div>
      );
    } else if (variant === 'dots') {
      return (
        <div className={`step-dot ${isActive ? 'step-active' : ''} ${isCompleted ? 'step-completed' : ''}`}></div>
      );
    }
    
    return (
      <div className={`step-icon ${isActive ? 'step-active' : ''} ${isCompleted ? 'step-completed' : ''}`}>
        {isCompleted ? '✓' : ''}
      </div>
    );
  };

  return (
    <div className={stepperClasses} {...rest}>
      {steps.map((step, index) => {
        const isActive = index === activeStep;
        const isCompleted = index < activeStep;
        const isLast = index === steps.length - 1;
        
        return (
          <div 
            key={index} 
            className={`step ${isActive ? 'step-active' : ''} ${isCompleted ? 'step-completed' : ''}`}
          >
            <div 
              className="step-header" 
              onClick={() => handleStepClick(index)}
              role={onStepClick ? 'button' : undefined}
              tabIndex={onStepClick ? 0 : undefined}
            >
              {renderStepIcon(index)}
              <div className="step-label-container">
                <span className="step-label">{step.label}</span>
                {step.description && <span className="step-description">{step.description}</span>}
              </div>
            </div>
            
            {!isLast && (
              <div className={`step-connector ${isCompleted ? 'step-connector-completed' : ''}`}></div>
            )}
          </div>
        );
      })}
    </div>
  );
};

Stepper.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      description: PropTypes.string
    })
  ).isRequired,
  activeStep: PropTypes.number,
  orientation: PropTypes.oneOf(['horizontal', 'vertical']),
  variant: PropTypes.oneOf(['default', 'numbered', 'dots']),
  alternativeLabel: PropTypes.bool,
  onStepClick: PropTypes.func,
  className: PropTypes.string
};

export default Stepper;
