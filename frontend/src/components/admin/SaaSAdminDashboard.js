import React, {useState, useEffect, useCallback} from 'react';
import { useLocation } from 'react-router-dom';
import { 
  FaUsers, 
  FaDollarSign, 
  FaBuilding, 
  FaChartLine,
  FaCreditCard,
  FaServer,
  FaDatabase,
  FaArrowUp, 
  FaArrowDown,
  FaCog,
  FaFileInvoiceDollar,
  FaExclamationTriangle,
} from 'react-icons/fa';
import { Row, Col, Card } from 'react-bootstrap';
import { getDashboardStats, getSystemStatus, getRecentActivity, generateChartData } from '../../services/adminService';
import analyticsService from '../../services/analyticsService';

// Import the CSS styles
import './SaaSAdminDashboard.css';
import '../dashboard/Dashboard.css';
import '../dashboard/AnalyticsCard.css';

// Import components for tabs
import SubscriptionPlans from './SubscriptionPlans';
import UserRoles from './UserRoles';
import BillingAnalytics from './BillingAnalytics';
import AccessManagement from './AccessManagement';
import SaaSAdminLayout from '../layout/SaaSAdminLayout';

// Components that might be used elsewhere are exported
// If they're not used elsewhere, they can be commented out later
export const AnalyticsCard = ({ title, value, percentChange, data, color, icon }) => {
  const Icon = icon;
  return (
    <div className="analytics-card">
      <div className="analytics-card-header">
        <h5 className="analytics-card-title">{title}</h5>
        <div className={`icon-container ${color}`}>
          <Icon />
        </div>
      </div>
      <div className="analytics-card-value">{value}</div>
      <div className="analytics-card-change">
        {percentChange > 0 ? (
          <span className="positive"><FaArrowUp /> {percentChange}%</span>
        ) : (
          <span className="negative"><FaArrowDown /> {Math.abs(percentChange)}%</span>
        )}
          <span className="period">vs. last month</span>
      </div>
    </div>
  );
};

export const StatusCard = ({ title, status, icon, color }) => {
  const Icon = icon;
  return (
    <div className="status-card">
      <div className={`status-icon ${color}`}>
        <Icon />
      </div>
      <div className="status-content">
        <h5 className="status-title">{title}</h5>
        <div className={`status-indicator ${status.toLowerCase()}`}>
          {status}
        </div>
      </div>
    </div>
  );
};

export const ActivityItem = ({ title, time, description, icon, color }) => {
  const Icon = icon;
  return (
    <div className="activity-item">
      <div className={`activity-icon ${color}`}>
        <Icon />
      </div>
      <div className="activity-content">
        <div className="activity-title">{title}</div>
        <div className="activity-time">{time}</div>
        <div className="activity-description">{description}</div>
      </div>
    </div>
  );
};

const SaaSAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    users: { total: 0, active: 0, new: 0, growth: 0 },
    revenue: { total: 0, monthly: 0, growth: 0, arpu: 0 },
    tenants: { total: 0, active: 0, new: 0 },
    conversions: { rate: 0, trials: 0, upgrades: 0 }
  });
  const [systemStatus, setSystemStatus] = useState({
    status: 'Unknown',
    services: [],
    uptime: 0,
    load: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  // Generate chart data for the cards
  const usersChartData = generateChartData(5000);
  const revenueChartData = generateChartData(25000);
  const tenantsChartData = generateChartData(120);
  const conversionChartData = generateChartData(65);

  // Fetch dashboard data from API
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Use individual try/catch blocks to prevent one API failure from breaking everything
      let dashboardStats = {};
      let analyticsData = {};
      let status = {};
      let activity = [];
      
      try {
        dashboardStats = await getDashboardStats();
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        dashboardStats = {
          users: { total: 0, active: 0, new: 0, growth: 0 },
          revenue: { total: 0, monthly: 0, growth: 0, arpu: 0 },
          tenants: { total: 0, active: 0, new: 0 },
          conversions: { rate: 0, trials: 0, upgrades: 0 }
        };
      }
      
      try {
        analyticsData = await analyticsService.getPlatformAnalytics();
      } catch (error) {
        console.error('Error fetching platform analytics:', error);
        analyticsData = {
          userStats: {},
          revenueStats: {},
          platformStats: {},
          conversionStats: {}
        };
      }
      
      try {
        status = await getSystemStatus();
      } catch (error) {
        console.error('Error fetching system status:', error);
        status = {
          status: 'unknown',
          services: [],
          uptime: 0,
          load: 0
        };
      }
      
      try {
        activity = await getRecentActivity(5);
      } catch (error) {
        console.error('Error fetching recent activity:', error);
        activity = [];
      }
      
      // Merge analytics data with dashboard stats
      const mergedStats = {
        users: {
          ...dashboardStats.users,
          total: analyticsData.userStats?.totalUsers || dashboardStats.users.total,
          active: analyticsData.userStats?.activeUsers || dashboardStats.users.active,
          growth: analyticsData.userStats?.growthRate || dashboardStats.users.growth
        },
        revenue: {
          ...dashboardStats.revenue,
          total: analyticsData.revenueStats?.totalRevenue || dashboardStats.revenue.total,
          monthly: analyticsData.revenueStats?.monthlyRevenue || dashboardStats.revenue.monthly,
          growth: analyticsData.revenueStats?.growthRate || dashboardStats.revenue.growth,
          arpu: analyticsData.revenueStats?.arpu || dashboardStats.revenue.arpu
        },
        tenants: {
          ...dashboardStats.tenants,
          total: analyticsData.platformStats?.totalTenants || dashboardStats.tenants.total,
          active: analyticsData.platformStats?.activeTenants || dashboardStats.tenants.active
        },
        conversions: {
          ...dashboardStats.conversions,
          rate: analyticsData.conversionStats?.conversionRate || dashboardStats.conversions.rate,
          trials: analyticsData.conversionStats?.trials || dashboardStats.conversions.trials,
          upgrades: analyticsData.conversionStats?.upgrades || dashboardStats.conversions.upgrades
        }
      };
      
      setStats(mergedStats);
      setSystemStatus(status);
      setRecentActivity(activity);
      
      setLoading(false);
    } catch (error) {
      console.error('Error in fetchDashboardData:', error);
      setLoading(false);
    }
  }, []);

  // Set active tab based on URL or default to dashboard
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/subscription-plans')) {
      setActiveTab('subscription-plans');
    } else if (path.includes('/user-roles')) {
      setActiveTab('user-roles');
    } else if (path.includes('/billing-analytics')) {
      setActiveTab('billing-analytics');
    } else if (path.includes('/access-management')) {
      setActiveTab('access-management');
    } else {
      setActiveTab('dashboard');
    }
  }, [location]);

  // Fetch data on component mount
  useEffect(() => {
    fetchDashboardData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(fetchDashboardData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Format numbers with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `$${formatNumber(amount.toFixed(2))}`;
  };

  // Render the dashboard content
  const renderDashboardContent = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      );
    }

    return (
      <>
        <Row className="mb-4">
          <Col md={3}>
            <AnalyticsCard 
              title="Total Users"
              value={formatNumber(stats.users.total)}
              percentChange={stats.users.growth}
              data={usersChartData}
              color="blue"
              icon={FaUsers}
            />
          </Col>
          <Col md={3}>
            <AnalyticsCard 
              title="Monthly Revenue"
              value={formatCurrency(stats.revenue.monthly)}
              percentChange={stats.revenue.growth}
              data={revenueChartData}
              color="green"
              icon={FaDollarSign}
            />
          </Col>
          <Col md={3}>
            <AnalyticsCard 
              title="Active Tenants"
              value={formatNumber(stats.tenants.active)}
              percentChange={(stats.tenants.new / stats.tenants.total * 100).toFixed(1)}
              data={tenantsChartData}
              color="purple"
              icon={FaBuilding}
            />
          </Col>
          <Col md={3}>
            <AnalyticsCard 
              title="Conversion Rate"
              value={`${stats.conversions.rate}%`}
              percentChange={(stats.conversions.upgrades / stats.conversions.trials * 100).toFixed(1)}
              data={conversionChartData}
              color="orange"
              icon={FaChartLine}
            />
          </Col>
        </Row>

        <Row className="mb-4">
          <Col md={8}>
            <Card className="mb-4">
              <Card.Header>
                <h5>Revenue Breakdown</h5>
              </Card.Header>
              <Card.Body>
                <div className="revenue-stats">
                  <div className="revenue-stat">
                    <h6>Total Revenue</h6>
                    <div className="value">{formatCurrency(stats.revenue.total)}</div>
                  </div>
                  <div className="revenue-stat">
                    <h6>ARPU</h6>
                    <div className="value">{formatCurrency(stats.revenue.arpu)}</div>
                  </div>
                  <div className="revenue-stat">
                    <h6>Active Subscriptions</h6>
                    <div className="value">{formatNumber(stats.users.active)}</div>
                  </div>
                </div>
                <div className="chart-placeholder">
                  <p>Revenue chart will be displayed here</p>
                </div>
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <h5>User Growth</h5>
              </Card.Header>
              <Card.Body>
                <div className="user-stats">
                  <div className="user-stat">
                    <h6>New Users (30d)</h6>
                    <div className="value">{formatNumber(stats.users.new)}</div>
                  </div>
                  <div className="user-stat">
                    <h6>Active Users</h6>
                    <div className="value">{formatNumber(stats.users.active)}</div>
                  </div>
                  <div className="user-stat">
                    <h6>Growth Rate</h6>
                    <div className="value">{stats.users.growth}%</div>
                  </div>
                </div>
                <div className="chart-placeholder">
                  <p>User growth chart will be displayed here</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4}>
            <Card className="mb-4">
              <Card.Header>
                <h5>System Status</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <div className="system-status">
                  <StatusCard 
                    title="API Services"
                    status={systemStatus.status}
                    icon={FaServer}
                    color="blue"
                  />
                  <StatusCard 
                    title="Database"
                    status={systemStatus.status}
                    icon={FaDatabase}
                    color="green"
                  />
                  <StatusCard 
                    title="Payment Processing"
                    status={systemStatus.status}
                    icon={FaCreditCard}
                    color="purple"
                  />
                </div>
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <h5>Recent Activity</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <div className="recent-activity">
                  {recentActivity.length > 0 ? (
                    recentActivity.map((activity, index) => (
                      <ActivityItem
                        key={index}
                        title={activity.title}
                        time={activity.time}
                        description={activity.description}
                        icon={
                          activity.type === 'billing' ? FaFileInvoiceDollar :
                          activity.type === 'system' ? FaCog :
                          activity.type === 'user' ? FaUsers :
                          FaExclamationTriangle
                        }
                        color={
                          activity.type === 'billing' ? 'green' :
                          activity.type === 'system' ? 'blue' :
                          activity.type === 'user' ? 'purple' :
                          'orange'
                        }
                      />
                    ))
                  ) : (
                    <div className="empty-activity">
                      <p>No recent activity to display</p>
                    </div>
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </>
    );
  };

  // Render the appropriate content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'subscription-plans':
        return <SubscriptionPlans />;
      case 'user-roles':
        return <UserRoles />;
      case 'billing-analytics':
        return <BillingAnalytics />;
      case 'access-management':
        return <AccessManagement />;
      case 'dashboard':
      default:
        return renderDashboardContent();
    }
  };

  return (
    <SaaSAdminLayout activeTab={activeTab}>
      <div className="saas-admin-dashboard">
        {renderContent()}
      </div>
    </SaaSAdminLayout>
  );
};

export default SaaSAdminDashboard;
