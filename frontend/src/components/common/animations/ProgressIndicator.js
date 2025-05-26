import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { progressVariants } from '../../../utils/animations';
import './ProgressIndicator.css';

/**
 * ProgressIndicator Component
 * 
 * A customizable progress indicator for multi-step processes
 * 
 * @param {number} currentStep - Current step in the process
 * @param {number} totalSteps - Total number of steps
 * @param {string} variant - Visual variant of the progress indicator
 * @param {string} size - Size of the progress indicator
 * @param {string} color - Color of the progress indicator
 * @param {boolean} showStepCount - Whether to display the step count
 * @param {boolean} showPercentage - Whether to display the percentage
 * @param {string} label - Accessible label for screen readers
 */
const ProgressIndicator = ({
  currentStep = 1,
  totalSteps = 1,
  variant = 'bar',
  size = 'medium',
  color = 'primary',
  showStepCount = true,
  showPercentage = false,
  label = 'Progress'
}) => {
  // Calculate progress percentage
  const progress = Math.min(Math.max(0, (currentStep / totalSteps) * 100), 100);
  
  // Size classes
  const sizeClasses = {
    small: 'progress-small',
    medium: 'progress-medium',
    large: 'progress-large'
  };
  
  // Color classes
  const colorClasses = {
    primary: 'progress-primary',
    secondary: 'progress-secondary',
    success: 'progress-success',
    danger: 'progress-danger',
    warning: 'progress-warning',
    info: 'progress-info'
  };
  
  // Render different variants
  const renderProgressBar = () => (
    <div 
      className={`progress-bar-container ${sizeClasses[size] || ''}`}
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label={label}
    >
      <motion.div 
        className={`progress-bar-fill ${colorClasses[color] || ''}`}
        variants={progressVariants}
        initial="initial"
        animate="animate"
        custom={progress}
      />
    </div>
  );
  
  const renderSteps = () => (
    <div className="progress-steps-container">
      {Array.from({ length: totalSteps }).map((_, index) => (
        <div 
          key={index}
          className={`progress-step ${index + 1 <= currentStep ? 'progress-step-active' : ''} ${colorClasses[color] || ''}`}
          aria-current={index + 1 === currentStep ? 'step' : null}
        >
          <div className="progress-step-indicator">
            {index + 1 < currentStep ? (
              <span className="progress-step-check">✓</span>
            ) : (
              <span className="progress-step-number">{index + 1}</span>
            )}
          </div>
          {index < totalSteps - 1 && (
            <div className={`progress-step-connector ${index + 1 < currentStep ? 'progress-step-connector-active' : ''}`} />
          )}
        </div>
      ))}
    </div>
  );
  
  const renderCircular = () => (
    <div className={`progress-circular-container ${sizeClasses[size] || ''}`}>
      <svg 
        className="progress-circular"
        viewBox="0 0 100 100"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label={label}
      >
        <circle 
          className="progress-circular-background"
          cx="50"
          cy="50"
          r="42"
        />
        <motion.circle 
          className={`progress-circular-fill ${colorClasses[color] || ''}`}
          cx="50"
          cy="50"
          r="42"
          strokeDasharray="264"
          strokeDashoffset={264 - (progress / 100) * 264}
          initial={{ strokeDashoffset: 264 }}
          animate={{ strokeDashoffset: 264 - (progress / 100) * 264 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
        {showPercentage && (
          <text 
            className="progress-circular-text"
            x="50"
            y="50"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {Math.round(progress)}%
          </text>
        )}
      </svg>
    </div>
  );
  
  return (
    <div className={`progress-indicator progress-${variant}`}>
      {variant === 'bar' && renderProgressBar()}
      {variant === 'steps' && renderSteps()}
      {variant === 'circular' && renderCircular()}
      
      {(showStepCount || showPercentage) && variant !== 'circular' && (
        <div className="progress-info">
          {showStepCount && (
            <span className="progress-step-count">
              Step {currentStep} of {totalSteps}
            </span>
          )}
          {showPercentage && (
            <span className="progress-percentage">
              {Math.round(progress)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};

ProgressIndicator.propTypes = {
  currentStep: PropTypes.number,
  totalSteps: PropTypes.number,
  variant: PropTypes.oneOf(['bar', 'steps', 'circular']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  color: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'info']),
  showStepCount: PropTypes.bool,
  showPercentage: PropTypes.bool,
  label: PropTypes.string
};

export default ProgressIndicator;
