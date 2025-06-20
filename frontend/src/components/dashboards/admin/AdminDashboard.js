import React, {useState, useEffect, useCallback} from 'react';
import StateManager from '../../common/state-management/StateManager';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import { 
  FaUsers, 
  FaDollarSign, 
  FaBuilding, 
  FaChartLine,
  FaCog,
  FaShieldAlt,
  FaPlug,
  FaPaintBrush,
  FaServer,
  FaUserLock,
  FaSync
} from 'react-icons/fa';
import './AdminDashboard.css';

// Import our UI components
import { Dashboard, StatsCard, BarChart, LineChart, PieChart } from '../../common/charts';
import { Tabs } from '../../common/navigation';

// Import dashboard feature components
import PlatformAnalytics from './PlatformAnalytics';
import UserManagement from './UserManagement';
import SubscriptionManagement from './SubscriptionManagement';
import FinancialReporting from './FinancialReporting';
import SystemConfiguration from './SystemConfiguration';
import SecurityManagement from './SecurityManagement';
import ContentModeration from './ContentModeration';
import IntegrationHub from './IntegrationHub';
import WhiteLabeling from './WhiteLabeling';
import AccessControlPanel from './AccessControlPanel';
 


const AdminDashboard = () => {
  const { currentUser } = useAuth();
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();
  
  const [userStats, setUserStats] = useState({});
  const [subscriptionStats, setSubscriptionStats] = useState({});
  const [revenueStats, setRevenueStats] = useState({});
  const [systemHealth, setSystemHealth] = useState({});
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  
  const fetchAdminData = useCallback(async () => {
    try {
      setLoading(true);
      
      // In a real implementation, these would be API calls
      // For now, we'll use mconst mockUserStats = mockData.AdminDashboard_mockUserStats;: 5718,
        newUsersThisMonth: 342
      };const mockSubscriptionStats = mockData.AdminDashboard_mockSubscriptionStats;: 'Enterprise', count: 347 }
        ]
   const mockRevenueStats = mockData.AdminDashboard_mockRevenueStats;nterprise', revenue: 59150 }
        ]
   const mockSystemHealth = mockData.AdminDashboard_mockSystemHealth;ntErrors: 3,
        securityAlerts: 1
      };
      
      setUserStats(mockUserStats);
      setSubscriptionStats(mockSubscriptionStats);
      setRevenueStats(mockRevenueStats);
      setSystemHealth(mockSystemHealth);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminDatconst revenueChartData = mockData.AdminDashboard_revenueChartData;), 0.1)',
        fill: true
      }
    const usersChartData = mockData.AdminDashboard_usersChartData;roundColor: 'var(--success)'
      }
    ]
  };
  
  // Generate chart data for subscription plan distribution
  const subscriptionPlanData = {
    labels: subscriptionStats.planDistribution?.map(item => item.plan) || [],
    data: subscriptionStats.planDistribution?.map(item => item.count) || []
  };
  const dashboardWidgets = mockData.AdminDashboard_dashboardWidgets;        height="250px"
      const tabs = mockData.AdminDashboard_tabs;('admin.tabs.settings'), icon: <FaCog /> }
  ];
  
  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };
  
  // Refresh dashboard data
  const refreshData = () => {
    setLoading(true);
    // In a real app, this would re-fetch all data
    setTimeout(() => {
      fetchAdminData();
    }, 1000);
  };
  
  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'analytics':
        return <PlatformAnalytics />;
      case 'users':
        return <UserManagement />;
      case 'subscriptions':
        return <SubscriptionManagement />;
      case 'revenue':
        return <FinancialReporting />;
      case 'system':
        return <SystemConfiguration />;
      case 'security':
        return <SecurityManagement />;
      case 'moderation':
        return <ContentModeration />;
      case 'integrations':
        return <IntegrationHub />;
      case 'branding':
        return <WhiteLabeling />;
      case 'access-control':
        return <AccessControlPanel />;
      case 'settings':
        return <SystemConfiguration />;
      default:
        return (
          <Dashboard 
            widgets={dashboardWidgets} 
            layout="grid"
          />
        );
    }
  };
  const availableFilters = mockData.AdminDashboard_availableFilters;ic', 'Professional', 'Enterprise'] }
    ]
  };
  
  // Handle filter changes
  const handleFilterChange = (filters) => {
    // In a real app, this would update the data based on filters
    console.log('Filters changed:', filters);
  };
  
  if (loading) {
    return <div className="loading-state">Loading...</div>;
  }
  
  return (
    <div className="admin-dashboard" dir={direction}>
      <div className="dashboard-header">
        <h1>{t('admin.dashboard.title')}</h1>
        <div className="dashboard-actions">
          <button className="refresh-btn" onClick={refreshData}>
            <FaSync /> {t('common.actions.refresh')}
          </button>
        </div>
      </div>
      
      <Tabs 
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        orientation="horizontal"
      />
      
      <div className="dashboard-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AdminDashboard;

