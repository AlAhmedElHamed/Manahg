import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './FunnelEditor.css';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Button, Card, CardContent, Typography, TextField, Switch, FormControlLabel, 
  Chip, IconButton, Tooltip, Zoom, Fade, Box, Grid, FormControl, 
  InputLabel, Select, MenuItem 
} from '@mui/material';
import { 
  Add as AddIcon, DragIndicator as DragIndicatorIcon, Delete as DeleteIcon, 
  Save as SaveIcon, Cancel as CancelIcon, Visibility as VisibilityIcon, 
  Settings as SettingsIcon, ContentCopy as ContentCopyIcon, Link as LinkIcon 
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
 


const FunnelEditor = () => {
  const { funnelId } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const isEditing = !!funnelId;
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draggedItem, setDraggedItem] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [lastSaved, setLastSaved] = useState(null);
  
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
      setError('');
      const response = await axios.get(`/api/conversion-tracking/funnels/${funnelId}`);
      const funnelData = response.data;
      
      // Update form data with fetched funnel data
      setFormData({
        name: funnelData.name,
        description: funnelData.description,
        steps: funnelData.steps.sort((a, b) => a.order - b.order),
        isActive: funnelData.isActive
      });
      enqueueSnackbar('Funnel loaded successfully', { variant: 'success' });
    } catch (error) {
      console.error('Error fetching funnel:', error);
      setError('Failed to load funnel. Please try again.');
      enqueueSnackbar('Failed to load funnel', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes for form fields
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (autoSave && isEditing) {
      debouncedAutoSave();
    }
  };

  // Handle step property changes
  const handleStepChange = (index, property, value) => {
    setFormData(prevData => {
      const updatedSteps = [...prevData.steps];
      updatedSteps[index] = {
        ...updatedSteps[index],
        [property]: value
      };
      
      return {
        ...prevData,
        steps: updatedSteps
      };
    });
    
    if (autoSave && isEditing) {
      debouncedAutoSave();
    }
  };

  // Debounced auto-save function
  const debouncedAutoSave = useCallback(
    debounce(async () => {
      if (isEditing && validateForm()) {
        try {
          const userId = localStorage.getItem('userId');
          const payload = { ...formData, userId };
          await axios.put(`/api/conversion-tracking/funnels/${funnelId}`, payload);
          setLastSaved(new Date());
          enqueueSnackbar('Auto-saved', { variant: 'info', autoHideDuration: 2000 });
        } catch (error) {
          console.error('Auto-save failed:', error);
        }
      }
    }, 2000),
    [formData, isEditing, funnelId]
  );

  // Debounce utility function
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
  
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
  
  const handleDragStart = (start) => {
    setDraggedItem(start.draggableId);
  };

  const handleDragEnd = (result) => {
    setDraggedItem(null);
    
    // Dropped outside the list
    if (!result.destination) {
      enqueueSnackbar('Step reordering cancelled', { variant: 'info', autoHideDuration: 2000 });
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
      
      enqueueSnackbar(`Step moved from position ${sourceIndex + 1} to ${destinationIndex + 1}`, { 
        variant: 'success', 
        autoHideDuration: 3000 
      });
      
      return {
        ...prevData,
        steps: updatedSteps
      };
    });
    
    if (autoSave && isEditing) {
      debouncedAutoSave();
    }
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
        setLastSaved(new Date());
        enqueueSnackbar('Funnel updated successfully!', { variant: 'success' });
        navigate(`/conversion-tracking/${funnelId}`, { 
          state: { success: true, message: 'Funnel updated successfully!' } 
        });
      } else {
        const response = await axios.post('/api/conversion-tracking/funnels', payload);
        enqueueSnackbar('Funnel created successfully!', { variant: 'success' });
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
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {isEditing ? 'Edit Funnel' : 'Create New Funnel'}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {isEditing 
                ? 'Modify your existing conversion funnel configuration'
                : 'Set up a new conversion funnel to track user journeys'
              }
            </Typography>
          </Box>
          
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<VisibilityIcon />}
              onClick={() => setPreviewMode(!previewMode)}
              disabled={formData.steps.length === 0}
            >
              {previewMode ? 'Hide' : 'Show'} Preview
            </Button>
            
            {isEditing && (
              <Button
                variant="outlined"
                startIcon={<SettingsIcon />}
                onClick={() => {/* Settings functionality for Phase 2 */}}
              >
                Settings
              </Button>
            )}
          </Box>
        </Box>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="editor-content">
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Funnel Configuration
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label="Funnel Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter funnel name"
                  required
                  variant="outlined"
                  helperText="A descriptive name for your sales funnel"
                />
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Box display="flex" gap={1} height="100%" alignItems="center">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        color="primary"
                      />
                    }
                    label="Active"
                  />
                  
                  {isEditing && (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={autoSave}
                          onChange={(e) => setAutoSave(e.target.checked)}
                          color="secondary"
                        />
                      }
                      label="Auto-save"
                    />
                  )}
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your funnel (optional)"
                  multiline
                  rows={3}
                  variant="outlined"
                  helperText="Optional description to help you identify this funnel"
                />
              </Grid>
              
              {lastSaved && (
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    Last saved: {lastSaved.toLocaleTimeString()}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6">
                Funnel Steps ({formData.steps.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={addStep}
                color="primary"
              >
                Add Step
              </Button>
            </Box>
          
            <Typography variant="body2" color="text.secondary" mb={2}>
              <i className="fas fa-info-circle"></i> Define the steps in your conversion funnel. Drag and drop to reorder steps.
              Mark at least one step as a conversion step.
            </Typography>
          
          <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <Droppable droppableId="steps">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="steps-list"
                >
                  {formData.steps.map((step, index) => (
                    <Draggable key={index} draggableId={`step-${index}`} index={index}>
                      {(provided, snapshot) => (
                        <Card
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          sx={{
                            ...provided.draggableProps.style,
                            mb: 2,
                            backgroundColor: snapshot.isDragging ? 'action.hover' : 'background.paper',
                            boxShadow: snapshot.isDragging ? 6 : 2,
                            transform: snapshot.isDragging ? 'rotate(2deg)' : 'none',
                            opacity: draggedItem === `step-${index}` ? 0.8 : 1,
                            border: snapshot.isDragging ? '2px solid' : '1px solid',
                            borderColor: snapshot.isDragging ? 'primary.main' : 'divider',
                            transition: 'all 0.2s ease-in-out'
                          }}
                        >
                          <CardContent>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <IconButton
                                   {...provided.dragHandleProps}
                                   size="small"
                                   sx={{ cursor: 'grab' }}
                                 >
                                   <DragIndicatorIcon />
                                 </IconButton>
                                <Typography variant="h6" component="h4">
                                  Step {step.order}
                                </Typography>
                                {step.isConversion && (
                                  <Chip 
                                    label="Conversion" 
                                    size="small" 
                                    color="success" 
                                    variant="filled"
                                  />
                                )}
                              </div>
                              <Tooltip title="Remove Step">
                                <IconButton 
                                   onClick={() => removeStep(index)}
                                   color="error"
                                   size="small"
                                   disabled={formData.steps.length <= 1}
                                 >
                                   <DeleteIcon />
                                 </IconButton>
                              </Tooltip>
                            </div>
                            
                            <div style={{ display: 'grid', gap: '16px' }}>
                              <TextField
                                fullWidth
                                label="Step Name"
                                value={step.name}
                                onChange={(e) => handleStepChange(index, 'name', e.target.value)}
                                placeholder="Enter step name"
                                required
                                variant="outlined"
                                size="small"
                              />
                              
                              <TextField
                                fullWidth
                                label="Page URL"
                                type="url"
                                value={step.url}
                                onChange={(e) => handleStepChange(index, 'url', e.target.value)}
                                placeholder="https://example.com/page"
                                required
                                variant="outlined"
                                size="small"
                                helperText="The URL of the page for this step in your funnel."
                              />
                              
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={step.isConversion}
                                    onChange={(e) => handleStepChange(index, 'isConversion', e.target.checked)}
                                    color="primary"
                                  />
                                }
                                label="Mark as conversion step"
                              />
                              <Typography variant="caption" color="text.secondary">
                                A conversion step represents a successful completion of the funnel (e.g., purchase, signup).
                              </Typography>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
            </CardContent>
          </Card>
        </div>
        
        <Box display="flex" gap={2} justifyContent="flex-end" mt={3}>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={() => navigate('/conversion-tracking')}
            disabled={loading}
          >
            Cancel
          </Button>
          
          <Button
            type="submit"
            variant="contained"
            startIcon={loading ? null : <SaveIcon />}
            disabled={loading}
            color="primary"
            onClick={handleSubmit}
          >
            {loading ? (
              'Processing...'
            ) : (
              isEditing ? 'Update Funnel' : 'Create Funnel'
            )}
          </Button>
        </Box>
        
        {previewMode && (
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Funnel Preview
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<VisibilityIcon />}
                  onClick={() => setPreviewMode(false)}
                >
                  Hide Preview
                </Button>
              </Box>
              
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
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default FunnelEditor;
