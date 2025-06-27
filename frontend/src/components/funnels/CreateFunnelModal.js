import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { FaPlus, FaSearch, FaFilter } from 'react-icons/fa';
import apiService from '../../services/api/apiService';

// Enhanced validation schema using Yup
const funnelSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, 'Name must be at least 3 characters')
    .max(100, 'Name must be less than 100 characters')
    .required('Name is required')
    .test(
      'no-special-chars',
      'Name cannot contain special characters',
      value => !value || /^[a-zA-Z0-9\s-_]+$/.test(value)
    ),
  type: Yup.string()
    .required('Funnel type is required'),
  description: Yup.string()
    .max(500, 'Description must be less than 500 characters'),
  templateId: Yup.string()
    .nullable()
});

const CreateFunnelModal = ({ show, onHide, onSubmit }) => {
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [templateError, setTemplateError] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  
  // Funnel type options with descriptions
  const funnelTypes = [
    { 
      value: 'lead', 
      label: 'Lead Generation', 
      description: 'Capture leads through opt-in forms and lead magnets'
    },
    { 
      value: 'sales', 
      label: 'Sales Funnel', 
      description: 'Convert prospects into customers with a sales sequence'
    },
    { 
      value: 'webinar', 
      label: 'Webinar Funnel', 
      description: 'Register attendees and deliver webinar content'
    },
    { 
      value: 'product_launch', 
      label: 'Product Launch', 
      description: 'Build anticipation and launch a new product or service'
    },
    { 
      value: 'membership', 
      label: 'Membership Funnel', 
      description: 'Promote and sell subscription-based products'
    },
    { 
      value: 'survey', 
      label: 'Survey Funnel', 
      description: 'Collect data and segment users based on responses'
    },
    { 
      value: 'application', 
      label: 'Application Funnel', 
      description: 'Screen applicants through a multi-step process'
    },
    { 
      value: 'other', 
      label: 'Other', 
      description: 'Custom funnel for specific needs'
    }
  ];

  // Initial values for the form
  const initialValues = {
    name: '',
    type: 'sales',
    description: '',
    templateId: ''
  };
  
  // Fetch templates when modal is shown
  useEffect(() => {
    if (show) {
      fetchTemplates();
    }
  }, [show]);
  
  // Fetch templates from the API
  const fetchTemplates = async () => {
    try {
      setLoadingTemplates(true);
      setTemplateError('');
      
      // In a real app, this would be an API call
      // const response = await apiService.getTemplates({ type: 'funnel', isPublished: true });
      // setTemplates(response.data);
      
      // For now, we'll use mock data
      setTimeout(() => {
        setTemplates([
          {
            id: 'blank',
            name: 'Blank Funnel',
            description: 'Start from scratch',
            thumbnail: '🏁',
            type: 'blank'
          },
          {
            id: 'sales-basic',
            name: 'Basic Sales Funnel',
            description: 'Landing page + Sales page + Thank you page',
            thumbnail: '💰',
            type: 'sales'
          },
          {
            id: 'lead-magnet',
            name: 'Lead Magnet Funnel',
            description: 'Opt-in page + Delivery page',
            thumbnail: '📧',
            type: 'lead'
          },
          {
            id: 'webinar-registration',
            name: 'Webinar Registration',
            description: 'Registration page + Confirmation + Reminder sequence',
            thumbnail: '🎥',
            type: 'webinar'
          }
        ]);
        setLoadingTemplates(false);
      }, 500);
    } catch (error) {
      setTemplateError('Failed to load templates. Please try again.');
      setLoadingTemplates(false);
    }
  };
  
  // Handle template selection
  const handleTemplateSelect = (templateId, setFieldValue) => {
    setSelectedTemplateId(templateId);
    setFieldValue('templateId', templateId);
    
    // If selecting a template, we can pre-fill some fields based on template type
    const selectedTemplate = templates.find(t => t.id === templateId);
    if (selectedTemplate && selectedTemplate.type !== 'blank') {
      setFieldValue('type', selectedTemplate.type);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      aria-labelledby="create-funnel-modal"
      centered
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title id="create-funnel-modal">
          Create New Funnel
        </Modal.Title>
      </Modal.Header>
      <Formik
        initialValues={initialValues}
        validationSchema={funnelSchema}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          try {
            setStatus(null);
            
            // Prepare data for submission
            const funnelData = {
              name: values.name,
              type: values.type,
              description: values.description || '',
              templateId: values.templateId || null
            };
            
            // In a real app, this would be an API call
            // const response = await apiService.createFunnel(funnelData);
            // onSubmit(response.data);
            
            // For now, we'll simulate a successful API call
            setTimeout(() => {
              // Add mock data that would come from the backend
              const mockResponse = {
                ...funnelData,
                id: Date.now().toString(),
                status: 'draft',
                pages: values.templateId !== 'blank' ? 3 : 1,
                visits: 0,
                conversions: 0,
                conversionRate: '0.00',
                revenue: '$0',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              
              onSubmit(mockResponse);
              setSubmitting(false);
            }, 800);
          } catch (error) {
            console.error('Error creating funnel:', error);
            setStatus(error.response?.data?.message || 'Failed to create funnel. Please try again.');
            setSubmitting(false);
          }
        }}
      >
        {({
          values,
          errors,
          touched,
          status,
          handleChange,
          handleBlur,
          handleSubmit,
          isSubmitting,
          setFieldValue
        }) => (
          <Form onSubmit={handleSubmit} noValidate>
            <Modal.Body>
              {status && <Alert variant="danger">{status}</Alert>}
              
              <Form.Group className="mb-4">
                <Form.Label>Funnel Name <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.name && errors.name}
                  placeholder="Enter funnel name"
                  autoFocus
                />
                <Form.Control.Feedback type="invalid">
                  {errors.name}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Choose a descriptive name for your funnel (3-100 characters, no special characters)
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Funnel Type <span className="text-danger">*</span></Form.Label>
                <Form.Select
                  name="type"
                  value={values.type}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.type && errors.type}
                >
                  {funnelTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.type}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  {funnelTypes.find(t => t.value === values.type)?.description || 'Select the type of funnel you want to create'}
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Description (Optional)</Form.Label>
                <Form.Control
                  as="textarea"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={touched.description && errors.description}
                  placeholder="Enter a brief description of your funnel's purpose"
                  rows={3}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.description}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Start with a Template</Form.Label>
                {templateError && <Alert variant="danger">{templateError}</Alert>}
                
                {loadingTemplates ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-2">Loading templates...</p>
                  </div>
                ) : (
                  <Row className="template-options g-3">
                    {templates.map(template => (
                      <Col key={template.id} xs={12} md={6} lg={3}>
                        <div 
                          className={`template-option border rounded p-3 text-center h-100 ${selectedTemplateId === template.id ? 'border-primary' : ''}`}
                          onClick={() => handleTemplateSelect(template.id, setFieldValue)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="template-icon mb-2 fs-2">{template.thumbnail}</div>
                          <div className="template-name fw-bold">{template.name}</div>
                          <div className="template-desc small text-muted">{template.description}</div>
                          <Form.Check
                            type="radio"
                            name="templateId"
                            id={`template-${template.id}`}
                            value={template.id}
                            label="Select"
                            className="mt-2"
                            checked={values.templateId === template.id}
                            onChange={() => handleTemplateSelect(template.id, setFieldValue)}
                          />
                        </div>
                      </Col>
                    ))}
                  </Row>
                )}
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                type="submit" 
                disabled={isSubmitting}
                className="d-flex align-items-center"
              >
                {isSubmitting ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <FaPlus className="me-2" /> Create Funnel
                  </>
                )}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

CreateFunnelModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired
};

export default CreateFunnelModal;
