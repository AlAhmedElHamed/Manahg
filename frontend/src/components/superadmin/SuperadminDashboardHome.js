import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaUsers,
  FaBuilding,
  FaCreditCard,
  FaServer,
  FaChartLine,
  FaExclamationTriangle,
  FaCheckCircle,
  FaCog,
  FaGlobe,
  FaDatabase,
  FaShieldAlt,
  FaCloudUploadAlt,
  FaNetworkWired,
  FaArrowUp,
  FaArrowDown,
  FaEye,
  FaEdit,
  FaTrash,
  FaPlus
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminDashboardHome = () => {
  const { t } = useTranslation();
  const [dashboardData, setDashboardData] = useState({
    overview: {
      totalTenants: 0,
      activeTenants: 0,
      totalRevenue: 0,
      monthlyGrowth: 0,
      systemHealth: 'healthy',
      activeUsers: 0,
      storageUsed: 0,
      bandwidthUsed: 0
    },
    recentActivity: [],
    systemAlerts: [],
    tenantMetrics: [],
    revenueData: []
  });
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [systemStatus, setSystemStatus] = useState({
    database: 'healthy',
    api: 'healthy',
    storage: 'healthy',
    cdn: 'healthy'
  });

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [selectedTimeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setDashboardData({
        overview: {
          totalTenants: 156,
          activeTenants: 142,
          totalRevenue: 89750.50,
          monthlyGrowth: 12.5,
          systemHealth: 'healthy',
          activeUsers: 8945,
          storageUsed: 2.4, // TB
          bandwidthUsed: 1.8 // TB
        },
        recentActivity: [
          {
            id: 1,
            type: 'tenant_created',
            message: 'New tenant "TechEdu Academy" created',
            timestamp: new Date(Date.now() - 1000 * 60 * 15),
            severity: 'info'
          },
          {
            id: 2,
            type: 'subscription_upgraded',
            message: 'EduCorp upgraded to Enterprise plan',
            timestamp: new Date(Date.now() - 1000 * 60 * 45),
            severity: 'success'
          },
          {
            id: 3,
            type: 'system_alert',
            message: 'High CPU usage detected on server cluster 3',
            timestamp: new Date(Date.now() - 1000 * 60 * 120),
            severity: 'warning'
          },
          {
            id: 4,
            type: 'payment_received',
            message: 'Payment of $2,499 received from GlobalLearn',
            timestamp: new Date(Date.now() - 1000 * 60 * 180),
            severity: 'success'
          }
        ],
        systemAlerts: [
          {
            id: 1,
            type: 'warning',
            message: 'Storage usage approaching 80% capacity',
            timestamp: new Date(Date.now() - 1000 * 60 * 30),
            action: 'Scale storage'
          },
          {
            id: 2,
            type: 'info',
            message: 'Scheduled maintenance in 2 days',
            timestamp: new Date(Date.now() - 1000 * 60 * 60),
            action: 'View details'
          }
        ],
        tenantMetrics: [
          { name: 'TechEdu Academy', users: 1250, revenue: 12500, growth: 15.2, status: 'active' },
          { name: 'EduCorp', users: 2100, revenue: 25000, growth: 8.7, status: 'active' },
          { name: 'GlobalLearn', users: 890, revenue: 8900, growth: -2.1, status: 'active' },
          { name: 'SkillBuilder', users: 1560, revenue: 18720, growth: 22.3, status: 'active' },
          { name: 'LearnHub', users: 750, revenue: 7500, growth: 5.8, status: 'suspended' }
        ],
        revenueData: [
          { month: 'Jan', revenue: 75000, tenants: 120 },
          { month: 'Feb', revenue: 78500, tenants: 125 },
          { month: 'Mar', revenue: 82000, tenants: 132 },
          { month: 'Apr', revenue: 85500, tenants: 138 },
          { month: 'May', revenue: 87200, tenants: 145 },
          { month: 'Jun', revenue: 89750, tenants: 156 }
        ]
      });
      
      setSystemStatus({
        database: 'healthy',
        api: 'healthy',
        storage: 'warning',
        cdn: 'healthy'
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <FaCheckCircle className="text-green-500" />;
      case 'warning':
        return <FaExclamationTriangle className="text-yellow-500" />;
      case 'error':
        return <FaExclamationTriangle className="text-red-500" />;
      default:
        return <FaCheckCircle className="text-gray-500" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'success':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatBytes = (bytes) => {
    return `${bytes.toFixed(1)} TB`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-dashboard-home">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            <FaShieldAlt className="title-icon" />
            {t('superadmin.dashboard.title', 'Superadmin Dashboard')}
          </h1>
          <div className="header-actions">
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="time-range-selector"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button className="refresh-btn" onClick={fetchDashboardData}>
              <FaCog className="mr-2" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* System Status Bar */}
      <div className="system-status-bar">
        <div className="status-item">
          {getStatusIcon(systemStatus.database)}
          <span>Database</span>
        </div>
        <div className="status-item">
          {getStatusIcon(systemStatus.api)}
          <span>API</span>
        </div>
        <div className="status-item">
          {getStatusIcon(systemStatus.storage)}
          <span>Storage</span>
        </div>
        <div className="status-item">
          {getStatusIcon(systemStatus.cdn)}
          <span>CDN</span>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="overview-grid">
        <div className="overview-card">
          <div className="card-header">
            <FaBuilding className="card-icon text-blue-600" />
            <div className="card-title">Total Tenants</div>
          </div>
          <div className="card-value">{formatNumber(dashboardData.overview.totalTenants)}</div>
          <div className="card-subtitle">
            {dashboardData.overview.activeTenants} active
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <FaUsers className="card-icon text-green-600" />
            <div className="card-title">Active Users</div>
          </div>
          <div className="card-value">{formatNumber(dashboardData.overview.activeUsers)}</div>
          <div className="card-subtitle">
            Across all tenants
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <FaCreditCard className="card-icon text-purple-600" />
            <div className="card-title">Monthly Revenue</div>
          </div>
          <div className="card-value">{formatCurrency(dashboardData.overview.totalRevenue)}</div>
          <div className="card-subtitle flex items-center">
            {dashboardData.overview.monthlyGrowth > 0 ? (
              <FaArrowUp className="text-green-500 mr-1" />
            ) : (
              <FaArrowDown className="text-red-500 mr-1" />
            )}
            {Math.abs(dashboardData.overview.monthlyGrowth)}% from last month
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <FaServer className="card-icon text-orange-600" />
            <div className="card-title">System Health</div>
          </div>
          <div className="card-value flex items-center">
            {getStatusIcon(dashboardData.overview.systemHealth)}
            <span className="ml-2 capitalize">{dashboardData.overview.systemHealth}</span>
          </div>
          <div className="card-subtitle">
            All systems operational
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Recent Activity */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Recent Activity</h3>
            <button className="view-all-btn">
              <FaEye className="mr-1" />
              View All
            </button>
          </div>
          <div className="activity-list">
            {dashboardData.recentActivity.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className={`activity-indicator ${getSeverityColor(activity.severity)}`}></div>
                <div className="activity-content">
                  <div className="activity-message">{activity.message}</div>
                  <div className="activity-time">
                    {activity.timestamp.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Alerts */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">System Alerts</h3>
            <span className="alert-count">{dashboardData.systemAlerts.length}</span>
          </div>
          <div className="alerts-list">
            {dashboardData.systemAlerts.map((alert) => (
              <div key={alert.id} className="alert-item">
                <div className="alert-content">
                  <div className="alert-message">{alert.message}</div>
                  <div className="alert-time">
                    {alert.timestamp.toLocaleString()}
                  </div>
                </div>
                <button className="alert-action-btn">
                  {alert.action}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Resource Usage */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Resource Usage</h3>
          </div>
          <div className="resource-metrics">
            <div className="resource-item">
              <div className="resource-header">
                <FaDatabase className="resource-icon" />
                <span>Storage</span>
                <span className="resource-value">{formatBytes(dashboardData.overview.storageUsed)}</span>
              </div>
              <div className="resource-bar">
                <div 
                  className="resource-fill storage" 
                  style={{ width: `${(dashboardData.overview.storageUsed / 3) * 100}%` }}
                ></div>
              </div>
            </div>
            
            <div className="resource-item">
              <div className="resource-header">
                <FaNetworkWired className="resource-icon" />
                <span>Bandwidth</span>
                <span className="resource-value">{formatBytes(dashboardData.overview.bandwidthUsed)}</span>
              </div>
              <div className="resource-bar">
                <div 
                  className="resource-fill bandwidth" 
                  style={{ width: `${(dashboardData.overview.bandwidthUsed / 2.5) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Tenants */}
        <div className="dashboard-card full-width">
          <div className="card-header">
            <h3 className="card-title">Top Performing Tenants</h3>
            <button className="manage-btn">
              <FaCog className="mr-1" />
              Manage All
            </button>
          </div>
          <div className="tenants-table">
            <div className="table-header">
              <div className="table-cell">Tenant Name</div>
              <div className="table-cell">Users</div>
              <div className="table-cell">Revenue</div>
              <div className="table-cell">Growth</div>
              <div className="table-cell">Status</div>
              <div className="table-cell">Actions</div>
            </div>
            {dashboardData.tenantMetrics.map((tenant, index) => (
              <div key={index} className="table-row">
                <div className="table-cell font-medium">{tenant.name}</div>
                <div className="table-cell">{formatNumber(tenant.users)}</div>
                <div className="table-cell">{formatCurrency(tenant.revenue)}</div>
                <div className="table-cell">
                  <span className={`growth-indicator ${
                    tenant.growth > 0 ? 'positive' : 'negative'
                  }`}>
                    {tenant.growth > 0 ? '+' : ''}{tenant.growth}%
                  </span>
                </div>
                <div className="table-cell">
                  <span className={`status-badge ${tenant.status}`}>
                    {tenant.status}
                  </span>
                </div>
                <div className="table-cell">
                  <div className="action-buttons">
                    <button className="action-btn view">
                      <FaEye />
                    </button>
                    <button className="action-btn edit">
                      <FaEdit />
                    </button>
                    <button className="action-btn delete">
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="quick-action-btn primary">
          <FaPlus className="mr-2" />
          Add New Tenant
        </button>
        <button className="quick-action-btn secondary">
          <FaChartLine className="mr-2" />
          View Analytics
        </button>
        <button className="quick-action-btn secondary">
          <FaCog className="mr-2" />
          System Settings
        </button>
        <button className="quick-action-btn secondary">
          <FaCloudUploadAlt className="mr-2" />
          Backup System
        </button>
      </div>
    </div>
  );
};

export default SuperadminDashboardHome;