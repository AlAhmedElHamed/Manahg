import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUserCircle, FaPalette, FaBell, FaPlug, FaChevronRight } from 'react-icons/fa';
import ProfileManagement from './ProfileManagement';
import BrandingCustomization from './BrandingCustomization';
import NotificationPreferences from './NotificationPreferences';
import IntegrationSettings from './IntegrationSettings';
import './settings.css';

const SchoolSettings = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [schoolData, setSchoolData] = useState(null);

  useEffect(() => {
    // Fetch school data
    const fetchSchoolData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call
        // For now, we'll use mock data
        const mockData = {
          profile: {
            name: 'Westside Academy',
            type: 'K-12 School',
            address: '123 Education Ave, Learning City, 90210',
            phone: '+1 (555) 123-4567',
            email: 'admin@westsideacademy.edu',
            website: 'www.westsideacademy.edu',
            description: 'A progressive school focused on personalized learning and STEM education.',
            foundedYear: 2005,
            logo: 'https://via.placeholder.com/150',
            coverImage: 'https://via.placeholder.com/1200x300'
          },
          branding: {
            primaryColor: '#4a6cf7',
            secondaryColor: '#28a745',
            fontFamily: 'Roboto',
            logo: 'https://via.placeholder.com/150',
            favicon: 'https://via.placeholder.com/32',
            customCss: ''
          },
          notifications: {
            emailNotifications: true,
            pushNotifications: false,
            smsNotifications: false,
            notifyOnNewEnrollment: true,
            notifyOnCourseCompletion: true,
            notifyOnTeacherActivity: true,
            notifyOnPayments: true,
            digestFrequency: 'daily'
          },
          integrations: {
            googleClassroom: {
              connected: false,
              lastSync: null
            },
            zoom: {
              connected: true,
              lastSync: '2025-05-20T10:30:00Z'
            },
            slack: {
              connected: false,
              lastSync: null
            },
            microsoftTeams: {
              connected: true,
              lastSync: '2025-05-22T14:45:00Z'
            },
            canvas: {
              connected: false,
              lastSync: null
            }
          }
        };
        
        setSchoolData(mockData);
      } catch (error) {
        console.error('Error fetching school data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchoolData();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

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
          {activeTab === 'profile' && schoolData && (
            <ProfileManagement data={schoolData.profile} />
          )}
          
          {activeTab === 'branding' && schoolData && (
            <BrandingCustomization data={schoolData.branding} />
          )}
          
          {activeTab === 'notifications' && schoolData && (
            <NotificationPreferences data={schoolData.notifications} />
          )}
          
          {activeTab === 'integrations' && schoolData && (
            <IntegrationSettings data={schoolData.integrations} />
          )}
        </div>
      </div>
    </div>
  );
};

export default SchoolSettings;
