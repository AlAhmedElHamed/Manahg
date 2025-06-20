import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Button, Alert, Spinner, 
  OverlayTrigger, Tooltip, Badge
} from 'react-bootstrap';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './ProctoringSettings.css';

/**
 * Proctoring Settings Component
 * 
 * Allows instructors to configure proctoring and anti-cheating settings for quizzes
 */
const ProctoringSettings = ({ quizId, onSave }) => {
  const { t } = useTranslation('courses');
  const [settings, setSettings] = useState({
    enabled: false,
    webcamRequired: false,
    screenSharingRequired: false,
    browserLockdownRequired: false,
    suspiciousActivityThreshold: 3,
    aiProctoringEnabled: false,
    manualReviewRequired: false
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Load existing proctoring settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        
        const response = await axios.get(`/api/quizzes/${quizId}`);
        
        if (response.data.proctoring) {
          setSettings(response.data.proctoring);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading proctoring settings:', err);
        setError(err.response?.data?.message || 'Failed to load proctoring settings');
        setLoading(false);
      }
    };
    
    if (quizId) {
      loadSettings();
    }
  }, [quizId]);
  
  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle number input changes
  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    
    setSettings(prev => ({
      ...prev,
      [name]: parseInt(value, 10)
    }));
  };
  
  // Save proctoring settings
  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      const response = await axios.put(`/api/quizzes/${quizId}/proctoring-settings`, settings);
      
      setSuccess('Proctoring settings saved successfully');
      setSaving(false);
      
      if (onSave) {
        onSave(response.data.proctoring);
      }
    } catch (err) {
      console.error('Error saving proctoring settings:', err);
      setError(err.response?.data?.message || 'Failed to save proctoring settings');
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }
  
  return (
    <Card className="proctoring-settings-card">
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <h3 className="mb-0">Proctoring & Anti-Cheating Settings</h3>
          {settings.enabled && (
            <Badge bg="success" className="proctoring-badge">
              <i className="fas fa-shield-alt me-1"></i> Enabled
            </Badge>
          )}
        </div>
      </Card.Header>
      
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}
        
        <Form>
          <Form.Group className="mb-4">
            <div className="d-flex justify-content-between align-items-center">
              <Form.Check
                type="switch"
                id="proctoring-enabled"
                name="enabled"
                label="Enable Proctoring"
                checked={settings.enabled}
                onChange={handleChange}
                className="proctoring-switch"
              />
              
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>
                    Enable proctoring to monitor students during quizzes and prevent cheating.
                  </Tooltip>
                }
              >
                <i className="fas fa-info-circle text-primary"></i>
              </OverlayTrigger>
            </div>
            
            <div className="text-muted small mt-2">
              When enabled, students will be required to accept proctoring terms before starting the quiz.
            </div>
          </Form.Group>
          
          <div className={`proctoring-options ${!settings.enabled ? 'disabled' : ''}`}>
            <div className="proctoring-section">
              <h5>Monitoring Requirements</h5>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="webcam-required"
                  name="webcamRequired"
                  label="Require Webcam Access"
                  checked={settings.webcamRequired}
                  onChange={handleChange}
                  disabled={!settings.enabled}
                />
                <div className="text-muted small ms-4">
                  Students must allow webcam access to take the quiz.
                </div>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="screen-sharing-required"
                  name="screenSharingRequired"
                  label="Require Screen Sharing"
                  checked={settings.screenSharingRequired}
                  onChange={handleChange}
                  disabled={!settings.enabled}
                />
                <div className="text-muted small ms-4">
                  Students must share their screen during the quiz.
                </div>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="browser-lockdown-required"
                  name="browserLockdownRequired"
                  label="Enable Browser Lockdown"
                  checked={settings.browserLockdownRequired}
                  onChange={handleChange}
                  disabled={!settings.enabled}
                />
                <div className="text-muted small ms-4">
                  Prevents students from opening new tabs or applications during the quiz.
                </div>
              </Form.Group>
            </div>
            
            <div className="proctoring-section">
              <h5>Detection Settings</h5>
              
              <Form.Group className="mb-3">
                <Form.Label>
                  Suspicious Activity Threshold
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      <Tooltip>
                        Number of suspicious activities before the attempt is automatically flagged.
                      </Tooltip>
                    }
                  >
                    <i className="fas fa-info-circle text-primary ms-2"></i>
                  </OverlayTrigger>
                </Form.Label>
                <Form.Control
                  type="number"
                  name="suspiciousActivityThreshold"
                  value={settings.suspiciousActivityThreshold}
                  onChange={handleNumberChange}
                  min={1}
                  max={10}
                  disabled={!settings.enabled}
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="ai-proctoring-enabled"
                  name="aiProctoringEnabled"
                  label="Enable AI Proctoring"
                  checked={settings.aiProctoringEnabled}
                  onChange={handleChange}
                  disabled={!settings.enabled}
                />
                <div className="text-muted small ms-4">
                  Uses AI to detect suspicious behavior like multiple faces, looking away, or objects.
                </div>
              </Form.Group>
            </div>
            
            <div className="proctoring-section">
              <h5>Review Settings</h5>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  id="manual-review-required"
                  name="manualReviewRequired"
                  label="Require Manual Review"
                  checked={settings.manualReviewRequired}
                  onChange={handleChange}
                  disabled={!settings.enabled}
                />
                <div className="text-muted small ms-4">
                  Flagged attempts will require manual review before scores are finalized.
                </div>
              </Form.Group>
            </div>
          </div>
        </Form>
      </Card.Body>
      
      <Card.Footer>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            {settings.enabled && (
              <Alert variant="info" className="mb-0 py-2 px-3 d-inline-block">
                <i className="fas fa-info-circle me-2"></i>
                Students will be informed about proctoring requirements before starting the quiz.
              </Alert>
            )}
          </div>
          
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default ProctoringSettings;

