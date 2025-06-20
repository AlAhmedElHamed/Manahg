import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './SystemConfiguration.css';

const SystemConfiguration = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  
  // General settings state
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'CourseFunnels',
    siteDescription: 'The ultimate platform for creating and selling online courses',
    adminEmail: 'admin@coursefunnels.com',
    userRegistration: true,
    defaultUserRole: 'student',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    timezone: 'UTC',
    maintenanceMode: false,
    debugMode: false
  });
  
  // Email settings state
  const [emailSettings, setEmailSettings] = useState({
    mailProvider: 'smtp',
    smtpHost: 'smtp.example.com',
    smtpPort: '587',
    smtpUsername: '',
    smtpPassword: '',
    smtpEncryption: 'tls',
    senderName: 'CourseFunnels',
    senderEmail: 'noreply@coursefunnels.com',
    emailTemplate: 'default',
    emailFooter: 'CourseFunnels © 2024. All rights reserved.',
    emailSignature: 'The CourseFunnels Team',
    testEmailRecipient: ''
  });
  
  // Storage settings state
  const [storageSettings, setStorageSettings] = useState({
    storageProvider: 'local',
    maxUploadSize: '50',
    allowedFileTypes: 'jpg,jpeg,png,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,zip,mp4,mp3',
    s3AccessKey: '',
    s3SecretKey: '',
    s3Bucket: '',
    s3Region: 'us-east-1',
    cloudinaryCloudName: '',
    cloudinaryApiKey: '',
    cloudinaryApiSecret: '',
    imageOptimization: true,
    videoTranscoding: true
  });
  
  // Cache settings state
  const [cacheSettings, setCacheSettings] = useState({
    cacheEnabled: true,
    cacheProvider: 'file',
    cacheTTL: '3600',
    redisHost: 'localhost',
    redisPort: '6379',
    redisPassword: '',
    memoireHost: 'localhost',
    memoirePort: '11211',
    pageCache: true,
    apiCache: true,
    assetCache: true,
    queryCache: true
  });
  
  // API settings state
  const [apiSettings, setApiSettings] = useState({
    apiEnabled: true,
    apiRateLimit: '100',
    apiRateLimitWindow: '60',
    jwtSecret: '',
    jwtExpiration: '86400',
    corsEnabled: true,
    allowedOrigins: '*',
    apiKeys: [
      { id: 1, name: 'Web App', key: 'cf_api_key_123456', created: '2024-01-15', lastUsed: '2024-05-20' },
      { id: 2, name: 'Mobile App', key: 'cf_api_key_789012', created: '2024-02-10', lastUsed: '2024-05-21' },
      { id: 3, name: 'Partner Integration', key: 'cf_api_key_345678', created: '2024-03-05', lastUsed: '2024-05-18' }
    ],
    webhooks: [
      { id: 1, event: 'user.created', url: 'https://example.com/webhooks/user', active: true },
      { id: 2, event: 'course.purchased', url: 'https://example.com/webhooks/purchase', active: true },
      { id: 3, event: 'course.completed', url: 'https://example.com/webhooks/completion', active: false }
    ]
  });

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Fetch settings on component mount
  useEffect(() => {
    // In a real app, this would be an API call
    // For now, we're using the initial state values
    setLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);
  
  // Handle general settings change
  const handleGeneralSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setGeneralSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle email settings change
  const handleEmailSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEmailSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle storage settings change
  const handleStorageSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStorageSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle cache settings change
  const handleCacheSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCacheSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle API settings change
  const handleApiSettingsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setApiSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle save settings
  const handleSaveSettings = () => {
    setLoading(true);
    setSaveStatus(null);
    
    // Prepare data based on active tab
    let dataToSave;
    switch (activeTab) {
      case 'general':
        dataToSave = generalSettings;
        break;
      case 'email':
        dataToSave = emailSettings;
        break;
      case 'storage':
        dataToSave = storageSettings;
        break;
      case 'cache':
        dataToSave = cacheSettings;
        break;
      case 'api':
        dataToSave = apiSettings;
        break;
      default:
        dataToSave = {};
    }
    
    // Simulate API call
    console.log('Saving settings:', dataToSave);
    
    setTimeout(() => {
      setLoading(false);
      setSaveStatus('success');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSaveStatus(null);
      }, 3000);
    }, 1000);
  };
  
  // Handle test email
  const handleTestEmail = () => {
    if (!emailSettings.testEmailRecipient) {
      alert(t('admin.system.testEmailRequired'));
      return;
    }
    
    alert(t('admin.system.testEmailSent', { email: emailSettings.testEmailRecipient }));
  };
  
  // Handle clear cache
  const handleClearCache = (cacheType) => {
    alert(t('admin.system.cacheCleared', { type: cacheType }));
  };
  
  // Handle generate API key
  const handleGenerateApiKey = () => {
    const newKey = 'cf_api_key_' + Math.random().toString(36).substring(2, 10);
    alert(t('admin.system.apiKeyGenerated', { key: newKey }));
  };
  
  // Handle delete API key
  const handleDeleteApiKey = (id) => {
    if (window.confirm(t('admin.system.confirmDeleteApiKey'))) {
      setApiSettings(prev => ({
        ...prev,
        apiKeys: prev.apiKeys.filter(key => key.id !== id)
      }));
    }
  };

  return (
    <div className="system-configuration">
      <div className="system-configuration-header">
        <h2>{t('admin.system.title')}</h2>
        <p>{t('admin.system.subtitle')}</p>
      </div>
      
      <div className="system-configuration-content">
        <div className="system-configuration-sidebar">
          <div className="sidebar-tabs">
            <button 
              className={`sidebar-tab ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => handleTabChange('general')}
            >
              <i className="fas fa-cog"></i>
              <span>{t('admin.system.generalSettings')}</span>
            </button>
            <button 
              className={`sidebar-tab ${activeTab === 'email' ? 'active' : ''}`}
              onClick={() => handleTabChange('email')}
            >
              <i className="fas fa-envelope"></i>
              <span>{t('admin.system.emailSettings')}</span>
            </button>
            <button 
              className={`sidebar-tab ${activeTab === 'storage' ? 'active' : ''}`}
              onClick={() => handleTabChange('storage')}
            >
              <i className="fas fa-database"></i>
              <span>{t('admin.system.storageSettings')}</span>
            </button>
            <button 
              className={`sidebar-tab ${activeTab === 'cache' ? 'active' : ''}`}
              onClick={() => handleTabChange('cache')}
            >
              <i className="fas fa-bolt"></i>
              <span>{t('admin.system.cacheSettings')}</span>
            </button>
            <button 
              className={`sidebar-tab ${activeTab === 'api' ? 'active' : ''}`}
              onClick={() => handleTabChange('api')}
            >
              <i className="fas fa-key"></i>
              <span>{t('admin.system.apiSettings')}</span>
            </button>
          </div>
        </div>
        
        <div className="system-configuration-main">
          <div className="tab-content">
            {activeTab === 'general' && (
              <div className="general-settings">
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-globe"></i> {t('admin.system.siteSettings')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="siteName">{t('admin.system.siteName')}</label>
                      <input
                        type="text"
                        id="siteName"
                        name="siteName"
                        value={generalSettings.siteName}
                        onChange={handleGeneralSettingsChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="adminEmail">{t('admin.system.adminEmail')}</label>
                      <input
                        type="email"
                        id="adminEmail"
                        name="adminEmail"
                        value={generalSettings.adminEmail}
                        onChange={handleGeneralSettingsChange}
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="siteDescription">{t('admin.system.siteDescription')}</label>
                      <textarea
                        id="siteDescription"
                        name="siteDescription"
                        value={generalSettings.siteDescription}
                        onChange={handleGeneralSettingsChange}
                      ></textarea>
                    </div>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-users"></i> {t('admin.system.userSettings')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="userRegistration"
                        name="userRegistration"
                        checked={generalSettings.userRegistration}
                        onChange={handleGeneralSettingsChange}
                      />
                      <label htmlFor="userRegistration">{t('admin.system.allowUserRegistration')}</label>
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="defaultUserRole">{t('admin.system.defaultUserRole')}</label>
                      <select
                        id="defaultUserRole"
                        name="defaultUserRole"
                        value={generalSettings.defaultUserRole}
                        onChange={handleGeneralSettingsChange}
                      >
                        <option value="student">{t('admin.system.roleStudent')}</option>
                        <option value="instructor">{t('admin.system.roleInstructor')}</option>
                        <option value="admin">{t('admin.system.roleAdmin')}</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-calendar"></i> {t('admin.system.dateTimeSettings')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="dateFormat">{t('admin.system.dateFormat')}</label>
                      <select
                        id="dateFormat"
                        name="dateFormat"
                        value={generalSettings.dateFormat}
                        onChange={handleGeneralSettingsChange}
                      >
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        <option value="YYYY.MM.DD">YYYY.MM.DD</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="timeFormat">{t('admin.system.timeFormat')}</label>
                      <select
                        id="timeFormat"
                        name="timeFormat"
                        value={generalSettings.timeFormat}
                        onChange={handleGeneralSettingsChange}
                      >
                        <option value="12h">12-hour (AM/PM)</option>
                        <option value="24h">24-hour</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="timezone">{t('admin.system.timezone')}</label>
                      <select
                        id="timezone"
                        name="timezone"
                        value={generalSettings.timezone}
                        onChange={handleGeneralSettingsChange}
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">America/New_York (EST/EDT)</option>
                        <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                        <option value="Europe/London">Europe/London (GMT/BST)</option>
                        <option value="Europe/Paris">Europe/Paris (CET/CEST)</option>
                        <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                        <option value="Australia/Sydney">Australia/Sydney (AEST/AEDT)</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-tools"></i> {t('admin.system.advancedSettings')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="maintenanceMode"
                        name="maintenanceMode"
                        checked={generalSettings.maintenanceMode}
                        onChange={handleGeneralSettingsChange}
                      />
                      <label htmlFor="maintenanceMode">{t('admin.system.maintenanceMode')}</label>
                      <div className="form-help">{t('admin.system.maintenanceModeHelp')}</div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="debugMode"
                        name="debugMode"
                        checked={generalSettings.debugMode}
                        onChange={handleGeneralSettingsChange}
                      />
                      <label htmlFor="debugMode">{t('admin.system.debugMode')}</label>
                      <div className="form-help">{t('admin.system.debugModeHelp')}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'email' && (
              <div className="email-settings">
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-mail-bulk"></i> {t('admin.system.providerSettings')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="mailProvider">{t('admin.system.mailProvider')}</label>
                      <select
                        id="mailProvider"
                        name="mailProvider"
                        value={emailSettings.mailProvider}
                        onChange={handleEmailSettingsChange}
                      >
                        <option value="smtp">SMTP</option>
                        <option value="sendgrid">SendGrid</option>
                        <option value="mailchimp">Mailchimp</option>
                        <option value="mailgun">Mailgun</option>
                        <option value="ses">Amazon SES</option>
                      </select>
                    </div>
                  </div>
                  
                  {emailSettings.mailProvider === 'smtp' && (
                    <div className="smtp-settings">
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="smtpHost">{t('admin.system.smtpHost')}</label>
                          <input
                            type="text"
                            id="smtpHost"
                            name="smtpHost"
                            value={emailSettings.smtpHost}
                            onChange={handleEmailSettingsChange}
                          />
                        </div>
                        
                        <div className="form-group">
                          <label htmlFor="smtpPort">{t('admin.system.smtpPort')}</label>
                          <input
                            type="text"
                            id="smtpPort"
                            name="smtpPort"
                            value={emailSettings.smtpPort}
                            onChange={handleEmailSettingsChange}
                          />
                        </div>
                      </div>
                      
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="smtpUsername">{t('admin.system.smtpUsername')}</label>
                          <input
                            type="text"
                            id="smtpUsername"
                            name="smtpUsername"
                            value={emailSettings.smtpUsername}
                            onChange={handleEmailSettingsChange}
                          />
                        </div>
                        
                        <div className="form-group">
                          <label htmlFor="smtpPassword">{t('admin.system.smtpPassword')}</label>
                          <input
                            type="password"
                            id="smtpPassword"
                            name="smtpPassword"
                            value={emailSettings.smtpPassword}
                            onChange={handleEmailSettingsChange}
                          />
                        </div>
                      </div>
                      
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="smtpEncryption">{t('admin.system.smtpEncryption')}</label>
                          <select
                            id="smtpEncryption"
                            name="smtpEncryption"
                            value={emailSettings.smtpEncryption}
                            onChange={handleEmailSettingsChange}
                          >
                            <option value="none">{t('admin.system.encryptionNone')}</option>
                            <option value="ssl">{t('admin.system.encryptionSSL')}</option>
                            <option value="tls">{t('admin.system.encryptionTLS')}</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-envelope-open-text"></i> {t('admin.system.emailContent')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="senderName">{t('admin.system.senderName')}</label>
                      <input
                        type="text"
                        id="senderName"
                        name="senderName"
                        value={emailSettings.senderName}
                        onChange={handleEmailSettingsChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="senderEmail">{t('admin.system.senderEmail')}</label>
                      <input
                        type="email"
                        id="senderEmail"
                        name="senderEmail"
                        value={emailSettings.senderEmail}
                        onChange={handleEmailSettingsChange}
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="emailTemplate">{t('admin.system.emailTemplate')}</label>
                      <select
                        id="emailTemplate"
                        name="emailTemplate"
                        value={emailSettings.emailTemplate}
                        onChange={handleEmailSettingsChange}
                      >
                        <option value="default">{t('admin.system.templateDefault')}</option>
                        <option value="minimal">{t('admin.system.templateMinimal')}</option>
                        <option value="modern">{t('admin.system.templateModern')}</option>
                        <option value="corporate">{t('admin.system.templateCorporate')}</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="emailFooter">{t('admin.system.emailFooter')}</label>
                      <textarea
                        id="emailFooter"
                        name="emailFooter"
                        value={emailSettings.emailFooter}
                        onChange={handleEmailSettingsChange}
                      ></textarea>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="emailSignature">{t('admin.system.emailSignature')}</label>
                      <textarea
                        id="emailSignature"
                        name="emailSignature"
                        value={emailSettings.emailSignature}
                        onChange={handleEmailSettingsChange}
                      ></textarea>
                    </div>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-paper-plane"></i> {t('admin.system.testEmail')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="testEmailRecipient">{t('admin.system.testEmailRecipient')}</label>
                      <input
                        type="email"
                        id="testEmailRecipient"
                        name="testEmailRecipient"
                        value={emailSettings.testEmailRecipient}
                        onChange={handleEmailSettingsChange}
                        placeholder="email@example.com"
                      />
                    </div>
                    
                    <div className="form-group">
                      <button 
                        className="test-email-btn" 
                        onClick={handleTestEmail}
                        disabled={!emailSettings.testEmailRecipient}
                      >
                        <i className="fas fa-paper-plane"></i> {t('admin.system.sendTestEmail')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'storage' && (
              <div className="storage-settings">
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-hdd"></i> {t('admin.system.storageProvider')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="storageProvider">{t('admin.system.provider')}</label>
                      <select
                        id="storageProvider"
                        name="storageProvider"
                        value={storageSettings.storageProvider}
                        onChange={handleStorageSettingsChange}
                      >
                        <option value="local">{t('admin.system.providerLocal')}</option>
                        <option value="s3">{t('admin.system.providerS3')}</option>
                        <option value="cloudinary">{t('admin.system.providerCloudinary')}</option>
                        <option value="gcs">{t('admin.system.providerGCS')}</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-file-upload"></i> {t('admin.system.uploadSettings')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="maxUploadSize">{t('admin.system.maxUploadSize')} (MB)</label>
                      <input
                        type="number"
                        id="maxUploadSize"
                        name="maxUploadSize"
                        value={storageSettings.maxUploadSize}
                        onChange={handleStorageSettingsChange}
                        min="1"
                        max="1000"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="allowedFileTypes">{t('admin.system.allowedFileTypes')}</label>
                      <input
                        type="text"
                        id="allowedFileTypes"
                        name="allowedFileTypes"
                        value={storageSettings.allowedFileTypes}
                        onChange={handleStorageSettingsChange}
                        placeholder="jpg,png,pdf,doc,etc"
                      />
                      <div className="form-help">{t('admin.system.fileTypesHelp')}</div>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="imageOptimization"
                        name="imageOptimization"
                        checked={storageSettings.imageOptimization}
                        onChange={handleStorageSettingsChange}
                      />
                      <label htmlFor="imageOptimization">{t('admin.system.imageOptimization')}</label>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="videoTranscoding"
                        name="videoTranscoding"
                        checked={storageSettings.videoTranscoding}
                        onChange={handleStorageSettingsChange}
                      />
                      <label htmlFor="videoTranscoding">{t('admin.system.videoTranscoding')}</label>
                    </div>
                  </div>
                </div>
                
                {storageSettings.storageProvider === 's3' && (
                  <div className="form-section">
                    <div className="form-section-title">
                      <i className="fab fa-aws"></i> {t('admin.system.s3Settings')}
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="s3AccessKey">{t('admin.system.s3AccessKey')}</label>
                        <input
                          type="text"
                          id="s3AccessKey"
                          name="s3AccessKey"
                          value={storageSettings.s3AccessKey}
                          onChange={handleStorageSettingsChange}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="s3SecretKey">{t('admin.system.s3SecretKey')}</label>
                        <input
                          type="password"
                          id="s3SecretKey"
                          name="s3SecretKey"
                          value={storageSettings.s3SecretKey}
                          onChange={handleStorageSettingsChange}
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="s3Bucket">{t('admin.system.s3Bucket')}</label>
                        <input
                          type="text"
                          id="s3Bucket"
                          name="s3Bucket"
                          value={storageSettings.s3Bucket}
                          onChange={handleStorageSettingsChange}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="s3Region">{t('admin.system.s3Region')}</label>
                        <select
                          id="s3Region"
                          name="s3Region"
                          value={storageSettings.s3Region}
                          onChange={handleStorageSettingsChange}
                        >
                          <option value="us-east-1">US East (N. Virginia)</option>
                          <option value="us-east-2">US East (Ohio)</option>
                          <option value="us-west-1">US West (N. California)</option>
                          <option value="us-west-2">US West (Oregon)</option>
                          <option value="eu-west-1">EU (Ireland)</option>
                          <option value="eu-central-1">EU (Frankfurt)</option>
                          <option value="ap-south-1">Asia Pacific (Mumbai)</option>
                          <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
                          <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                          <option value="ap-southeast-2">Asia Pacific (Sydney)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
                
                {storageSettings.storageProvider === 'cloudinary' && (
                  <div className="form-section">
                    <div className="form-section-title">
                      <i className="fas fa-cloud"></i> {t('admin.system.cloudinarySettings')}
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="cloudinaryCloudName">{t('admin.system.cloudinaryCloudName')}</label>
                        <input
                          type="text"
                          id="cloudinaryCloudName"
                          name="cloudinaryCloudName"
                          value={storageSettings.cloudinaryCloudName}
                          onChange={handleStorageSettingsChange}
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="cloudinaryApiKey">{t('admin.system.cloudinaryApiKey')}</label>
                        <input
                          type="text"
                          id="cloudinaryApiKey"
                          name="cloudinaryApiKey"
                          value={storageSettings.cloudinaryApiKey}
                          onChange={handleStorageSettingsChange}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="cloudinaryApiSecret">{t('admin.system.cloudinaryApiSecret')}</label>
                        <input
                          type="password"
                          id="cloudinaryApiSecret"
                          name="cloudinaryApiSecret"
                          value={storageSettings.cloudinaryApiSecret}
                          onChange={handleStorageSettingsChange}
                        />
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-chart-pie"></i> {t('admin.system.storageStats')}
                  </div>
                  
                  <div className="storage-stats">
                    <div className="stats-card">
                      <div className="stats-card-title">{t('admin.system.totalStorage')}</div>
                      <div className="stats-card-value">24.5 GB</div>
                    </div>
                    
                    <div className="stats-card">
                      <div className="stats-card-title">{t('admin.system.usedStorage')}</div>
                      <div className="stats-card-value">18.2 GB</div>
                      <div className="stats-card-progress">
                        <div className="progress-bar" style={{ width: '75%' }}></div>
                      </div>
                    </div>
                    
                    <div className="stats-card">
                      <div className="stats-card-title">{t('admin.system.freeStorage')}</div>
                      <div className="stats-card-value">6.3 GB</div>
                    </div>
                  </div>
                  
                  <div className="storage-distribution">
                    <div className="distribution-title">{t('admin.system.storageDistribution')}</div>
                    <div className="distribution-items">
                      <div className="distribution-item">
                        <div className="distribution-color" style={{ backgroundColor: 'var(--primary)' }}></div>
                        <div className="distribution-label">{t('admin.system.images')}</div>
                        <div className="distribution-value">8.4 GB</div>
                        <div className="distribution-percentage">46%</div>
                      </div>
                      
                      <div className="distribution-item">
                        <div className="distribution-color" style={{ backgroundColor: 'var(--success)' }}></div>
                        <div className="distribution-label">{t('admin.system.videos')}</div>
                        <div className="distribution-value">6.2 GB</div>
                        <div className="distribution-percentage">34%</div>
                      </div>
                      
                      <div className="distribution-item">
                        <div className="distribution-color" style={{ backgroundColor: 'var(--warning)' }}></div>
                        <div className="distribution-label">{t('admin.system.documents')}</div>
                        <div className="distribution-value">2.5 GB</div>
                        <div className="distribution-percentage">14%</div>
                      </div>
                      
                      <div className="distribution-item">
                        <div className="distribution-color" style={{ backgroundColor: 'var(--info)' }}></div>
                        <div className="distribution-label">{t('admin.system.other')}</div>
                        <div className="distribution-value">1.1 GB</div>
                        <div className="distribution-percentage">6%</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'cache' && (
              <div className="cache-settings">
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-bolt"></i> {t('admin.system.cacheConfiguration')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="cacheEnabled"
                        name="cacheEnabled"
                        checked={cacheSettings.cacheEnabled}
                        onChange={handleCacheSettingsChange}
                      />
                      <label htmlFor="cacheEnabled">{t('admin.system.enableCache')}</label>
                    </div>
                  </div>
                  
                  {cacheSettings.cacheEnabled && (
                    <>
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="cacheProvider">{t('admin.system.cacheProvider')}</label>
                          <select
                            id="cacheProvider"
                            name="cacheProvider"
                            value={cacheSettings.cacheProvider}
                            onChange={handleCacheSettingsChange}
                          >
                            <option value="file">{t('admin.system.fileCache')}</option>
                            <option value="redis">{t('admin.system.redisCache')}</option>
                            <option value="memcached">{t('admin.system.memcachedCache')}</option>
                          </select>
                        </div>
                        
                        <div className="form-group">
                          <label htmlFor="cacheTTL">{t('admin.system.cacheTTL')} (seconds)</label>
                          <input
                            type="number"
                            id="cacheTTL"
                            name="cacheTTL"
                            value={cacheSettings.cacheTTL}
                            onChange={handleCacheSettingsChange}
                            min="60"
                          />
                        </div>
                      </div>
                      
                      {cacheSettings.cacheProvider === 'redis' && (
                        <div className="redis-settings">
                          <div className="form-row">
                            <div className="form-group">
                              <label htmlFor="redisHost">{t('admin.system.redisHost')}</label>
                              <input
                                type="text"
                                id="redisHost"
                                name="redisHost"
                                value={cacheSettings.redisHost}
                                onChange={handleCacheSettingsChange}
                              />
                            </div>
                            
                            <div className="form-group">
                              <label htmlFor="redisPort">{t('admin.system.redisPort')}</label>
                              <input
                                type="text"
                                id="redisPort"
                                name="redisPort"
                                value={cacheSettings.redisPort}
                                onChange={handleCacheSettingsChange}
                              />
                            </div>
                          </div>
                          
                          <div className="form-row">
                            <div className="form-group">
                              <label htmlFor="redisPassword">{t('admin.system.redisPassword')}</label>
                              <input
                                type="password"
                                id="redisPassword"
                                name="redisPassword"
                                value={cacheSettings.redisPassword}
                                onChange={handleCacheSettingsChange}
                                placeholder="{t('admin.system.optional')}"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {cacheSettings.cacheProvider === 'memcached' && (
                        <div className="memcached-settings">
                          <div className="form-row">
                            <div className="form-group">
                              <label htmlFor="memoireHost">{t('admin.system.memcachedHost')}</label>
                              <input
                                type="text"
                                id="memoireHost"
                                name="memoireHost"
                                value={cacheSettings.memoireHost}
                                onChange={handleCacheSettingsChange}
                              />
                            </div>
                            
                            <div className="form-group">
                              <label htmlFor="memoirePort">{t('admin.system.memcachedPort')}</label>
                              <input
                                type="text"
                                id="memoirePort"
                                name="memoirePort"
                                value={cacheSettings.memoirePort}
                                onChange={handleCacheSettingsChange}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="form-section-title secondary">
                        <i className="fas fa-layer-group"></i> {t('admin.system.cacheTypes')}
                      </div>
                      
                      <div className="form-row">
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="pageCache"
                            name="pageCache"
                            checked={cacheSettings.pageCache}
                            onChange={handleCacheSettingsChange}
                          />
                          <label htmlFor="pageCache">{t('admin.system.pageCache')}</label>
                        </div>
                        
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="apiCache"
                            name="apiCache"
                            checked={cacheSettings.apiCache}
                            onChange={handleCacheSettingsChange}
                          />
                          <label htmlFor="apiCache">{t('admin.system.apiCache')}</label>
                        </div>
                      </div>
                      
                      <div className="form-row">
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="assetCache"
                            name="assetCache"
                            checked={cacheSettings.assetCache}
                            onChange={handleCacheSettingsChange}
                          />
                          <label htmlFor="assetCache">{t('admin.system.assetCache')}</label>
                        </div>
                        
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="queryCache"
                            name="queryCache"
                            checked={cacheSettings.queryCache}
                            onChange={handleCacheSettingsChange}
                          />
                          <label htmlFor="queryCache">{t('admin.system.queryCache')}</label>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-broom"></i> {t('admin.system.cacheMaintenance')}
                  </div>
                  
                  <div className="cache-actions">
                    <button 
                      className="action-btn" 
                      onClick={() => handleClearCache('all')}
                      disabled={!cacheSettings.cacheEnabled}
                    >
                      <i className="fas fa-trash-alt"></i> {t('admin.system.clearAllCache')}
                    </button>
                    
                    <button 
                      className="action-btn" 
                      onClick={() => handleClearCache('page')}
                      disabled={!cacheSettings.cacheEnabled || !cacheSettings.pageCache}
                    >
                      <i className="fas fa-file"></i> {t('admin.system.clearPageCache')}
                    </button>
                    
                    <button 
                      className="action-btn" 
                      onClick={() => handleClearCache('api')}
                      disabled={!cacheSettings.cacheEnabled || !cacheSettings.apiCache}
                    >
                      <i className="fas fa-code"></i> {t('admin.system.clearApiCache')}
                    </button>
                    
                    <button 
                      className="action-btn" 
                      onClick={() => handleClearCache('asset')}
                      disabled={!cacheSettings.cacheEnabled || !cacheSettings.assetCache}
                    >
                      <i className="fas fa-images"></i> {t('admin.system.clearAssetCache')}
                    </button>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-chart-line"></i> {t('admin.system.cacheStats')}
                  </div>
                  
                  <div className="cache-stats">
                    <div className="stats-card">
                      <div className="stats-card-title">{t('admin.system.cacheHitRate')}</div>
                      <div className="stats-card-value">87.4%</div>
                      <div className="stats-card-progress">
                        <div className="progress-bar" style={{ width: '87.4%' }}></div>
                      </div>
                    </div>
                    
                    <div className="stats-card">
                      <div className="stats-card-title">{t('admin.system.cacheSize')}</div>
                      <div className="stats-card-value">156 MB</div>
                    </div>
                    
                    <div className="stats-card">
                      <div className="stats-card-title">{t('admin.system.avgResponseTime')}</div>
                      <div className="stats-card-value">42 ms</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'api' && (
              <div className="api-settings">
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-code"></i> {t('admin.system.apiConfiguration')}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="apiEnabled"
                        name="apiEnabled"
                        checked={apiSettings.apiEnabled}
                        onChange={handleApiSettingsChange}
                      />
                      <label htmlFor="apiEnabled">{t('admin.system.enableApi')}</label>
                    </div>
                  </div>
                  
                  {apiSettings.apiEnabled && (
                    <>
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="apiRateLimit">{t('admin.system.apiRateLimit')}</label>
                          <input
                            type="number"
                            id="apiRateLimit"
                            name="apiRateLimit"
                            value={apiSettings.apiRateLimit}
                            onChange={handleApiSettingsChange}
                            min="1"
                          />
                          <div className="form-help">{t('admin.system.apiRateLimitHelp')}</div>
                        </div>
                        
                        <div className="form-group">
                          <label htmlFor="apiRateLimitWindow">{t('admin.system.apiRateLimitWindow')} (seconds)</label>
                          <input
                            type="number"
                            id="apiRateLimitWindow"
                            name="apiRateLimitWindow"
                            value={apiSettings.apiRateLimitWindow}
                            onChange={handleApiSettingsChange}
                            min="1"
                          />
                        </div>
                      </div>
                      
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="jwtSecret">{t('admin.system.jwtSecret')}</label>
                          <input
                            type="password"
                            id="jwtSecret"
                            name="jwtSecret"
                            value={apiSettings.jwtSecret}
                            onChange={handleApiSettingsChange}
                          />
                          <div className="form-help">{t('admin.system.jwtSecretHelp')}</div>
                        </div>
                        
                        <div className="form-group">
                          <label htmlFor="jwtExpiration">{t('admin.system.jwtExpiration')} (seconds)</label>
                          <input
                            type="number"
                            id="jwtExpiration"
                            name="jwtExpiration"
                            value={apiSettings.jwtExpiration}
                            onChange={handleApiSettingsChange}
                            min="300"
                          />
                        </div>
                      </div>
                      
                      <div className="form-row">
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="corsEnabled"
                            name="corsEnabled"
                            checked={apiSettings.corsEnabled}
                            onChange={handleApiSettingsChange}
                          />
                          <label htmlFor="corsEnabled">{t('admin.system.enableCors')}</label>
                        </div>
                      </div>
                      
                      {apiSettings.corsEnabled && (
                        <div className="form-row">
                          <div className="form-group">
                            <label htmlFor="allowedOrigins">{t('admin.system.allowedOrigins')}</label>
                            <input
                              type="text"
                              id="allowedOrigins"
                              name="allowedOrigins"
                              value={apiSettings.allowedOrigins}
                              onChange={handleApiSettingsChange}
                              placeholder="* or https://example.com,https://app.example.com"
                            />
                            <div className="form-help">{t('admin.system.allowedOriginsHelp')}</div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-key"></i> {t('admin.system.apiKeys')}
                  </div>
                  
                  <div className="api-keys-container">
                    <div className="api-keys-header">
                      <div className="api-key-name">{t('admin.system.name')}</div>
                      <div className="api-key-value">{t('admin.system.key')}</div>
                      <div className="api-key-created">{t('admin.system.created')}</div>
                      <div className="api-key-last-used">{t('admin.system.lastUsed')}</div>
                      <div className="api-key-actions">{t('admin.system.actions')}</div>
                    </div>
                    
                    <div className="api-keys-list">
                      {apiSettings.apiKeys.map(key => (
                        <div className="api-key-item" key={key.id}>
                          <div className="api-key-name">{key.name}</div>
                          <div className="api-key-value">
                            <code>{key.key}</code>
                          </div>
                          <div className="api-key-created">{key.created}</div>
                          <div className="api-key-last-used">{key.lastUsed}</div>
                          <div className="api-key-actions">
                            <button 
                              className="action-btn-small danger"
                              onClick={() => handleDeleteApiKey(key.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="api-keys-actions">
                      <button className="action-btn" onClick={handleGenerateApiKey}>
                        <i className="fas fa-plus"></i> {t('admin.system.generateNewKey')}
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="form-section">
                  <div className="form-section-title">
                    <i className="fas fa-exchange-alt"></i> {t('admin.system.webhooks')}
                  </div>
                  
                  <div className="webhooks-container">
                    <div className="webhooks-header">
                      <div className="webhook-event">{t('admin.system.event')}</div>
                      <div className="webhook-url">{t('admin.system.url')}</div>
                      <div className="webhook-status">{t('admin.system.status')}</div>
                      <div className="webhook-actions">{t('admin.system.actions')}</div>
                    </div>
                    
                    <div className="webhooks-list">
                      {apiSettings.webhooks.map(webhook => (
                        <div className="webhook-item" key={webhook.id}>
                          <div className="webhook-event">{webhook.event}</div>
                          <div className="webhook-url">
                            <code>{webhook.url}</code>
                          </div>
                          <div className="webhook-status">
                            <span className={`status-badge ${webhook.active ? 'active' : 'inactive'}`}>
                              {webhook.active ? t('admin.system.active') : t('admin.system.inactive')}
                            </span>
                          </div>
                          <div className="webhook-actions">
                            <button 
                              className={`action-btn-small ${webhook.active ? 'warning' : 'success'}`}
                              onClick={() => {
                                setApiSettings(prev => ({
                                  ...prev,
                                  webhooks: prev.webhooks.map(w => 
                                    w.id === webhook.id ? { ...w, active: !w.active } : w
                                  )
                                }));
                              }}
                            >
                              <i className={`fas fa-${webhook.active ? 'pause' : 'play'}`}></i>
                            </button>
                            <button 
                              className="action-btn-small danger"
                              onClick={() => {
                                setApiSettings(prev => ({
                                  ...prev,
                                  webhooks: prev.webhooks.filter(w => w.id !== webhook.id)
                                }));
                              }}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="form-actions">
            <button 
              className="save-btn"
              onClick={handleSaveSettings}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="btn-spinner"></div>
                  {t('admin.system.saving')}
                </>
              ) : (
                <>
                  <i className="fas fa-save"></i> {t('admin.system.saveSettings')}
                </>
              )}
            </button>
            
            {saveStatus === 'success' && (
              <div className="save-status success">
                <i className="fas fa-check-circle"></i> {t('admin.system.settingsSaved')}
              </div>
            )}
            
            {saveStatus === 'error' && (
              <div className="save-status error">
                <i className="fas fa-times-circle"></i> {t('admin.system.settingsError')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemConfiguration;

