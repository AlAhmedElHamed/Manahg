import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaCog,
  FaServer,
  FaDatabase,
  FaShieldAlt,
  FaEnvelope,
  FaGlobe,
  FaKey,
  FaCloud,
  FaBell,
  FaUsers,
  FaChartBar,
  FaFileAlt,
  FaDownload,
  FaUpload,
  FaSave,
  FaUndo,
  FaEdit,
  FaTrash,
  FaPlus,
  FaEye,
  FaEyeSlash,
  FaCheck,
  FaTimes,
  FaExclamationTriangle,
  FaInfoCircle,
  FaCheckCircle,
  FaTimesCircle,
  FaSync,
  FaHistory,
  FaCopy,
  FaLock,
  FaUnlock,
  FaWifi,
  FaHdd,
  FaMemory,
  FaMicrochip,
  FaNetworkWired,
  FaCalendarAlt,
  FaClock,
  FaLanguage,
  FaPalette,
  FaCode
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminSystemSettings = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showPassword, setShowPassword] = useState({});
  const [testResults, setTestResults] = useState({});
  const [systemStatus, setSystemStatus] = useState({});

  useEffect(() => {
    fetchSettings();
    fetchSystemStatus();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockSettings = {
        general: {
          siteName: 'CourseFunnels Platform',
          siteDescription: 'Advanced Learning Management System',
          adminEmail: 'admin@coursefunnels.com',
          supportEmail: 'support@coursefunnels.com',
          timezone: 'UTC',
          language: 'en',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          maintenanceMode: false,
          registrationEnabled: true,
          emailVerificationRequired: true,
          maxFileUploadSize: 100,
          sessionTimeout: 30,
          passwordMinLength: 8,
          passwordRequireSpecialChars: true,
          twoFactorRequired: false
        },
        email: {
          provider: 'smtp',
          smtpHost: 'smtp.gmail.com',
          smtpPort: 587,
          smtpUsername: 'noreply@coursefunnels.com',
          smtpPassword: '••••••••••••',
          smtpEncryption: 'tls',
          fromName: 'CourseFunnels',
          fromEmail: 'noreply@coursefunnels.com',
          replyToEmail: 'support@coursefunnels.com',
          emailTemplatesEnabled: true,
          emailLoggingEnabled: true,
          bounceHandlingEnabled: true
        },
        security: {
          sslEnabled: true,
          forceHttps: true,
          corsEnabled: true,
          corsOrigins: '*',
          rateLimitEnabled: true,
          rateLimitRequests: 100,
          rateLimitWindow: 15,
          ipWhitelistEnabled: false,
          ipWhitelist: '',
          bruteForceProtection: true,
          maxLoginAttempts: 5,
          lockoutDuration: 30,
          sessionSecure: true,
          cookieSecure: true,
          csrfProtection: true,
          xssProtection: true,
          contentSecurityPolicy: true,
          hsts: true
        },
        database: {
          host: 'localhost',
          port: 5432,
          database: 'coursefunnels',
          username: 'postgres',
          password: '••••••••••••',
          maxConnections: 100,
          connectionTimeout: 30,
          queryTimeout: 60,
          backupEnabled: true,
          backupFrequency: 'daily',
          backupRetention: 30,
          replicationEnabled: false,
          readReplicas: 0
        },
        storage: {
          provider: 'local',
          localPath: '/uploads',
          s3Bucket: '',
          s3Region: 'us-east-1',
          s3AccessKey: '',
          s3SecretKey: '••••••••••••',
          cdnEnabled: false,
          cdnUrl: '',
          compressionEnabled: true,
          imageOptimization: true,
          maxStorageSize: 1000,
          allowedFileTypes: 'jpg,jpeg,png,gif,pdf,doc,docx,xls,xlsx,ppt,pptx,mp4,mp3'
        },
        notifications: {
          emailNotifications: true,
          smsNotifications: false,
          pushNotifications: true,
          slackIntegration: false,
          slackWebhook: '',
          discordIntegration: false,
          discordWebhook: '',
          systemAlerts: true,
          userRegistrationNotify: true,
          courseCompletionNotify: true,
          paymentNotify: true,
          errorNotify: true,
          maintenanceNotify: true
        },
        api: {
          apiEnabled: true,
          apiVersion: 'v1',
          rateLimitEnabled: true,
          rateLimitRequests: 1000,
          rateLimitWindow: 60,
          authenticationRequired: true,
          corsEnabled: true,
          documentationEnabled: true,
          webhooksEnabled: true,
          maxWebhooks: 10,
          webhookTimeout: 30,
          loggingEnabled: true,
          cacheEnabled: true,
          cacheTimeout: 300
        },
        performance: {
          cacheEnabled: true,
          cacheProvider: 'redis',
          cacheTimeout: 3600,
          compressionEnabled: true,
          minifyAssets: true,
          lazyLoading: true,
          imageOptimization: true,
          cdnEnabled: false,
          cdnUrl: '',
          databaseOptimization: true,
          queryOptimization: true,
          indexOptimization: true,
          memoryLimit: 512,
          maxExecutionTime: 300
        }
      };
      
      setSettings(mockSettings);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemStatus = async () => {
    try {
      // Simulate API call for system status
      const mockStatus = {
        server: {
          status: 'healthy',
          uptime: '15 days, 8 hours',
          cpu: 45,
          memory: 68,
          disk: 32,
          network: 'stable'
        },
        database: {
          status: 'connected',
          connections: 23,
          maxConnections: 100,
          queryTime: 12,
          lastBackup: new Date('2024-01-27T02:00:00Z')
        },
        cache: {
          status: 'active',
          hitRate: 94.5,
          memoryUsage: 156,
          maxMemory: 512
        },
        storage: {
          status: 'healthy',
          totalSpace: 1000,
          usedSpace: 320,
          freeSpace: 680
        }
      };
      
      setSystemStatus(mockStatus);
    } catch (error) {
      console.error('Error fetching system status:', error);
    }
  };

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setHasChanges(false);
      // Show success message
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default values?')) {
      fetchSettings();
      setHasChanges(false);
    }
  };

  const handleTestConnection = async (type) => {
    try {
      setTestResults(prev => ({ ...prev, [type]: 'testing' }));
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const success = Math.random() > 0.3; // 70% success rate
      setTestResults(prev => ({ 
        ...prev, 
        [type]: success ? 'success' : 'error'
      }));
      
      setTimeout(() => {
        setTestResults(prev => ({ ...prev, [type]: null }));
      }, 5000);
    } catch (error) {
      setTestResults(prev => ({ ...prev, [type]: 'error' }));
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
      case 'connected':
      case 'active':
      case 'stable':
        return 'text-green-500';
      case 'warning':
        return 'text-yellow-500';
      case 'error':
      case 'disconnected':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getTestResultIcon = (result) => {
    switch (result) {
      case 'testing':
        return <FaSync className="animate-spin text-blue-500" />;
      case 'success':
        return <FaCheckCircle className="text-green-500" />;
      case 'error':
        return <FaTimesCircle className="text-red-500" />;
      default:
        return null;
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (uptime) => {
    return uptime;
  };

  const tabs = [
    { id: 'general', label: 'General', icon: FaCog },
    { id: 'email', label: 'Email', icon: FaEnvelope },
    { id: 'security', label: 'Security', icon: FaShieldAlt },
    { id: 'database', label: 'Database', icon: FaDatabase },
    { id: 'storage', label: 'Storage', icon: FaCloud },
    { id: 'notifications', label: 'Notifications', icon: FaBell },
    { id: 'api', label: 'API', icon: FaCode },
    { id: 'performance', label: 'Performance', icon: FaChartBar }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-system-settings">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaCog className="title-icon" />
            {t('superadmin.settings.title', 'System Settings')}
          </h1>
          <div className="header-actions">
            {hasChanges && (
              <div className="unsaved-changes">
                <FaExclamationTriangle className="text-yellow-500 mr-2" />
                Unsaved changes
              </div>
            )}
            <button 
              className="btn btn-secondary"
              onClick={handleResetSettings}
              disabled={saving}
            >
              <FaUndo className="mr-2" />
              Reset
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleSaveSettings}
              disabled={saving || !hasChanges}
            >
              {saving ? (
                <FaSync className="animate-spin mr-2" />
              ) : (
                <FaSave className="mr-2" />
              )}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* System Status Overview */}
      <div className="system-status-overview">
        <h2 className="section-title">System Status</h2>
        <div className="status-grid">
          <div className="status-card">
            <div className="status-header">
              <FaServer className="status-icon" />
              <span className="status-title">Server</span>
              <span className={`status-badge ${getStatusColor(systemStatus.server?.status)}`}>
                {systemStatus.server?.status}
              </span>
            </div>
            <div className="status-details">
              <div className="status-item">
                <span>Uptime:</span>
                <span>{systemStatus.server?.uptime}</span>
              </div>
              <div className="status-metrics">
                <div className="metric">
                  <FaMicrochip className="metric-icon" />
                  <span>CPU: {systemStatus.server?.cpu}%</span>
                </div>
                <div className="metric">
                  <FaMemory className="metric-icon" />
                  <span>Memory: {systemStatus.server?.memory}%</span>
                </div>
                <div className="metric">
                  <FaHdd className="metric-icon" />
                  <span>Disk: {systemStatus.server?.disk}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaDatabase className="status-icon" />
              <span className="status-title">Database</span>
              <span className={`status-badge ${getStatusColor(systemStatus.database?.status)}`}>
                {systemStatus.database?.status}
              </span>
            </div>
            <div className="status-details">
              <div className="status-item">
                <span>Connections:</span>
                <span>{systemStatus.database?.connections}/{systemStatus.database?.maxConnections}</span>
              </div>
              <div className="status-item">
                <span>Query Time:</span>
                <span>{systemStatus.database?.queryTime}ms</span>
              </div>
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaCloud className="status-icon" />
              <span className="status-title">Storage</span>
              <span className={`status-badge ${getStatusColor(systemStatus.storage?.status)}`}>
                {systemStatus.storage?.status}
              </span>
            </div>
            <div className="status-details">
              <div className="status-item">
                <span>Used:</span>
                <span>{systemStatus.storage?.usedSpace}GB / {systemStatus.storage?.totalSpace}GB</span>
              </div>
              <div className="status-item">
                <span>Free:</span>
                <span>{systemStatus.storage?.freeSpace}GB</span>
              </div>
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaNetworkWired className="status-icon" />
              <span className="status-title">Cache</span>
              <span className={`status-badge ${getStatusColor(systemStatus.cache?.status)}`}>
                {systemStatus.cache?.status}
              </span>
            </div>
            <div className="status-details">
              <div className="status-item">
                <span>Hit Rate:</span>
                <span>{systemStatus.cache?.hitRate}%</span>
              </div>
              <div className="status-item">
                <span>Memory:</span>
                <span>{systemStatus.cache?.memoryUsage}MB / {systemStatus.cache?.maxMemory}MB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Tabs */}
      <div className="settings-container">
        <div className="settings-tabs">
          {tabs.map(tab => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <IconComponent className="tab-icon" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="settings-content">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="settings-section">
              <h3 className="section-title">General Settings</h3>
              
              <div className="settings-grid">
                <div className="setting-group">
                  <label className="setting-label">Site Name</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.general?.siteName || ''}
                    onChange={(e) => handleSettingChange('general', 'siteName', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Site Description</label>
                  <textarea
                    className="setting-textarea"
                    value={settings.general?.siteDescription || ''}
                    onChange={(e) => handleSettingChange('general', 'siteDescription', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Admin Email</label>
                  <input
                    type="email"
                    className="setting-input"
                    value={settings.general?.adminEmail || ''}
                    onChange={(e) => handleSettingChange('general', 'adminEmail', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Support Email</label>
                  <input
                    type="email"
                    className="setting-input"
                    value={settings.general?.supportEmail || ''}
                    onChange={(e) => handleSettingChange('general', 'supportEmail', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Timezone</label>
                  <select
                    className="setting-select"
                    value={settings.general?.timezone || ''}
                    onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="Europe/London">London</option>
                    <option value="Europe/Paris">Paris</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                  </select>
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Language</label>
                  <select
                    className="setting-select"
                    value={settings.general?.language || ''}
                    onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="zh">Chinese</option>
                    <option value="ja">Japanese</option>
                  </select>
                </div>
              </div>
              
              <div className="setting-toggles">
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.general?.maintenanceMode || false}
                      onChange={(e) => handleSettingChange('general', 'maintenanceMode', e.target.checked)}
                    />
                    <span className="toggle-text">Maintenance Mode</span>
                  </label>
                  <p className="toggle-description">Enable maintenance mode to prevent user access</p>
                </div>
                
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.general?.registrationEnabled || false}
                      onChange={(e) => handleSettingChange('general', 'registrationEnabled', e.target.checked)}
                    />
                    <span className="toggle-text">User Registration</span>
                  </label>
                  <p className="toggle-description">Allow new users to register accounts</p>
                </div>
                
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.general?.emailVerificationRequired || false}
                      onChange={(e) => handleSettingChange('general', 'emailVerificationRequired', e.target.checked)}
                    />
                    <span className="toggle-text">Email Verification Required</span>
                  </label>
                  <p className="toggle-description">Require email verification for new accounts</p>
                </div>
              </div>
            </div>
          )}

          {/* Email Settings */}
          {activeTab === 'email' && (
            <div className="settings-section">
              <h3 className="section-title">Email Configuration</h3>
              
              <div className="settings-grid">
                <div className="setting-group">
                  <label className="setting-label">Email Provider</label>
                  <select
                    className="setting-select"
                    value={settings.email?.provider || ''}
                    onChange={(e) => handleSettingChange('email', 'provider', e.target.value)}
                  >
                    <option value="smtp">SMTP</option>
                    <option value="sendgrid">SendGrid</option>
                    <option value="mailgun">Mailgun</option>
                    <option value="ses">Amazon SES</option>
                  </select>
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">SMTP Host</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.email?.smtpHost || ''}
                    onChange={(e) => handleSettingChange('email', 'smtpHost', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">SMTP Port</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.email?.smtpPort || ''}
                    onChange={(e) => handleSettingChange('email', 'smtpPort', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">SMTP Username</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.email?.smtpUsername || ''}
                    onChange={(e) => handleSettingChange('email', 'smtpUsername', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">SMTP Password</label>
                  <div className="password-input-group">
                    <input
                      type={showPassword.smtpPassword ? 'text' : 'password'}
                      className="setting-input"
                      value={settings.email?.smtpPassword || ''}
                      onChange={(e) => handleSettingChange('email', 'smtpPassword', e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => togglePasswordVisibility('smtpPassword')}
                    >
                      {showPassword.smtpPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">From Name</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.email?.fromName || ''}
                    onChange={(e) => handleSettingChange('email', 'fromName', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="test-connection">
                <button
                  className="btn btn-secondary"
                  onClick={() => handleTestConnection('email')}
                  disabled={testResults.email === 'testing'}
                >
                  {getTestResultIcon(testResults.email)}
                  <span className="ml-2">Test Email Connection</span>
                </button>
                {testResults.email === 'success' && (
                  <span className="test-result success">Connection successful!</span>
                )}
                {testResults.email === 'error' && (
                  <span className="test-result error">Connection failed!</span>
                )}
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="settings-section">
              <h3 className="section-title">Security Configuration</h3>
              
              <div className="setting-toggles">
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.security?.sslEnabled || false}
                      onChange={(e) => handleSettingChange('security', 'sslEnabled', e.target.checked)}
                    />
                    <span className="toggle-text">SSL Enabled</span>
                  </label>
                  <p className="toggle-description">Enable SSL/TLS encryption</p>
                </div>
                
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.security?.forceHttps || false}
                      onChange={(e) => handleSettingChange('security', 'forceHttps', e.target.checked)}
                    />
                    <span className="toggle-text">Force HTTPS</span>
                  </label>
                  <p className="toggle-description">Redirect all HTTP traffic to HTTPS</p>
                </div>
                
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.security?.rateLimitEnabled || false}
                      onChange={(e) => handleSettingChange('security', 'rateLimitEnabled', e.target.checked)}
                    />
                    <span className="toggle-text">Rate Limiting</span>
                  </label>
                  <p className="toggle-description">Enable API rate limiting</p>
                </div>
                
                <div className="setting-toggle">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={settings.security?.bruteForceProtection || false}
                      onChange={(e) => handleSettingChange('security', 'bruteForceProtection', e.target.checked)}
                    />
                    <span className="toggle-text">Brute Force Protection</span>
                  </label>
                  <p className="toggle-description">Protect against brute force attacks</p>
                </div>
              </div>
              
              <div className="settings-grid">
                <div className="setting-group">
                  <label className="setting-label">Max Login Attempts</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.security?.maxLoginAttempts || ''}
                    onChange={(e) => handleSettingChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Lockout Duration (minutes)</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.security?.lockoutDuration || ''}
                    onChange={(e) => handleSettingChange('security', 'lockoutDuration', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Rate Limit (requests per window)</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.security?.rateLimitRequests || ''}
                    onChange={(e) => handleSettingChange('security', 'rateLimitRequests', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Rate Limit Window (minutes)</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.security?.rateLimitWindow || ''}
                    onChange={(e) => handleSettingChange('security', 'rateLimitWindow', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Database Settings */}
          {activeTab === 'database' && (
            <div className="settings-section">
              <h3 className="section-title">Database Configuration</h3>
              
              <div className="settings-grid">
                <div className="setting-group">
                  <label className="setting-label">Host</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.database?.host || ''}
                    onChange={(e) => handleSettingChange('database', 'host', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Port</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.database?.port || ''}
                    onChange={(e) => handleSettingChange('database', 'port', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Database Name</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.database?.database || ''}
                    onChange={(e) => handleSettingChange('database', 'database', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Username</label>
                  <input
                    type="text"
                    className="setting-input"
                    value={settings.database?.username || ''}
                    onChange={(e) => handleSettingChange('database', 'username', e.target.value)}
                  />
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Password</label>
                  <div className="password-input-group">
                    <input
                      type={showPassword.dbPassword ? 'text' : 'password'}
                      className="setting-input"
                      value={settings.database?.password || ''}
                      onChange={(e) => handleSettingChange('database', 'password', e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => togglePasswordVisibility('dbPassword')}
                    >
                      {showPassword.dbPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                
                <div className="setting-group">
                  <label className="setting-label">Max Connections</label>
                  <input
                    type="number"
                    className="setting-input"
                    value={settings.database?.maxConnections || ''}
                    onChange={(e) => handleSettingChange('database', 'maxConnections', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="test-connection">
                <button
                  className="btn btn-secondary"
                  onClick={() => handleTestConnection('database')}
                  disabled={testResults.database === 'testing'}
                >
                  {getTestResultIcon(testResults.database)}
                  <span className="ml-2">Test Database Connection</span>
                </button>
                {testResults.database === 'success' && (
                  <span className="test-result success">Connection successful!</span>
                )}
                {testResults.database === 'error' && (
                  <span className="test-result error">Connection failed!</span>
                )}
              </div>
            </div>
          )}

          {/* Add other tab content sections here... */}
          {activeTab === 'storage' && (
            <div className="settings-section">
              <h3 className="section-title">Storage Configuration</h3>
              <p className="text-gray-600">Configure file storage and upload settings.</p>
              {/* Storage settings content */}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="settings-section">
              <h3 className="section-title">Notification Settings</h3>
              <p className="text-gray-600">Configure system notifications and alerts.</p>
              {/* Notifications settings content */}
            </div>
          )}

          {activeTab === 'api' && (
            <div className="settings-section">
              <h3 className="section-title">API Configuration</h3>
              <p className="text-gray-600">Configure API settings and access controls.</p>
              {/* API settings content */}
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="settings-section">
              <h3 className="section-title">Performance Settings</h3>
              <p className="text-gray-600">Configure caching and performance optimization.</p>
              {/* Performance settings content */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuperadminSystemSettings;