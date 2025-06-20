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
  FaDownload
} from 'react-icons/fa';
import UserManagement from './UserManagement';
import ContentModeration from './ContentModeration';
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
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Simulate API call with mock data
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
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes} minutes ago`;
    } else if (hours < 24) {
      return `${hours} hours ago`;
    } else {
      return `${days} days ago`;
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'error':
        return <FaExclamationTriangle className="severity-error" />;
      case 'warning':
        return <FaExclamationTriangle className="severity-warning" />;
      case 'success':
        return <FaCheckCircle className="severity-success" />;
      default:
        return <FaCheckCircle className="severity-info" />;
    }
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'users':
        setActiveTab('users');
        break;
      case 'vendors':
        navigate('/marketplace/admin/vendors');
        break;
      case 'reports':
        setActiveTab('moderation');
        break;
      case 'settings':
        navigate('/marketplace/admin/settings');
        break;
      default:
        break;
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome back, {user?.name || 'Administrator'}</p>
      </div>

      {/* Dashboard Tabs */}
      <div className="admin-dashboard-tabs mb-4">
        <ul className="nav nav-tabs" role="tablist">
          <li className="nav-item" role="presentation">
            <button 
              className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
              type="button"
              role="tab"
            >
              <FaChartLine className="me-2" />Overview
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button 
              className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
              type="button"
              role="tab"
            >
              <FaUsers className="me-2" />User Management
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button 
              className={`nav-link ${activeTab === 'moderation' ? 'active' : ''}`}
              onClick={() => setActiveTab('moderation')}
              type="button"
              role="tab"
            >
              <FaFlag className="me-2" />Content Moderation
            </button>
          </li>
        </ul>
        
        <div className="tab-content mt-3">
          {activeTab === 'overview' && (
            <div className="tab-pane fade show active">
              <AdminOverview 
                stats={stats}
                recentActivity={recentActivity}
                onQuickAction={handleQuickAction}
                formatCurrency={formatCurrency}
                formatTimeAgo={formatTimeAgo}
                getSeverityIcon={getSeverityIcon}
              />
            </div>
          )}
          
          {activeTab === 'users' && (
            <div className="tab-pane fade show active">
              <UserManagement />
            </div>
          )}
          
          {activeTab === 'moderation' && (
            <div className="tab-pane fade show active">
              <ContentModeration />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Admin Overview Component
const AdminOverview = ({ stats, recentActivity, onQuickAction, formatCurrency, formatTimeAgo, getSeverityIcon }) => {
  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-content">
            <h3>{stats.totalUsers.toLocaleString()}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaStore />
          </div>
          <div className="stat-content">
            <h3>{stats.totalVendors}</h3>
            <p>Active Vendors</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3>{stats.totalListings}</h3>
            <p>Total Listings</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaFlag />
          </div>
          <div className="stat-content">
            <h3>{stats.pendingReports}</h3>
            <p>Pending Reports</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaDollarSign />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(stats.monthlyRevenue)}</h3>
            <p>Monthly Revenue</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-content">
            <h3>{stats.activeUsers}</h3>
            <p>Active Users</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-activity">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {recentActivity.map(activity => (
              <div key={activity.id} className={`activity-item ${activity.severity}`}>
                <div className="activity-icon">
                  {getSeverityIcon(activity.severity)}
                </div>
                <div className="activity-content">
                  <p>{activity.message}</p>
                  <span className="activity-time">{formatTimeAgo(activity.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button className="action-btn primary" onClick={() => onQuickAction('users')}>
              <FaUsers />
              <span>Manage Users</span>
            </button>
            <button className="action-btn secondary" onClick={() => onQuickAction('vendors')}>
              <FaStore />
              <span>Vendor Applications</span>
            </button>
            <button className="action-btn warning" onClick={() => onQuickAction('reports')}>
              <FaFlag />
              <span>Review Reports</span>
            </button>
            <button className="action-btn info" onClick={() => onQuickAction('settings')}>
              <FaCog />
              <span>System Settings</span>
            </button>
            <button className="action-btn success">
              <FaDownload />
              <span>Export Data</span>
            </button>
            <button className="action-btn dark">
              <FaFileAlt />
              <span>Generate Reports</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;