import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import { FaCog, FaBell, FaGlobe, FaLock, FaShieldAlt, FaUserCog } from 'react-icons/fa';
import './UserSettings.css';

/**
 * UserSettings - Generic settings component that can be used across different roles
 * 
 * Features:
 * - Account settings
 * - Notification preferences
 * - Language preferences
 * - Privacy settings
 * - Security settings
 * - Role-specific settings
 * 
 * @param {Object} props Component props
 * @param {string} props.role The user's role
 */
const UserSettings = ({ role }) => {
  const { t } = useTranslation(['users', 'settings', 'common']);
  const { language, changeLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('account');
  const [settings, setSettings] = useState({
    account: {
      emailNotifications: true,
      twoFactorAuth: false,
      darkMode: false
    },
    notifications: {
      newMessages: true,
      courseUpdates: true,
      systemAnnouncements: true,
      marketingEmails: false
    },
    privacy: {
      profileVisibility: 'public',
      activityTracking: true,
      dataSharing: false
    },
    security: {
      passwordLastChanged: '2023-01-01',
      loginAlerts: true,
      sessionTimeout: 30
    }
  });

  const handleToggle = (section, setting) => {
    setSettings({
      ...settings,
      [section]: {
        ...settings[section],
        [setting]: !settings[section][setting]
      }
    });
  };

  const handleSelectChange = (section, setting, value) => {
    setSettings({
      ...settings,
      [section]: {
        ...settings[section],
        [setting]: value
      }
    });
  };

  const handleLanguageChange = (e) => {
    changeLanguage(e.target.value);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'account':
        return (
          <div className="settings-tab-content">
            <h2>{t('settings:settings.accountSettings')}</h2>
            <p className="settings-description">{t('settings:settings.accountSettingsDescription')}</p>
            
            <div className="settings-section">
              <h3>{t('settings:settings.generalPreferences')}</h3>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.languageSetting')}</h4>
                  <p>{t('settings:settings.languageDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <select 
                    value={language} 
                    onChange={handleLanguageChange}
                    className="settings-select"
                  >
                    <option value="en">{t('common:english')}</option>
                    <option value="ar">{t('common:arabic')}</option>
                    <option value="fr">{t('common:french')}</option>
                  </select>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.darkModeSetting')}</h4>
                  <p>{t('settings:settings.darkModeDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.account.darkMode}
                      onChange={() => handleToggle('account', 'darkMode')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
            
            <div className="settings-section">
              <h3>{t('settings:settings.emailPreferences')}</h3>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.emailNotifications')}</h4>
                  <p>{t('settings:settings.emailNotificationsDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.account.emailNotifications}
                      onChange={() => handleToggle('account', 'emailNotifications')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="settings-tab-content">
            <h2>{t('settings:settings.notificationSettings')}</h2>
            <p className="settings-description">{t('settings:settings.notificationSettingsDescription')}</p>
            
            <div className="settings-section">
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.newMessages')}</h4>
                  <p>{t('settings:settings.newMessagesDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.notifications.newMessages}
                      onChange={() => handleToggle('notifications', 'newMessages')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.courseUpdates')}</h4>
                  <p>{t('settings:settings.courseUpdatesDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.notifications.courseUpdates}
                      onChange={() => handleToggle('notifications', 'courseUpdates')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.systemAnnouncements')}</h4>
                  <p>{t('settings:settings.systemAnnouncementsDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.notifications.systemAnnouncements}
                      onChange={() => handleToggle('notifications', 'systemAnnouncements')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.marketingEmails')}</h4>
                  <p>{t('settings:settings.marketingEmailsDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.notifications.marketingEmails}
                      onChange={() => handleToggle('notifications', 'marketingEmails')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="settings-tab-content">
            <h2>{t('settings:settings.privacySettings')}</h2>
            <p className="settings-description">{t('settings:settings.privacySettingsDescription')}</p>
            
            <div className="settings-section">
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.profileVisibility')}</h4>
                  <p>{t('settings:settings.profileVisibilityDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <select 
                    value={settings.privacy.profileVisibility} 
                    onChange={(e) => handleSelectChange('privacy', 'profileVisibility', e.target.value)}
                    className="settings-select"
                  >
                    <option value="public">{t('settings:settings.public')}</option>
                    <option value="private">{t('settings:settings.private')}</option>
                    <option value="contacts">{t('settings:settings.contactsOnly')}</option>
                  </select>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.activityTracking')}</h4>
                  <p>{t('settings:settings.activityTrackingDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.privacy.activityTracking}
                      onChange={() => handleToggle('privacy', 'activityTracking')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.dataSharing')}</h4>
                  <p>{t('settings:settings.dataSharingDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.privacy.dataSharing}
                      onChange={() => handleToggle('privacy', 'dataSharing')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      case 'security':
        return (
          <div className="settings-tab-content">
            <h2>{t('settings:settings.securitySettings')}</h2>
            <p className="settings-description">{t('settings:settings.securitySettingsDescription')}</p>
            
            <div className="settings-section">
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.twoFactorAuth')}</h4>
                  <p>{t('settings:settings.twoFactorAuthDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.account.twoFactorAuth}
                      onChange={() => handleToggle('account', 'twoFactorAuth')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.changePassword')}</h4>
                  <p>{t('settings:settings.lastChanged')}: {settings.security.passwordLastChanged}</p>
                </div>
                <div className="settings-item-control">
                  <button className="settings-button">{t('settings:settings.changePasswordButton')}</button>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.loginAlerts')}</h4>
                  <p>{t('settings:settings.loginAlertsDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <label className="toggle-switch">
                    <input 
                      type="checkbox"
                      checked={settings.security.loginAlerts}
                      onChange={() => handleToggle('security', 'loginAlerts')}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <h4>{t('settings:settings.sessionTimeout')}</h4>
                  <p>{t('settings:settings.sessionTimeoutDescription')}</p>
                </div>
                <div className="settings-item-control">
                  <select 
                    value={settings.security.sessionTimeout} 
                    onChange={(e) => handleSelectChange('security', 'sessionTimeout', parseInt(e.target.value))}
                    className="settings-select"
                  >
                    <option value="15">15 {t('settings:settings.minutes')}</option>
                    <option value="30">30 {t('settings:settings.minutes')}</option>
                    <option value="60">60 {t('settings:settings.minutes')}</option>
                    <option value="120">120 {t('settings:settings.minutes')}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="user-settings-container">
      <div className="user-settings-header">
        <h1>{t('settings:settings.title')}</h1>
        <p>{t('settings:settings.subtitle')}</p>
      </div>

      <div className="user-settings-content">
        <div className="user-settings-sidebar">
          <ul className="settings-tabs">
            <li 
              className={`settings-tab ${activeTab === 'account' ? 'active' : ''}`}
              onClick={() => setActiveTab('account')}
            >
              <FaUserCog className="settings-tab-icon" />
              <span>{t('settings:settings.account')}</span>
            </li>
            <li 
              className={`settings-tab ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <FaBell className="settings-tab-icon" />
              <span>{t('settings:settings.notificationsTab')}</span>
            </li>
            <li 
              className={`settings-tab ${activeTab === 'privacy' ? 'active' : ''}`}
              onClick={() => setActiveTab('privacy')}
            >
              <FaShieldAlt className="settings-tab-icon" />
              <span>{t('settings:settings.privacyTab')}</span>
            </li>
            <li 
              className={`settings-tab ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <FaLock className="settings-tab-icon" />
              <span>{t('settings:settings.securityTab')}</span>
            </li>
          </ul>
        </div>

        <div className="user-settings-main">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default UserSettings;
