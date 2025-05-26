import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './FunnelEditor.css';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const FunnelEditor = () => {
  const { funnelId } = useParams();
  const navigate = useNavigate();
  const isEditing = !!funnelId;
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    steps: [
      {
        name: 'Landing Page',
        url: '',
        order: 1,
        isConversion: false
      }
    ],
    isActive: true
  });
  
  useEffect(() => {
    if (isEditing) {
      fetchFunnel();
    }
  }, [funnelId]);
  
  const fetchFunnel = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/conversion-tracking/funnels/${funnelId}`);
      
      // Sort steps by order
      const sortedSteps = [...response.data.funnel.steps].sort((a, b) => a.order - b.order);
      
      setFormData({
        name: response.data.funnel.name,
        description: response.data.funnel.description || '',
        steps: sortedSteps,
        isActive: response.data.funnel.isActive
      });
      
      setError('');
    } catch (err) {
      console.error('Error fetching funnel:', err);
      
      if (err.response && err.response.status === 404) {
        setError('Funnel not found.');
      } else {
        setError('Failed to load funnel details. Please try again.');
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
  
  const handleStepChange = (index, field, value) => {
    setFormData(prevData => {
      const updatedSteps = [...prevData.steps];
      updatedSteps[index] = {
        ...updatedSteps[index],
        [field]: value
      };
      
      return {
        ...prevData,
        steps: updatedSteps
      };
    });
  };
  
  const addStep = () => {
    setFormData(prevData => {
      const newOrder = prevData.steps.length + 1;
      
      return {
        ...prevData,
        steps: [
          ...prevData.steps,
          {
            name: `Step ${newOrder}`,
            url: '',
            order: newOrder,
            isConversion: false
          }
        ]
      };
    });
  };
  
  const removeStep = (index) => {
    if (formData.steps.length <= 1) {
      setError('A funnel must have at least one step.');
      return;
    }
    
    setFormData(prevData => {
      const updatedSteps = [...prevData.steps];
      updatedSteps.splice(index, 1);
      
      // Update order for remaining steps
      updatedSteps.forEach((step, i) => {
        step.order = i + 1;
      });
      
      return {
        ...prevData,
        steps: updatedSteps
      };
    });
  };
  
  const handleDragEnd = (result) => {
    // Dropped outside the list
    if (!result.destination) {
      return;
    }
    
    const sourceIndex = result.source.index;
    const destinationIndex = result.destination.index;
    
    // No change
    if (sourceIndex === destinationIndex) {
      return;
    }
    
    setFormData(prevData => {
      const updatedSteps = [...prevData.steps];
      const [removed] = updatedSteps.splice(sourceIndex, 1);
      updatedSteps.splice(destinationIndex, 0, removed);
      
      // Update order for all steps
      updatedSteps.forEach((step, i) => {
        step.order = i + 1;
      });
      
      return {
        ...prevData,
        steps: updatedSteps
      };
    });
  };
  
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Funnel name is required.');
      return false;
    }
    
    // Validate steps
    for (let i = 0; i < formData.steps.length; i++) {
      const step = formData.steps[i];
      
      if (!step.name.trim()) {
        setError(`Step ${i + 1} name is required.`);
        return false;
      }
      
      if (!step.url.trim()) {
        setError(`Step ${i + 1} URL is required.`);
        return false;
      }
      
      try {
        new URL(step.url);
      } catch (err) {
        setError(`Step ${i + 1} URL is invalid.`);
        return false;
      }
    }
    
    // Check if at least one step is marked as conversion
    const hasConversionStep = formData.steps.some(step => step.isConversion);
    if (!hasConversionStep) {
      setError('At least one step must be marked as a conversion step.');
      return false;
    }
    
    return true;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setSaving(true);
      setError('');
      
      const userId = localStorage.getItem('userId'); // Assuming userId is stored in localStorage
      
      const payload = {
        ...formData,
        userId
      };
      
      if (isEditing) {
        await axios.put(`/api/conversion-tracking/funnels/${funnelId}`, payload);
        navigate(`/conversion-tracking/${funnelId}`, { 
          state: { success: true, message: 'Funnel updated successfully!' } 
        });
      } else {
        const response = await axios.post('/api/conversion-tracking/funnels', payload);
        navigate(`/conversion-tracking/${response.data.funnel._id}`, { 
          state: { success: true, message: 'Funnel created successfully!' } 
        });
      }
    } catch (err) {
      console.error('Error saving funnel:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError(`Failed to ${isEditing ? 'update' : 'create'} funnel. Please try again.`);
      }
      
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <div className="funnel-editor loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading funnel editor...</p>
      </div>
    );
  }
  
  return (
    <div className="funnel-editor">
      <div className="editor-header">
        <div className="header-content">
          <h1>{isEditing ? 'Edit Funnel' : 'Create Funnel'}</h1>
          <p>{isEditing ? 'Update your conversion funnel details and steps.' : 'Create a new conversion funnel to track user journeys and optimize conversions.'}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/conversion-tracking')}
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
              <><i className="fas fa-save"></i> {isEditing ? 'Update Funnel' : 'Save Funnel'}</>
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
      
      <div className="editor-content">
        <div className="funnel-details">
          <h2>Funnel Details</h2>
          
          <div className="form-group">
            <label htmlFor="name">Funnel Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter a name for your funnel"
              required
            />
            <small>Choose a descriptive name to easily identify this funnel.</small>
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Funnel Description (Optional)</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter a description for your funnel"
              rows="3"
            ></textarea>
            <small>Describe the purpose of this funnel and what conversions you're tracking.</small>
          </div>
          
          <div className="form-group">
            <label htmlFor="isActive">Status</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
              />
              <label htmlFor="isActive">
                <span className="toggle-label">{formData.isActive ? 'Active' : 'Inactive'}</span>
              </label>
            </div>
            <small>Active funnels will collect tracking data. Inactive funnels won't track any events.</small>
          </div>
        </div>
        
        <div className="funnel-steps">
          <div className="steps-header">
            <h2>Funnel Steps</h2>
            <button 
              type="button" 
              className="btn btn-outline-primary"
              onClick={addStep}
            >
              <i className="fas fa-plus"></i> Add Step
            </button>
          </div>
          
          <div className="steps-info">
            <p>
              <i className="fas fa-info-circle"></i> Define the steps in your conversion funnel. Drag and drop to reorder steps.
              Mark at least one step as a conversion step.
            </p>
          </div>
          
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="steps">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="steps-list"
                >
                  {formData.steps.map((step, index) => (
                    <Draggable key={index} draggableId={`step-${index}`} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="step-card"
                        >
                          <div className="step-header">
                            <div 
                              {...provided.dragHandleProps}
                              className="drag-handle"
                              title="Drag to reorder"
                            >
                              <i className="fas fa-grip-lines"></i>
                            </div>
                            
                            <div className="step-number">
                              Step {step.order}
                            </div>
                            
                            <button 
                              type="button" 
                              className="btn-remove-step"
                              onClick={() => removeStep(index)}
                              disabled={formData.steps.length <= 1}
                              title="Remove Step"
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                          
                          <div className="step-content">
                            <div className="form-group">
                              <label htmlFor={`step-name-${index}`}>Step Name</label>
                              <input
                                type="text"
                                id={`step-name-${index}`}
                                value={step.name}
                                onChange={(e) => handleStepChange(index, 'name', e.target.value)}
                                placeholder="Enter step name"
                                required
                              />
                            </div>
                            
                            <div className="form-group">
                              <label htmlFor={`step-url-${index}`}>Page URL</label>
                              <input
                                type="url"
                                id={`step-url-${index}`}
                                value={step.url}
                                onChange={(e) => handleStepChange(index, 'url', e.target.value)}
                                placeholder="https://example.com/page"
                                required
                              />
                              <small>The URL of the page for this step in your funnel.</small>
                            </div>
                            
                            <div className="form-group">
                              <div className="conversion-toggle">
                                <input
                                  type="checkbox"
                                  id={`step-conversion-${index}`}
                                  checked={step.isConversion}
                                  onChange={(e) => handleStepChange(index, 'isConversion', e.target.checked)}
                                />
                                <label htmlFor={`step-conversion-${index}`}>
                                  Mark as conversion step
                                </label>
                              </div>
                              <small>A conversion step represents a successful completion of the funnel (e.g., purchase, signup).</small>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
        
        <div className="funnel-preview">
          <h2>Funnel Preview</h2>
          
          <div className="funnel-diagram">
            {formData.steps.map((step, index) => (
              <div key={index} className="funnel-step">
                <div className={`step-box ${step.isConversion ? 'conversion-step' : ''}`}>
                  <div className="step-number">{step.order}</div>
                  <div className="step-details">
                    <div className="step-name">{step.name}</div>
                    <div className="step-url">{step.url}</div>
                  </div>
                  {step.isConversion && (
                    <div className="conversion-badge">
                      <i className="fas fa-check-circle"></i> Conversion
                    </div>
                  )}
                </div>
                
                {index < formData.steps.length - 1 && (
                  <div className="step-arrow">
                    <i className="fas fa-chevron-down"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="implementation-guide">
          <h2>Implementation Guide</h2>
          <p>After saving your funnel, you'll need to add the tracking code to your website to start collecting data.</p>
          
          {isEditing && (
            <div className="code-snippet">
              <div className="code-header">
                <span>JavaScript</span>
                <button 
                  className="btn-copy"
                  onClick={() => {
                    navigator.clipboard.writeText(`<script src="${window.location.origin}/api/conversion-tracking/script/${funnelId}"></script>`);
                    alert('Code copied to clipboard!');
                  }}
                >
                  <i className="fas fa-copy"></i> Copy
                </button>
              </div>
              <pre><code>{`<script src="${window.location.origin}/api/conversion-tracking/script/${funnelId}"></script>`}</code></pre>
            </div>
          )}
          
          <div className="implementation-notes">
            <h3>How to implement:</h3>
            <ol>
              <li>Add the tracking script to the <code>&lt;head&gt;</code> section of all pages in your funnel.</li>
              <li>The script will automatically track page views and identify which step the user is on.</li>
              <li>For custom conversion tracking, you can call the conversion function manually:</li>
            </ol>
            
            <div className="code-snippet">
              <div className="code-header">
                <span>JavaScript</span>
                <button 
                  className="btn-copy"
                  onClick={() => {
                    navigator.clipboard.writeText(`// Track a conversion manually
window.CourseFunnels.trackConversion();`);
                    alert('Code copied to clipboard!');
                  }}
                >
                  <i className="fas fa-copy"></i> Copy
                </button>
              </div>
              <pre><code>{`// Track a conversion manually
window.CourseFunnels.trackConversion();`}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FunnelEditor;
