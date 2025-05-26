import React, {useState, useCallback} from 'react';
import {
  LoadingSpinner,
  ProgressIndicator,
  ModalTransition
} from './index';
import './AnimationsDemo.css';

/**
 * AnimationsDemo Component
 * 
 * Showcases the various animation components and transitions
 */
const AnimationsDemo = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Handle next step in progress indicator
  const handleNextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      setCurrentStep(1);
    }
  };
  
  // Toggle modal visibility
  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };
  
  // Simulate loading state
  const simulateLoading = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  };
  
  return (
    <div className="animations-demo">
      <h1>Animations & Transitions Demo</h1>
      
      <section className="demo-section">
        <h2>Loading Spinners</h2>
        <p>Loading spinners provide visual feedback during asynchronous operations.</p>
        
        <div className="spinners-container">
          <div className="spinner-demo">
            <h3>Sizes</h3>
            <div className="spinner-examples">
              <div className="spinner-example">
                <LoadingSpinner size="small" />
                <span>Small</span>
              </div>
              <div className="spinner-example">
                <LoadingSpinner size="medium" />
                <span>Medium</span>
              </div>
              <div className="spinner-example">
                <LoadingSpinner size="large" />
                <span>Large</span>
              </div>
            </div>
          </div>
          
          <div className="spinner-demo">
            <h3>Colors</h3>
            <div className="spinner-examples">
              <div className="spinner-example">
                <LoadingSpinner color="primary" />
                <span>Primary</span>
              </div>
              <div className="spinner-example">
                <LoadingSpinner color="success" />
                <span>Success</span>
              </div>
              <div className="spinner-example">
                <LoadingSpinner color="danger" />
                <span>Danger</span>
              </div>
              <div className="spinner-example">
                <LoadingSpinner color="warning" />
                <span>Warning</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="demo-actions">
          <button 
            className="demo-button"
            onClick={simulateLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Simulate Loading'}
          </button>
        </div>
        
        {isLoading && (
          <LoadingSpinner overlay={true} size="large" />
        )}
      </section>
      
      <section className="demo-section">
        <h2>Progress Indicators</h2>
        <p>Progress indicators show the completion status of a multi-step process.</p>
        
        <div className="progress-demo">
          <h3>Bar Progress</h3>
          <ProgressIndicator
            currentStep={currentStep}
            totalSteps={totalSteps}
            variant="bar"
            showStepCount={true}
            showPercentage={true}
          />
        </div>
        
        <div className="progress-demo">
          <h3>Steps Progress</h3>
          <ProgressIndicator
            currentStep={currentStep}
            totalSteps={totalSteps}
            variant="steps"
            color="primary"
          />
        </div>
        
        <div className="progress-demo">
          <h3>Circular Progress</h3>
          <div className="circular-progress-container">
            <ProgressIndicator
              currentStep={currentStep}
              totalSteps={totalSteps}
              variant="circular"
              color="success"
              showPercentage={true}
            />
          </div>
        </div>
        
        <div className="demo-actions">
          <button 
            className="demo-button"
            onClick={handleNextStep}
          >
            Next Step
          </button>
        </div>
      </section>
      
      <section className="demo-section">
        <h2>Modal Transitions</h2>
        <p>Modal transitions provide smooth animations when opening and closing dialogs.</p>
        
        <div className="demo-actions">
          <button 
            className="demo-button"
            onClick={toggleModal}
          >
            Open Modal
          </button>
        </div>
        
        <ModalTransition isOpen={isModalOpen} onClose={toggleModal}>
          <div className="demo-modal">
            <div className="demo-modal-header">
              <h3>Modal Title</h3>
              <button className="demo-modal-close" onClick={toggleModal}>×</button>
            </div>
            <div className="demo-modal-body">
              <p>This modal has smooth entrance and exit animations.</p>
              <p>Click outside or the close button to dismiss.</p>
            </div>
            <div className="demo-modal-footer">
              <button className="demo-button secondary" onClick={toggleModal}>Cancel</button>
              <button className="demo-button" onClick={toggleModal}>Confirm</button>
            </div>
          </div>
        </ModalTransition>
      </section>
      
      <section className="demo-section">
        <h2>Micro-Interactions</h2>
        <p>Micro-interactions provide feedback when users interact with elements.</p>
        
        <div className="micro-interactions-demo">
          <div className="interaction-example">
            <h3>Button Hover & Focus</h3>
            <div className="interaction-buttons">
              <button className="interaction-button primary">Primary Button</button>
              <button className="interaction-button secondary">Secondary Button</button>
              <button className="interaction-button success">Success Button</button>
              <button className="interaction-button danger">Danger Button</button>
            </div>
          </div>
          
          <div className="interaction-example">
            <h3>Input Focus</h3>
            <div className="interaction-inputs">
              <div className="input-group">
                <label htmlFor="demo-input">Text Input</label>
                <input 
                  type="text" 
                  id="demo-input" 
                  className="interaction-input" 
                  placeholder="Focus me"
                />
              </div>
              <div className="input-group">
                <label htmlFor="demo-checkbox">
                  <input 
                    type="checkbox" 
                    id="demo-checkbox" 
                    className="interaction-checkbox"
                  />
                  <span className="checkbox-label">Checkbox</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AnimationsDemo;
