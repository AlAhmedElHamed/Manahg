import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaUsers, 
  FaServer, 
  FaCreditCard, 
  FaBuilding, 
  FaCog, 
  FaShieldAlt,
  FaGlobe,
  FaDatabase,
  FaNetworkWired,
  FaCloudUploadAlt,
  FaChartLine,
  FaExclamationTriangle,
  FaCheckCircle,
  FaLock,
  FaTachometerAlt
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { DashboardLoadingState, DashboardErrorState, formatNumber, formatPercentage, formatCurrency } from '../../dashboards/saas/utils/uiUtils';
import { useDataFetching, createTenantService, createSubscriptionService, createSystemService } from '../../dashboards/saas/utils/apiUtils';

const SuperAdminDashboard = () => {
  const { t } = useTranslation(['dashboard', 'courses', 'saas', 'common']);

  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('30d');
  
  // Initialize our services
  const tenantService = createTenantService();
  const subscriptionService = createSubscriptionService();
  const systemService = createSystemService();
  
  // Fetch dashboard data using our standardized data fetching hook
  const fetchDashboardData = async () => {
    // For now, return mock data since the backend endpoints don't exist yet
    console.log('Loading dashboard data with mock data (backend endpoints not implemented yet)');
    
    // Mock data to prevent API errors
    const tenantData = { 
      totalTenants: 12, 
      pendingSupportTickets: 3,
      tenantsByPlan: { enterprise: 4, professional: 5, basic: 3 }
    };
    
    const subscriptionData = { 
      activeSubscriptions: 12, 
      monthlyRevenue: 15000 
    };
    
    const systemData = { 
      storageUsedPercentage: 65, 
      uptime: 99.8, 
      apiRequests: 125000, 
      securityAlerts: 2,
      databaseLatency: 45,
      apiResponseTime: 120,
      cpuUsage: 35,
      memoryUsage: 68
    };

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      saasStats: {
        totalTenants: tenantData.totalTenants || 0,
        activePlans: subscriptionData.activeSubscriptions || 0,
        monthlyRevenue: subscriptionData.monthlyRevenue || 0,
        storageUsed: systemData.storageUsedPercentage || 0,
        systemUptime: systemData.uptime || 0,
        apiRequests: systemData.apiRequests || 0,
        pendingSupport: tenantData.pendingSupportTickets || 0,
        securityAlerts: systemData.securityAlerts || 0
      },
      tenantDistribution: tenantData.tenantsByPlan || {
        enterprise: 0,
        professional: 0,
        basic: 0
      },
      systemHealth: {
        databaseLatency: systemData.databaseLatency || 0,
        apiResponseTime: systemData.apiResponseTime || 0,
        cpuUsage: systemData.cpuUsage || 0,
        memoryUsage: systemData.memoryUsage || 0
      }
    };
  };
  
  const { data: dashboardData, loading, error, refetch: refreshDashboard } = useDataFetching(
    fetchDashboardData,
    [timeRange],
    true
  );
  
  // Use the fetched data or fallback to empty objects if not loaded yet
  const saasStats = dashboardData?.saasStats || {
    totalTenants: 0,
    activePlans: 0,
    monthlyRevenue: 0,
    storageUsed: 0,
    systemUptime: 0,
    apiRequests: 0,
    pendingSupport: 0,
    securityAlerts: 0
  };
  
  const tenantDistribution = dashboardData?.tenantDistribution || {
    enterprise: 0,
    professional: 0,
    basic: 0
  };
  
  const systemHealth = dashboardData?.systemHealth || {
    databaseLatency: 0,
    apiResponseTime: 0,
    cpuUsage: 0,
    memoryUsage: 0,
    diskIoWait: 0,
    activeConnections: 0
  };
  
  // Time range selector handler
  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
  };
  
  // Handle loading and error states
  if (loading) {
    return <DashboardLoadingState message={t('saas:dashboard.loading')} />;
  }
  
  if (error) {
    return <DashboardErrorState message={t('saas:dashboard.error')} onRetry={refreshDashboard} />;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header superadmin-dashboard-header">
        <div>
          <div className="dashboard-role-indicator superadmin-role">{t('saas:platformManagement')}</div>
          <h1>{t('saas:saasAdminDashboard')}</h1>
          <p className="dashboard-subtitle">{t('saas:welcomeSuperAdmin')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon tenants" style={{backgroundColor: '#7e22ce'}}>
              <FaBuilding />
            </div>
            <div className="stat-content">
              <h3>{t('saas:totalTenants')}</h3>
              <p className="stat-value">{formatNumber(saasStats.totalTenants)}</p>
              <p className="stat-trend positive">+3 this month</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon uptime" style={{backgroundColor: '#059669'}}>
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3>System Uptime</h3>
              <p className="stat-value">{formatPercentage(saasStats.systemUptime)}</p>
              <p className="stat-trend">Last 30 days</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue" style={{backgroundColor: '#0284c7'}}>
              <FaCreditCard />
            </div>
            <div className="stat-content">
              <h3>{t('saas:monthlyRevenue')}</h3>
              <p className="stat-value">{formatCurrency(saasStats.monthlyRevenue, 'EGP')}</p>
              <p className="stat-trend positive">+12% YoY</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon alerts" style={{backgroundColor: '#dc2626'}}>
              <FaExclamationTriangle />
            </div>
            <div className="stat-content">
              <h3>Security Alerts</h3>
              <p className="stat-value">{formatNumber(saasStats.securityAlerts)}</p>
              <p className="stat-trend">Requires attention</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-row">
          {/* Platform Management Column */}
          <div className="dashboard-column">
            <div className="dashboard-section">
              <div className="dashboard-section-header">
                <h2 className="dashboard-section-title">{t('saas:platformManagement')}</h2>
              </div>
              <div className="quick-actions-grid">
                <Link to="/saas/tenants" className="quick-action-card">
                  <div className="quick-action-icon" style={{backgroundColor: '#7e22ce'}}>
                    <FaBuilding />
                  </div>
                  <div className="quick-action-content">
                    <h3>{t('saas:tenantManagement')}</h3>
                    <p>{t('saas:tenantManagementDesc')}</p>
                  </div>
                </Link>
                <Link to="/saas/subscriptions" className="quick-action-card">
                  <div className="quick-action-icon" style={{backgroundColor: '#0284c7'}}>
                    <FaCreditCard />
                  </div>
                  <div className="quick-action-content">
                    <h3>{t('saas:subscriptionPlans')}</h3>
                    <p>{t('saas:subscriptionPlansDesc')}</p>
                  </div>
                </Link>
                <Link to="/saas/access" className="quick-action-card">
                  <div className="quick-action-icon" style={{backgroundColor: '#b91c1c'}}>
                    <FaLock />
                  </div>
                  <div className="quick-action-content">
                    <h3>{t('saas:accessManagement')}</h3>
                    <p>{t('saas:accessManagementDesc')}</p>
                  </div>
                </Link>
                <Link to="/saas/settings" className="quick-action-card">
                  <div className="quick-action-icon" style={{backgroundColor: '#0f766e'}}>
                    <FaCog />
                  </div>
                  <div className="quick-action-content">
                    <h3>{t('saas:systemSettings')}</h3>
                    <p>{t('saas:systemSettingsDesc')}</p>
                  </div>
                </Link>
              </div>
            </div>
            
            <div className="dashboard-section">
              <div className="dashboard-section-header">
                <h2 className="dashboard-section-title">Infrastructure Monitoring</h2>
                <Link to="/saas/monitoring" className="view-all-link">View Details</Link>
              </div>
              <div className="system-health-grid">
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">Database Latency</span>
                    <span className="metric-value">{formatNumber(systemHealth.databaseLatency)} ms</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${Math.min(systemHealth.databaseLatency/50*100, 100)}%`, backgroundColor: systemHealth.databaseLatency > 30 ? '#dc2626' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">API Response Time</span>
                    <span className="metric-value">{formatNumber(systemHealth.apiResponseTime)} ms</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${Math.min(systemHealth.apiResponseTime/200*100, 100)}%`, backgroundColor: systemHealth.apiResponseTime > 150 ? '#dc2626' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">CPU Usage</span>
                    <span className="metric-value">{formatPercentage(systemHealth.cpuUsage)}</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${systemHealth.cpuUsage}%`, backgroundColor: systemHealth.cpuUsage > 80 ? '#dc2626' : systemHealth.cpuUsage > 60 ? '#f59e0b' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">Memory Usage</span>
                    <span className="metric-value">{formatPercentage(systemHealth.memoryUsage)}</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${systemHealth.memoryUsage}%`, backgroundColor: systemHealth.memoryUsage > 80 ? '#dc2626' : systemHealth.memoryUsage > 60 ? '#f59e0b' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Analytics Column */}
          <div className="dashboard-column">
            <div className="dashboard-section">
              <div className="dashboard-section-header">
                <h2 className="dashboard-section-title">{t('saas:platformAnalytics')}</h2>
                <Link to="/saas/analytics" className="view-all-link">Full Report</Link>
              </div>
              
              <div className="analytics-card tenant-distribution">
                <h3>{t('saas:tenantGrowth')}</h3>
                <div className="tenant-distribution-chart">
                  <div className="plan-bar">
                    <div className="plan-label">Enterprise</div>
                    <div className="plan-count-bar" style={{width: `${tenantDistribution.enterprise/42*100}%`, backgroundColor: '#7e22ce'}}></div>
                    <div className="plan-count">{formatNumber(tenantDistribution.enterprise)}</div>
                  </div>
                  <div className="plan-bar">
                    <div className="plan-label">Professional</div>
                    <div className="plan-count-bar" style={{width: `${tenantDistribution.professional/42*100}%`, backgroundColor: '#0284c7'}}></div>
                    <div className="plan-count">{formatNumber(tenantDistribution.professional)}</div>
                  </div>
                  <div className="plan-bar">
                    <div className="plan-label">Basic</div>
                    <div className="plan-count-bar" style={{width: `${tenantDistribution.basic/42*100}%`, backgroundColor: '#059669'}}></div>
                    <div className="plan-count">{formatNumber(tenantDistribution.basic)}</div>
                  </div>
                </div>
              </div>
              
              <div className="analytics-card api-usage">
                <h3>{t('saas:revenueByPlan')}</h3>
                <div className="api-chart">
                  <div className="api-stats">
                    <div className="api-stat">
                      <span className="stat-value">{formatNumber(saasStats.apiRequests)}</span>
                      <span className="stat-label">Total Requests</span>
                    </div>
                    <div className="api-stat">
                      <span className="stat-value">{formatNumber(42800)}</span>
                      <span className="stat-label">Daily Average</span>
                    </div>
                    <div className="api-stat">
                      <span className="stat-value">99.99%</span>
                      <span className="stat-label">Success Rate</span>
                    </div>
                  </div>
                  <div className="api-graph">
                    <div className="graph-placeholder">
                      <div className="line-chart"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="dashboard-section">
              <div className="dashboard-section-header">
                <h2 className="dashboard-section-title">Platform Operations</h2>
              </div>
              <div className="operations-grid">
                <Link to="/saas/backups" className="operations-card">
                  <div className="operations-icon">
                    <FaDatabase />
                  </div>
                  <div className="operations-content">
                    <h3>Database Backups</h3>
                    <p>Last backup: 2 hours ago</p>
                  </div>
                </Link>
                <Link to="/saas/deployments" className="operations-card">
                  <div className="operations-icon">
                    <FaCloudUploadAlt />
                  </div>
                  <div className="operations-content">
                    <h3>Deployment Pipeline</h3>
                    <p>Last deploy: v2.4.1 (12 hours ago)</p>
                  </div>
                </Link>
                <Link to="/saas/integrations" className="operations-card">
                  <div className="operations-icon">
                    <FaNetworkWired />
                  </div>
                  <div className="operations-content">
                    <h3>API Integrations</h3>
                    <p>12 active connections</p>
                  </div>
                </Link>
                <Link to="/saas/support" className="operations-card">
                  <div className="operations-icon">
                    <FaUsers />
                  </div>
                  <div className="operations-content">
                    <h3>Support Tickets</h3>
                    <p>{formatNumber(saasStats.pendingSupport)} pending issues</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;

