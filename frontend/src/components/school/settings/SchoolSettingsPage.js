import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUserCircle, FaPalette, FaBell, FaPlug, FaChevronRight } from 'react-icons/fa';
import ProfileManagement from './ProfileManagement';
import BrandingCustomization from './BrandingCustomization';
import NotificationPreferences from './NotificationPreferences';
import IntegrationSettings from './IntegrationSettings';
import './settings.css';

/**
 * SchoolSettingsPage - Main settings page for school administrators
 * 
 * Features:
 * - Profile management
 * - Branding customization
 * - Notification preferences
 * - Integration settings
 */
const SchoolSettingsPage = () => {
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
            className={`settings-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <div className="nav-item-content">
              <FaUserCircle className="nav-icon" />
              <span>{t('school.profileManagement', 'Profile Management')}</span>
            </div>
            <FaChevronRight className="nav-arrow" />
          </div>
          
          <div 
            className={`settings-nav-item ${activeTab === 'branding' ? 'active' : ''}`}
            onClick={() => setActiveTab('branding')}
          >
            <div className="nav-item-content">
              <FaPalette className="nav-icon" />
              <span>{t('school.brandingCustomization', 'Branding & Customization')}</span>
            </div>
            <FaChevronRight className="nav-arrow" />
          </div>
          
          <div 
            className={`settings-nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <div className="nav-item-content">
              <FaBell className="nav-icon" />
              <span>{t('school.notificationPreferences', 'Notification Preferences')}</span>
            </div>
            <FaChevronRight className="nav-arrow" />
          </div>
          
          <div 
            className={`settings-nav-item ${activeTab === 'integrations' ? 'active' : ''}`}
            onClick={() => setActiveTab('integrations')}
          >
            <div className="nav-item-content">
              <FaPlug className="nav-icon" />
              <span>{t('school.integrationSettings', 'Integration Settings')}</span>
            </div>
            <FaChevronRight className="nav-arrow" />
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

export default SchoolSettingsPage;
