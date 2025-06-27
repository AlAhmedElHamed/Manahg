import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './ABTestingManager.css';
import ABTestCard from './ABTestCard';
import CreateABTestModal from './CreateABTestModal';

const ABTestingManager = ({ funnelId }) => {
  const { t } = useTranslation('courses');
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Fetch A/B tests for this funnel
  useEffect(() => {
    const fetchTests = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get(`/api/funnels/${funnelId}/abtests`);
        setTests(response.data);
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load A/B tests');
        setLoading(false);
      }
    };
    
    fetchTests();
  }, [funnelId]);
  
  // Handle test creation
  const handleTestCreated = (newTest) => {
    setTests([...tests, newTest]);
  };
  
  // Handle test status change
  const handleTestStatusChange = async (testId, newStatus) => {
    try {
      const response = await axios.patch(`/api/funnels/${funnelId}/abtests/${testId}/status`, {
        status: newStatus
      });
      
      // Update test in state
      setTests(tests.map(test => 
        test._id === testId ? response.data : test
      ));
    } catch (err) {
      console.error('Failed to update test status:', err);
      // Show error notification
    }
  };
  
  // Handle test deletion
  const handleTestDelete = async (testId) => {
    try {
      await axios.delete(`/api/funnels/${funnelId}/abtests/${testId}`);
      
      // Remove test from state
      setTests(tests.filter(test => test._id !== testId));
    } catch (err) {
      console.error('Failed to delete test:', err);
      // Show error notification
    }
  };
  
  if (loading) {
    return (
      <div className="text-center p-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">{t('loading')}</span>
        </Spinner>
      </div>
    );
  }
  
  return (
    <div className="ab-testing-manager">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>{t('funnels.analytics.abTesting.title')}</h4>
        <Button 
          variant="primary" 
          onClick={() => setShowCreateModal(true)}
        >
          {t('funnels.analytics.abTesting.createTest')}
        </Button>
      </div>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}
      
      {tests.length === 0 ? (
        <Card className="text-center p-5">
          <Card.Body>
            <h5>{t('funnels.analytics.abTesting.noTests')}</h5>
            <p className="text-muted">
              {t('funnels.analytics.abTesting.noTestsDescription')}
            </p>
            <Button 
              variant="primary" 
              onClick={() => setShowCreateModal(true)}
            >
              {t('funnels.analytics.abTesting.createFirstTest')}
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {tests.map(test => (
            <Col md={6} key={test._id} className="mb-4">
              <ABTestCard 
                test={test}
                onStatusChange={handleTestStatusChange}
                onDelete={handleTestDelete}
              />
            </Col>
          ))}
        </Row>
      )}
      
      <CreateABTestModal 
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        funnelId={funnelId}
        onTestCreated={handleTestCreated}
      />
    </div>
  );
};

export default ABTestingManager;
