import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import StateManager from '../../common/state-management/StateManager';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import analyticsService from '../../../services/analyticsService';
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
  FaSync,
  FaHome,
  FaBook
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
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  
  const fetchAdminData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch platform analytics (use this for admin dashboard as well)
      const platformData = await analyticsService.getPlatformAnalytics({
        timeRange: '30d'
      });
      
      // Fetch user engagement analytics
      const engagementData = await analyticsService.getUserEngagementAnalytics({
        timeRange: '30d'
      });
      
      // Fetch system health data
      const systemData = await analyticsService.getSystemPerformance({
        timeRange: '24h'
      });
      
      // Update user stats from engagement data
      setUserStats({
        totalUsers: platformData?.totalUsers || 0,
        newUsersThisMonth: platformData?.newUsersThisMonth || 0,
        activeUsers: engagementData?.activeUsers || 0,
        userGrowthRate: platformData?.userGrowthRate || 0
      });
      
      // Update subscription stats
      setSubscriptionStats({
        planDistribution: platformData?.subscriptionStats || [],
        totalSubscriptions: platformData?.totalSubscriptions || 0,
        subscriptionRevenue: platformData?.subscriptionRevenue || 0
      });
      
      // Update revenue stats
      setRevenueStats({
        totalRevenue: platformData?.totalRevenue || 0,
        monthlyRevenue: platformData?.monthlyRevenue || [],
        revenueGrowth: platformData?.revenueGrowth || 0,
        revenueByTier: platformData?.revenueByTier || []
      });
      
      // Update system health
      setSystemHealth({
        serverStatus: systemData?.serverStatus || 'unknown',
        databaseStatus: systemData?.databaseStatus || 'unknown',
        recentErrors: systemData?.errorCount || 0,
        securityAlerts: systemData?.securityAlerts || 0,
        uptime: systemData?.uptime || 0,
        responseTime: systemData?.averageResponseTime || 0
      });
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      // Fallback to basic data structure on error
      setUserStats({ totalUsers: 0, newUsersThisMonth: 0, activeUsers: 0, userGrowthRate: 0 });
      setSubscriptionStats({ planDistribution: [], totalSubscriptions: 0, subscriptionRevenue: 0 });
      setRevenueStats({ totalRevenue: 0, monthlyRevenue: [], revenueGrowth: 0, revenueByTier: [] });
      setSystemHealth({ serverStatus: 'unknown', databaseStatus: 'unknown', recentErrors: 0, securityAlerts: 0, uptime: 0, responseTime: 0 });
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchAdminData();
  }, []);

  const revenueChartData = {
    labels: revenueStats.monthlyRevenue?.map(item => item.month) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: t('admin.dashboard.revenue', 'Revenue'),
      data: revenueStats.monthlyRevenue?.map(item => item.amount) || [0, 0, 0, 0, 0, 0],
      backgroundColor: 'rgba(54, 162, 235, 0.1)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 2,
      fill: true
    }]
  };

  const usersChartData = {
    labels: userStats.monthlyGrowth?.map(item => item.month) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: t('admin.dashboard.users', 'Users'),
      data: userStats.monthlyGrowth?.map(item => item.count) || [0, 0, 0, 0, 0, 0],
      backgroundColor: 'rgba(75, 192, 192, 0.1)',
      borderColor: 'var(--success)',
      borderWidth: 2,
      fill: true
    }]
  };
  
  // Generate chart data for subscription plan distribution
  const subscriptionPlanData = {
    labels: subscriptionStats.planDistribution?.map(item => item.plan) || [],
    data: subscriptionStats.planDistribution?.map(item => item.count) || []
  };
  const dashboardWidgets = [
    <StatsCard 
      key="users"
      title={t('admin.dashboard.totalUsers', 'Total Users')} 
      value={userStats.totalUsers?.toLocaleString() || '0'} 
      icon={<FaUsers />}
      variant="info"
      subtitle={`+${userStats.newUsersThisMonth || 0} ${t('admin.dashboard.thisMonth', 'this month')}`}
    />,
    <StatsCard 
      key="subscriptions"
      title={t('admin.dashboard.totalSubscriptions', 'Total Subscriptions')} 
      value={subscriptionStats.totalSubscriptions?.toLocaleString() || '0'} 
      icon={<FaBuilding />}
      variant="success"
      subtitle={`$${(subscriptionStats.subscriptionRevenue || 0).toLocaleString()} ${t('admin.dashboard.revenue', 'revenue')}`}
    />,
    <StatsCard 
      key="revenue"
      title={t('admin.dashboard.totalRevenue', 'Total Revenue')} 
      value={`$${(revenueStats.totalRevenue || 0).toLocaleString()}`} 
      icon={<FaDollarSign />}
      variant="warning"
      subtitle={`${revenueStats.revenueGrowth >= 0 ? '+' : ''}${(revenueStats.revenueGrowth || 0).toFixed(1)}% ${t('admin.dashboard.growth', 'growth')}`}
    />,
    <StatsCard 
      key="system"
      title={t('admin.dashboard.systemHealth', 'System Health')} 
      value={systemHealth.serverStatus === 'healthy' ? t('admin.dashboard.healthy', 'Healthy') : t('admin.dashboard.issues', 'Issues')} 
      icon={<FaServer />}
      variant={systemHealth.serverStatus === 'healthy' ? 'success' : 'danger'}
      subtitle={`${systemHealth.recentErrors || 0} ${t('admin.dashboard.errors', 'errors')}, ${systemHealth.securityAlerts || 0} ${t('admin.dashboard.alerts', 'alerts')}`}
    />
  ];

  const tabs = [
    { 
      id: 'overview', 
      label: 'Overview', 
      icon: <FaHome />,
      content: (
        <Dashboard 
          widgets={dashboardWidgets} 
          layout="grid"
        />
      )
    },
    { 
      id: 'users', 
      label: 'Users', 
      icon: <FaUsers />,
      content: <UserManagement />
    },
    { 
      id: 'courses', 
      label: 'Courses', 
      icon: <FaBook />,
      content: <PlatformAnalytics />
    },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: <FaCog />,
      content: <SystemConfiguration />
    }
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
  

  const availableFilters = [
    {
      id: 'dateRange',
      label: 'Date Range',
      type: 'dateRange',
      options: ['Last 7 days', 'Last 30 days', 'Last 3 months', 'Last year']
    },
    {
      id: 'userType',
      label: 'User Type',
      type: 'select',
      options: ['All', 'Students', 'Instructors', 'Admins']
    },
    {
      id: 'subscriptionTier',
      label: 'Subscription Tier',
      type: 'select',
      options: ['All', 'Basic', 'Professional', 'Enterprise']
    }
  ];
  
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
        variant="underline"
        size="md"
        alignment="start"
      />
    </div>
  );
};

export default AdminDashboard;

