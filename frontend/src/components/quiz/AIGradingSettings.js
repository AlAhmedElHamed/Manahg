import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Button, Alert, Spinner, 
  OverlayTrigger, Tooltip, Row, Col
} from 'react-bootstrap';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './AIGradingSettings.css';

/**
 * AI Grading Settings Component
 * 
 * Allows instructors to configure AI-powered essay grading settings for quizzes
 */
const AIGradingSettings = ({ quizId, onSave }) => {
  const { t } = useTranslation('courses');
  const [settings, setSettings] = useState({
    enabled: false,
    autoGradeEssays: false,
    autoAcceptGrades: false,
    confidenceThreshold: 0.8,
    notifyStudents: true,
    allowStudentAppeals: true
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Load existing AI grading settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        
        const response = await axios.get(`/api/quizzes/${quizId}`);
        
        if (response.data.aiGradingSettings) {
          setSettings(response.data.aiGradingSettings);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading AI grading settings:', err);
        setError(err.response?.data?.message || 'Failed to load AI grading settings');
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
      [name]: parseFloat(value)
    }));
  };
  
  // Save AI grading settings
  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      const response = await axios.put(`/api/quizzes/${quizId}/ai-grading-settings`, settings);
      
      setSuccess('AI grading settings saved successfully');
      setSaving(false);
      
      if (onSave) {
        onSave(response.data.aiGradingSettings);
      }
    } catch (err) {
      console.error('Error saving AI grading settings:', err);
      setError(err.response?.data?.message || 'Failed to save AI grading settings');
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
    <Card className="ai-grading-settings-card">
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <h3 className="mb-0">AI Essay Grading Settings</h3>
          {settings.enabled && (
            <span className="badge bg-success ai-enabled-badge">
              <i className="fas fa-robot me-1"></i> AI Grading Enabled
            </span>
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
                id="ai-grading-enabled"
                name="enabled"
                label="Enable AI Essay Grading"
                checked={settings.enabled}
                onChange={handleChange}
                className="ai-grading-switch"
              />
              
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>
                    Enable AI-powered grading for essay and short answer questions in this quiz.
                  </Tooltip>
                }
              >
                <i className="fas fa-info-circle text-primary"></i>
              </OverlayTrigger>
            </div>
            
            <div className="text-muted small mt-2">
              When enabled, AI will assist in grading essay and short answer questions based on your criteria.
            </div>
          </Form.Group>
          
          <div className={`ai-grading-options ${!settings.enabled ? 'disabled' : ''}`}>
            <Row>
              <Col md={6}>
                <div className="ai-grading-section">
                  <h5>Automation Settings</h5>
                  
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      id="auto-grade-essays"
                      name="autoGradeEssays"
                      label="Automatically Grade Essays"
                      checked={settings.autoGradeEssays}
                      onChange={handleChange}
                      disabled={!settings.enabled}
                    />
                    <div className="text-muted small ms-4">
                      AI will automatically grade essays when students submit their quiz.
                    </div>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      id="auto-accept-grades"
                      name="autoAcceptGrades"
                      label="Auto-Accept AI Grades"
                      checked={settings.autoAcceptGrades}
                      onChange={handleChange}
                      disabled={!settings.enabled || !settings.autoGradeEssays}
                    />
                    <div className="text-muted small ms-4">
                      AI grades will be automatically accepted without instructor review.
                    </div>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Confidence Threshold
                      <OverlayTrigger
                        placement="top"
                        overlay={
                          <Tooltip>
                            AI grades with confidence below this threshold will be flagged for instructor review.
                          </Tooltip>
                        }
                      >
                        <i className="fas fa-info-circle text-primary ms-2"></i>
                      </OverlayTrigger>
                    </Form.Label>
                    <Form.Control
                      type="range"
                      name="confidenceThreshold"
                      value={settings.confidenceThreshold}
                      onChange={handleNumberChange}
                      min="0"
                      max="1"
                      step="0.05"
                      disabled={!settings.enabled}
                      className="mb-2"
                    />
                    <div className="d-flex justify-content-between">
                      <span>Low Confidence (0.0)</span>
                      <span className="fw-bold">{settings.confidenceThreshold}</span>
                      <span>High Confidence (1.0)</span>
                    </div>
                  </Form.Group>
                </div>
              </Col>
              
              <Col md={6}>
                <div className="ai-grading-section">
                  <h5>Student Settings</h5>
                  
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      id="notify-students"
                      name="notifyStudents"
                      label="Notify Students of AI Grading"
                      checked={settings.notifyStudents}
                      onChange={handleChange}
                      disabled={!settings.enabled}
                    />
                    <div className="text-muted small ms-4">
                      Students will be informed that their essays are graded by AI.
                    </div>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      id="allow-student-appeals"
                      name="allowStudentAppeals"
                      label="Allow Student Appeals"
                      checked={settings.allowStudentAppeals}
                      onChange={handleChange}
                      disabled={!settings.enabled}
                    />
                    <div className="text-muted small ms-4">
                      Students can appeal their AI-graded scores for instructor review.
                    </div>
                  </Form.Group>
                </div>
                
                <div className="ai-grading-section mt-3">
                  <h5>Best Practices</h5>
                  <ul className="ai-best-practices">
                    <li>
                      <i className="fas fa-check-circle text-success me-2"></i>
                      Provide clear rubrics and criteria for essay questions
                    </li>
                    <li>
                      <i className="fas fa-check-circle text-success me-2"></i>
                      Include key points and keywords in question settings
                    </li>
                    <li>
                      <i className="fas fa-check-circle text-success me-2"></i>
                      Review AI grades periodically to ensure accuracy
                    </li>
                    <li>
                      <i className="fas fa-check-circle text-success me-2"></i>
                      Set a reasonable confidence threshold based on question complexity
                    </li>
                  </ul>
                </div>
              </Col>
            </Row>
          </div>
        </Form>
      </Card.Body>
      
      <Card.Footer>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            {settings.enabled && (
              <Alert variant="info" className="mb-0 py-2 px-3 d-inline-block">
                <i className="fas fa-info-circle me-2"></i>
                AI grading works best with clear rubrics and criteria.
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

export default AIGradingSettings;

