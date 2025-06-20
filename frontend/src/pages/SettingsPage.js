import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import LanguageSettings from '../components/settings/LanguageSettings';
import FormatSettings from '../components/settings/FormatSettings';
import './SettingsPage.css';
 


const SettingsPage = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('language');
  
  // Define settings tabs
  const tabs = [
    { id: 'language', label: t('settings.language') },
    { id: 'format', label: t('settings.format') },
    { id: 'profile', label: t('settings.profile') },
    { id: 'notifications', label: t('settings.notifications') },
    { id: 'privacy', label: t('settings.privacy') }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'language':
        return <LanguageSettings />;
      case 'format':
        return <FormatSettings />;
      case 'profile':
        return <div className="tab-placeholder">{t('settings.profileSettingsComingSoon')}</div>;
      case 'account':
        return <div className="tab-placeholder">{t('settings.accountSettingsComingSoon')}</div>;
      case 'notifications':
        return <div className="tab-placeholder">{t('settings.notificationSettingsComingSoon')}</div>;
      case 'security':
        return <div className="tab-placeholder">{t('settings.securitySettingsComingSoon')}</div>;
      case 'privacy':
        return <div className="tab-placeholder">{t('settings.privacySettingsComingSoon')}</div>;
      default:
        return <div className="tab-placeholder">{t('settings.selectTab')}</div>;
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-sidebar">
          <h2 className="settings-title">{t('settings.settings')}</h2>
          <ul className="settings-tabs">
            {tabs.map((tab) => (
              <li
                key={tab.id}
                className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="settings-content-container">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

