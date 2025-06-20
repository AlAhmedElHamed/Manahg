import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaUsers,
  FaBuilding,
  FaDollarSign,
  FaServer,
  FaDownload,
  FaCalendarAlt,
  FaFilter,
  FaRefresh,
  FaArrowUp,
  FaArrowDown,
  FaMinus,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaCog,
  FaDatabase,
  FaCloud,
  FaShieldAlt,
  FaGlobe,
  FaMobile,
  FaDesktop,
  FaTablet
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminSystemAnalytics = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [analyticsData, setAnalyticsData] = useState({
    overview: {},
    revenue: {},
    users: {},
    tenants: {},
    system: {},
    performance: {},
    security: {},
    usage: {}
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockData = {
        overview: {
          totalRevenue: 125000,
          revenueGrowth: 12.5,
          totalTenants: 156,
          tenantGrowth: 8.3,
          totalUsers: 45230,
          userGrowth: 15.7,
          systemUptime: 99.97,
          avgResponseTime: 245
        },
        revenue: {
          current: 125000,
          previous: 111111,
          growth: 12.5,
          mrr: 10416,
          arr: 125000,
          churnRate: 3.2,
          ltv: 2850,
          cac: 125,
          monthlyData: [
            { month: 'Jan', revenue: 95000, mrr: 7916 },
            { month: 'Feb', revenue: 98000, mrr: 8166 },
            { month: 'Mar', revenue: 102000, mrr: 8500 },
            { month: 'Apr', revenue: 108000, mrr: 9000 },
            { month: 'May', revenue: 115000, mrr: 9583 },
            { month: 'Jun', revenue: 125000, mrr: 10416 }
          ],
          planDistribution: [
            { plan: 'Standard', revenue: 25000, percentage: 20 },
            { plan: 'Professional', revenue: 50000, percentage: 40 },
            { plan: 'Enterprise', revenue: 50000, percentage: 40 }
          ]
        },
        users: {
          total: 45230,
          active: 38945,
          new: 2156,
          growth: 15.7,
          retention: 87.3,
          engagement: 72.8,
          dailyActive: 12450,
          weeklyActive: 28340,
          monthlyActive: 38945,
          usersByPlan: [
            { plan: 'Standard', users: 15230, percentage: 33.7 },
            { plan: 'Professional', users: 18000, percentage: 39.8 },
            { plan: 'Enterprise', users: 12000, percentage: 26.5 }
          ],
          deviceBreakdown: [
            { device: 'Desktop', users: 25230, percentage: 55.8 },
            { device: 'Mobile', users: 15000, percentage: 33.2 },
            { device: 'Tablet', users: 5000, percentage: 11.0 }
          ]
        },
        tenants: {
          total: 156,
          active: 142,
          trial: 8,
          suspended: 4,
          cancelled: 2,
          growth: 8.3,
          avgUsersPerTenant: 290,
          avgRevenuePerTenant: 801,
          tenantsByRegion: [
            { region: 'North America', count: 78, percentage: 50 },
            { region: 'Europe', count: 47, percentage: 30.1 },
            { region: 'Asia Pacific', count: 23, percentage: 14.7 },
            { region: 'Other', count: 8, percentage: 5.2 }
          ]
        },
        system: {
          uptime: 99.97,
          avgResponseTime: 245,
          errorRate: 0.03,
          throughput: 1250,
          cpuUsage: 45.2,
          memoryUsage: 67.8,
          diskUsage: 34.5,
          networkUsage: 23.1,
          activeConnections: 2340,
          queueSize: 12,
          cacheHitRate: 94.5,
          dbConnections: 45
        },
        performance: {
          pageLoadTime: 1.2,
          apiResponseTime: 245,
          databaseQueryTime: 85,
          cacheResponseTime: 15,
          cdnHitRate: 89.5,
          errorsByType: [
            { type: '4xx Errors', count: 234, percentage: 65.4 },
            { type: '5xx Errors', count: 89, percentage: 24.9 },
            { type: 'Timeouts', count: 35, percentage: 9.7 }
          ],
          slowestEndpoints: [
            { endpoint: '/api/analytics/reports', avgTime: 2340, calls: 1250 },
            { endpoint: '/api/courses/search', avgTime: 1890, calls: 3450 },
            { endpoint: '/api/users/bulk-import', avgTime: 1560, calls: 234 }
          ]
        },
        security: {
          threatLevel: 'Low',
          blockedAttacks: 45,
          suspiciousLogins: 12,
          failedLogins: 234,
          securityScore: 94.5,
          vulnerabilities: {
            critical: 0,
            high: 1,
            medium: 3,
            low: 8
          },
          recentIncidents: [
            { type: 'Brute Force', count: 15, blocked: true },
            { type: 'SQL Injection', count: 8, blocked: true },
            { type: 'XSS Attempt', count: 22, blocked: true }
          ]
        },
        usage: {
          storageUsed: 2.4,
          storageLimit: 10.0,
          bandwidthUsed: 1.8,
          bandwidthLimit: 5.0,
          apiCalls: 1250000,
          apiLimit: 2000000,
          emailsSent: 45230,
          emailLimit: 100000,
          backupSize: 0.8,
          lastBackup: new Date('2024-01-27T02:00:00Z')
        }
      };
      
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (num) => {
    return `${num.toFixed(1)}%`;
  };

  const formatBytes = (bytes) => {
    return `${bytes.toFixed(1)} GB`;
  };

  const getGrowthIcon = (growth) => {
    if (growth > 0) return <FaArrowUp className="text-green-500" />;
    if (growth < 0) return <FaArrowDown className="text-red-500" />;
    return <FaMinus className="text-gray-500" />;
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'good':
      case 'healthy':
      case 'low':
        return <FaCheckCircle className="text-green-500" />;
      case 'warning':
      case 'medium':
        return <FaExclamationTriangle className="text-yellow-500" />;
      case 'critical':
      case 'high':
        return <FaTimesCircle className="text-red-500" />;
      default:
        return <FaCheckCircle className="text-gray-500" />;
    }
  };

  const getDeviceIcon = (device) => {
    switch (device.toLowerCase()) {
      case 'desktop':
        return <FaDesktop />;
      case 'mobile':
        return <FaMobile />;
      case 'tablet':
        return <FaTablet />;
      default:
        return <FaDesktop />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-system-analytics">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaChartLine className="title-icon" />
            {t('superadmin.analytics.title', 'System Analytics')}
          </h1>
          <div className="header-controls">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="date-range-select"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button className="btn btn-secondary" onClick={fetchAnalyticsData}>
              <FaRefresh className="mr-2" />
              Refresh
            </button>
            <button className="btn btn-primary">
              <FaDownload className="mr-2" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="overview-cards">
        <div className="overview-card revenue">
          <div className="card-header">
            <FaDollarSign className="card-icon" />
            <div className="card-title">Total Revenue</div>
          </div>
          <div className="card-content">
            <div className="main-value">{formatCurrency(analyticsData.overview.totalRevenue)}</div>
            <div className="growth-indicator">
              {getGrowthIcon(analyticsData.overview.revenueGrowth)}
              <span className={analyticsData.overview.revenueGrowth > 0 ? 'positive' : 'negative'}>
                {formatPercentage(Math.abs(analyticsData.overview.revenueGrowth))}
              </span>
            </div>
          </div>
        </div>

        <div className="overview-card tenants">
          <div className="card-header">
            <FaBuilding className="card-icon" />
            <div className="card-title">Total Tenants</div>
          </div>
          <div className="card-content">
            <div className="main-value">{formatNumber(analyticsData.overview.totalTenants)}</div>
            <div className="growth-indicator">
              {getGrowthIcon(analyticsData.overview.tenantGrowth)}
              <span className={analyticsData.overview.tenantGrowth > 0 ? 'positive' : 'negative'}>
                {formatPercentage(Math.abs(analyticsData.overview.tenantGrowth))}
              </span>
            </div>
          </div>
        </div>

        <div className="overview-card users">
          <div className="card-header">
            <FaUsers className="card-icon" />
            <div className="card-title">Total Users</div>
          </div>
          <div className="card-content">
            <div className="main-value">{formatNumber(analyticsData.overview.totalUsers)}</div>
            <div className="growth-indicator">
              {getGrowthIcon(analyticsData.overview.userGrowth)}
              <span className={analyticsData.overview.userGrowth > 0 ? 'positive' : 'negative'}>
                {formatPercentage(Math.abs(analyticsData.overview.userGrowth))}
              </span>
            </div>
          </div>
        </div>

        <div className="overview-card uptime">
          <div className="card-header">
            <FaServer className="card-icon" />
            <div className="card-title">System Uptime</div>
          </div>
          <div className="card-content">
            <div className="main-value">{formatPercentage(analyticsData.overview.systemUptime)}</div>
            <div className="sub-value">
              {analyticsData.overview.avgResponseTime}ms avg response
            </div>
          </div>
        </div>
      </div>

      {/* Main Analytics Sections */}
      <div className="analytics-sections">
        {/* Revenue Analytics */}
        <div className="analytics-section revenue-section">
          <div className="section-header">
            <h2 className="section-title">
              <FaDollarSign className="section-icon" />
              Revenue Analytics
            </h2>
          </div>
          <div className="section-content">
            <div className="revenue-metrics">
              <div className="metric-card">
                <div className="metric-label">Monthly Recurring Revenue</div>
                <div className="metric-value">{formatCurrency(analyticsData.revenue.mrr)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Annual Recurring Revenue</div>
                <div className="metric-value">{formatCurrency(analyticsData.revenue.arr)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Churn Rate</div>
                <div className="metric-value">{formatPercentage(analyticsData.revenue.churnRate)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Customer LTV</div>
                <div className="metric-value">{formatCurrency(analyticsData.revenue.ltv)}</div>
              </div>
            </div>
            <div className="plan-distribution">
              <h3>Revenue by Plan</h3>
              <div className="distribution-chart">
                {analyticsData.revenue.planDistribution.map((plan, index) => (
                  <div key={index} className="distribution-item">
                    <div className="plan-info">
                      <span className="plan-name">{plan.plan}</span>
                      <span className="plan-revenue">{formatCurrency(plan.revenue)}</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${plan.percentage}%` }}
                      ></div>
                    </div>
                    <span className="percentage">{formatPercentage(plan.percentage)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* User Analytics */}
        <div className="analytics-section users-section">
          <div className="section-header">
            <h2 className="section-title">
              <FaUsers className="section-icon" />
              User Analytics
            </h2>
          </div>
          <div className="section-content">
            <div className="user-metrics">
              <div className="metric-card">
                <div className="metric-label">Daily Active Users</div>
                <div className="metric-value">{formatNumber(analyticsData.users.dailyActive)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Weekly Active Users</div>
                <div className="metric-value">{formatNumber(analyticsData.users.weeklyActive)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">User Retention</div>
                <div className="metric-value">{formatPercentage(analyticsData.users.retention)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Engagement Rate</div>
                <div className="metric-value">{formatPercentage(analyticsData.users.engagement)}</div>
              </div>
            </div>
            <div className="device-breakdown">
              <h3>Users by Device</h3>
              <div className="device-chart">
                {analyticsData.users.deviceBreakdown.map((device, index) => (
                  <div key={index} className="device-item">
                    <div className="device-info">
                      {getDeviceIcon(device.device)}
                      <span className="device-name">{device.device}</span>
                      <span className="device-count">{formatNumber(device.users)}</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${device.percentage}%` }}
                      ></div>
                    </div>
                    <span className="percentage">{formatPercentage(device.percentage)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* System Performance */}
        <div className="analytics-section system-section">
          <div className="section-header">
            <h2 className="section-title">
              <FaServer className="section-icon" />
              System Performance
            </h2>
          </div>
          <div className="section-content">
            <div className="system-metrics">
              <div className="metric-card">
                <div className="metric-label">CPU Usage</div>
                <div className="metric-value">{formatPercentage(analyticsData.system.cpuUsage)}</div>
                <div className="metric-status">
                  {getStatusIcon(analyticsData.system.cpuUsage > 80 ? 'high' : analyticsData.system.cpuUsage > 60 ? 'medium' : 'low')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Memory Usage</div>
                <div className="metric-value">{formatPercentage(analyticsData.system.memoryUsage)}</div>
                <div className="metric-status">
                  {getStatusIcon(analyticsData.system.memoryUsage > 80 ? 'high' : analyticsData.system.memoryUsage > 60 ? 'medium' : 'low')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Disk Usage</div>
                <div className="metric-value">{formatPercentage(analyticsData.system.diskUsage)}</div>
                <div className="metric-status">
                  {getStatusIcon(analyticsData.system.diskUsage > 80 ? 'high' : analyticsData.system.diskUsage > 60 ? 'medium' : 'low')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Cache Hit Rate</div>
                <div className="metric-value">{formatPercentage(analyticsData.system.cacheHitRate)}</div>
                <div className="metric-status">
                  {getStatusIcon(analyticsData.system.cacheHitRate > 90 ? 'good' : analyticsData.system.cacheHitRate > 80 ? 'medium' : 'critical')}
                </div>
              </div>
            </div>
            <div className="performance-details">
              <div className="detail-item">
                <span className="detail-label">Active Connections</span>
                <span className="detail-value">{formatNumber(analyticsData.system.activeConnections)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Queue Size</span>
                <span className="detail-value">{analyticsData.system.queueSize}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">DB Connections</span>
                <span className="detail-value">{analyticsData.system.dbConnections}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Error Rate</span>
                <span className="detail-value">{formatPercentage(analyticsData.system.errorRate)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Overview */}
        <div className="analytics-section security-section">
          <div className="section-header">
            <h2 className="section-title">
              <FaShieldAlt className="section-icon" />
              Security Overview
            </h2>
          </div>
          <div className="section-content">
            <div className="security-metrics">
              <div className="metric-card">
                <div className="metric-label">Threat Level</div>
                <div className="metric-value">{analyticsData.security.threatLevel}</div>
                <div className="metric-status">
                  {getStatusIcon(analyticsData.security.threatLevel)}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Security Score</div>
                <div className="metric-value">{formatPercentage(analyticsData.security.securityScore)}</div>
                <div className="metric-status">
                  {getStatusIcon(analyticsData.security.securityScore > 90 ? 'good' : analyticsData.security.securityScore > 70 ? 'medium' : 'critical')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Blocked Attacks</div>
                <div className="metric-value">{analyticsData.security.blockedAttacks}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Failed Logins</div>
                <div className="metric-value">{analyticsData.security.failedLogins}</div>
              </div>
            </div>
            <div className="vulnerabilities">
              <h3>Vulnerabilities</h3>
              <div className="vulnerability-list">
                <div className="vulnerability-item critical">
                  <span className="vuln-label">Critical</span>
                  <span className="vuln-count">{analyticsData.security.vulnerabilities.critical}</span>
                </div>
                <div className="vulnerability-item high">
                  <span className="vuln-label">High</span>
                  <span className="vuln-count">{analyticsData.security.vulnerabilities.high}</span>
                </div>
                <div className="vulnerability-item medium">
                  <span className="vuln-label">Medium</span>
                  <span className="vuln-count">{analyticsData.security.vulnerabilities.medium}</span>
                </div>
                <div className="vulnerability-item low">
                  <span className="vuln-label">Low</span>
                  <span className="vuln-count">{analyticsData.security.vulnerabilities.low}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Resource Usage */}
        <div className="analytics-section usage-section">
          <div className="section-header">
            <h2 className="section-title">
              <FaDatabase className="section-icon" />
              Resource Usage
            </h2>
          </div>
          <div className="section-content">
            <div className="usage-metrics">
              <div className="usage-item">
                <div className="usage-header">
                  <span className="usage-label">Storage</span>
                  <span className="usage-value">
                    {formatBytes(analyticsData.usage.storageUsed)} / {formatBytes(analyticsData.usage.storageLimit)}
                  </span>
                </div>
                <div className="usage-bar">
                  <div 
                    className="usage-fill"
                    style={{ width: `${(analyticsData.usage.storageUsed / analyticsData.usage.storageLimit) * 100}%` }}
                  ></div>
                </div>
                <span className="usage-percentage">
                  {formatPercentage((analyticsData.usage.storageUsed / analyticsData.usage.storageLimit) * 100)}
                </span>
              </div>
              
              <div className="usage-item">
                <div className="usage-header">
                  <span className="usage-label">Bandwidth</span>
                  <span className="usage-value">
                    {formatBytes(analyticsData.usage.bandwidthUsed)} / {formatBytes(analyticsData.usage.bandwidthLimit)}
                  </span>
                </div>
                <div className="usage-bar">
                  <div 
                    className="usage-fill"
                    style={{ width: `${(analyticsData.usage.bandwidthUsed / analyticsData.usage.bandwidthLimit) * 100}%` }}
                  ></div>
                </div>
                <span className="usage-percentage">
                  {formatPercentage((analyticsData.usage.bandwidthUsed / analyticsData.usage.bandwidthLimit) * 100)}
                </span>
              </div>
              
              <div className="usage-item">
                <div className="usage-header">
                  <span className="usage-label">API Calls</span>
                  <span className="usage-value">
                    {formatNumber(analyticsData.usage.apiCalls)} / {formatNumber(analyticsData.usage.apiLimit)}
                  </span>
                </div>
                <div className="usage-bar">
                  <div 
                    className="usage-fill"
                    style={{ width: `${(analyticsData.usage.apiCalls / analyticsData.usage.apiLimit) * 100}%` }}
                  ></div>
                </div>
                <span className="usage-percentage">
                  {formatPercentage((analyticsData.usage.apiCalls / analyticsData.usage.apiLimit) * 100)}
                </span>
              </div>
              
              <div className="usage-item">
                <div className="usage-header">
                  <span className="usage-label">Emails Sent</span>
                  <span className="usage-value">
                    {formatNumber(analyticsData.usage.emailsSent)} / {formatNumber(analyticsData.usage.emailLimit)}
                  </span>
                </div>
                <div className="usage-bar">
                  <div 
                    className="usage-fill"
                    style={{ width: `${(analyticsData.usage.emailsSent / analyticsData.usage.emailLimit) * 100}%` }}
                  ></div>
                </div>
                <span className="usage-percentage">
                  {formatPercentage((analyticsData.usage.emailsSent / analyticsData.usage.emailLimit) * 100)}
                </span>
              </div>
            </div>
            
            <div className="backup-info">
              <h3>Backup Status</h3>
              <div className="backup-details">
                <div className="backup-item">
                  <span className="backup-label">Last Backup</span>
                  <span className="backup-value">{analyticsData.usage.lastBackup.toLocaleDateString()}</span>
                </div>
                <div className="backup-item">
                  <span className="backup-label">Backup Size</span>
                  <span className="backup-value">{formatBytes(analyticsData.usage.backupSize)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperadminSystemAnalytics;