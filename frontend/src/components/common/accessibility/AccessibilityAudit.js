import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import './AccessibilityAudit.css';

/**
 * AccessibilityAudit component
 * 
 * This component provides a developer tool for conducting accessibility audits
 * on the application. It checks for common accessibility issues and provides
 * recommendations for fixing them.
 * 
 * @param {boolean} enabled - Whether the audit is enabled
 * @param {array} testsToRun - Array of test IDs to run (or all if empty)
 * @param {function} onAuditComplete - Callback function when audit completes
 */
const AccessibilityAudit = ({ 
  enabled = false,
  testsToRun = [],
  onAuditComplete
}) => {
  const [auditResults, setAuditResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  
  // Define accessibility tests
  const accessibilityTests = [
    {
      id: 'images-alt',
      name: 'Images have alt text',
      description: 'Checks if all images have alternative text',
      test: () => {
        const images = document.querySelectorAll('img');
        const issues = [];
        
        images.forEach((img, index) => {
          if (!img.hasAttribute('alt')) {
            issues.push({
              element: img,
              message: 'Image missing alt attribute',
              severity: 'error',
              location: getElementPath(img)
            });
          } else if (img.alt === '' && !img.hasAttribute('role') && !img.hasAttribute('aria-hidden')) {
            issues.push({
              element: img,
              message: 'Decorative image should have role="presentation" or aria-hidden="true"',
              severity: 'warning',
              location: getElementPath(img)
            });
          }
        });
        
        return {
          id: 'images-alt',
          name: 'Images have alt text',
          issues,
          passed: issues.length === 0,
          total: images.length,
          failed: issues.length
        };
      }
    },
    {
      id: 'headings-hierarchy',
      name: 'Headings hierarchy',
      description: 'Checks if headings follow a logical hierarchy',
      test: () => {
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        const issues = [];
        let previousLevel = 0;
        
        headings.forEach((heading, index) => {
          const level = parseInt(heading.tagName.substring(1), 10);
          
          if (index === 0 && level !== 1) {
            issues.push({
              element: heading,
              message: 'First heading should be an h1',
              severity: 'error',
              location: getElementPath(heading)
            });
          } else if (index > 0 && level > previousLevel + 1) {
            issues.push({
              element: heading,
              message: `Heading level skipped from h${previousLevel} to h${level}`,
              severity: 'warning',
              location: getElementPath(heading)
            });
          }
          
          previousLevel = level;
        });
        
        return {
          id: 'headings-hierarchy',
          name: 'Headings hierarchy',
          issues,
          passed: issues.length === 0,
          total: headings.length,
          failed: issues.length
        };
      }
    },
    {
      id: 'form-labels',
      name: 'Form controls have labels',
      description: 'Checks if all form controls have associated labels',
      test: () => {
        const formControls = document.querySelectorAll('input, select, textarea');
        const issues = [];
        
        formControls.forEach((control) => {
          // Skip hidden, submit, button, and image inputs
          if (control.type === 'hidden' || control.type === 'submit' || 
              control.type === 'button' || control.type === 'image') {
            return;
          }
          
          const id = control.getAttribute('id');
          const ariaLabelledBy = control.getAttribute('aria-labelledby');
          const ariaLabel = control.getAttribute('aria-label');
          
          if (!id && !ariaLabelledBy && !ariaLabel) {
            issues.push({
              element: control,
              message: 'Form control has no associated label',
              severity: 'error',
              location: getElementPath(control)
            });
          } else if (id) {
            const label = document.querySelector(`label[for="${id}"]`);
            if (!label && !ariaLabelledBy && !ariaLabel) {
              issues.push({
                element: control,
                message: `Form control with id "${id}" has no associated label`,
                severity: 'error',
                location: getElementPath(control)
              });
            }
          }
        });
        
        return {
          id: 'form-labels',
          name: 'Form controls have labels',
          issues,
          passed: issues.length === 0,
          total: formControls.length,
          failed: issues.length
        };
      }
    },
    {
      id: 'aria-attributes',
      name: 'ARIA attributes are valid',
      description: 'Checks if ARIA attributes are used correctly',
      test: () => {
        // We can't use '[aria-*]' as a selector, so we'll get all elements and filter
        const allElements = document.querySelectorAll('*');
        const elements = Array.from(allElements).filter(el => {
          // Check if element has any aria attributes
          const attrs = el.attributes;
          for (let i = 0; i < attrs.length; i++) {
            if (attrs[i].name.startsWith('aria-')) {
              return true;
            }
          }
          return false;
        });
        const issues = [];
        
        elements.forEach((element) => {
          const attributes = element.attributes;
          
          for (let i = 0; i < attributes.length; i++) {
            const attr = attributes[i];
            
            if (attr.name.startsWith('aria-')) {
              // Check for empty aria attributes
              if (!attr.value) {
                issues.push({
                  element,
                  message: `Empty ${attr.name} attribute`,
                  severity: 'error',
                  location: getElementPath(element)
                });
              }
              
              // Check for aria-hidden on focusable elements
              if (attr.name === 'aria-hidden' && attr.value === 'true') {
                if (element.tagName === 'A' || element.tagName === 'BUTTON' || 
                    element.tagName === 'INPUT' || element.tagName === 'SELECT' || 
                    element.tagName === 'TEXTAREA' || element.hasAttribute('tabindex')) {
                  issues.push({
                    element,
                    message: 'aria-hidden="true" should not be used on focusable elements',
                    severity: 'error',
                    location: getElementPath(element)
                  });
                }
              }
            }
          }
        });
        
        return {
          id: 'aria-attributes',
          name: 'ARIA attributes are valid',
          issues,
          passed: issues.length === 0,
          total: elements.length,
          failed: issues.length
        };
      }
    },
    {
      id: 'color-contrast',
      name: 'Color contrast',
      description: 'Checks for potential color contrast issues',
      test: () => {
        // This is a simplified check that just looks for very light text colors
        // A real implementation would use the WCAG contrast algorithm
        const textElements = document.querySelectorAll('p, span, h1, h2, h3, h4, h5, h6, a, button, label');
        const issues = [];
        
        textElements.forEach((element) => {
          const style = window.getComputedStyle(element);
          const color = style.color;
          const bgColor = style.backgroundColor;
          
          // Very simplified check for light text on light backgrounds
          if (color.includes('rgb(2') || color.includes('rgba(2') || 
              color.includes('rgb(1') || color.includes('rgba(1')) {
            if (bgColor === 'rgba(0, 0, 0, 0)' || bgColor.includes('rgb(2') || bgColor.includes('rgba(2')) {
              issues.push({
                element,
                message: 'Potential low contrast text detected',
                severity: 'warning',
                location: getElementPath(element)
              });
            }
          }
        });
        
        return {
          id: 'color-contrast',
          name: 'Color contrast',
          issues,
          passed: issues.length === 0,
          total: textElements.length,
          failed: issues.length,
          note: 'This is a simplified check. Use a dedicated contrast tool for accurate results.'
        };
      }
    }
  ];
  
  // Helper function to get element path
  const getElementPath = (element) => {
    let path = '';
    let current = element;
    
    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();
      
      if (current.id) {
        selector += `#${current.id}`;
      } else if (current.className) {
        selector += `.${current.className.split(' ').join('.')}`;
      }
      
      path = path ? `${selector} > ${path}` : selector;
      current = current.parentElement;
    }
    
    return path;
  };
  
  // Run the accessibility audit
  const runAudit = () => {
    if (!enabled || isRunning) return;
    
    setIsRunning(true);
    setAuditResults([]);
    
    // Determine which tests to run
    const tests = testsToRun.length > 0
      ? accessibilityTests.filter(test => testsToRun.includes(test.id))
      : accessibilityTests;
    
    // Run each test
    const results = tests.map(test => test.test());
    
    setAuditResults(results);
    setIsRunning(false);
    
    if (onAuditComplete) {
      onAuditComplete(results);
    }
  };
  
  // Toggle visibility of the audit panel
  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };
  
  // Run the audit when enabled changes
  useEffect(() => {
    if (enabled) {
      runAudit();
    }
  }, [enabled]);
  
  if (!enabled) return null;
  
  return (
    <div className={`accessibility-audit ${isVisible ? 'visible' : ''}`}>
      <button 
        className="accessibility-audit-toggle"
        onClick={toggleVisibility}
        aria-expanded={isVisible}
        aria-label={isVisible ? 'Hide accessibility audit' : 'Show accessibility audit'}
      >
        <span className="accessibility-icon">A11y</span>
      </button>
      
      <div className="accessibility-audit-panel">
        <div className="accessibility-audit-header">
          <h1>Accessibility Audit</h1>
          <button 
            className="accessibility-audit-run"
            onClick={runAudit}
            disabled={isRunning}
          >
            {isRunning ? 'Running...' : 'Run Audit'}
          </button>
        </div>
        
        <div className="accessibility-audit-results">
          {auditResults.length === 0 ? (
            <p className="accessibility-audit-empty">No audit results yet. Click "Run Audit" to start.</p>
          ) : (
            <div className="accessibility-audit-summary">
              <div className="accessibility-audit-stats">
                <div className="accessibility-audit-stat">
                  <span className="accessibility-audit-stat-label">Tests Run:</span>
                  <span className="accessibility-audit-stat-value">{auditResults.length}</span>
                </div>
                <div className="accessibility-audit-stat">
                  <span className="accessibility-audit-stat-label">Passed:</span>
                  <span className="accessibility-audit-stat-value">
                    {auditResults.filter(result => result.passed).length}
                  </span>
                </div>
                <div className="accessibility-audit-stat">
                  <span className="accessibility-audit-stat-label">Failed:</span>
                  <span className="accessibility-audit-stat-value">
                    {auditResults.filter(result => !result.passed).length}
                  </span>
                </div>
              </div>
              
              {auditResults.map((result, index) => (
                <div 
                  key={index} 
                  className={`accessibility-audit-result ${result.passed ? 'passed' : 'failed'}`}
                >
                  <h3 className="accessibility-audit-result-title">
                    <span className={`accessibility-audit-result-status ${result.passed ? 'passed' : 'failed'}`}>
                      {result.passed ? '✓' : '✗'}
                    </span>
                    {result.name}
                  </h3>
                  
                  {result.note && (
                    <p className="accessibility-audit-result-note">{result.note}</p>
                  )}
                  
                  {!result.passed && (
                    <div className="accessibility-audit-issues">
                      <h4>Issues ({result.issues.length}):</h4>
                      <ul className="accessibility-audit-issue-list">
                        {result.issues.map((issue, issueIndex) => (
                          <li key={issueIndex} className={`accessibility-audit-issue ${issue.severity}`}>
                            <div className="accessibility-audit-issue-message">
                              <span className="accessibility-audit-issue-severity">{issue.severity}</span>
                              {issue.message}
                            </div>
                            <div className="accessibility-audit-issue-location">
                              {issue.location}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

AccessibilityAudit.propTypes = {
  enabled: PropTypes.bool,
  testsToRun: PropTypes.arrayOf(PropTypes.string),
  onAuditComplete: PropTypes.func
};

export default AccessibilityAudit;
