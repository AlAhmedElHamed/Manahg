import React, { useState } from 'react';
import { Card, Badge, Button, ProgressBar, Dropdown } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { 
  FaPlay, FaPause, FaCheck, 
  FaEllipsisV, FaChartBar, FaTrash 
} from 'react-icons/fa';
import './ABTestCard.css';
import ABTestResultsModal from './ABTestResultsModal';

const ABTestCard = ({ test, onStatusChange, onDelete }) => {
  const { t } = useTranslation('courses');
  const [showResults, setShowResults] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  
  // Calculate progress percentage
  const calculateProgress = () => {
    const totalVisitors = test.variantA.visitors + test.variantB.visitors;
    const targetVisitors = test.targetSampleSize || 1000; // Default to 1000 if not specified
    return Math.min(Math.round((totalVisitors / targetVisitors) * 100), 100);
  };
  
  // Format dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get status badge variant
  const getStatusVariant = () => {
    switch (test.status) {
      case 'running':
        return 'success';
      case 'paused':
        return 'warning';
      case 'completed':
        return 'primary';
      default:
        return 'secondary';
    }
  };
  
  // Handle status change
  const handleStatusChange = (newStatus) => {
    if (test.status !== newStatus) {
      onStatusChange(test._id, newStatus);
    }
  };
  
  // Handle delete
  const handleDelete = () => {
    if (confirmDelete) {
      onDelete(test._id);
    } else {
      setConfirmDelete(true);
      // Reset confirm state after 3 seconds
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };
  
  return (
    <>
      <Card className="ab-test-card">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5>{test.name}</h5>
            <Badge bg={getStatusVariant()}>{test.status}</Badge>
          </div>
        </Card.Header>
        <Card.Body>
          <p className="test-description">{test.description}</p>
          
          <div className="test-dates mb-3">
            <small className="text-muted">
              {t('funnels.analytics.abTesting.created')}: {formatDate(test.createdAt)}
              {test.completedAt && (
                <span className="ms-2">
                  • {t('funnels.analytics.abTesting.completed')}: {formatDate(test.completedAt)}
                </span>
              )}
            </small>
          </div>
          
          <div className="test-progress mb-4">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <small>{t('funnels.analytics.abTesting.progress')}</small>
              <small>{calculateProgress()}%</small>
            </div>
            <ProgressBar now={calculateProgress()} />
          </div>
          
          <div className="variants-comparison mb-4">
            <div className="variant-row">
              <div className="variant-label">
                <Badge bg="light" text="dark">A</Badge>
                <span>{test.variantA.name}</span>
              </div>
              <div className="variant-metrics">
                <div className="metric">
                  <span className="value">{test.variantA.visitors}</span>
                  <span className="label">{t('funnels.analytics.metrics.visitors')}</span>
                </div>
                <div className="metric">
                  <span className="value">{test.variantA.conversions}</span>
                  <span className="label">{t('funnels.analytics.metrics.conversions')}</span>
                </div>
                <div className="metric">
                  <span className="value">{test.variantA.conversionRate}%</span>
                  <span className="label">{t('funnels.analytics.metrics.conversionRate')}</span>
                </div>
              </div>
            </div>
            
            <div className="variant-row">
              <div className="variant-label">
                <Badge bg="light" text="dark">B</Badge>
                <span>{test.variantB.name}</span>
              </div>
              <div className="variant-metrics">
                <div className="metric">
                  <span className="value">{test.variantB.visitors}</span>
                  <span className="label">{t('funnels.analytics.metrics.visitors')}</span>
                </div>
                <div className="metric">
                  <span className="value">{test.variantB.conversions}</span>
                  <span className="label">{t('funnels.analytics.metrics.conversions')}</span>
                </div>
                <div className="metric">
                  <span className="value">{test.variantB.conversionRate}%</span>
                  <span className="label">{t('funnels.analytics.metrics.conversionRate')}</span>
                </div>
              </div>
            </div>
          </div>
          
          {test.winner && (
            <div className="test-winner mb-4">
              <Badge bg="success" className="winner-badge">
                {t('funnels.analytics.abTesting.winner')}
              </Badge>
              <span className="ms-2">
                {t('funnels.analytics.abTesting.variant')} {test.winner} 
                ({test.winner === 'A' ? test.variantA.name : test.variantB.name})
              </span>
              <div className="confidence-level">
                {t('funnels.analytics.abTesting.confidenceLevel')}: {test.confidenceLevel}%
              </div>
            </div>
          )}
        </Card.Body>
        <Card.Footer>
          <div className="d-flex justify-content-between">
            <div>
              {test.status !== 'completed' && (
                <>
                  {test.status === 'running' ? (
                    <Button 
                      variant="outline-warning" 
                      size="sm"
                      onClick={() => handleStatusChange('paused')}
                    >
                      <FaPause className="me-1" />
                      {t('funnels.analytics.abTesting.pause')}
                    </Button>
                  ) : (
                    <Button 
                      variant="outline-success" 
                      size="sm"
                      onClick={() => handleStatusChange('running')}
                    >
                      <FaPlay className="me-1" />
                      {t('funnels.analytics.abTesting.resume')}
                    </Button>
                  )}
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    className="ms-2"
                    onClick={() => handleStatusChange('completed')}
                  >
                    <FaCheck className="me-1" />
                    {t('funnels.analytics.abTesting.complete')}
                  </Button>
                </>
              )}
            </div>
            <div>
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => setShowResults(true)}
              >
                <FaChartBar className="me-1" />
                {t('funnels.analytics.abTesting.viewResults')}
              </Button>
              <Button 
                variant={confirmDelete ? "danger" : "outline-danger"}
                size="sm"
                className="ms-2"
                onClick={handleDelete}
              >
                <FaTrash />
                {confirmDelete && (
                  <span className="ms-1">{t('confirm')}</span>
                )}
              </Button>
            </div>
          </div>
        </Card.Footer>
      </Card>
      
      <ABTestResultsModal 
        show={showResults}
        onHide={() => setShowResults(false)}
        test={test}
      />
    </>
  );
};

export default ABTestCard;
