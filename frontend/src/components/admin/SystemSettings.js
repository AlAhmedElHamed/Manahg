import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Button, Row, Col, Tab, Nav, Alert, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import systemManagementService from '../../services/systemManagementService';
import { 
  faSave, 
  faCog, 
  faGlobe, 
  faEnvelope, 
  faServer, 
  faShieldAlt, 
  faFileAlt, 
  faCloudUploadAlt,
  faInfoCircle,
  faTools,
  faDatabase,
  faChartLine,
  faHeartbeat
} from '@fortawesome/free-solid-svg-icons';

const SystemSettings = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [systemHealth, setSystemHealth] = useState(null);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  const [settings, setSettings] = useState({
    general: {
      siteName: 'CourseFunnels',
      siteDescription: 'The ultimate platform for creating and selling online courses',
      adminEmail: 'admin@coursefunnels.com',
      supportEmail: 'support@coursefunnels.com',
      defaultLanguage: 'en',
      defaultTimezone: 'UTC',
      logoUrl: 'https://cdn.salla.network/images/logo/logo-wide.svg'
    },
    email: {
      smtpHost: 'smtp.example.com',
      smtpPort: '587',
      smtpUsername: 'smtp_user',
      smtpPassword: '********',
      smtpEncryption: 'tls',
      senderName: 'CourseFunnels',
      senderEmail: 'no-reply@coursefunnels.com',
      enableEmailQueue: true
    },
    security: {
      enableTwoFactor: true,
      passwordMinLength: 8,
      passwordRequireUppercase: true,
      passwordRequireNumber: true,
      passwordRequireSymbol: true,
      sessionTimeout: 120,
      maxLoginAttempts: 5,
      lockoutDuration: 30
    },
    api: {
      enableApiAccess: true,
      apiRateLimit: 100,
      apiTokenExpiration: 30,
      logApiRequests: true
    },
    storage: {
      storageProvider: 's3',
      s3Region: 'us-east-1',
      s3Bucket: 'coursefunnels-assets',
      maxUploadSize: 50,
      allowedFileTypes: 'jpg,jpeg,png,gif,pdf,doc,docx,ppt,pptx,xls,xlsx,zip,mp4,mp3'
    }
  });

  const handleInputChange = (section, field, value) => {
    setSettings({
      ...settings,
      [section]: {
        ...settings[section],
        [field]: value
      }
    });
  };

  const handleCheckboxChange = (section, field) => {
    setSettings({
      ...settings,
      [section]: {
        ...settings[section],
        [field]: !settings[section][field]
      }
    });
  };

  // Phase 5.2: Enhanced system management with backend integration
  const fetchSystemData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const [configData, healthData, metricsData] = await Promise.all([
        systemManagementService.getSystemConfiguration().catch(() => null),
        systemManagementService.getSystemHealthCheck().catch(() => null),
        systemManagementService.getPerformanceMetrics({ timeRange: '1h' }).catch(() => null)
      ]);
      
      if (configData) {
        setSettings(prevSettings => ({
          ...prevSettings,
          ...configData
        }));
      }
      
      if (healthData) {
        setSystemHealth(healthData);
      }
      
      if (metricsData) {
        setPerformanceMetrics(metricsData);
      }
      
    } catch (err) {
      console.error('Error fetching system data:', err);
      setError('Failed to load system configuration. Using default settings.');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchSystemData();
  }, [fetchSystemData]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      
      await systemManagementService.updateSystemConfiguration(settings);
      setSuccessMessage(t('admin.systemSettings.settingsSaved', 'Settings saved successfully!'));
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
      
    } catch (err) {
      console.error('Error saving settings:', err);
      setError('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  
  const runSystemDiagnostics = async () => {
    try {
      setLoading(true);
      const diagnostics = await systemManagementService.runSystemDiagnostics();
      setSuccessMessage('System diagnostics completed successfully!');
      console.log('Diagnostics results:', diagnostics);
    } catch (err) {
      console.error('Error running diagnostics:', err);
      setError('Failed to run system diagnostics.');
    } finally {
      setLoading(false);
    }
  };
  
  const clearSystemCache = async () => {
    try {
      setSaving(true);
      await systemManagementService.clearSystemCache();
      setSuccessMessage('System cache cleared successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error clearing cache:', err);
      setError('Failed to clear system cache.');
    } finally {
      setSaving(false);
    }
  };
  
  if (loading && !settings.general) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading system settings...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>{t('admin.systemSettings.title')}</h4>
      </div>

      <Row>
        <Col md={3}>
          <Card className="shadow mb-4">
            <Card.Body className="p-0">
              <Nav variant="pills" className="flex-column" activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Nav.Item>
                  <Nav.Link eventKey="general" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faCog} className="me-2" />
                    {t('admin.systemSettings.general')}
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="email" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                    {t('admin.systemSettings.email')}
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="security" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faShieldAlt} className="me-2" />
                    {t('admin.systemSettings.security')}
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="api" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faServer} className="me-2" />
                    {t('admin.systemSettings.api')}
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="storage" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faCloudUploadAlt} className="me-2" />
                    {t('admin.systemSettings.storage')}
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="maintenance" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faTools} className="me-2" />
                    System Maintenance
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="backup" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faDatabase} className="me-2" />
                    Backup Management
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="performance" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faChartLine} className="me-2" />
                    Performance Monitoring
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="health" className="rounded-0 border-bottom">
                    <FontAwesomeIcon icon={faHeartbeat} className="me-2" />
                    Health Checks
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Card.Body>
          </Card>
        </Col>

        <Col md={9}>
          <Card className="shadow mb-4">
            <Card.Body>
              <Tab.Content>
                <Tab.Pane eventKey="general" active={activeTab === 'general'}>
                  <h5 className="mb-4">{t('admin.systemSettings.generalSettings')}</h5>
                  <Form onSubmit={handleSave}>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.siteName')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.general.siteName} 
                            onChange={(e) => handleInputChange('general', 'siteName', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.adminEmail')}</Form.Label>
                          <Form.Control 
                            type="email" 
                            value={settings.general.adminEmail} 
                            onChange={(e) => handleInputChange('general', 'adminEmail', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Form.Group className="mb-3">
                      <Form.Label>{t('admin.systemSettings.siteDescription')}</Form.Label>
                      <Form.Control 
                        as="textarea" 
                        rows={2}
                        value={settings.general.siteDescription} 
                        onChange={(e) => handleInputChange('general', 'siteDescription', e.target.value)}
                      />
                    </Form.Group>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.supportEmail')}</Form.Label>
                          <Form.Control 
                            type="email" 
                            value={settings.general.supportEmail} 
                            onChange={(e) => handleInputChange('general', 'supportEmail', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.defaultLanguage')}</Form.Label>
                          <Form.Select
                            value={settings.general.defaultLanguage}
                            onChange={(e) => handleInputChange('general', 'defaultLanguage', e.target.value)}
                          >
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                            <option value="ar">Arabic</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.defaultTimezone')}</Form.Label>
                          <Form.Select
                            value={settings.general.defaultTimezone}
                            onChange={(e) => handleInputChange('general', 'defaultTimezone', e.target.value)}
                          >
                            <option value="UTC">UTC</option>
                            <option value="America/New_York">Eastern Time (ET)</option>
                            <option value="America/Chicago">Central Time (CT)</option>
                            <option value="America/Denver">Mountain Time (MT)</option>
                            <option value="America/Los_Angeles">Pacific Time (PT)</option>
                            <option value="Europe/London">London</option>
                            <option value="Europe/Paris">Paris</option>
                            <option value="Asia/Tokyo">Tokyo</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.logoUrl')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.general.logoUrl} 
                            onChange={(e) => handleInputChange('general', 'logoUrl', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Button variant="primary" type="submit">
                      <FontAwesomeIcon icon={faSave} className="me-2" />
                      {t('admin.systemSettings.saveSettings')}
                    </Button>
                  </Form>
                </Tab.Pane>

                <Tab.Pane eventKey="email" active={activeTab === 'email'}>
                  <h5 className="mb-4">{t('admin.systemSettings.emailSettings')}</h5>
                  <Form onSubmit={handleSave}>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.smtpHost')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.email.smtpHost} 
                            onChange={(e) => handleInputChange('email', 'smtpHost', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.smtpPort')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.email.smtpPort} 
                            onChange={(e) => handleInputChange('email', 'smtpPort', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.smtpUsername')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.email.smtpUsername} 
                            onChange={(e) => handleInputChange('email', 'smtpUsername', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.smtpPassword')}</Form.Label>
                          <Form.Control 
                            type="password" 
                            value={settings.email.smtpPassword} 
                            onChange={(e) => handleInputChange('email', 'smtpPassword', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.smtpEncryption')}</Form.Label>
                          <Form.Select
                            value={settings.email.smtpEncryption}
                            onChange={(e) => handleInputChange('email', 'smtpEncryption', e.target.value)}
                          >
                            <option value="none">None</option>
                            <option value="ssl">SSL</option>
                            <option value="tls">TLS</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.senderName')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.email.senderName} 
                            onChange={(e) => handleInputChange('email', 'senderName', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.senderEmail')}</Form.Label>
                          <Form.Control 
                            type="email" 
                            value={settings.email.senderEmail} 
                            onChange={(e) => handleInputChange('email', 'senderEmail', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Form.Group className="mb-3">
                      <Form.Check 
                        type="checkbox"
                        id="enableEmailQueue"
                        label={t('admin.systemSettings.enableEmailQueue')}
                        checked={settings.email.enableEmailQueue}
                        onChange={() => handleCheckboxChange('email', 'enableEmailQueue')}
                      />
                      <Form.Text className="text-muted">
                        Queue emails for better performance and reliability
                      </Form.Text>
                    </Form.Group>
                    <Button variant="primary" type="submit">
                      <FontAwesomeIcon icon={faSave} className="me-2" />
                      {t('admin.systemSettings.saveSettings')}
                    </Button>
                  </Form>
                </Tab.Pane>

                <Tab.Pane eventKey="security" active={activeTab === 'security'}>
                  <h5 className="mb-4">{t('admin.systemSettings.securitySettings')}</h5>
                  <Form onSubmit={handleSave}>
                    <Form.Group className="mb-3">
                      <Form.Check 
                        type="checkbox"
                        id="enableTwoFactor"
                        label={t('admin.systemSettings.enableTwoFactor')}
                        checked={settings.security.enableTwoFactor}
                        onChange={() => handleCheckboxChange('security', 'enableTwoFactor')}
                      />
                      <Form.Text className="text-muted">
                        Require two-factor authentication for all admin users
                      </Form.Text>
                    </Form.Group>
                    
                    <h6 className="mt-4 mb-3">Password Requirements</h6>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.passwordMinLength')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="6"
                            max="32"
                            value={settings.security.passwordMinLength} 
                            onChange={(e) => handleInputChange('security', 'passwordMinLength', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3 mt-4">
                          <Form.Check 
                            type="checkbox"
                            id="passwordRequireUppercase"
                            label={t('admin.systemSettings.passwordRequireUppercase')}
                            checked={settings.security.passwordRequireUppercase}
                            onChange={() => handleCheckboxChange('security', 'passwordRequireUppercase')}
                          />
                          <Form.Check 
                            type="checkbox"
                            id="passwordRequireNumber"
                            label={t('admin.systemSettings.passwordRequireNumber')}
                            checked={settings.security.passwordRequireNumber}
                            onChange={() => handleCheckboxChange('security', 'passwordRequireNumber')}
                          />
                          <Form.Check 
                            type="checkbox"
                            id="passwordRequireSymbol"
                            label={t('admin.systemSettings.passwordRequireSymbol')}
                            checked={settings.security.passwordRequireSymbol}
                            onChange={() => handleCheckboxChange('security', 'passwordRequireSymbol')}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <h6 className="mt-4 mb-3">Session & Login</h6>
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.sessionTimeout')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="5"
                            value={settings.security.sessionTimeout} 
                            onChange={(e) => handleInputChange('security', 'sessionTimeout', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.maxLoginAttempts')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="3"
                            value={settings.security.maxLoginAttempts} 
                            onChange={(e) => handleInputChange('security', 'maxLoginAttempts', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.lockoutDuration')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="5"
                            value={settings.security.lockoutDuration} 
                            onChange={(e) => handleInputChange('security', 'lockoutDuration', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Button variant="primary" type="submit">
                      <FontAwesomeIcon icon={faSave} className="me-2" />
                      {t('admin.systemSettings.saveSettings')}
                    </Button>
                  </Form>
                </Tab.Pane>

                <Tab.Pane eventKey="api" active={activeTab === 'api'}>
                  <h5 className="mb-4">{t('admin.systemSettings.apiSettings')}</h5>
                  <Form onSubmit={handleSave}>
                    <Form.Group className="mb-3">
                      <Form.Check 
                        type="checkbox"
                        id="enableApiAccess"
                        label={t('admin.systemSettings.enableApiAccess')}
                        checked={settings.api.enableApiAccess}
                        onChange={() => handleCheckboxChange('api', 'enableApiAccess')}
                      />
                      <Form.Text className="text-muted">
                        Allow external applications to access the API
                      </Form.Text>
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.apiRateLimit')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="10"
                            value={settings.api.apiRateLimit} 
                            onChange={(e) => handleInputChange('api', 'apiRateLimit', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.apiTokenExpiration')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="1"
                            value={settings.api.apiTokenExpiration} 
                            onChange={(e) => handleInputChange('api', 'apiTokenExpiration', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-3">
                      <Form.Check 
                        type="checkbox"
                        id="logApiRequests"
                        label={t('admin.systemSettings.logApiRequests')}
                        checked={settings.api.logApiRequests}
                        onChange={() => handleCheckboxChange('api', 'logApiRequests')}
                      />
                      <Form.Text className="text-muted">
                        Keep a log of all API requests for debugging and security
                      </Form.Text>
                    </Form.Group>
                    
                    <Alert variant="info">
                      <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                      API documentation is available at <a href="/api/docs" target="_blank" rel="noopener noreferrer">/api/docs</a>
                    </Alert>
                    
                    <Button variant="primary" type="submit">
                      <FontAwesomeIcon icon={faSave} className="me-2" />
                      {t('admin.systemSettings.saveSettings')}
                    </Button>
                  </Form>
                </Tab.Pane>

                <Tab.Pane eventKey="storage" active={activeTab === 'storage'}>
                  <h5 className="mb-4">{t('admin.systemSettings.storageSettings')}</h5>
                  <Form onSubmit={handleSave}>
                    <Form.Group className="mb-3">
                      <Form.Label>{t('admin.systemSettings.storageProvider')}</Form.Label>
                      <Form.Select
                        value={settings.storage.storageProvider}
                        onChange={(e) => handleInputChange('storage', 'storageProvider', e.target.value)}
                      >
                        <option value="local">{t('admin.systemSettings.localStorage')}</option>
                        <option value="s3">{t('admin.systemSettings.amazonS3')}</option>
                        <option value="gcs">{t('admin.systemSettings.googleCloudStorage')}</option>
                        <option value="azure">{t('admin.systemSettings.azureBlobStorage')}</option>
                      </Form.Select>
                    </Form.Group>
                    
                    {settings.storage.storageProvider === 's3' && (
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>{t('admin.systemSettings.s3Region')}</Form.Label>
                            <Form.Control 
                              type="text" 
                              value={settings.storage.s3Region} 
                              onChange={(e) => handleInputChange('storage', 's3Region', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>{t('admin.systemSettings.s3Bucket')}</Form.Label>
                            <Form.Control 
                              type="text" 
                              value={settings.storage.s3Bucket} 
                              onChange={(e) => handleInputChange('storage', 's3Bucket', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                    )}
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.maxUploadSize')}</Form.Label>
                          <Form.Control 
                            type="number" 
                            min="1"
                            value={settings.storage.maxUploadSize} 
                            onChange={(e) => handleInputChange('storage', 'maxUploadSize', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>{t('admin.systemSettings.allowedFileTypes')}</Form.Label>
                          <Form.Control 
                            type="text" 
                            value={settings.storage.allowedFileTypes} 
                            onChange={(e) => handleInputChange('storage', 'allowedFileTypes', e.target.value)}
                          />
                          <Form.Text className="text-muted">
                            {t('admin.systemSettings.fileExtensionsHint')}
                          </Form.Text>
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Button variant="primary" type="submit">
                      <FontAwesomeIcon icon={faSave} className="me-2" />
                      {t('admin.systemSettings.saveSettings')}
                    </Button>
                  </Form>
                </Tab.Pane>
              </Tab.Content>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default SystemSettings;

