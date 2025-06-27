import React, { useState } from 'react';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './CreateABTestModal.css';

const CreateABTestModal = ({ show, onHide, funnelId, onTestCreated }) => {
  const { t } = useTranslation('courses');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetSampleSize: 1000,
    variantA: {
      name: 'Original',
      description: 'Original version'
    },
    variantB: {
      name: 'Variation',
      description: 'Test variation'
    }
  });
  
  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested properties (e.g., variantA.name)
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      // Handle top-level properties
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      // Create A/B test
      const response = await axios.post(`/api/funnels/${funnelId}/abtests`, formData);
      
      // Notify parent component
      onTestCreated(response.data);
      
      // Reset form and close modal
      setFormData({
        name: '',
        description: '',
        targetSampleSize: 1000,
        variantA: {
          name: 'Original',
          description: 'Original version'
        },
        variantB: {
          name: 'Variation',
          description: 'Test variation'
        }
      });
      
      onHide();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create A/B test');
      setIsSubmitting(false);
    }
  };
  
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      backdrop="static"
      className="create-ab-test-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>{t('funnels.analytics.abTesting.createTest')}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && (
          <Alert variant="danger" className="mb-4">
            {error}
          </Alert>
        )}
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>{t('funnels.analytics.abTesting.testName')}</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={t('funnels.analytics.abTesting.testNamePlaceholder')}
              required
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>{t('funnels.analytics.abTesting.testDescription')}</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={t('funnels.analytics.abTesting.testDescriptionPlaceholder')}
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>{t('funnels.analytics.abTesting.targetSampleSize')}</Form.Label>
            <Form.Control
              type="number"
              name="targetSampleSize"
              value={formData.targetSampleSize}
              onChange={handleChange}
              min={100}
              required
            />
            <Form.Text className="text-muted">
              {t('funnels.analytics.abTesting.targetSampleSizeHelp')}
            </Form.Text>
          </Form.Group>
          
          <hr className="my-4" />
          
          <h6>{t('funnels.analytics.abTesting.variantA')}</h6>
          <Form.Group className="mb-3">
            <Form.Label>{t('funnels.analytics.abTesting.variantName')}</Form.Label>
            <Form.Control
              type="text"
              name="variantA.name"
              value={formData.variantA.name}
              onChange={handleChange}
              required
            />
          </Form.Group>
          
          <Form.Group className="mb-4">
            <Form.Label>{t('funnels.analytics.abTesting.variantDescription')}</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="variantA.description"
              value={formData.variantA.description}
              onChange={handleChange}
            />
          </Form.Group>
          
          <h6>{t('funnels.analytics.abTesting.variantB')}</h6>
          <Form.Group className="mb-3">
            <Form.Label>{t('funnels.analytics.abTesting.variantName')}</Form.Label>
            <Form.Control
              type="text"
              name="variantB.name"
              value={formData.variantB.name}
              onChange={handleChange}
              required
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>{t('funnels.analytics.abTesting.variantDescription')}</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="variantB.description"
              value={formData.variantB.description}
              onChange={handleChange}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
          {t('cancel')}
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSubmit} 
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              {t('funnels.analytics.abTesting.creating')}
            </>
          ) : (
            t('funnels.analytics.abTesting.createTest')
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateABTestModal;
