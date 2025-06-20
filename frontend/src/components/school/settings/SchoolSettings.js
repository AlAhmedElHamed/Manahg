import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUserCircle, FaPalette, FaBell, FaPlug, FaChevronRight } from 'react-icons/fa';
import ProfileManagement from './ProfileManagement';
import BrandingCustomization from './BrandingCustomization';
import NotificationPreferences from './NotificationPreferences';
import IntegrationSettings from './IntegrationSettings';
import './settings.css';

const SchoolSettings = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="school-settings">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.settings', 'School Settings')}</h1>
          <p className="page-description">{t('school.settingsDesc', 'Manage your school profile, branding, notifications, and integrations.')}</p>
        </div>
      </div>

      <div className="settings-container">
        <div className="settings-sidebar">
          <div 
            className={`sidebar-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <div className="sidebar-icon">
              <FaUserCircle />
            </div>
            <div className="sidebar-content">
              <h3>{t('school.profileManagement', 'Profile Management')}</h3>
              <p>{t('school.profileDesc', 'Update your school profile information')}</p>
            </div>
            <div className="sidebar-arrow">
              <FaChevronRight />
            </div>
          </div>
          
          <div 
            className={`sidebar-item ${activeTab === 'branding' ? 'active' : ''}`}
            onClick={() => setActiveTab('branding')}
          >
            <div className="sidebar-icon">
              <FaPalette />
            </div>
            <div className="sidebar-content">
              <h3>{t('school.brandingCustomization', 'Branding Customization')}</h3>
              <p>{t('school.brandingDesc', 'Customize your school branding and appearance')}</p>
            </div>
            <div className="sidebar-arrow">
              <FaChevronRight />
            </div>
          </div>
          
          <div 
            className={`sidebar-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <div className="sidebar-icon">
              <FaBell />
            </div>
            <div className="sidebar-content">
              <h3>{t('school.notificationPreferences', 'Notification Preferences')}</h3>
              <p>{t('school.notificationsDesc', 'Manage your notification settings')}</p>
            </div>
            <div className="sidebar-arrow">
              <FaChevronRight />
            </div>
          </div>
          
          <div 
            className={`sidebar-item ${activeTab === 'integrations' ? 'active' : ''}`}
            onClick={() => setActiveTab('integrations')}
          >
            <div className="sidebar-icon">
              <FaPlug />
            </div>
            <div className="sidebar-content">
              <h3>{t('school.integrationSettings', 'Integration Settings')}</h3>
              <p>{t('school.integrationsDesc', 'Connect with third-party services')}</p>
            </div>
            <div className="sidebar-arrow">
              <FaChevronRight />
            </div>
          </div>
        </div>

        <div className="settings-content">
          {activeTab === 'profile' && (
            <ProfileManagement />
          )}
          
          {activeTab === 'branding' && (
            <BrandingCustomization />
          )}
          
          {activeTab === 'notifications' && (
            <NotificationPreferences />
          )}
          
          {activeTab === 'integrations' && (
            <IntegrationSettings />
          )}
        </div>
      </div>
    </div>
  );
};

export default SchoolSettings;

