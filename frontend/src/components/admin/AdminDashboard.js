import React, {useState, useEffect, useCallback} from 'react';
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
  const [activeSection, setActiveSection] = useState('dashboard');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  
const fetchUserData = useCallback(async () => { {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock user data
        const mockUserData = {
          id: userId || '12345',
          name: 'Admin User',
          email: 'admin@example.com',
          role: userRole || 'admin',
          permissions: ['view_all', 'edit_all', 'manage_users', 'manage_settings'],
          lastLogin: new Date().toISOString(),
          organizationId: 'org_12345'
        }, []);// Fetch user data
  useEffect(() => {
    let isMounted = true;
    
    
        
        if (isMounted) {
          setUserData(mockUserData);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchUserData();
    
    return () => {
      isMounted = false;
    };
  }, [userId, userRole, fetchUserData]);
  
  // Handle section change
  const handleSectionChange = (sectionId) => {
    setActiveSection(sectionId);
  };
  
  // Render content based on active section
  const renderContent = () => {
    if (loading) {
      return <div className="admin-loading">Loading dashboard...</div>;
    }
    
    if (!userData) {
      return <div className="admin-error">Error loading user data</div>;
    }
    
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="admin-dashboard-overview">
            <h1>Welcome, {userData.name}</h1>
            <div className="admin-dashboard-stats">
              <div className="stat-card">
                <h3>Users</h3>
                <p className="stat-value">1,245</p>
                <p className="stat-change positive">+12% from last month</p>
              </div>
              <div className="stat-card">
                <h3>Courses</h3>
                <p className="stat-value">87</p>
                <p className="stat-change positive">+5% from last month</p>
              </div>
              <div className="stat-card">
                <h3>Revenue</h3>
                <p className="stat-value">$45,678</p>
                <p className="stat-change positive">+18% from last month</p>
              </div>
              <div className="stat-card">
                <h3>Engagement</h3>
                <p className="stat-value">76%</p>
                <p className="stat-change negative">-2% from last month</p>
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
            <p>This section is under development</p>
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
