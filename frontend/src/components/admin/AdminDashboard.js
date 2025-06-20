import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import AdminDashboardNavigation from './AdminDashboardNavigation';
import EnterpriseUserManagement from '../enterprise/EnterpriseUserManagement';
import RolePermissions from '../enterprise/RolePermissions';
import TeamCollaboration from '../enterprise/TeamCollaboration';
import UserManagement from '../enterprise/UserManagement';
import CDNConfiguration from '../content/CDNConfiguration';
import AdaptiveStreaming from '../content/AdaptiveStreaming';
import OfflineAccess from '../content/OfflineAccess';
import BandwidthOptimization from '../content/BandwidthOptimization';
import CachingStrategies from '../content/CachingStrategies';
import './AdminDashboard.css';
 


/**
 * AdminDashboard component
 * 
 * This component serves as the main admin dashboard for the application.
 */
const AdminDashboard = ({ userId, userRole }) => {
  const { t } = useTranslation('dashboard');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const fetchUserData = useCallback(async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, const mockUserData = mockData.AdminDashboard_mockUserData;
        organizationId: 'org_12345'
      };
      return mockUserData;
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  }, [userId, userRole]);
  
  useEffect(() => {
    let isMounted = true;
    
    const loadUserData = async () => {
      try {
        const data = await fetchUserData();
        if (isMounted) {
          setUserData(data);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    loadUserData();
    
    return () => {
      isMounted = false;
    };
  }, [fetchUserData]);
  
  // Handle section change
  const handleSectionChange = (sectionId) => {
    setActiveSection(sectionId);
  };
  
  // Render content based on active section
  const renderContent = () => {
    if (loading) {
      return <div className="admin-loading">{t('admin.dashboardUI.loadingDashboard')}</div>;
    }
    
    if (!userData) {
      return <div className="admin-error">{t('admin.dashboardUI.errorLoadingData')}</div>;
    }
    
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="admin-dashboard-overview">
            <h1>{t('admin.dashboardUI.welcome', { name: userData.name })}</h1>
            <div className="admin-dashboard-stats">
              <div className="stat-card">
                <h3>{t('admin.dashboardUI.users')}</h3>
                <p className="stat-value">1,245</p>
                <p className="stat-change positive">{t('admin.dashboardUI.fromLastMonth', { value: '+12%' })}</p>
              </div>
              <div className="stat-card">
                <h3>{t('admin.dashboardUI.coursesCount')}</h3>
                <p className="stat-value">87</p>
                <p className="stat-change positive">{t('admin.dashboardUI.fromLastMonth', { value: '+5%' })}</p>
              </div>
              <div className="stat-card">
                <h3>{t('admin.dashboardUI.revenue')}</h3>
                <p className="stat-value">$45,678</p>
                <p className="stat-change positive">{t('admin.dashboardUI.fromLastMonth', { value: '+18%' })}</p>
              </div>
              <div className="stat-card">
                <h3>{t('admin.dashboardUI.engagement')}</h3>
                <p className="stat-value">76%</p>
                <p className="stat-change negative">{t('admin.dashboardUI.fromLastMonth', { value: '-2%' })}</p>
              </div>
            </div>
          </div>
        );
      
      case 'users':
        return <EnterpriseUserManagement organizationId={userData.organizationId} />;
      
      case 'roles':
        return <RolePermissions organizationId={userData.organizationId} />;
      
      case 'teams':
        return <TeamCollaboration organizationId={userData.organizationId} />;
      
      case 'users-list':
        return <UserManagement organizationId={userData.organizationId} />;
      
      case 'cdn':
        return <CDNConfiguration organizationId={userData.organizationId} />;
      
      case 'streaming':
        return <AdaptiveStreaming organizationId={userData.organizationId} />;
      
      case 'offline':
        return <OfflineAccess organizationId={userData.organizationId} />;
      
      case 'bandwidth':
        return <BandwidthOptimization organizationId={userData.organizationId} />;
      
      case 'caching':
        return <CachingStrategies organizationId={userData.organizationId} />;
      
      default:
        return (
          <div className="admin-section-placeholder">
            <h2>{activeSection.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h2>
            <p>{t('admin.dashboardUI.sectionUnderDevelopment')}</p>
          </div>
        );
    }
  };
  
  return (
    <div className="admin-dashboard-container">
      <AdminDashboardNavigation 
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        userRole={userData?.role}
      />
      
      <div className="admin-dashboard-content">
        {renderContent()}
      </div>
    </div>
  );
};

// PropTypes validation
AdminDashboard.propTypes = {
  userId: PropTypes.string,
  userRole: PropTypes.string
};

// Default props
AdminDashboard.defaultProps = {
  userId: null,
  userRole: 'admin'
};

export default AdminDashboard;

