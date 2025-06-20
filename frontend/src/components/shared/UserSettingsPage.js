import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCog, FaBell, FaShieldAlt, FaEye, FaKey, FaGlobe, FaPalette, FaDownload, FaTrash, FaSave, FaTimes, FaCheck, FaExclamationTriangle, FaMoon, FaSun, FaVolumeUp, FaVolumeOff } from 'react-icons/fa';
import './UserSettingsPage.css';

const UserSettingsPage = ({ userId }) => {
  const { t } = useTranslation('settings');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('general');
  const [hasChanges, setHasChanges] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchUserSettings();
  }, [userId]);

  const fetchUserSettings = async () => {
    try {
      setLoading(true);
      // Mock API call - replace with actual API
      const mockSettings = {
        // General Settings
        general: {
          language: 'en',
          timezone: 'America/Los_Angeles',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          theme: 'light',
          autoSave: true,
          compactMode: false
        },
        // Notification Settings
        notifications: {
          email: {
            courseUpdates: true,
            assignments: true,
            announcements: true,
            reminders: true,
            marketing: false,
            weeklyDigest: true
          },
          push: {
            courseUpdates: true,
            assignments: true,
            announcements: false,
            reminders: true,
            messages: true
          },
          inApp: {
            courseUpdates: true,
            assignments: true,
            announcements: true,
            reminders: true,
            messages: true,
            sounds: true
          }
        },
        // Privacy Settings
        privacy: {
          profileVisibility: 'public',
          showOnlineStatus: true,
          allowMessages: 'everyone',
          showProgress: true,
          showAchievements: true,
          dataCollection: true,
          analytics: true
        },
        // Security Settings
        security: {
          twoFactorEnabled: false,
          loginAlerts: true,
          sessionTimeout: 30,
          passwordLastChanged: '2024-01-15',
          activeSessions: 3,
          trustedDevices: 2
        },
        // Accessibility Settings
        accessibility: {
          highContrast: false,
          largeText: false,
          reducedMotion: false,
          screenReader: false,
          keyboardNavigation: true
        },
        // Data & Storage
        data: {
          downloadData: true,
          deleteAccount: false,
          dataRetention: '2years',
          exportFormat: 'json'
        }
      };
      
      setSettings(mockSettings);
    } catch (err) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (section, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  const handleNestedSettingChange = (section, parent, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [parent]: {
          ...prev[section][parent],
          [key]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      // Mock API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      setHasChanges(false);
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    try {
      setSaving(true);
      // Mock API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordChange(false);
    } catch (err) {
      setError('Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      // Mock data export - replace with actual API
      const data = {
        profile: 'user profile data',
        courses: 'user course data',
        progress: 'user progress data',
        exportDate: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `user-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to export data');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setSaving(true);
      // Mock API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Redirect to account deletion confirmation
    } catch (err) {
      setError('Failed to delete account');
    } finally {
      setSaving(false);
      setShowDeleteConfirm(false);
    }
  };

  const sections = [
    { id: 'general', label: t('settings.general', 'General'), icon: FaCog },
    { id: 'notifications', label: t('settings.notifications', 'Notifications'), icon: FaBell },
    { id: 'privacy', label: t('settings.privacy', 'Privacy'), icon: FaEye },
    { id: 'security', label: t('settings.security', 'Security'), icon: FaShieldAlt },
    { id: 'accessibility', label: t('settings.accessibility', 'Accessibility'), icon: FaPalette },
    { id: 'data', label: t('settings.data', 'Data & Storage'), icon: FaDownload }
  ];

  if (loading) {
    return (
      <div className="user-settings-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('settings.loading', 'Loading settings...')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-settings-page">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchUserSettings} className="retry-btn">
            {t('common.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-settings-page">
      <div className="settings-header">
        <h1>{t('settings.title', 'Settings')}</h1>
        {hasChanges && (
          <div className="settings-actions">
            <button 
              onClick={handleSaveSettings} 
              disabled={saving}
              className="save-btn"
            >
              <FaSave /> {saving ? t('common.saving', 'Saving...') : t('common.save', 'Save Changes')}
            </button>
          </div>
        )}
      </div>

      <div className="settings-container">
        <div className="settings-sidebar">
          <nav className="settings-nav">
            {sections.map(section => {
              const IconComponent = section.icon;
              return (
                <button
                  key={section.id}
                  className={`nav-item ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <IconComponent /> {section.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="settings-content">
          {activeSection === 'general' && (
            <div className="settings-section">
              <h2>{t('settings.generalSettings', 'General Settings')}</h2>
              
              <div className="setting-group">
                <h3>{t('settings.localization', 'Localization')}</h3>
                
                <div className="setting-item">
                  <label>
                    <FaGlobe /> {t('settings.language', 'Language')}
                  </label>
                  <select
                    value={settings.general.language}
                    onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
                    className="setting-select"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <label>{t('settings.timezone', 'Timezone')}</label>
                  <select
                    value={settings.general.timezone}
                    onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
                    className="setting-select"
                  >
                    <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    <option value="America/Denver">Mountain Time (MT)</option>
                    <option value="America/Chicago">Central Time (CT)</option>
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="Europe/London">Greenwich Mean Time (GMT)</option>
                    <option value="Europe/Paris">Central European Time (CET)</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <label>{t('settings.dateFormat', 'Date Format')}</label>
                  <select
                    value={settings.general.dateFormat}
                    onChange={(e) => handleSettingChange('general', 'dateFormat', e.target.value)}
                    className="setting-select"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <label>{t('settings.timeFormat', 'Time Format')}</label>
                  <select
                    value={settings.general.timeFormat}
                    onChange={(e) => handleSettingChange('general', 'timeFormat', e.target.value)}
                    className="setting-select"
                  >
                    <option value="12h">12 Hour</option>
                    <option value="24h">24 Hour</option>
                  </select>
                </div>
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.appearance', 'Appearance')}</h3>
                
                <div className="setting-item">
                  <label>
                    {settings.general.theme === 'dark' ? <FaMoon /> : <FaSun />}
                    {t('settings.theme', 'Theme')}
                  </label>
                  <select
                    value={settings.general.theme}
                    onChange={(e) => handleSettingChange('general', 'theme', e.target.value)}
                    className="setting-select"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.compactMode', 'Compact Mode')}</label>
                    <input
                      type="checkbox"
                      checked={settings.general.compactMode}
                      onChange={(e) => handleSettingChange('general', 'compactMode', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.compactModeDesc', 'Reduce spacing and padding for a more compact interface')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.autoSave', 'Auto Save')}</label>
                    <input
                      type="checkbox"
                      checked={settings.general.autoSave}
                      onChange={(e) => handleSettingChange('general', 'autoSave', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.autoSaveDesc', 'Automatically save your progress and changes')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="settings-section">
              <h2>{t('settings.notificationSettings', 'Notification Settings')}</h2>
              
              <div className="setting-group">
                <h3>{t('settings.emailNotifications', 'Email Notifications')}</h3>
                
                {Object.entries(settings.notifications.email).map(([key, value]) => (
                  <div key={key} className="setting-item">
                    <div className="setting-toggle">
                      <label>{t(`settings.${key}`, key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()))}</label>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => handleNestedSettingChange('notifications', 'email', key, e.target.checked)}
                        className="setting-checkbox"
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.pushNotifications', 'Push Notifications')}</h3>
                
                {Object.entries(settings.notifications.push).map(([key, value]) => (
                  <div key={key} className="setting-item">
                    <div className="setting-toggle">
                      <label>{t(`settings.${key}`, key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()))}</label>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => handleNestedSettingChange('notifications', 'push', key, e.target.checked)}
                        className="setting-checkbox"
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.inAppNotifications', 'In-App Notifications')}</h3>
                
                {Object.entries(settings.notifications.inApp).map(([key, value]) => (
                  <div key={key} className="setting-item">
                    <div className="setting-toggle">
                      <label>
                        {key === 'sounds' && (value ? <FaVolumeUp /> : <FaVolumeOff />)}
                        {t(`settings.${key}`, key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()))}
                      </label>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => handleNestedSettingChange('notifications', 'inApp', key, e.target.checked)}
                        className="setting-checkbox"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'privacy' && (
            <div className="settings-section">
              <h2>{t('settings.privacySettings', 'Privacy Settings')}</h2>
              
              <div className="setting-group">
                <h3>{t('settings.profilePrivacy', 'Profile Privacy')}</h3>
                
                <div className="setting-item">
                  <label>{t('settings.profileVisibility', 'Profile Visibility')}</label>
                  <select
                    value={settings.privacy.profileVisibility}
                    onChange={(e) => handleSettingChange('privacy', 'profileVisibility', e.target.value)}
                    className="setting-select"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="friends">Friends Only</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.showOnlineStatus', 'Show Online Status')}</label>
                    <input
                      type="checkbox"
                      checked={settings.privacy.showOnlineStatus}
                      onChange={(e) => handleSettingChange('privacy', 'showOnlineStatus', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                </div>
                
                <div className="setting-item">
                  <label>{t('settings.allowMessages', 'Allow Messages From')}</label>
                  <select
                    value={settings.privacy.allowMessages}
                    onChange={(e) => handleSettingChange('privacy', 'allowMessages', e.target.value)}
                    className="setting-select"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="friends">Friends Only</option>
                    <option value="none">No One</option>
                  </select>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.showProgress', 'Show Learning Progress')}</label>
                    <input
                      type="checkbox"
                      checked={settings.privacy.showProgress}
                      onChange={(e) => handleSettingChange('privacy', 'showProgress', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.showAchievements', 'Show Achievements')}</label>
                    <input
                      type="checkbox"
                      checked={settings.privacy.showAchievements}
                      onChange={(e) => handleSettingChange('privacy', 'showAchievements', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                </div>
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.dataPrivacy', 'Data Privacy')}</h3>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.dataCollection', 'Allow Data Collection')}</label>
                    <input
                      type="checkbox"
                      checked={settings.privacy.dataCollection}
                      onChange={(e) => handleSettingChange('privacy', 'dataCollection', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.dataCollectionDesc', 'Help us improve our services by sharing anonymous usage data')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.analytics', 'Analytics Tracking')}</label>
                    <input
                      type="checkbox"
                      checked={settings.privacy.analytics}
                      onChange={(e) => handleSettingChange('privacy', 'analytics', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.analyticsDesc', 'Allow tracking for analytics and performance monitoring')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="settings-section">
              <h2>{t('settings.securitySettings', 'Security Settings')}</h2>
              
              <div className="setting-group">
                <h3>{t('settings.passwordSecurity', 'Password & Authentication')}</h3>
                
                <div className="setting-item">
                  <div className="password-info">
                    <label>{t('settings.password', 'Password')}</label>
                    <span className="password-last-changed">
                      {t('settings.lastChanged', 'Last changed')}: {new Date(settings.security.passwordLastChanged).toLocaleDateString()}
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowPasswordChange(true)}
                    className="change-password-btn"
                  >
                    <FaKey /> {t('settings.changePassword', 'Change Password')}
                  </button>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.twoFactor', 'Two-Factor Authentication')}</label>
                    <input
                      type="checkbox"
                      checked={settings.security.twoFactorEnabled}
                      onChange={(e) => handleSettingChange('security', 'twoFactorEnabled', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.twoFactorDesc', 'Add an extra layer of security to your account')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.loginAlerts', 'Login Alerts')}</label>
                    <input
                      type="checkbox"
                      checked={settings.security.loginAlerts}
                      onChange={(e) => handleSettingChange('security', 'loginAlerts', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.loginAlertsDesc', 'Get notified when someone logs into your account')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <label>{t('settings.sessionTimeout', 'Session Timeout (minutes)')}</label>
                  <select
                    value={settings.security.sessionTimeout}
                    onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
                    className="setting-select"
                  >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={120}>2 hours</option>
                    <option value={0}>Never</option>
                  </select>
                </div>
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.accountSecurity', 'Account Security')}</h3>
                
                <div className="security-info">
                  <div className="security-stat">
                    <span className="stat-label">{t('settings.activeSessions', 'Active Sessions')}</span>
                    <span className="stat-value">{settings.security.activeSessions}</span>
                  </div>
                  <div className="security-stat">
                    <span className="stat-label">{t('settings.trustedDevices', 'Trusted Devices')}</span>
                    <span className="stat-value">{settings.security.trustedDevices}</span>
                  </div>
                </div>
                
                <button className="manage-sessions-btn">
                  {t('settings.manageSessions', 'Manage Sessions')}
                </button>
              </div>
            </div>
          )}

          {activeSection === 'accessibility' && (
            <div className="settings-section">
              <h2>{t('settings.accessibilitySettings', 'Accessibility Settings')}</h2>
              
              <div className="setting-group">
                <h3>{t('settings.visualAccessibility', 'Visual Accessibility')}</h3>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.highContrast', 'High Contrast Mode')}</label>
                    <input
                      type="checkbox"
                      checked={settings.accessibility.highContrast}
                      onChange={(e) => handleSettingChange('accessibility', 'highContrast', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.highContrastDesc', 'Increase contrast for better visibility')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.largeText', 'Large Text')}</label>
                    <input
                      type="checkbox"
                      checked={settings.accessibility.largeText}
                      onChange={(e) => handleSettingChange('accessibility', 'largeText', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.largeTextDesc', 'Increase text size for better readability')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.reducedMotion', 'Reduced Motion')}</label>
                    <input
                      type="checkbox"
                      checked={settings.accessibility.reducedMotion}
                      onChange={(e) => handleSettingChange('accessibility', 'reducedMotion', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.reducedMotionDesc', 'Minimize animations and transitions')}
                  </p>
                </div>
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.navigationAccessibility', 'Navigation Accessibility')}</h3>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.screenReader', 'Screen Reader Support')}</label>
                    <input
                      type="checkbox"
                      checked={settings.accessibility.screenReader}
                      onChange={(e) => handleSettingChange('accessibility', 'screenReader', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.screenReaderDesc', 'Optimize interface for screen readers')}
                  </p>
                </div>
                
                <div className="setting-item">
                  <div className="setting-toggle">
                    <label>{t('settings.keyboardNavigation', 'Keyboard Navigation')}</label>
                    <input
                      type="checkbox"
                      checked={settings.accessibility.keyboardNavigation}
                      onChange={(e) => handleSettingChange('accessibility', 'keyboardNavigation', e.target.checked)}
                      className="setting-checkbox"
                    />
                  </div>
                  <p className="setting-description">
                    {t('settings.keyboardNavigationDesc', 'Enable full keyboard navigation support')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'data' && (
            <div className="settings-section">
              <h2>{t('settings.dataStorageSettings', 'Data & Storage Settings')}</h2>
              
              <div className="setting-group">
                <h3>{t('settings.dataExport', 'Data Export')}</h3>
                
                <div className="setting-item">
                  <label>{t('settings.exportFormat', 'Export Format')}</label>
                  <select
                    value={settings.data.exportFormat}
                    onChange={(e) => handleSettingChange('data', 'exportFormat', e.target.value)}
                    className="setting-select"
                  >
                    <option value="json">JSON</option>
                    <option value="csv">CSV</option>
                    <option value="xml">XML</option>
                  </select>
                </div>
                
                <button 
                  onClick={handleExportData}
                  className="export-data-btn"
                >
                  <FaDownload /> {t('settings.exportData', 'Export My Data')}
                </button>
                
                <p className="setting-description">
                  {t('settings.exportDataDesc', 'Download a copy of all your data including profile, courses, and progress')}
                </p>
              </div>
              
              <div className="setting-group">
                <h3>{t('settings.dataRetention', 'Data Retention')}</h3>
                
                <div className="setting-item">
                  <label>{t('settings.retentionPeriod', 'Data Retention Period')}</label>
                  <select
                    value={settings.data.dataRetention}
                    onChange={(e) => handleSettingChange('data', 'dataRetention', e.target.value)}
                    className="setting-select"
                  >
                    <option value="1year">1 Year</option>
                    <option value="2years">2 Years</option>
                    <option value="5years">5 Years</option>
                    <option value="forever">Forever</option>
                  </select>
                </div>
                
                <p className="setting-description">
                  {t('settings.retentionDesc', 'How long to keep your data after account deletion')}
                </p>
              </div>
              
              <div className="setting-group danger-zone">
                <h3>{t('settings.dangerZone', 'Danger Zone')}</h3>
                
                <div className="setting-item">
                  <div className="danger-action">
                    <div>
                      <strong>{t('settings.deleteAccount', 'Delete Account')}</strong>
                      <p>{t('settings.deleteAccountDesc', 'Permanently delete your account and all associated data')}</p>
                    </div>
                    <button 
                      onClick={() => setShowDeleteConfirm(true)}
                      className="delete-account-btn"
                    >
                      <FaTrash /> {t('settings.deleteAccount', 'Delete Account')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordChange && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{t('settings.changePassword', 'Change Password')}</h3>
              <button 
                onClick={() => setShowPasswordChange(false)}
                className="modal-close"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>{t('settings.currentPassword', 'Current Password')}</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label>{t('settings.newPassword', 'New Password')}</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label>{t('settings.confirmPassword', 'Confirm New Password')}</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="form-input"
                />
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                onClick={handlePasswordChange}
                disabled={saving || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
                className="confirm-btn"
              >
                <FaCheck /> {saving ? t('common.saving', 'Saving...') : t('settings.updatePassword', 'Update Password')}
              </button>
              <button 
                onClick={() => setShowPasswordChange(false)}
                className="cancel-btn"
              >
                <FaTimes /> {t('common.cancel', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal danger-modal">
            <div className="modal-header">
              <h3>
                <FaExclamationTriangle /> {t('settings.confirmDeleteAccount', 'Confirm Account Deletion')}
              </h3>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="modal-close"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <p>{t('settings.deleteAccountWarning', 'This action cannot be undone. All your data, courses, and progress will be permanently deleted.')}</p>
              <p><strong>{t('settings.typeDeleteToConfirm', 'Type "DELETE" to confirm:')}</strong></p>
              <input
                type="text"
                placeholder="DELETE"
                className="form-input"
                onChange={(e) => setSettings(prev => ({ ...prev, deleteConfirmation: e.target.value }))}
              />
            </div>
            
            <div className="modal-footer">
              <button 
                onClick={handleDeleteAccount}
                disabled={saving || settings.deleteConfirmation !== 'DELETE'}
                className="delete-confirm-btn"
              >
                <FaTrash /> {saving ? t('common.deleting', 'Deleting...') : t('settings.deleteAccount', 'Delete Account')}
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="cancel-btn"
              >
                <FaTimes /> {t('common.cancel', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSettingsPage;