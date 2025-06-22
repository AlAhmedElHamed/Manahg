import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  FaUsers,
  FaStore,
  FaChartLine,
  FaFlag,
  FaCog,
  FaDollarSign,
  FaExclamationTriangle,
  FaCheckCircle,
  FaFileAlt,
  FaDownload,
  FaSpinner,
  FaSync
} from 'react-icons/fa';
import UserManagement from './UserManagement';
import ContentModeration from './ContentModeration';
import { getDashboardStats, getSystemHealth, getRecentActivity } from '../../../services/adminService';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVendors: 0,
    totalListings: 0,
    pendingReports: 0,
    monthlyRevenue: 0,
    activeUsers: 0
  });
  const [systemHealth, setSystemHealth] = useState({
    status: 'unknown',
    uptime: 0,
    memory: { used: 0, total: 0 },
    cpu: { usage: 0 },
    database: { status: 'unknown', connections: 0 },
    services: []
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all dashboard data in parallel
      const [statsData, healthData, activityData] = await Promise.all([
        getDashboardStats(),
        getSystemHealth(),
        getRecentActivity({ limit: 10 })
      ]);
      
      // Map API response to component state
      setStats({
        totalUsers: statsData.users?.total || 0,
        totalVendors: statsData.tenants?.total || 0,
        totalListings: statsData.courses?.total || 0,
        pendingReports: statsData.system?.pendingReports || 0,
        monthlyRevenue: statsData.revenue?.monthly || 0,
        activeUsers: statsData.users?.active || 0
      });
      
      setSystemHealth(healthData);
      setRecentActivity(activityData);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
      
      // Fallback to mock data if API fails
      const mockStats = {
        totalUsers: 15420,
        totalVendors: 342,
        totalListings: 1876,
        pendingReports: 23,
        monthlyRevenue: 45780,
        activeUsers: 8934
      };

      const mockActivity = [
        {
          id: 1,
          type: 'user_registration',
          message: 'New user registered: john.doe@example.com',
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          severity: 'info'
        },
        {
          id: 2,
          type: 'vendor_application',
          message: 'New vendor application from TechCorp',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
          severity: 'warning'
        },
        {
          id: 3,
          type: 'report',
          message: 'Content report filed for listing #1234',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
          severity: 'error'
        },
        {
          id: 4,
          type: 'payment',
          message: 'Payment processed: $299.99',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
          severity: 'success'
        },
        {
          id: 5,
          type: 'listing_approved',
          message: 'Listing "Advanced React Course" approved',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
          severity: 'success'
        }
      ];

      setStats(mockStats);
      setRecentActivity(mockActivity);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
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

  const getActivityIcon = (type) => {
    switch (type) {
      case 'user_registration':
        return <FaUsers />;
      case 'vendor_application':
        return <FaStore />;
      case 'report':
        return <FaFlag />;
      case 'payment':
        return <FaDollarSign />;
      case 'listing_approved':
        return <FaCheckCircle />;
      default:
        return <FaFileAlt />;
    }
  };

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'error':
        return 'text-danger';
      case 'warning':
        return 'text-warning';
      case 'success':
        return 'text-success';
      default:
        return 'text-info';
    }
  };

  const getSystemHealthStatus = () => {
    if (systemHealth.status === 'healthy') {
      return { icon: <FaCheckCircle className="text-success" />, text: 'All Systems Operational' };
    } else if (systemHealth.status === 'warning') {
      return { icon: <FaExclamationTriangle className="text-warning" />, text: 'Some Issues Detected' };
    } else {
      return { icon: <FaExclamationTriangle className="text-danger" />, text: 'System Issues' };
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
          <FaSpinner className="fa-spin fa-2x text-primary" />
          <span className="ms-2">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="text-muted">Welcome back, {user?.name || 'Admin'}</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-primary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? <FaSpinner className="fa-spin" /> : <FaSync />}
            {refreshing ? ' Refreshing...' : ' Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-warning alert-dismissible fade show" role="alert">
          <FaExclamationTriangle className="me-2" />
          {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError(null)}
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* Navigation Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <FaChartLine className="me-2" />
            Overview
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <FaUsers className="me-2" />
            User Management
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'content' ? 'active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <FaFlag className="me-2" />
            Content Moderation
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <FaCog className="me-2" />
            Settings
          </button>
        </li>
      </ul>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="overview-tab">
          {/* Stats Cards */}
          <div className="row mb-4">
            <div className="col-md-3 mb-3">
              <div className="card stats-card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-subtitle mb-2 text-muted">Total Users</h6>
                      <h3 className="card-title mb-0">{formatNumber(stats.totalUsers)}</h3>
                    </div>
                    <FaUsers className="stats-icon text-primary" />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card stats-card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-subtitle mb-2 text-muted">Active Vendors</h6>
                      <h3 className="card-title mb-0">{formatNumber(stats.totalVendors)}</h3>
                    </div>
                    <FaStore className="stats-icon text-success" />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card stats-card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-subtitle mb-2 text-muted">Total Listings</h6>
                      <h3 className="card-title mb-0">{formatNumber(stats.totalListings)}</h3>
                    </div>
                    <FaFileAlt className="stats-icon text-info" />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card stats-card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-subtitle mb-2 text-muted">Monthly Revenue</h6>
                      <h3 className="card-title mb-0">{formatCurrency(stats.monthlyRevenue)}</h3>
                    </div>
                    <FaDollarSign className="stats-icon text-warning" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* System Health and Recent Activity */}
          <div className="row">
            <div className="col-md-6 mb-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <FaCog className="me-2" />
                    System Health
                  </h5>
                </div>
                <div className="card-body">
                  <div className="d-flex align-items-center mb-3">
                    {getSystemHealthStatus().icon}
                    <span className="ms-2">{getSystemHealthStatus().text}</span>
                  </div>
                  
                  <div className="system-metrics">
                    <div className="metric-item mb-2">
                      <small className="text-muted">Uptime</small>
                      <div className="fw-bold">{Math.floor(systemHealth.uptime / 3600)} hours</div>
                    </div>
                    <div className="metric-item mb-2">
                      <small className="text-muted">CPU Usage</small>
                      <div className="fw-bold">{systemHealth.cpu?.usage || 0}%</div>
                    </div>
                    <div className="metric-item mb-2">
                      <small className="text-muted">Memory Usage</small>
                      <div className="fw-bold">
                        {Math.round((systemHealth.memory?.used || 0) / 1024 / 1024)} MB / 
                        {Math.round((systemHealth.memory?.total || 0) / 1024 / 1024)} MB
                      </div>
                    </div>
                    <div className="metric-item">
                      <small className="text-muted">Database</small>
                      <div className="fw-bold">
                        {systemHealth.database?.status || 'Unknown'} 
                        ({systemHealth.database?.connections || 0} connections)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="col-md-6 mb-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <FaChartLine className="me-2" />
                    Recent Activity
                  </h5>
                </div>
                <div className="card-body">
                  <div className="activity-list">
                    {recentActivity.length > 0 ? (
                      recentActivity.map((activity) => (
                        <div key={activity.id} className="activity-item d-flex align-items-start mb-3">
                          <div className={`activity-icon me-3 ${getSeverityClass(activity.severity)}`}>
                            {getActivityIcon(activity.type)}
                          </div>
                          <div className="activity-content flex-grow-1">
                            <div className="activity-message">{activity.message}</div>
                            <small className="text-muted">
                              {new Date(activity.timestamp).toLocaleString()}
                            </small>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-muted py-3">
                        No recent activity
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && <UserManagement />}
      {activeTab === 'content' && <ContentModeration />}
      {activeTab === 'settings' && (
        <div className="settings-tab">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">System Settings</h5>
            </div>
            <div className="card-body">
              <p>System settings management will be implemented here.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;