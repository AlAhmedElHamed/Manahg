import React, {useState, useEffect, useCallback} from 'react';
import StateManager from '../../common/state-management/StateManager';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../context/LanguageContext';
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
  const [userStats, setUserStats] = useState({});
  const [subscriptionStats, setSubscriptionStats] = useState({});
  const [revenueStats, setRevenueStats] = useState({});
  const [systemHealth, setSystemHealth] = useState({});
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  
  
const fetchAdminData = useCallback(async () => { {
      try {
        setLoading(true);
        
        // In a real implementation, these would be API calls
        // For now, we'll use mock data
        
        // Mock user stats
        const mockUserStats = {
          totalUsers: 5842,
          activeUsers: 3217,
          instructors: 124,
          students: 5718,
          newUsersThisMonth: 342
        }, []);\n\nconst { currentUser } = useAuth();
  const { t } = useTranslation();
  const { direction } = useLanguage();

  useEffect(() => {
    // Fetch admin data
    
        
        // Mock subscription stats
        const mockSubscriptionStats = {
          totalSubscriptions: 3450,
          activeSubscriptions: 3217,
          trialUsers: 235,
          planDistribution: [
            { plan: 'Free', count: 2392 },
            { plan: 'Basic', count: 1845 },
            { plan: 'Professional', count: 1258 },
            { plan: 'Enterprise', count: 347 }
          ]
        };
        
        // Mock revenue stats
        const mockRevenueStats = {
          totalRevenue: 258750,
          monthlyRevenue: 42500,
          previousMonthRevenue: 38750,
          projectedRevenue: 45000,
          revenueByPlan: [
            { plan: 'Basic', revenue: 73800 },
            { plan: 'Professional', revenue: 125800 },
            { plan: 'Enterprise', revenue: 59150 }
          ]
        };
        
        // Mock system health
        const mockSystemHealth = {
          serverUptime: 99.98,
          averageResponseTime: 235, // ms
          cpuUsage: 42,
          memoryUsage: 58,
          storageUsage: 63,
          activeConnections: 287,
          recentErrors: 3,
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
    };
    
    fetchAdminData();
  }, []);
  
  // Generate chart data for revenue
  const revenueChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: t('admin.revenue.monthly'),
        data: [32500, 35000, 36800, 38750, 42500, 45000],
        borderColor: 'var(--primary)',
        backgroundColor: 'rgba(var(--primary-rgb), 0.1)',
        fill: true
      }
    ]
  };
  
  // Generate chart data for users
  const usersChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: t('admin.users.newUsers'),
        data: [280, 310, 325, 318, 342, 360],
        backgroundColor: 'var(--success)'
      }
    ]
  };
  
  // Generate chart data for subscription plan distribution
  const subscriptionPlanData = {
    labels: subscriptionStats.planDistribution?.map(item => item.plan) || [],
    data: subscriptionStats.planDistribution?.map(item => item.count) || []
  };
  
  // Dashboard widgets for the overview tab
  const dashboardWidgets = [
    <StatsCard 
      key="users"
      title={t('admin.dashboard.totalUsers')}
      value={userStats.totalUsers || 0}
      previousValue={userStats.totalUsers - userStats.newUsersThisMonth}
      icon={<FaUsers />}
      trend="up"
      changePercentage={(userStats.newUsersThisMonth / (userStats.totalUsers - userStats.newUsersThisMonth)) * 100}
      timeFrame={t('common.timeframe.monthly')}
      variant="primary"
    />,
    <StatsCard 
      key="revenue"
      title={t('admin.dashboard.monthlyRevenue')}
      value={revenueStats.monthlyRevenue || 0}
      unit="$"
      previousValue={revenueStats.previousMonthRevenue}
      icon={<FaDollarSign />}
      trend="up"
      changePercentage={(revenueStats.monthlyRevenue - revenueStats.previousMonthRevenue) / revenueStats.previousMonthRevenue * 100}
      timeFrame={t('common.timeframe.monthly')}
      variant="success"
    />,
    <StatsCard 
      key="subscriptions"
      title={t('admin.dashboard.activeSubscriptions')}
      value={subscriptionStats.activeSubscriptions || 0}
      previousValue={subscriptionStats.activeSubscriptions - 85} // Mock previous value
      icon={<FaBuilding />}
      trend="up"
      changePercentage={2.7} // Mock percentage
      timeFrame={t('common.timeframe.monthly')}
      variant="info"
    />,
    <StatsCard 
      key="uptime"
      title={t('admin.dashboard.serverUptime')}
      value={systemHealth.serverUptime || 0}
      unit="%"
      icon={<FaServer />}
      variant="warning"
    />,
    <div key="revenue-chart" className="chart-widget">
      <h3>{t('admin.dashboard.revenueChart')}</h3>
      <LineChart 
        labels={revenueChartData.labels}
        datasets={revenueChartData.datasets}
        height="250px"
      />
    </div>,
    <div key="users-chart" className="chart-widget">
      <h3>{t('admin.dashboard.userGrowth')}</h3>
      <BarChart 
        labels={usersChartData.labels}
        datasets={usersChartData.datasets}
        height="250px"
      />
    </div>,
    <div key="plan-distribution" className="chart-widget">
      <h3>{t('admin.dashboard.planDistribution')}</h3>
      <PieChart 
        labels={subscriptionPlanData.labels}
        data={subscriptionPlanData.data}
        height="250px"
      />
    </div>
  ];
  
  // Tab configuration
  const tabs = [
    { id: 'analytics', label: t('admin.tabs.analytics'), icon: <FaChartLine /> },
    { id: 'users', label: t('admin.tabs.users'), icon: <FaUsers /> },
    { id: 'subscriptions', label: t('admin.tabs.subscriptions'), icon: <FaBuilding /> },
    { id: 'revenue', label: t('admin.tabs.revenue'), icon: <FaDollarSign /> },
    { id: 'system', label: t('admin.tabs.system'), icon: <FaServer /> },
    { id: 'security', label: t('admin.tabs.security'), icon: <FaShieldAlt /> },
    { id: 'moderation', label: t('admin.tabs.moderation'), icon: <FaShieldAlt /> },
    { id: 'integrations', label: t('admin.tabs.integrations'), icon: <FaPlug /> },
    { id: 'branding', label: t('admin.tabs.branding'), icon: <FaPaintBrush /> },
    { id: 'access-control', label: t('admin.tabs.accessControl'), icon: <FaUserLock /> },
    { id: 'settings', label: t('admin.tabs.settings'), icon: <FaCog /> }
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
      setLoading(false);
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
        return <div>Content for {activeTab} tab</div>;
    }
  };
  
  // Define available filters for each view
  const availableFilters = {
    users: [
      { name: 'search', type: 'search', label: 'Search Users' },
      { name: 'role', type: 'select', label: 'Role', options: [
        { value: 'all', label: 'All Roles' },
        { value: 'admin', label: 'Admin' },
        { value: 'instructor', label: 'Instructor' },
        { value: 'student', label: 'Student' }
      ]},
      { name: 'status', type: 'select', label: 'Status', options: [
        { value: 'all', label: 'All Statuses' },
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'pending', label: 'Pending' }
      ]},
      { name: 'dateRange', type: 'dateRange', label: 'Registration Date' }
    ],
    revenue: [
      { name: 'period', type: 'select', label: 'Time Period', options: [
        { value: 'day', label: 'Daily' },
        { value: 'week', label: 'Weekly' },
        { value: 'month', label: 'Monthly' },
        { value: 'quarter', label: 'Quarterly' },
        { value: 'year', label: 'Yearly' }
      ]},
      { name: 'product', type: 'select', label: 'Product', options: [
        { value: 'all', label: 'All Products' },
        { value: 'course', label: 'Courses' },
        { value: 'subscription', label: 'Subscriptions' },
        { value: 'membership', label: 'Memberships' }
      ]},
      { name: 'channel', type: 'select', label: 'Channel', options: [
        { value: 'all', label: 'All Channels' },
        { value: 'website', label: 'Website' },
        { value: 'mobile', label: 'Mobile App' },
        { value: 'affiliate', label: 'Affiliates' }
      ]}
    ],
    analytics: [
      { name: 'period', type: 'select', label: 'Time Period', options: [
        { value: 'day', label: 'Daily' },
        { value: 'week', label: 'Weekly' },
        { value: 'month', label: 'Monthly' },
        { value: 'quarter', label: 'Quarterly' },
        { value: 'year', label: 'Yearly' }
      ]},
      { name: 'metric', type: 'select', label: 'Metric', options: [
        { value: 'users', label: 'User Growth' },
        { value: 'engagement', label: 'Engagement' },
        { value: 'retention', label: 'Retention' },
        { value: 'conversion', label: 'Conversion' }
      ]},
      { name: 'segment', type: 'select', label: 'Segment', options: [
        { value: 'all', label: 'All Users' },
        { value: 'new', label: 'New Users' },
        { value: 'returning', label: 'Returning Users' },
        { value: 'inactive', label: 'Inactive Users' }
      ]}
    ]
  };
  
  // Handle filter changes
  const handleFilterChange = (filters) => {
    console.log('Filters changed:', filters);
    // You can perform additional actions here when filters change
  };
  
  if (loading) {
    return <div className="loading-state">Loading...</div>;
  }
  
  return (
    <StateManager
      showPreferences={true}
      showFilters={activeTab !== 'settings' && activeTab !== 'branding' && activeTab !== 'access-control'}
      showSync={true}
      view={activeTab}
      availableFilters={availableFilters[activeTab] || []}
      onFilterChange={handleFilterChange}
    >
      <div className="admin-dashboard" dir={direction}>
        <div className="dashboard-header">
          <h1>{t('admin.title')}</h1>
          <div className="dashboard-actions">
            <button className="refresh-btn" onClick={refreshData}>
              <FaSync /> {t('common.refresh')}
            </button>
            <div className="user-menu">
              <span>{currentUser.name}</span>
              <img src={currentUser.avatar} alt={currentUser.name} />
            </div>
          </div>
        </div>
        
        <div className="admin-dashboard-header">
          <h1>{t('admin.dashboard.welcome')}, {currentUser?.displayName || 'Admin'}</h1>
          <p>{t('admin.dashboard.subtitle')}</p>
        </div>
        
        <Tabs 
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          className="dashboard-tabs"
        />
        
        <div className="dashboard-content">
          {renderTabContent()}
        </div>
      </div>
    </StateManager>
  );
};

export default AdminDashboard;
