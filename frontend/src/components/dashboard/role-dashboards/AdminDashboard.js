import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaUsers, FaBook, FaChartLine, FaMoneyBillWave } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { t } = useTranslation();

  // Sample admin stats
  const adminStats = {
    totalUsers: 1250,
    totalCourses: 68,
    totalRevenue: 125000,
    conversionRate: 8.5
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header admin-dashboard-header">
        <div>
          <div className="dashboard-role-indicator admin-role">Admin Dashboard</div>
          <h1 style={{color: '#4f46e5'}}>{t('dashboard.adminDashboard')}</h1>
          <p className="dashboard-subtitle">{t('dashboard.welcomeAdmin')}</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon users">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalUsers')}</h3>
              <p className="stat-value">{adminStats.totalUsers}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon courses">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalCourses')}</h3>
              <p className="stat-value">{adminStats.totalCourses}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalRevenue')}</h3>
              <p className="stat-value">EGP{adminStats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon conversion">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.conversionRate')}</h3>
              <p className="stat-value">{adminStats.conversionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.quickActions')}</h2>
          </div>
          <div className="quick-actions-grid">
            <Link to="/admin/users" className="quick-action-card">
              <div className="quick-action-icon">
                <FaUsers />
              </div>
              <div className="quick-action-content">
                <h3>{t('dashboard.manageUsers')}</h3>
                <p>{t('dashboard.manageUsersDesc')}</p>
              </div>
            </Link>
            <Link to="/admin/course-reviews" className="quick-action-card">
              <div className="quick-action-icon">
                <FaBook />
              </div>
              <div className="quick-action-content">
                <h3>{t('dashboard.reviewCourses')}</h3>
                <p>{t('dashboard.reviewCoursesDesc')}</p>
              </div>
            </Link>
            <Link to="/admin/access-analytics" className="quick-action-card">
              <div className="quick-action-icon">
                <FaChartLine />
              </div>
              <div className="quick-action-content">
                <h3>{t('dashboard.analytics')}</h3>
                <p>{t('dashboard.analyticsDesc')}</p>
              </div>
            </Link>
            <Link to="/admin/commission-config" className="quick-action-card">
              <div className="quick-action-icon">
                <FaMoneyBillWave />
              </div>
              <div className="quick-action-content">
                <h3>{t('dashboard.commissionSettings')}</h3>
                <p>{t('dashboard.commissionSettingsDesc')}</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
