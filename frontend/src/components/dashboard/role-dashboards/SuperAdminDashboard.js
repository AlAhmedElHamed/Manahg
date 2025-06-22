import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import analyticsService from '../../../services/analyticsService';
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

const SuperAdminDashboard = () => {
  const { t } = useTranslation(['dashboard', 'courses', 'saas', 'common']);

  // Sample SaaS platform stats
  const [saasStats, setSaasStats] = useState({
    totalTenants: 42,
    activePlans: 38,
    monthlyRevenue: 28500,
    storageUsed: 78,
    systemUptime: 99.98,
    apiRequests: 1250000,
    pendingSupport: 5,
    securityAlerts: 2
  });
  
  // Sample tenant distribution data
  const [tenantDistribution, setTenantDistribution] = useState({
    enterprise: 8,
    professional: 24,
    basic: 10
  });
  
  // Sample system health metrics
  const [systemHealth, setSystemHealth] = useState({
    databaseLatency: 12, // ms
    apiResponseTime: 85, // ms
    cpuUsage: 42, // percent
    memoryUsage: 65, // percent
    diskIoWait: 3, // percent
    activeConnections: 128
  });
  
  // Fetch SaaS platform data
  useEffect(() => {
    const fetchPlatformData = async () => {
      try {
        console.log('Fetching SaaS platform metrics...');
        
        // Fetch analytics data from the service
        const analyticsData = await analyticsService.getPlatformAnalytics();
        
        // Update SaaS stats with real data
        if (analyticsData.platformStats) {
          setSaasStats(prevStats => ({
            ...prevStats,
            totalTenants: analyticsData.platformStats.totalTenants || prevStats.totalTenants,
            activePlans: analyticsData.platformStats.activePlans || prevStats.activePlans,
            monthlyRevenue: analyticsData.revenueStats?.monthlyRevenue || prevStats.monthlyRevenue,
            apiRequests: analyticsData.platformStats.apiRequests || prevStats.apiRequests,
            pendingSupport: analyticsData.platformStats.pendingSupport || prevStats.pendingSupport,
            securityAlerts: analyticsData.platformStats.securityAlerts || prevStats.securityAlerts,
            systemUptime: analyticsData.systemHealth?.uptime || prevStats.systemUptime
          }));
        }
        
        // Update tenant distribution with real data
        if (analyticsData.tenantStats) {
          setTenantDistribution(prevDist => ({
            ...prevDist,
            enterprise: analyticsData.tenantStats.enterprise || prevDist.enterprise,
            professional: analyticsData.tenantStats.professional || prevDist.professional,
            basic: analyticsData.tenantStats.basic || prevDist.basic
          }));
        }
        
        // Update system health with real data
        if (analyticsData.systemHealth) {
          setSystemHealth(prevHealth => ({
            ...prevHealth,
            databaseLatency: analyticsData.systemHealth.databaseLatency || prevHealth.databaseLatency,
            apiResponseTime: analyticsData.systemHealth.apiResponseTime || prevHealth.apiResponseTime,
            cpuUsage: analyticsData.systemHealth.cpuUsage || prevHealth.cpuUsage,
            memoryUsage: analyticsData.systemHealth.memoryUsage || prevHealth.memoryUsage,
            activeConnections: analyticsData.systemHealth.activeConnections || prevHealth.activeConnections
          }));
        }
        
        console.log('SaaS platform metrics loaded successfully');
      } catch (error) {
        console.error('Error fetching SaaS platform metrics:', error);
        // Keep using mock data as fallback
      }
    };
    
    fetchPlatformData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(fetchPlatformData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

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
              <p className="stat-value">{saasStats.totalTenants}</p>
              <p className="stat-trend positive">+3 this month</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon uptime" style={{backgroundColor: '#059669'}}>
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3>System Uptime</h3>
              <p className="stat-value">{saasStats.systemUptime}%</p>
              <p className="stat-trend">Last 30 days</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue" style={{backgroundColor: '#0284c7'}}>
              <FaCreditCard />
            </div>
            <div className="stat-content">
              <h3>{t('saas:monthlyRevenue')}</h3>
              <p className="stat-value">EGP{saasStats.monthlyRevenue.toLocaleString()}</p>
              <p className="stat-trend positive">+12% YoY</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon alerts" style={{backgroundColor: '#dc2626'}}>
              <FaExclamationTriangle />
            </div>
            <div className="stat-content">
              <h3>Security Alerts</h3>
              <p className="stat-value">{saasStats.securityAlerts}</p>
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
                    <span className="metric-value">{systemHealth.databaseLatency} ms</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${Math.min(systemHealth.databaseLatency/50*100, 100)}%`, backgroundColor: systemHealth.databaseLatency > 30 ? '#dc2626' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">API Response Time</span>
                    <span className="metric-value">{systemHealth.apiResponseTime} ms</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${Math.min(systemHealth.apiResponseTime/200*100, 100)}%`, backgroundColor: systemHealth.apiResponseTime > 150 ? '#dc2626' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">CPU Usage</span>
                    <span className="metric-value">{systemHealth.cpuUsage}%</span>
                    <div className="progress-bar">
                      <div className="progress" style={{width: `${systemHealth.cpuUsage}%`, backgroundColor: systemHealth.cpuUsage > 80 ? '#dc2626' : systemHealth.cpuUsage > 60 ? '#f59e0b' : '#059669'}}></div>
                    </div>
                  </div>
                </div>
                <div className="system-health-card">
                  <div className="health-metric">
                    <span className="metric-label">Memory Usage</span>
                    <span className="metric-value">{systemHealth.memoryUsage}%</span>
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
                    <div className="plan-count">{tenantDistribution.enterprise}</div>
                  </div>
                  <div className="plan-bar">
                    <div className="plan-label">Professional</div>
                    <div className="plan-count-bar" style={{width: `${tenantDistribution.professional/42*100}%`, backgroundColor: '#0284c7'}}></div>
                    <div className="plan-count">{tenantDistribution.professional}</div>
                  </div>
                  <div className="plan-bar">
                    <div className="plan-label">Basic</div>
                    <div className="plan-count-bar" style={{width: `${tenantDistribution.basic/42*100}%`, backgroundColor: '#059669'}}></div>
                    <div className="plan-count">{tenantDistribution.basic}</div>
                  </div>
                </div>
              </div>
              
              <div className="analytics-card api-usage">
                <h3>{t('saas:revenueByPlan')}</h3>
                <div className="api-chart">
                  <div className="api-stats">
                    <div className="api-stat">
                      <span className="stat-value">{saasStats.apiRequests.toLocaleString()}</span>
                      <span className="stat-label">Total Requests</span>
                    </div>
                    <div className="api-stat">
                      <span className="stat-value">42.8K</span>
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
                    <p>{saasStats.pendingSupport} pending issues</p>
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

