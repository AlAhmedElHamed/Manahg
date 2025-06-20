import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  FaUsers, 
  FaBook, 
  FaChartLine, 
  FaMoneyBillWave,
  FaCog,
  FaShieldAlt,
  FaServer,
  FaExclamationTriangle,
  FaCheckCircle,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getDashboardStats, getSystemStatus, getRecentActivity } from '../../services/adminService';
import './AdminDashboard.css';

const AdminDashboardHome = () => {
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();
  const { currentUser } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    users: {
      total: 0,
      active: 0,
      new: 0,
      growth: 0
    },
    revenue: {
      total: 0,
      monthly: 0,
      growth: 0,
      arpu: 0
    },
    courses: {
      total: 0,
      published: 0,
      pending: 0,
      growth: 0
    },
    system: {
      status: 'healthy',
      uptime: 99.9,
      errors: 0
    }
  });
  const [systemStatus, setSystemStatus] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  
  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch dashboard statistics
      const statsData = await getDashboardStats();
      setDashboardStats(statsData);
      
      // Fetch system status (if available)
      try {
        const statusData = await getSystemStatus();
        setSystemStatus(statusData);
      } catch (statusError) {
        console.warn('System status not available:', statusError);
      }
      
      // Fetch recent activity (if available)
      try {
        const activityData = await getRecentActivity();
        setRecentActivity(activityData);
      } catch (activityError) {
        console.warn('Recent activity not available:', activityError);
      }
      
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);
  
  if (loading) {
    return (
      <div className="dashboard-container loading-state">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('common:loading')}</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dashboard-container error-state">
        <div className="error-message">
          <FaExclamationTriangle className="error-icon" />
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="retry-btn">
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="dashboard-container admin-dashboard-home" dir={direction}>
      {/* Dashboard Header */}
      <div className="dashboard-header admin-dashboard-header">
        <div className="header-content">
          <div className="dashboard-role-indicator admin-role">
            <FaShieldAlt className="role-icon" />
            Admin Dashboard
          </div>
          <h1 className="dashboard-title">{t('dashboard.adminDashboard')}</h1>
          <p className="dashboard-subtitle">
            {t('dashboard.welcomeAdmin', { name: currentUser?.name || 'Administrator' })}
          </p>
        </div>
        
        {/* System Status Indicator */}
        <div className="system-status">
          <div className={`status-indicator ${dashboardStats.system.status}`}>
            {dashboardStats.system.status === 'healthy' ? (
              <FaCheckCircle className="status-icon healthy" />
            ) : (
              <FaExclamationTriangle className="status-icon warning" />
            )}
            <span className="status-text">
              {t(`dashboard.systemStatus.${dashboardStats.system.status}`)}
            </span>
          </div>
          <div className="uptime-info">
            <span className="uptime-label">{t('dashboard.uptime')}:</span>
            <span className="uptime-value">{dashboardStats.system.uptime}%</span>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="dashboard-stats-grid">
        <div className="stat-card users-card">
          <div className="stat-icon users-icon">
            <FaUsers />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">{t('dashboard.totalUsers')}</h3>
            <p className="stat-value">{dashboardStats.users.total.toLocaleString()}</p>
            <div className="stat-details">
              <span className="stat-detail">
                {t('dashboard.activeUsers')}: {dashboardStats.users.active.toLocaleString()}
              </span>
              <span className={`stat-change ${dashboardStats.users.growth >= 0 ? 'positive' : 'negative'}`}>
                {dashboardStats.users.growth >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                {Math.abs(dashboardStats.users.growth)}%
              </span>
            </div>
          </div>
        </div>
        
        <div className="stat-card revenue-card">
          <div className="stat-icon revenue-icon">
            <FaMoneyBillWave />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">{t('dashboard.totalRevenue')}</h3>
            <p className="stat-value">${dashboardStats.revenue.total.toLocaleString()}</p>
            <div className="stat-details">
              <span className="stat-detail">
                {t('dashboard.monthlyRevenue')}: ${dashboardStats.revenue.monthly.toLocaleString()}
              </span>
              <span className={`stat-change ${dashboardStats.revenue.growth >= 0 ? 'positive' : 'negative'}`}>
                {dashboardStats.revenue.growth >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                {Math.abs(dashboardStats.revenue.growth)}%
              </span>
            </div>
          </div>
        </div>
        
        <div className="stat-card courses-card">
          <div className="stat-icon courses-icon">
            <FaBook />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">{t('dashboard.totalCourses')}</h3>
            <p className="stat-value">{dashboardStats.courses.total.toLocaleString()}</p>
            <div className="stat-details">
              <span className="stat-detail">
                {t('dashboard.publishedCourses')}: {dashboardStats.courses.published}
              </span>
              <span className={`stat-change ${dashboardStats.courses.growth >= 0 ? 'positive' : 'negative'}`}>
                {dashboardStats.courses.growth >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                {Math.abs(dashboardStats.courses.growth)}%
              </span>
            </div>
          </div>
        </div>
        
        <div className="stat-card analytics-card">
          <div className="stat-icon analytics-icon">
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3 className="stat-title">{t('dashboard.systemPerformance')}</h3>
            <p className="stat-value">{dashboardStats.system.uptime}%</p>
            <div className="stat-details">
              <span className="stat-detail">
                {t('dashboard.errors')}: {dashboardStats.system.errors}
              </span>
              <span className="stat-change positive">
                <FaCheckCircle />
                {t('dashboard.operational')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="dashboard-grid admin-grid">
        <div className="dashboard-card users-management">
          <div className="card-header">
            <h2 className="card-title">
              <FaUsers className="card-icon" />
              {t('dashboard.userManagement')}
            </h2>
          </div>
          <div className="card-content">
            <div className="user-stats">
              <div className="user-stat-item">
                <span className="stat-label">{t('dashboard.activeUsers')}</span>
                <span className="stat-number">{dashboardStats.users.active.toLocaleString()}</span>
              </div>
              <div className="user-stat-item">
                <span className="stat-label">{t('dashboard.newUsers')}</span>
                <span className="stat-number">{dashboardStats.users.new.toLocaleString()}</span>
              </div>
            </div>
            <div className="card-actions">
              <Link to="/admin/users" className="dashboard-action-btn primary">
                {t('dashboard.manageUsers')}
              </Link>
              <Link to="/admin/roles" className="dashboard-action-btn secondary">
                {t('dashboard.manageRoles')}
              </Link>
            </div>
          </div>
        </div>

        <div className="dashboard-card course-management">
          <div className="card-header">
            <h2 className="card-title">
              <FaBook className="card-icon" />
              {t('dashboard.courseManagement')}
            </h2>
          </div>
          <div className="card-content">
            <div className="course-stats">
              <div className="course-stat-item">
                <span className="stat-label">{t('dashboard.publishedCourses')}</span>
                <span className="stat-number">{dashboardStats.courses.published}</span>
              </div>
              <div className="course-stat-item">
                <span className="stat-label">{t('dashboard.pendingReview')}</span>
                <span className="stat-number">{dashboardStats.courses.pending}</span>
              </div>
            </div>
            <div className="card-actions">
              <Link to="/admin/courses" className="dashboard-action-btn primary">
                {t('dashboard.manageCourses')}
              </Link>
              <Link to="/admin/content" className="dashboard-action-btn secondary">
                {t('dashboard.contentReview')}
              </Link>
            </div>
          </div>
        </div>

        <div className="dashboard-card analytics-overview">
          <div className="card-header">
            <h2 className="card-title">
              <FaChartLine className="card-icon" />
              {t('dashboard.analytics')}
            </h2>
          </div>
          <div className="card-content">
            <div className="analytics-stats">
              <div className="analytics-stat-item">
                <span className="stat-label">{t('dashboard.arpu')}</span>
                <span className="stat-number">${dashboardStats.revenue.arpu}</span>
              </div>
              <div className="analytics-stat-item">
                <span className="stat-label">{t('dashboard.revenueGrowth')}</span>
                <span className="stat-number">{dashboardStats.revenue.growth}%</span>
              </div>
            </div>
            <div className="card-actions">
              <Link to="/admin/analytics" className="dashboard-action-btn primary">
                {t('dashboard.viewAnalytics')}
              </Link>
              <Link to="/admin/reports" className="dashboard-action-btn secondary">
                {t('dashboard.generateReports')}
              </Link>
            </div>
          </div>
        </div>

        <div className="dashboard-card system-management">
          <div className="card-header">
            <h2 className="card-title">
              <FaServer className="card-icon" />
              {t('dashboard.systemManagement')}
            </h2>
          </div>
          <div className="card-content">
            <div className="system-stats">
              <div className="system-stat-item">
                <span className="stat-label">{t('dashboard.systemHealth')}</span>
                <span className={`stat-status ${dashboardStats.system.status}`}>
                  {t(`dashboard.systemStatus.${dashboardStats.system.status}`)}
                </span>
              </div>
              <div className="system-stat-item">
                <span className="stat-label">{t('dashboard.uptime')}</span>
                <span className="stat-number">{dashboardStats.system.uptime}%</span>
              </div>
            </div>
            <div className="card-actions">
              <Link to="/admin/settings" className="dashboard-action-btn primary">
                <FaCog className="btn-icon" />
                {t('dashboard.systemSettings')}
              </Link>
              <Link to="/admin/monitoring" className="dashboard-action-btn secondary">
                {t('dashboard.monitoring')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      {recentActivity.length > 0 && (
        <div className="dashboard-section recent-activity">
          <div className="section-header">
            <h2 className="section-title">{t('dashboard.recentActivity')}</h2>
            <Link to="/admin/activity" className="view-all-link">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="activity-list">
            {recentActivity.slice(0, 5).map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  <FaUsers />
                </div>
                <div className="activity-content">
                  <p className="activity-description">{activity.description}</p>
                  <span className="activity-time">{activity.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardHome;