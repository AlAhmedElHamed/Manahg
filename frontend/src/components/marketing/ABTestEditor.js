import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ABTestEditor.css';
 


const ABTestEditor = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const isEditing = !!testId;
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pageUrl: '',
    targetUrl: '',
    conversionGoal: 'pageView',
    conversionUrl: '',
    conversionSelector: '',
    variants: [
      {
        name: 'Control',
        content: '',
        isControl: true,
        trafficPercentage: 50
      },
      {
        name: 'Variant A',
        content: '',
        isControl: false,
        trafficPercentage: 50
      }
    ]
  });
  
  useEffect(() => {
    if (isEditing) {
      fetchTest();
    }
  }, [testId]);
  
  const fetchTest = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/ab-testing/tests/${testId}`);
      
      setFormData({
        name: response.data.name,
        description: response.data.description || '',
        pageUrl: response.data.pageUrl,
        targetUrl: response.data.targetUrl || '',
        conversionGoal: response.data.conversionGoal,
        conversionUrl: response.data.conversionUrl || '',
        conversionSelector: response.data.conversionSelector || '',
        variants: response.data.variants.map(variant => ({
          name: variant.name,
          content: variant.content,
          isControl: variant.isControl,
          trafficPercentage: variant.trafficPercentage
        }))
      });
      
      setError('');
    } catch (err) {
      console.error('Error fetching test:', err);
      
      if (err.response && err.response.status === 404) {
        setError('A/B test not found.');
      } else {
        setError('Failed to load test details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };
  
  const handleVariantChange = (index, field, valconst updatedVariants = mockData.ABTestEditor_updatedVariants;const updatedVariants = [...prevData.variants];
      updatedVariants[index] = {
        ...updatedVariants[index],
        [field]: value
      };
      
      // If changing isControl, update other variants
      if (field === 'isControl' && value === true) {
        updatedVariants.forEach((variant, i) => {
          if (i !== index) {
            updatedVariants[i].isControl = false;
          }
        });
      }
      
      return {
        ...prevData,
        variants: updatedVariants
      };
    });
  };
  
  const addVariant =const updatedVariants = mockData.ABTestEditor_updatedVariants;const updatedVariants = [...prevData.variants];
      
      // Calculate equal distribution for traffic
      const newPercentage = Math.floor(100 / (updatedVariants.length + 1));
      
      // Adjust existing variants
      updatedVariants.forEach(variant => {
        variant.trafficPercentage = newPercentage;
      });
      
      // Add new variant
      updatedVariants.push({
        name: `Variant ${String.fromCharCode(65 + updatedVariants.length - 1)}`,
        content: '',
        isControl: false,
        trafficPercentage: newPercentage
      });
      
      // Adjust for rounding errors
      const totalPercentage = updatedVariants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
      if (totalPercentage < 100) {
        updatedVariants[0].trafficPercentage += (100 - totalPercentage);
      } else if (totalPercentage > 100) {
        updatedVariants[0].trafficPercentage -= (totalPercentage - 100);
      }
      
      return {
        ...prevData,
        variants: updatedVariants
      };
    });
  };
  
  const removeVariant = (index) => {
    if (formData.variants.length <= 2) {
      setError('You must have at least two variants for an A/B test.');
      return;
   const updatedVariants = mockData.ABTestEditor_updatedVariants;const updatedVariants = [...prevData.variants];
      
      // Check if removing the control variant
      const isRemovingControl = updatedVariants[index].isControl;
      
      // Remove the variant
      updatedVariants.splice(index, 1);
      
      // If removing control, set the first variant as control
      if (isRemovingControl && updatedVariants.length > 0) {
        updatedVariants[0].isControl = true;
      }
      
      // Recalculate traffic percentages
      const newPercentage = Math.floor(100 / updatedVariants.length);
      updatedVariants.forEach(variant => {
        variant.trafficPercentage = newPercentage;
      });
      
      // Adjust for rounding errors
      const totalPercentage = updatedVariants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
      if (totalPercentage < 100) {
        updatedVariants[0].trafficPercentage += (100 - totalPercentage);
      } else if (totalPercentage > 100) {
        updatedVariants[0].trafficPercentage -= (totalPercentage - 100);
      }
      
      return {
        ...prevData,
        variants: updatedVariants
      };
    });
  };
  
  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.name.trim()) {
          setError('Test name is required.');
          return false;
        }
        if (!formData.pageUrl.trim()) {
          setError('Test page URL is required.');
          return false;
        }
        // Basic URL validation
        try {
          new URL(formData.pageUrl);
        } catch (err) {
          setError('Please enter a valid URL for the test page.');
          return false;
        }
        return true;
        
      case 2:
        if (!formData.conversionGoal) {
          setError('Conversion goal is required.');
          return false;
        }
        
        if (formData.conversionGoal === 'pageView' && !formData.conversionUrl.trim()) {
          setError('Conversion page URL is required for page view conversion goal.');
          return false;
        }
        
        if (formData.conversionGoal === 'buttonClick' && !formData.conversionSelector.trim()) {
          setError('Button selector is required for button click conversion goal.');
          return false;
        }
        
        if (formData.conversionGoal === 'formSubmission' && !formData.conversionSelector.trim()) {
          setError('Form selector is required for form submission conversion goal.');
          return false;
        }
        
        return true;
        
      case 3:
        // Validate variants
        for (const variant of formData.variants) {
          if (!variant.name.trim()) {
            setError('All variants must have a name.');
            return false;
          }
          if (!variant.content.trim()) {
            setError('All variants must have content.');
            return false;
          }
        }
        
        // Validate traffic distribution
        const totalPercentage = formData.variants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
        if (totalPercentage !== 100) {
          setError('Traffic distribution must add up to 100%.');
          return false;
        }
        
        return true;
        
      default:
        return true;
    }
  };
  
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      setError('');
    }
  };
  
  const prevStep = () => {
    setCurrentStep(currentStep - 1);
    setError('');
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) {
      return;
    }
    
    try {
      setSaving(true);
      setError('');
      
      if (isEditing) {
        await axios.put(`/api/ab-testing/tests/${testId}`, formData);
        navigate(`/ab-testing/${testId}`, { 
          state: { success: true, message: 'Test updated successfully!' } 
        });
      } else {
        const response = await axios.post('/api/ab-testing/tests', formData);
        navigate(`/ab-testing/${response.data._id}`, { 
          state: { success: true, message: 'Test created successfully!' } 
        });
      }
    } catch (err) {
      console.error('Error saving test:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError(`Failed to ${isEditing ? 'update' : 'create'} test. Please try again.`);
      }
      
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <div className="ab-test-editor loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading test editor...</p>
      </div>
    );
  }
  
  return (
    <div className="ab-test-editor">
      <div className="editor-header">
        <div className="header-content">
          <h1>{isEditing ? 'Edit A/B Test' : 'Create A/B Test'}</h1>
          <p>{isEditing ? 'Update your A/B test details and variants.' : 'Create a new A/B test to optimize your conversion rates.'}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/ab-testing')}
          >
            <i className="fas fa-times"></i> Cancel
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? (
              <><i className="fas fa-spinner fa-spin"></i> Saving...</>
            ) : (
              <><i className="fas fa-save"></i> {isEditing ? 'Update Test' : 'Save Test'}</>
            )}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="stepper">
        <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
          <div className="step-number">1</div>
          <div className="step-label">Test Details</div>
        </div>
        <div className={`step-connector ${currentStep > 1 ? 'active' : ''}`}></div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
          <div className="step-number">2</div>
          <div className="step-label">Conversion Goal</div>
        </div>
        <div className={`step-connector ${currentStep > 2 ? 'active' : ''}`}></div>
        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
          <div className="step-number">3</div>
          <div className="step-label">Variants</div>
        </div>
      </div>
      
      <div className="editor-content">
        {currentStep === 1 && (
          <div className="step-content">
            <h2>Test Details</h2>
            <p>Provide basic information about your A/B test.</p>
            
            <div className="form-group">
              <label htmlFor="name">Test Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter a name for your test"
                required
              />
              <small>Choose a descriptive name to easily identify this test.</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Test Description (Optional)</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter a description for your test"
                rows="3"
              ></textarea>
              <small>Describe what you're testing and your hypothesis.</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="pageUrl">Test Page URL</label>
              <input
                type="url"
                id="pageUrl"
                name="pageUrl"
                value={formData.pageUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/page-to-test"
                required
              />
              <small>The page where your A/B test will run.</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="targetUrl">Target URL (Optional)</label>
              <input
                type="url"
                id="targetUrl"
                name="targetUrl"
                value={formData.targetUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/target-page"
              />
              <small>The page where users should end up after the test (e.g., a thank you page).</small>
            </div>
            
            <div className="step-actions">
              <button 
                className="btn btn-primary"
                onClick={nextStep}
              >
                Next <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
        
        {currentStep === 2 && (
          <div className="step-content">
            <h2>Conversion Goal</h2>
            <p>Define what counts as a conversion for this test.</p>
            
            <div className="form-group">
              <label htmlFor="conversionGoal">Conversion Type</label>
              <select
                id="conversionGoal"
                name="conversionGoal"
                value={formData.conversionGoal}
                onChange={handleInputChange}
                required
              >
                <option value="pageView">Page View</option>
                <option value="buttonClick">Button Click</option>
                <option value="formSubmission">Form Submission</option>
                <option value="purchase">Purchase</option>
                <option value="custom">Custom</option>
              </select>
              <small>Select the type of action that represents a successful conversion.</small>
            </div>
            
            {formData.conversionGoal === 'pageView' && (
              <div className="form-group">
                <label htmlFor="conversionUrl">Conversion Page URL</label>
                <input
                  type="url"
                  id="conversionUrl"
                  name="conversionUrl"
                  value={formData.conversionUrl}
                  onChange={handleInputChange}
                  placeholder="https://example.com/thank-you"
                  required
                />
                <small>The page that users visit to count as a conversion.</small>
              </div>
            )}
            
            {(formData.conversionGoal === 'buttonClick' || formData.conversionGoal === 'formSubmission') && (
              <div className="form-group">
                <label htmlFor="conversionSelector">
                  {formData.conversionGoal === 'buttonClick' ? 'Button Selector' : 'Form Selector'}
                </label>
                <input
                  type="text"
                  id="conversionSelector"
                  name="conversionSelector"
                  value={formData.conversionSelector}
                  onChange={handleInputChange}
                  placeholder={formData.conversionGoal === 'buttonClick' ? '#submit-button' : '#signup-form'}
                  required
                />
                <small>
                  {formData.conversionGoal === 'buttonClick' 
                    ? 'CSS selector for the button (e.g., #submit-button, .btn-primary).' 
                    : 'CSS selector for the form (e.g., #signup-form, .contact-form).'}
                </small>
              </div>
            )}
            
            {formData.conversionGoal === 'custom' && (
              <div className="form-group">
                <label htmlFor="conversionSelector">Custom Conversion Selector</label>
                <input
                  type="text"
                  id="conversionSelector"
                  name="conversionSelector"
                  value={formData.conversionSelector}
                  onChange={handleInputChange}
                  placeholder=".custom-element"
                />
                <small>CSS selector for the element that triggers the custom conversion.</small>
              </div>
            )}
            
            <div className="step-actions">
              <button 
                className="btn btn-outline-secondary"
                onClick={prevStep}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={nextStep}
              >
                Next <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
        
        {currentStep === 3 && (
          <div className="step-content">
            <h2>Variants</h2>
            <p>Create different versions of your content to test against each other.</p>
            
            <div className="variants-container">
              {formData.variants.map((variant, index) => (
                <div key={index} className="variant-card">
                  <div className="variant-header">
                    <div className="variant-title">
                      <input
                        type="text"
                        value={variant.name}
                        onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                        placeholder="Variant Name"
                        required
                      />
                      {variant.isControl && (
                        <span className="control-badge">Control</span>
                      )}
                    </div>
                    <div className="variant-actions">
                      <label className="control-label">
                        <input
                          type="checkbox"
                          checked={variant.isControl}
                          onChange={(e) => handleVariantChange(index, 'isControl', e.target.checked)}
                          disabled={variant.isControl && formData.variants.length > 1}
                        />
                        Control
                      </label>
                      <button 
                        type="button" 
                        className="btn-remove-variant"
                        onClick={() => removeVariant(index)}
                        disabled={formData.variants.length <= 2}
                        title="Remove Variant"
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div className="variant-content">
                    <label>Variant Content</label>
                    <textarea
                      value={variant.content}
                      onChange={(e) => handleVariantChange(index, 'content', e.target.value)}
                      placeholder="Enter HTML content for this variant"
                      rows="6"
                      required
                    ></textarea>
                    <small>Enter the HTML content that will be displayed for this variant.</small>
                  </div>
                  
                  <div className="variant-traffic">
                    <label>Traffic Percentage</label>
                    <div className="traffic-slider-container">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={variant.trafficPercentage}
                        onChange={(e) => handleVariantChange(index, 'trafficPercentage', parseInt(e.target.value))}
                        className="traffic-slider"
                      />
                      <div className="traffic-value">{variant.trafficPercentage}%</div>
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="add-variant-container">
                <button 
                  type="button" 
                  className="btn btn-outline-primary"
                  onClick={addVariant}
                >
                  <i className="fas fa-plus"></i> Add Variant
                </button>
              </div>
            </div>
            
            <div className="traffic-distribution">
              <h3>Traffic Distribution</h3>
              <div className="distribution-bar">
                {formData.variants.map((variant, index) => (
                  <div 
                    key={index} 
                    className={`distribution-segment ${variant.isControl ? 'control' : ''}`}
                    style={{ width: `${variant.trafficPercentage}%` }}
                    title={`${variant.name}: ${variant.trafficPercentage}%`}
                  >
                    {variant.trafficPercentage >= 10 && (
                      <span className="segment-label">{variant.name}</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="distribution-legend">
                {formData.variants.map((variant, index) => (
                  <div key={index} className="legend-item">
                    <div className={`legend-color ${variant.isControl ? 'control' : ''}`}></div>
                    <div className="legend-label">{variant.name}: {variant.trafficPercentage}%</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="step-actions">
              <button 
                className="btn btn-outline-secondary"
                onClick={prevStep}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving ? (
                  <><i className="fas fa-spinner fa-spin"></i> Saving...</>
                ) : (
                  <><i className="fas fa-save"></i> {isEditing ? 'Update Test' : 'Save Test'}</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ABTestEditor;
