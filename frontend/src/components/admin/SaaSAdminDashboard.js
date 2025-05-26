import React, {useState, useEffect, useCallback} from 'react';
import { useLocation } from 'react-router-dom';
import { getMockData } from '../../mock-data/mockDataIntegration';
import useMockData from '../../hooks/useMockData';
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
import TenantManagement from './TenantManagement';
import SystemSettings from './SystemSettings';

// Components that might be used elsewhere are exported
// If they're not used elsewhere, they can be commented out later
export const AnalyticsCard = ({ title, value, percentChange, data, color, icon }) => {
  const isPositive = percentChange >= 0;
  
  return (
    <div className="analytics-card">
      <div className="analytics-card-header">
        <h3 className="analytics-card-title">{title}</h3>
      </div>
      <div className="analytics-card-value">{value}</div>
      <div className={`analytics-card-change ${isPositive ? 'positive' : 'negative'}`}>
        <span className="analytics-card-change-icon">
          {isPositive ? <FaArrowUp /> : <FaArrowDown />}
        </span>
        <span>{Math.abs(percentChange)}% {isPositive ? 'increase' : 'decrease'}</span>
      </div>
      <div className="analytics-card-chart">
        <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {icon && <span style={{ fontSize: '2rem', color }}>{icon}</span>}
        </div>
      </div>
    </div>
  );
};

export const StatusCard = ({ title, status, icon, color }) => {
  return (
    <div className="status-card">
      <div className="status-card-icon" style={{ backgroundColor: `${color}20` }}>
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="status-card-content">
        <h3 className="status-card-title">{title}</h3>
        <div className={`status-card-badge ${status === 'Operational' ? 'status-operational' : 'status-degraded'}`}>
          {status}
        </div>
      </div>
    </div>
  );
};

export const ActivityItem = ({ title, time, description, icon, color }) => {
  return (
    <div className="activity-item">
      <div className="activity-item-icon" style={{ backgroundColor: color }}>
        {icon}
      </div>
      <div className="activity-item-content">
        <h4 className="activity-item-title">{title}</h4>
        <p className="activity-item-description">{description}</p>
        <span className="activity-item-time">{time}</span>
      </div>
    </div>
  );
};

// Generate chart data helper function
export const generateChartData = (baseValue, days = 14) => {
  const data = [];
  for (let i = 0; i < days; i++) {
    data.push({
      name: i + 1,
      value: Math.floor(Math.random() * baseValue)
    });
  }
  return data;
};

const SaaSAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const location = useLocation();
  
  // Set active tab based on URL path
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/admin/saas/subscriptions')) {
      setActiveTab('subscriptions');
    } else if (path.includes('/admin/saas/roles')) {
      setActiveTab('roles');
    } else if (path.includes('/admin/saas/billing')) {
      setActiveTab('billing');
    } else if (path.includes('/admin/saas/access')) {
      setActiveTab('access');
    } else if (path.includes('/admin/saas/tenants')) {
      setActiveTab('tenants');
    } else if (path.includes('/admin/saas/settings')) {
      setActiveTab('settings');
    } else {
      setActiveTab('overview');
    }
  }, [location.pathname]);

  // Use the mock data hook to control mock data in the dashboard
  const { isEnabled } = useMockData('admin');
  
  // Get analytics data from the mock data system
  const [analyticsData] = useState(() => {
    // If mock data is enabled, use the mock data system
    if (isEnabled) {
      const mockAnalytics = getMockData('analytics', { days: 30 });
      const salesData = mockAnalytics.sales;
      
      return {
        visitors: { 
          value: Number(mockAnalytics.funnels.summary.totalVisitors).toLocaleString(), 
          percentChange: 12,
          data: generateChartData(500)
        },
        leads: { 
          value: Number(mockAnalytics.students.length).toLocaleString(), 
          percentChange: 8,
          data: generateChartData(200)
        },
        revenue: { 
          value: `$${salesData.summary.totalRevenue.toLocaleString()}`, 
          percentChange: 15,
          data: generateChartData(10000)
        },
        churn: { 
          value: '2.4%', 
          percentChange: -0.3,
          data: generateChartData(5)
        }
      };
    }
    
    // Fallback to default values if mock data is disabled
    return {
      visitors: { value: '24,521', percentChange: 12 },
      leads: { value: '1,284', percentChange: 8 },
      revenue: { value: '$128,450', percentChange: 15 },
      churn: { value: '2.4%', percentChange: -0.3 }
    };
  });

  // Handle tab change function
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <SaaSAdminLayout>
      <div className="saas-admin-dashboard">
        {activeTab === 'overview' && (
          <div className="saas-admin-overview">
            <h1>SaaS Admin Dashboard</h1>
            <div className="analytics-cards">
              <Row>
                <Col md={3}>
                  <Card className="dashboard-card">
                    <Card.Body>
                      <div className="stat-icon">
                        <FaUsers />
                      </div>
                      <div className="stat-content">
                        <h3 className="stat-title">Total Users</h3>
                        <div className="stat-value">{analyticsData.visitors.value}</div>
                        <div className={`stat-change ${analyticsData.visitors.percentChange >= 0 ? 'positive' : 'negative'}`}>
                          {analyticsData.visitors.percentChange >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                          <span>{Math.abs(analyticsData.visitors.percentChange)}%</span>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col md={3}>
                  <Card className="dashboard-card">
                    <Card.Body>
                      <div className="stat-icon">
                        <FaBuilding />
                      </div>
                      <div className="stat-content">
                        <h3 className="stat-title">Tenants</h3>
                        <div className="stat-value">{analyticsData.leads.value}</div>
                        <div className={`stat-change ${analyticsData.leads.percentChange >= 0 ? 'positive' : 'negative'}`}>
                          {analyticsData.leads.percentChange >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                          <span>{Math.abs(analyticsData.leads.percentChange)}%</span>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col md={3}>
                  <Card className="dashboard-card">
                    <Card.Body>
                      <div className="stat-icon">
                        <FaDollarSign />
                      </div>
                      <div className="stat-content">
                        <h3 className="stat-title">Revenue</h3>
                        <div className="stat-value">{analyticsData.revenue.value}</div>
                        <div className={`stat-change ${analyticsData.revenue.percentChange >= 0 ? 'positive' : 'negative'}`}>
                          {analyticsData.revenue.percentChange >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                          <span>{Math.abs(analyticsData.revenue.percentChange)}%</span>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col md={3}>
                  <Card className="dashboard-card">
                    <Card.Body>
                      <div className="stat-icon">
                        <FaChartLine />
                      </div>
                      <div className="stat-content">
                        <h3 className="stat-title">Churn Rate</h3>
                        <div className="stat-value">{analyticsData.churn.value}</div>
                        <div className={`stat-change ${analyticsData.churn.percentChange >= 0 ? 'positive' : 'negative'}`}>
                          {analyticsData.churn.percentChange >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                          <span>{Math.abs(analyticsData.churn.percentChange)}%</span>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
            
            <Row className="mt-4">
              <Col md={7}>
                <Card className="dashboard-card">
                  <Card.Body>
                    <h3>System Status</h3>
                    <div className="system-status-grid">
                      <div className="status-item operational">
                        <FaServer className="status-icon" />
                        <div className="status-info">
                          <span className="status-name">API Services</span>
                          <span className="status-badge operational">Operational</span>
                        </div>
                      </div>
                      
                      <div className="status-item operational">
                        <FaDatabase className="status-icon" />
                        <div className="status-info">
                          <span className="status-name">Database</span>
                          <span className="status-badge operational">Operational</span>
                        </div>
                      </div>
                      
                      <div className="status-item operational">
                        <FaFileInvoiceDollar className="status-icon" />
                        <div className="status-info">
                          <span className="status-name">Billing</span>
                          <span className="status-badge operational">Operational</span>
                        </div>
                      </div>
                      
                      <div className="status-item degraded">
                        <FaExclamationTriangle className="status-icon" />
                        <div className="status-info">
                          <span className="status-name">Auth Services</span>
                          <span className="status-badge degraded">Degraded</span>
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              
              <Col md={5}>
                <Card className="dashboard-card">
                  <Card.Body>
                    <h3>Active Users</h3>
                    <div className="active-users-chart">
                      <div className="chart-placeholder">
                        {/* Chart component would go here */}
                        <div className="placeholder-text">Active Users: 783</div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
            
            <Row className="mt-4">
              <Col md={6}>
                <Card className="dashboard-card">
                  <Card.Body>
                    <h3>Recent Activity</h3>
                    <div className="activity-list">
                      <div className="activity-item">
                        <div className="activity-icon bg-primary">
                          <FaUsers />
                        </div>
                        <div className="activity-content">
                          <div className="activity-title">New tenant registered</div>
                          <div className="activity-description">Acme Corporation added a new enterprise plan</div>
                          <div className="activity-time">10 minutes ago</div>
                        </div>
                      </div>
                      
                      <div className="activity-item">
                        <div className="activity-icon bg-warning">
                          <FaCreditCard />
                        </div>
                        <div className="activity-content">
                          <div className="activity-title">Payment processed</div>
                          <div className="activity-description">$12,500 payment received from Tech Solutions Inc.</div>
                          <div className="activity-time">2 hours ago</div>
                        </div>
                      </div>
                      
                      <div className="activity-item">
                        <div className="activity-icon bg-danger">
                          <FaCog />
                        </div>
                        <div className="activity-content">
                          <div className="activity-title">System update scheduled</div>
                          <div className="activity-description">Maintenance window: Tomorrow, 2-4am UTC</div>
                          <div className="activity-time">5 hours ago</div>
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              
              <Col md={6}>
                <Card className="dashboard-card">
                  <Card.Body>
                    <h3>Recent Subscriptions</h3>
                    <div className="subscriptions-list">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Tenant</th>
                            <th>Plan</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Global Inc.</td>
                            <td>Enterprise</td>
                            <td>$4,999</td>
                            <td><span className="status-badge operational">Active</span></td>
                          </tr>
                          <tr>
                            <td>Startup Labs</td>
                            <td>Growth</td>
                            <td>$999</td>
                            <td><span className="status-badge operational">Active</span></td>
                          </tr>
                          <tr>
                            <td>Dev Solutions</td>
                            <td>Basic</td>
                            <td>$299</td>
                            <td><span className="status-badge degraded">Trial</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </div>
        )}
        
        {activeTab === 'subscriptions' && <SubscriptionPlans />}
        {activeTab === 'roles' && <UserRoles />}
        {activeTab === 'billing' && <BillingAnalytics />}
        {activeTab === 'access' && <AccessManagement />}
        {activeTab === 'tenants' && <TenantManagement />}
        {activeTab === 'settings' && <SystemSettings />}
      </div>
    </SaaSAdminLayout>
  );
};

export default SaaSAdminDashboard;
