import React, {useState, useCallback} from 'react';
import { useAnnouncement } from './AnnouncementContext';
import './AccessibilityDemo.css';

/**
 * AccessibilityDemo component
 * 
 * This component demonstrates how to use the accessibility features
 * in the application, including screen reader announcements, skip navigation,
 * and proper ARIA attributes.
 */
const AccessibilityDemo = () => {
  const { announce } = useAnnouncement();
  const [dynamicContent, setDynamicContent] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    feedback: ''
  });
  
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  // Add dynamic content with proper screen reader announcement
  const addDynamicContent = () => {
    const newItem = {
      id: Date.now(),
      text: `Dynamic content item #${dynamicContent.length + 1}`
    };
    
    setDynamicContent([...dynamicContent, newItem]);
    
    // Announce to screen readers
    announce(`Added new item: ${newItem.text}`, { 
      politeness: 'polite' 
    });
  };
  
  // Remove dynamic content with proper screen reader announcement
  const removeDynamicContent = (id) => {
    const itemToRemove = dynamicContent.find(item => item.id === id);
    setDynamicContent(dynamicContent.filter(item => item.id !== id));
    
    // Announce to screen readers
    announce(`Removed item: ${itemToRemove.text}`, { 
      politeness: 'polite' 
    });
  };
  
  // Submit form with proper screen reader announcement
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simulate form submission
    console.log('Form submitted:', formData);
    
    // Clear form
    setFormData({
      name: '',
      email: '',
      feedback: ''
    });
    
    // Announce to screen readers (using assertive for important feedback)
    announce('Form submitted successfully. Thank you for your feedback!', { 
      politeness: 'assertive' 
    });
  };
  
  return (
    <div className="accessibility-demo">
      <h1>Accessibility Features Demo</h1>
      
      <section className="demo-section" aria-labelledby="screen-reader-heading">
        <h2 id="screen-reader-heading">Screen Reader Announcements</h2>
        <p>
          This section demonstrates how to use screen reader announcements for dynamic content changes.
          When you add or remove items, screen readers will announce the change.
        </p>
        
        <div className="demo-controls">
          <button 
            onClick={addDynamicContent}
            className="demo-button"
            aria-label="Add dynamic content item"
          >
            Add Item
          </button>
        </div>
        
        <div className="dynamic-content" aria-live="polite">
          {dynamicContent.length === 0 ? (
            <p className="empty-state">No items added yet. Click "Add Item" to create dynamic content.</p>
          ) : (
            <ul>
              {dynamicContent.map(item => (
                <li key={item.id} className="dynamic-item">
                  <span>{item.text}</span>
                  <button 
                    onClick={() => removeDynamicContent(item.id)}
                    className="remove-button"
                    aria-label={`Remove ${item.text}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      
      <section className="demo-section" aria-labelledby="form-heading">
        <h2 id="form-heading">Accessible Form</h2>
        <p>
          This form demonstrates proper labeling, error handling, and form submission announcements.
        </p>
        
        <form onSubmit={handleSubmit} className="demo-form">
          <div className="form-group">
            <label htmlFor="name" id="name-label">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              aria-labelledby="name-label"
              aria-required="true"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email" id="email-label">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              aria-labelledby="email-label"
              aria-required="true"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="feedback" id="feedback-label">Feedback</label>
            <textarea
              id="feedback"
              name="feedback"
              value={formData.feedback}
              onChange={handleInputChange}
              aria-labelledby="feedback-label"
              rows="4"
            ></textarea>
          </div>
          
          <button 
            type="submit"
            className="submit-button"
            aria-label="Submit feedback form"
          >
            Submit Feedback
          </button>
        </form>
      </section>
      
      <section className="demo-section" aria-labelledby="keyboard-heading">
        <h2 id="keyboard-heading">Keyboard Navigation</h2>
        <p>
          This section demonstrates proper focus management and keyboard navigation.
          Use Tab to navigate between interactive elements and Enter to activate them.
        </p>
        
        <div className="keyboard-demo">
          <div className="key-navigation-info">
            <h3>Keyboard Shortcuts</h3>
            <ul className="keyboard-shortcuts">
              <li><kbd>Tab</kbd> - Move to next focusable element</li>
              <li><kbd>Shift</kbd> + <kbd>Tab</kbd> - Move to previous focusable element</li>
              <li><kbd>Enter</kbd> or <kbd>Space</kbd> - Activate buttons, links, etc.</li>
              <li><kbd>Esc</kbd> - Close dialogs, menus, etc.</li>
            </ul>
          </div>
          
          <div className="focus-demo">
            <h3>Focus Indicator Demo</h3>
            <p>Tab through these elements to see the focus indicators:</p>
            
            <div className="focus-elements">
              <button className="focus-element">Button 1</button>
              <button className="focus-element">Button 2</button>
              <a href="#" className="focus-element">Link</a>
              <input type="text" className="focus-element" placeholder="Input field" />
            </div>
          </div>
        </div>
      </section>
      
      <section className="demo-section" aria-labelledby="aria-heading">
        <h2 id="aria-heading">ARIA Attributes</h2>
        <p>
          This section demonstrates the proper use of ARIA attributes for enhanced accessibility.
        </p>
        
        <div className="aria-demo">
          <div className="aria-example">
            <h3>Accordion Example</h3>
            <div className="accordion">
              <button 
                className="accordion-trigger"
                aria-expanded="false"
                aria-controls="accordion-panel-1"
                id="accordion-header-1"
              >
                Section 1
              </button>
              <div 
                className="accordion-panel"
                id="accordion-panel-1"
                role="region"
                aria-labelledby="accordion-header-1"
                hidden
              >
                <p>This is the content for section 1.</p>
              </div>
              
              <button 
                className="accordion-trigger"
                aria-expanded="false"
                aria-controls="accordion-panel-2"
                id="accordion-header-2"
              >
                Section 2
              </button>
              <div 
                className="accordion-panel"
                id="accordion-panel-2"
                role="region"
                aria-labelledby="accordion-header-2"
                hidden
              >
                <p>This is the content for section 2.</p>
              </div>
            </div>
          </div>
          
          <div className="aria-example">
            <h3>Progress Example</h3>
            <label id="progress-label">Download Progress: 70%</label>
            <div 
              className="progress-bar"
              role="progressbar"
              aria-valuenow="70"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-labelledby="progress-label"
            >
              <div className="progress-fill" style={{ width: '70%' }}></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AccessibilityDemo;
