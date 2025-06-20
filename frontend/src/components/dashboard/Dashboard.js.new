import React, { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FaUsers, FaStore, FaCartPlus, FaShoppingCart, FaMoneyBillWave, FaTag, FaBook, FaChartLine, FaDollarSign } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import DashboardService from '../../services/dashboard.service';
import { Alert, Spinner, Button } from 'react-bootstrap';
import './Dashboard.css';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courses, setCourses] = useState([]);
  const [landingPages, setLandingPages] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [stats, setStats] = useState({});
  
  const { t } = useTranslation('dashboard');
  const { direction: _direction, language: _language } = useLanguage();
  const { currentUser } = useAuth();
  
  // Initialize all state variables that were previously conditionally created
  const [analyticsData, setAnalyticsData] = useState({
    visitors: { value: 0, percentChange: 0, data: [] },
    leads: { value: 0, percentChange: 0, data: [] },
    sales: { value: '$0.00', percentChange: 0, data: [] },
    conversionRate: { value: '0.00%', percentChange: 0, data: [] },
    aov: { value: '$0.00', percentChange: 0, data: [] },
    epc: { value: '$0.00', percentChange: 0, data: [] }
  });
  const [conversionData, setConversionData] = useState([]);
  const [topFunnels, setTopFunnels] = useState([]);
  const [upsellsData, setUpsellsData] = useState([]);
  
  // Determine if redirection is needed based on user role
  const getRoleRedirectPath = () => {
    if (!currentUser || !currentUser.role) return null;
    
    // Define role-specific redirect paths
    const roleMap = {
      'student': '/student-dashboard',
      'instructor': '/instructor-dashboard',
      'affiliate': '/affiliate-dashboard',
      'admin': '/admin-dashboard'
    };
    
    return roleMap[currentUser.role] || null;
  };
  
  const redirectPath = getRoleRedirectPath();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch dashboard overview data
      const overviewData = await DashboardService.getDashboardOverview();
      
      // Fetch courses data
      const coursesData = await DashboardService.getDashboardCourses({ limit: 6 });
      setCourses(coursesData);
      
      // Fetch landing pages data
      const landingPagesData = await DashboardService.getDashboardLandingPages({ limit: 3 });
      setLandingPages(landingPagesData);
      
      // Fetch funnels data
      const funnelsData = await DashboardService.getDashboardFunnels({ limit: 4 });
      setFunnels(funnelsData);
      
      // Set stats from overview data
      setStats({
        totalStudents: overviewData.totalStudents,
        totalRevenue: overviewData.totalRevenue,
        totalCourses: overviewData.totalCourses,
        conversionRate: overviewData.conversionRate
      });
      
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      setLoading(false);
    }
  }, []);
  
  // Handle role-based redirection directly with window.location
  useEffect(() => {
    if (redirectPath && window.location.pathname === '/dashboard') {
      console.log(`Directly redirecting to role-specific dashboard: ${redirectPath}`);
      // Use window.location for a hard redirect that will actually change the URL
      window.location.href = redirectPath;
    }
  }, [redirectPath]);

  // Fetch analytics data
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const analyticsData = await DashboardService.getDashboardAnalytics({ days: 14 });
        
        setAnalyticsData({
          visitors: {
            value: analyticsData.visitors.total,
            percentChange: analyticsData.visitors.percentChange,
            data: analyticsData.visitors.dailyData
          },
          leads: {
            value: analyticsData.leads.total,
            percentChange: analyticsData.leads.percentChange,
            data: analyticsData.leads.dailyData
          },
          sales: {
            value: `$${analyticsData.sales.total.toFixed(2)}`,
            percentChange: analyticsData.sales.percentChange,
            data: analyticsData.sales.dailyData
          },
          conversionRate: {
            value: `${analyticsData.conversionRate.value.toFixed(2)}%`,
            percentChange: analyticsData.conversionRate.percentChange,
            data: analyticsData.conversionRate.dailyData
          },
          aov: {
            value: `$${analyticsData.aov.value.toFixed(2)}`,
            percentChange: analyticsData.aov.percentChange,
            data: analyticsData.aov.dailyData
          },
          epc: {
            value: `$${analyticsData.epc.value.toFixed(2)}`,
            percentChange: analyticsData.epc.percentChange,
            data: analyticsData.epc.dailyData
          }
        });
        
        // Set conversion data
        setConversionData(analyticsData.conversionSteps);
        
        // Fetch top funnels
        const topFunnelsData = await DashboardService.getTopFunnels({ limit: 5 });
        setTopFunnels(topFunnelsData);
        
        // Fetch upsells data
        const upsellsData = await DashboardService.getUpsellsData();
        setUpsellsData(upsellsData);
        
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      }
    };
    
    fetchAnalyticsData();
  }, []);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  // Handle redirection if needed
  if (redirectPath) {
    return <Navigate to={redirectPath} replace />;
  }
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="danger" className="m-3">
        {error}
        <Button variant="outline-danger" className="ms-3" onClick={fetchData}>
          {t('common.retry')}
        </Button>
      </Alert>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>{t('dashboard.overview')}</h1>
        </div>
        <div className="dashboard-actions">
          <Link to="/courses/create" className="create-button">
            <FaBook className="me-2" />
            {t('dashboard.createCourse')}
          </Link>
          <Link to="/landing-pages/create" className="create-button">
            <FaStore className="me-2" />
            {t('dashboard.createLandingPage')}
          </Link>
        </div>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-content">
            <h3>{t('dashboard.totalStudents')}</h3>
            <p className="stat-value">{stats.totalStudents || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaDollarSign />
          </div>
          <div className="stat-content">
            <h3>{t('dashboard.totalRevenue')}</h3>
            <p className="stat-value">${stats.totalRevenue?.toFixed(2) || '0.00'}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaBook />
          </div>
          <div className="stat-content">
            <h3>{t('dashboard.totalCourses')}</h3>
            <p className="stat-value">{stats.totalCourses || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3>{t('dashboard.conversionRate')}</h3>
            <p className="stat-value">{stats.conversionRate?.toFixed(2) || '0.00'}%</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.yourCourses')}</h2>
            <Link to="/courses" className="view-all-link">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="dashboard-cards">
            {courses.length > 0 ? (
              courses.map((course, index) => (
                <div className="dashboard-card" key={index}>
                  <div className="dashboard-card-header">
                    <h3>{course.title}</h3>
                    <span className={`status-badge ${course.status === 'published' ? 'published' : 'draft'}`}>
                      {t(`dashboard.${course.status}`)}
                    </span>
                  </div>
                  <div className="dashboard-card-content">
                    <p>{course.description}</p>
                    <div className="dashboard-card-stats">
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.students')}</span>
                        <span className="stat-value">{course.students}</span>
                      </div>
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.revenue')}</span>
                        <span className="stat-value">${course.revenue.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="dashboard-card-actions">
                    <Link to={`/courses/${course.id}/edit`} className="card-action-button">
                      {t('dashboard.edit')}
                    </Link>
                    <Link to={`/courses/${course.id}`} className="card-action-button">
                      {t('dashboard.view')}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>{t('dashboard.noCourses')}</p>
                <Link to="/courses/create" className="create-button">
                  {t('dashboard.createFirstCourse')}
                </Link>
              </div>
            )}
          </div>
        </div>
        
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.landingPages')}</h2>
            <Link to="/landing-pages" className="view-all-link">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="dashboard-cards">
            {landingPages.length > 0 ? (
              landingPages.map((page, index) => (
                <div className="dashboard-card" key={index}>
                  <div className="dashboard-card-header">
                    <h3>{page.title}</h3>
                    <span className={`status-badge ${page.status === 'published' ? 'published' : 'draft'}`}>
                      {t(`dashboard.${page.status}`)}
                    </span>
                  </div>
                  <div className="dashboard-card-content">
                    <p>{page.description}</p>
                    <div className="dashboard-card-stats">
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.visitors')}</span>
                        <span className="stat-value">{page.visitors}</span>
                      </div>
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.conversionRate')}</span>
                        <span className="stat-value">{page.conversionRate}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="dashboard-card-actions">
                    <Link to={`/landing-pages/${page.id}/edit`} className="card-action-button">
                      {t('dashboard.edit')}
                    </Link>
                    <Link to={`/landing-pages/${page.id}`} className="card-action-button">
                      {t('dashboard.view')}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>{t('dashboard.noLandingPages')}</p>
                <Link to="/landing-pages/create" className="create-button">
                  {t('dashboard.createFirstLandingPage')}
                </Link>
              </div>
            )}
          </div>
        </div>
        
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.funnels')}</h2>
            <Link to="/funnels" className="view-all-link">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="dashboard-cards">
            {funnels.length > 0 ? (
              funnels.map((funnel, index) => (
                <div className="dashboard-card" key={index}>
                  <div className="dashboard-card-header">
                    <h3>{funnel.name}</h3>
                    <span className={`status-badge ${funnel.active ? 'published' : 'draft'}`}>
                      {funnel.active ? t('dashboard.active') : t('dashboard.inactive')}
                    </span>
                  </div>
                  <div className="dashboard-card-content">
                    <p>{funnel.description}</p>
                    <div className="dashboard-card-stats">
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.visitors')}</span>
                        <span className="stat-value">{funnel.visitors}</span>
                      </div>
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.conversionRate')}</span>
                        <span className="stat-value">{funnel.conversionRate}%</span>
                      </div>
                      <div className="card-stat">
                        <span className="stat-label">{t('dashboard.revenue')}</span>
                        <span className="stat-value">${funnel.revenue.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="dashboard-card-actions">
                    <Link to={`/funnels/${funnel.id}/edit`} className="card-action-button">
                      {t('dashboard.edit')}
                    </Link>
                    <Link to={`/funnels/${funnel.id}`} className="card-action-button">
                      {t('dashboard.view')}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>{t('dashboard.noFunnels')}</p>
                <Link to="/funnels/create" className="create-button">
                  {t('dashboard.createFirstFunnel')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
