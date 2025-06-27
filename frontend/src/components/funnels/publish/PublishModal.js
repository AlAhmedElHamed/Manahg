import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './PublishModal.css';

const PublishModal = ({ show, onHide, funnel, onPublished }) => {
  const { t } = useTranslation('courses');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [versionComment, setVersionComment] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);

  // Reset state when modal opens
  React.useEffect(() => {
    if (show) {
      setError(null);
      setSuccess(false);
      setIsSubmitting(false);
      setVersionComment('');
      setPublishImmediately(true);
    }
  }, [show]);

  const handlePublish = async () => {
    try {
      setIsSubmitting(true);
      setError(null);

      // Call API to publish the funnel
      const response = await axios.post(`/api/funnels/${funnel._id}/publish`, {
        versionComment,
        publishImmediately
      });

      setSuccess(true);
      setIsSubmitting(false);
      
      // Notify parent component
      if (onPublished) {
        onPublished(response.data);
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        onHide();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred while publishing the funnel');
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      className="publish-modal"
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title>{t('funnels.publish.title')}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && (
          <Alert variant="danger" className="mb-4">
            {error}
          </Alert>
        )}
        
        {success ? (
          <Alert variant="success" className="mb-4">
            {t('funnels.publish.success')}
          </Alert>
        ) : (
          <>
            <p className="publish-description">
              {t('funnels.publish.description')}
            </p>
            
            <div className="funnel-info mb-4">
              <h5>{funnel?.name}</h5>
              <p className="text-muted">
                {t('funnels.publish.currentStatus')}: 
                <span className={`status-badge status-${funnel?.status || 'draft'}`}>
                  {funnel?.status === 'published' ? t('funnels.status.published') : 
                   funnel?.status === 'archived' ? t('funnels.status.archived') : 
                   t('funnels.status.draft')}
                </span>
              </p>
              {funnel?.publishedVersion > 0 && (
                <p className="text-muted">
                  {t('funnels.publish.currentVersion')}: v{funnel.publishedVersion}
                  {funnel?.publishedAt && (
                    <span className="ms-2">
                      ({new Date(funnel.publishedAt).toLocaleDateString()})
                    </span>
                  )}
                </p>
              )}
            </div>
            
            <Form>
              <Form.Group className="mb-4">
                <Form.Label>{t('funnels.publish.versionComment')}</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={versionComment}
                  onChange={(e) => setVersionComment(e.target.value)}
                  placeholder={t('funnels.publish.versionCommentPlaceholder')}
                />
                <Form.Text className="text-muted">
                  {t('funnels.publish.versionCommentHelp')}
                </Form.Text>
              </Form.Group>
              
              <Form.Group className="mb-4">
                <Form.Check
                  type="checkbox"
                  id="publish-immediately"
                  label={t('funnels.publish.publishImmediately')}
                  checked={publishImmediately}
                  onChange={(e) => setPublishImmediately(e.target.checked)}
                />
                <Form.Text className="text-muted">
                  {publishImmediately
                    ? t('funnels.publish.publishImmediatelyHelp')
                    : t('funnels.publish.scheduledPublishHelp')}
                </Form.Text>
              </Form.Group>
            </Form>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        {!success && (
          <>
            <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
              {t('cancel')}
            </Button>
            <Button 
              variant="primary" 
              onClick={handlePublish} 
              disabled={isSubmitting}
              className="publish-button"
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  {t('funnels.publish.publishing')}
                </>
              ) : (
                t('funnels.publish.publishButton')
              )}
            </Button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default PublishModal;
