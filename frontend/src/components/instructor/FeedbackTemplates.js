import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, Form, 
  Spinner, Alert, Modal, Badge, Tab, Tabs
} from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';
 


const FeedbackTemplates = () => {
  // const { currentUser } = useAuth(); // Unused variable removed
  
  // State for templates
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for template form
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [templateCategory, setTemplateCategory] = useState('general');
  const [templateContent, setTemplateContent] = useState('');
  const [templateVariables, setTemplateVariables] = useState([{ name: '', description: '', defaultValue: '' }]);
  const [templateTags, setTemplateTags] = useState('');
  
  // State for personalized feedback
  const [showPersonalizeModal, setShowPersonalizeModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [personalizedVariables, setPersonalizedVariables] = useState({});
  const [personalizedFeedback, setPersonalizedFeedback] = useState('');
  const [generatingFeedback, setGeneratingFeedback] = useState(false);
  
  // State for filtering
  const [filterCategory, setFilterCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Define fetchTemplates with useCallback
  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      
      // Build query parameters
      const params = {};
      if (filterCategory) {
        params.category = filterCategory;
      }
      
      const response = await axios.get('/api/feedback-templates', { params });
      setTemplates(response.data.templates || []);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching templates:', err);
      setError('Failed to load templates. Please try again.');
      setLoading(false);
    }
  }, [filterCategory]);
  
  // Fetch templates on mount and when dependencies change
  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);
  
  // Open template modal for creating new template
  const openNewTemplateModal = () => {
    setEditingTemplate(null);
    setTemplateTitle('');
    setTemplateDescription('');
    setTemplateCategory('general');
    setTemplateContent('');
    setTemplateVariables([{ name: '', description: '', defaultValue: '' }]);
    setTemplateTags('');
    setShowTemplateModal(true);
  };
  
  // Open template modal for editing
  const openEditTemplateModal = (template) => {
    setEditingTemplate(template);
    setTemplateTitle(template.title);
    setTemplateDescription(template.description || '');
    setTemplateCategory(template.category);
    setTemplateContent(template.template);
    setTemplateVariables(template.variables || [{ name: '', description: '', defaultValue: '' }]);
    setTemplateTags(template.tags ? template.tags.join(', ') : '');
    setShowTemplateModal(true);
  };
  
  // Add variable field
  const addVariableField = () => {
    setTemplateVariables([...templateVariables, { name: '', description: '', defaultValue: '' }]);
  };
  
  // Remove variable field - function not currently used
  // const removeVariable = (index) => {
  //   const updatedVariables = [...templateVariables];
  //   updatedVariables.splice(index, 1);
  //   setTemplateVariables(updatedVariables);
  // };
  
  // Handle variable field change
  const handleVariableChange = (index, field, value) => {
    const updatedVariables = [...templateVariables];
    updatedVariables[index][field] = value;
    setTemplateVariables(updatedVariables);
  };
  
  // Save template
  const saveTemplate = async () => {
    try {
      // Validate inputs
      if (!templateTitle || !templateContent) {
        setError('Title and template content are required');
        return;
      }
      
      // Process variables
      const processedVariables = templateVariables.filter(v => v.name.trim() !== '');
      
      // Process tags
      const processedTags = templateTags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag !== '');
      
      const templateData = {
        title: templateTitle,
        description: templateDescription,
        category: templateCategory,
        template: templateContent,
        variables: processedVariables,
        tags: processedTags
      };
      
      let response;
      
      if (editingTemplate) {
        // Update existing template
        response = await axios.put(`/api/feedback-templates/${editingTemplate._id}`, templateData);
        
        // Update template in list
        setTemplates(templates.map(template => 
          template._id === editingTemplate._id ? response.data : template
        ));
      } else {
        // Create new template
        response = await axios.post('/api/feedback-templates', templateData);
        
        // Add new template to list
        setTemplates([response.data, ...templates]);
      }
      
      // Close modal
      setShowTemplateModal(false);
      
    } catch (err) {
      console.error('Error saving template:', err);
      setError(err.response?.data?.message || 'Failed to save template. Please try again.');
    }
  };
  
  // Delete template
  const deleteTemplate = async (templateId) => {
    if (!window.confirm('Are you sure you want to delete this template?')) {
      return;
    }
    
    try {
      await axios.delete(`/api/feedback-templates/${templateId}`);
      
      // Remove template from list
      setTemplates(templates.filter(template => template._id !== templateId));
      
      // Close modal if open
      if (editingTemplate && editingTemplate._id === templateId) {
        setShowTemplateModal(false);
      }
    } catch (err) {
      console.error('Error deleting template:', err);
      setError(err.response?.data?.message || 'Failed to delete template. Please try again.');
    }
  };
  
  // Open personalize modal
  const openPersonalizeModal = (template) => {
    setSelectedTemplate(template);
    
    // Initialize variables
    const initialVariables = {};
    if (template.variables && template.variables.length > 0) {
      template.variables.forEach(variable => {
        initialVariables[variable.name] = variable.defaultValue || '';
      });
    }
    
    setPersonalizedVariables(initialVariables);
    setPersonalizedFeedback('');
    setShowPersonalizeModal(true);
  };
  
  // Apply template
  const applyTemplate = async () => {
    try {
      setGeneratingFeedback(true);
      
      const response = await axios.post(`/api/feedback-templates/${selectedTemplate._id}/apply`, {
        variables: personalizedVariables
      });
      
      setPersonalizedFeedback(response.data.processedTemplate);
      setGeneratingFeedback(false);
    } catch (err) {
      console.error('Error applying template:', err);
      setError(err.response?.data?.message || 'Failed to apply template. Please try again.');
      setGeneratingFeedback(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">Feedback Templates</h1>
      
      <Row className="mb-4">
        <Col md={6}>
          <Form.Control
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Col>
        
        <Col md={3}>
          <Form.Select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="assignment">Assignment</option>
            <option value="quiz">Quiz</option>
            <option value="discussion">Discussion</option>
            <option value="project">Project</option>
            <option value="general">General</option>
            <option value="custom">Custom</option>
          </Form.Select>
        </Col>
        
        <Col md={3}>
          <Button 
            variant="primary" 
            className="w-100"
            onClick={openNewTemplateModal}
          >
            <i className="fas fa-plus me-2"></i>
            New Template
          </Button>
        </Col>
      </Row>
      
      {error && (
        <Alert variant="danger" className="mb-4" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}
      
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading templates...</p>
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-5">
          <i className="fas fa-file-alt mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
          <h4>No Templates Found</h4>
          <p className="text-muted">
            {filterCategory ? 
              'No templates match your filter. Try adjusting your filter or create a new template.' : 
              'You have no feedback templates yet. Create your first template to get started.'}
          </p>
          <Button variant="primary" onClick={openNewTemplateModal}>
            <i className="fas fa-plus me-2"></i>
            Create Template
          </Button>
        </div>
      ) : (
        <Row>
          {templates
            .filter(template => 
              searchTerm === '' || 
              template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
              (template.description && template.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
              (template.tags && template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
            )
            .map(template => (
              <Col md={4} key={template._id} className="mb-4">
                <Card className="h-100 template-card">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Badge bg={getCategoryBadgeColor(template.category)}>
                        {getCategoryLabel(template.category)}
                      </Badge>
                      
                      {template.isGlobal && (
                        <Badge bg="info">Global</Badge>
                      )}
                    </div>
                    
                    <Card.Title>{template.title}</Card.Title>
                    
                    {template.description && (
                      <Card.Text className="text-muted">
                        {template.description}
                      </Card.Text>
                    )}
                    
                    <div className="template-preview mb-3">
                      {template.template.substring(0, 100)}
                      {template.template.length > 100 && '...'}
                    </div>
                    
                    {template.variables && template.variables.length > 0 && (
                      <div className="template-variables mb-3">
                        <small className="text-muted">Variables:</small>
                        <div className="d-flex flex-wrap gap-1 mt-1">
                          {template.variables.map((variable, index) => (
                            <Badge key={index} bg="light" text="dark">
                              {variable.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {template.tags && template.tags.length > 0 && (
                      <div className="template-tags mb-3">
                        <small className="text-muted">Tags:</small>
                        <div className="d-flex flex-wrap gap-1 mt-1">
                          {template.tags.map((tag, index) => (
                            <Badge key={index} bg="secondary">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="template-meta text-muted small mb-3">
                      <div>Created: {formatDate(template.createdAt)}</div>
                      <div>Used: {template.usageCount || 0} times</div>
                    </div>
                    
                    <div className="template-actions d-flex justify-content-between">
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => openPersonalizeModal(template)}
                      >
                        <i className="fas fa-magic me-1"></i> Use
                      </Button>
                      
                      <div>
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          className="me-2"
                          onClick={() => openEditTemplateModal(template)}
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => deleteTemplate(template._id)}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
        </Row>
      )}
      
      {/* Template Modal */}
      <Modal 
        show={showTemplateModal} 
        onHide={() => setShowTemplateModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {editingTemplate ? 'Edit Template' : 'New Template'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={templateTitle}
                onChange={(e) => setTemplateTitle(e.target.value)}
                placeholder="Enter template title"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description (Optional)</Form.Label>
              <Form.Control
                type="text"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="Enter template description"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select
                value={templateCategory}
                onChange={(e) => setTemplateCategory(e.target.value)}
              >
                <option value="assignment">Assignment</option>
                <option value="quiz">Quiz</option>
                <option value="discussion">Discussion</option>
                <option value="project">Project</option>
                <option value="general">General</option>
                <option value="custom">Custom</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Template Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={6}
                value={templateContent}
                onChange={(e) => setTemplateContent(e.target.value)}
                placeholder="Enter template content. Use {{variableName}} for variables."
                required
              />
              <Form.Text className="text-muted">
                Use double curly braces to define variables, e.g., {'{{studentName}}'}
              </Form.Text>
            </Form.Group>
            
            <div className="mb-3">
              <label className="form-label d-flex justify-content-between">
                <span>Variables</span>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={addVariableField}
                >
                  <i className="fas fa-plus me-1"></i> Add Variable
                </Button>
              </label>
              
              {templateVariables.map((variable, index) => (
                <div key={index} className="variable-row mb-3 p-3 border rounded">
                  <div className="d-flex justify-content-between mb-2">
                    <h6 className="mb-0">Variable {index + 1}</h6>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => removeVariableField(index)}
                      disabled={templateVariables.length === 1}
                    >
                      <i className="fas fa-times"></i>
                    </Button>
                  </div>
                  
                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-2">
                        <Form.Label>Name</Form.Label>
                        <Form.Control
                          type="text"
                          value={variable.name}
                          onChange={(e) => handleVariableChange(index, 'name', e.target.value)}
                          placeholder="e.g., studentName"
                        />
                      </Form.Group>
                    </Col>
                    
                    <Col md={4}>
                      <Form.Group className="mb-2">
                        <Form.Label>Description</Form.Label>
                        <Form.Control
                          type="text"
                          value={variable.description}
                          onChange={(e) => handleVariableChange(index, 'description', e.target.value)}
                          placeholder="e.g., Student's full name"
                        />
                      </Form.Group>
                    </Col>
                    
                    <Col md={4}>
                      <Form.Group className="mb-2">
                        <Form.Label>Default Value</Form.Label>
                        <Form.Control
                          type="text"
                          value={variable.defaultValue}
                          onChange={(e) => handleVariableChange(index, 'defaultValue', e.target.value)}
                          placeholder="e.g., Student"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
            
            <Form.Group className="mb-3">
              <Form.Label>Tags (Comma Separated)</Form.Label>
              <Form.Control
                type="text"
                value={templateTags}
                onChange={(e) => setTemplateTags(e.target.value)}
                placeholder="e.g., positive, encouragement, feedback"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowTemplateModal(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={saveTemplate}
          >
            {editingTemplate ? 'Update Template' : 'Create Template'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Personalize Modal */}
      <Modal 
        show={showPersonalizeModal} 
        onHide={() => setShowPersonalizeModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Personalize Feedback</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTemplate && (
            <Tabs defaultActiveKey="personalize" id="personalize-tabs">
              <Tab eventKey="personalize" title="Personalize">
                <div className="py-3">
                  <h5>{selectedTemplate.title}</h5>
                  {selectedTemplate.description && (
                    <p className="text-muted">{selectedTemplate.description}</p>
                  )}
                  
                  {selectedTemplate.variables && selectedTemplate.variables.length > 0 ? (
                    <Form className="mt-4">
                      <Row>
                        {selectedTemplate.variables.map((variable, index) => (
                          <Col md={6} key={index} className="mb-3">
                            <Form.Group>
                              <Form.Label>
                                {variable.name}
                                {variable.description && (
                                  <span className="text-muted ms-1">({variable.description})</span>
                                )}
                              </Form.Label>
                              <Form.Control
                                type="text"
                                value={personalizedVariables[variable.name] || ''}
                                onChange={(e) => setPersonalizedVariables({
                                  ...personalizedVariables,
                                  [variable.name]: e.target.value
                                })}
                                placeholder={variable.defaultValue || `Enter ${variable.name}`}
                              />
                            </Form.Group>
                          </Col>
                        ))}
                      </Row>
                      
                      <div className="d-grid mt-3">
                        <Button 
                          variant="primary"
                          onClick={applyTemplate}
                          disabled={generatingFeedback}
                        >
                          {generatingFeedback ? (
                            <>
                              <Spinner animation="border" size="sm" className="me-2" />
                              Generating...
                            </>
                          ) : 'Generate Personalized Feedback'}
                        </Button>
                      </div>
                    </Form>
                  ) : (
                    <Alert variant="info">
                      This template has no variables to personalize.
                    </Alert>
                  )}
                  
                  {personalizedFeedback && (
                    <div className="mt-4">
                      <h5>Generated Feedback</h5>
                      <Card>
                        <Card.Body>
                          <div className="generated-feedback">
                            {personalizedFeedback.split('\n').map((line, index) => (
                              <p key={index}>{line}</p>
                            ))}
                          </div>
                        </Card.Body>
                        <Card.Footer>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(personalizedFeedback);
                              alert('Feedback copied to clipboard!');
                            }}
                          >
                            <i className="fas fa-copy me-1"></i> Copy to Clipboard
                          </Button>
                        </Card.Footer>
                      </Card>
                    </div>
                  )}
                </div>
              </Tab>
              
              <Tab eventKey="preview" title="Template Preview">
                <div className="py-3">
                  <Card>
                    <Card.Body>
                      <pre className="template-preview-code">
                        {selectedTemplate.template}
                      </pre>
                    </Card.Body>
                  </Card>
                </div>
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowPersonalizeModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

// Helper functions
const getCategoryBadgeColor = (category) => {
  if (!category) return 'primary';
  
  switch (category.toLowerCase()) {
    case 'general':
      return 'primary';
    case 'positive':
      return 'success';
    case 'constructive':
      return 'warning';
    case 'technical':
      return 'info';
    case 'academic':
      return 'secondary';
    case 'personal':
      return 'danger';
    default:
      return 'light';
  }
};

const getCategoryLabel = (category) => {
  // If category is empty, return 'General'
  if (!category) return 'General';
  
  // Capitalize first letter and lowercase the rest
  return category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
};

const getCategoryName = (category) => {
  const categoryMap = {
    'template': 'Template',
    'feedback': 'Feedback',
    'rubric': 'Rubric',
    'general': 'General',
    'custom': 'Custom'
  };
  
  return categoryMap[category] || category;
};

export default FeedbackTemplates;
