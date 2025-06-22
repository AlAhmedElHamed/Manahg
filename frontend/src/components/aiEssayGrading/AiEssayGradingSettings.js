import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import gradingService from '../../services/gradingService';

const AiEssayGradingSettings = () => {
  const [settings, setSettings] = useState({
    enabled: false,
    apiKey: '',
    model: 'gpt-4',
    maxTokens: 1000,
    temperature: 0.7,
    rubricTemplate: '',
    feedbackTemplate: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    // Fetch current settings
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const settingsData = await gradingService.getAIEssayGradingSettings();
        if (settingsData) {
          setSettings(settingsData);
        }
      } catch (err) {
        console.error('Error fetching AI essay grading settings:', err);
        setError('Failed to load settings. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await gradingService.updateAIEssayGradingSettings(settings);
      setSuccess('Settings saved successfully!');
    } catch (err) {
      console.error('Error saving AI essay grading settings:', err);
      setError('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <p>Loading settings...</p>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col md={10} lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h4" className="bg-primary text-white">
              AI Essay Grading Settings
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    id="enable-ai-grading"
                    name="enabled"
                    label="Enable AI Essay Grading"
                    checked={settings.enabled}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>API Key</Form.Label>
                  <Form.Control
                    type="password"
                    name="apiKey"
                    placeholder="Enter your AI service API key"
                    value={settings.apiKey}
                    onChange={handleChange}
                    required={settings.enabled}
                  />
                  <Form.Text className="text-muted">
                    Your API key will be stored securely.
                  </Form.Text>
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>AI Model</Form.Label>
                      <Form.Select
                        name="model"
                        value={settings.model}
                        onChange={handleChange}
                        disabled={!settings.enabled}
                      >
                        <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                        <option value="gpt-4">GPT-4</option>
                        <option value="gpt-4-turbo">GPT-4 Turbo</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Max Tokens</Form.Label>
                      <Form.Control
                        type="number"
                        name="maxTokens"
                        min="100"
                        max="8000"
                        value={settings.maxTokens}
                        onChange={handleChange}
                        disabled={!settings.enabled}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Temperature</Form.Label>
                      <Form.Control
                        type="number"
                        name="temperature"
                        min="0"
                        max="1"
                        step="0.1"
                        value={settings.temperature}
                        onChange={handleChange}
                        disabled={!settings.enabled}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Rubric Template</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="rubricTemplate"
                    rows={5}
                    placeholder="Enter your grading rubric template..."
                    value={settings.rubricTemplate}
                    onChange={handleChange}
                    disabled={!settings.enabled}
                  />
                  <Form.Text className="text-muted">
                    Define the criteria for grading essays. Use {'{assignment}'} as a placeholder for assignment details.
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Feedback Template</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="feedbackTemplate"
                    rows={5}
                    placeholder="Enter your feedback template..."
                    value={settings.feedbackTemplate}
                    onChange={handleChange}
                    disabled={!settings.enabled}
                  />
                  <Form.Text className="text-muted">
                    Define how feedback should be structured. Use {'{score}'}, {'{feedback}'}, and {'{suggestions}'} as placeholders.
                  </Form.Text>
                </Form.Group>

                <div className="d-grid gap-2">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Settings'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AiEssayGradingSettings;
