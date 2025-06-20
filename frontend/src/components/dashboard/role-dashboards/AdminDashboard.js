import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUsers, FaBook, FaChartLine, FaMoneyBillWave } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalCourses: 0,
    publishedCourses: 0,
    totalRevenue: 0,
    revenueGrowth: 0,
    conversionRate: 0,
    averageRating: 0
  });
  
  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/admin/dashboard/stats');
        setAdminStats(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching admin dashboard stats:', err);
        setError(err.message || 'Failed to load dashboard data');
        setLoading(false);
      }
    };
    
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dashboard-container error-state">
        <div className="error-message">
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  }
  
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
            <div className="stat-icon users-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalUsers')}</h3>
              <p className="stat-value">{adminStats.totalUsers.toLocaleString()}</p>
              <p className="stat-change positive">+{adminStats.userGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon courses-icon">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalCourses')}</h3>
              <p className="stat-value">{adminStats.totalCourses}</p>
              <p className="stat-change positive">+{adminStats.courseGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalRevenue')}</h3>
              <p className="stat-value">${adminStats.totalRevenue.toLocaleString()}</p>
              <p className="stat-change positive">+{adminStats.revenueGrowth}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon conversion-icon">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.conversionRate')}</h3>
              <p className="stat-value">{adminStats.conversionRate}%</p>
              <p className="stat-change positive">+{adminStats.conversionGrowth}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid admin-grid">
        <div className="dashboard-card users-management">
          <h2>{t('dashboard.userManagement')}</h2>
          <div className="card-content">
            <div className="user-stats">
              <div className="user-stat-item">
                <span className="stat-label">{t('dashboard.activeUsers')}</span>
                <span className="stat-number">{adminStats.activeUsers}</span>
              </div>
              <div className="user-stat-item">
                <span className="stat-label">{t('dashboard.newUsers')}</span>
                <span className="stat-number">{adminStats.newUsers}</span>
              </div>
              <div className="user-stat-item">
                <span className="stat-label">{t('dashboard.premiumUsers')}</span>
                <span className="stat-number">{adminStats.premiumUsers}</span>
              </div>
            </div>
            <Link to="/admin/users" className="dashboard-action-btn">
              {t('dashboard.manageUsers')}
            </Link>
          </div>
        </div>

        <div className="dashboard-card course-management">
          <h2>{t('dashboard.courseManagement')}</h2>
          <div className="card-content">
            <div className="course-stats">
              <div className="course-stat-item">
                <span className="stat-label">{t('dashboard.activeCourses')}</span>
                <span className="stat-number">{adminStats.activeCourses}</span>
              </div>
              <div className="course-stat-item">
                <span className="stat-label">{t('dashboard.pendingReview')}</span>
                <span className="stat-number">{adminStats.pendingCourses}</span>
              </div>
              <div className="course-stat-item">
                <span className="stat-label">{t('dashboard.featuredCourses')}</span>
                <span className="stat-number">{adminStats.featuredCourses}</span>
              </div>
            </div>
            <Link to="/admin/courses" className="dashboard-action-btn">
              {t('dashboard.manageCourses')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
