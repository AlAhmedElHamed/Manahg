import React, { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
// Using apiService instead of direct axios import
// import apiService from '../../services/api/apiService'; // Unused import
import { getMockData } from '../../mock-data/mockDataIntegration';
import useMockData from '../../hooks/useMockData';
import { FaUsers, FaStore, FaCartPlus, FaShoppingCart, FaMoneyBillWave, FaTag, FaBook, FaChartLine, FaDollarSign } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courses, setCourses] = useState([]);
  const [landingPages, setLandingPages] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [stats, setStats] = useState({});
  
  const { t } = useTranslation();
  const { direction: _direction, language: _language } = useLanguage();
  const { currentUser } = useAuth();
  const { isEnabled } = useMockData('dashboard');
  
  // Initialize all state variables that were previously conditionally created
  const [analyticsData, setAnalyticsData] = useState({});
  const [conversionData, setConversionData] = useState([]);
  const [topFunnels, setTopFunnels] = useState([]);
  const [upsellsData, setUpsellsData] = useState([]);
  
  // Determine if redirection is needed based on user role
  const getRoleRedirectPath = () => {
    if (!currentUser || !currentUser.role) return null;
    
    const roleMap = {
      'admin': '/dashboard/admin',
      'instructor': '/dashboard/instructor',
      'student': '/dashboard/student',
      'affiliate': '/dashboard/affiliate',
      'user': '/dashboard/student', // Default regular users to student dashboard
      'demo': '/dashboard/student'  // Default demo users to student dashboard
    };
    
    return roleMap[currentUser.role] || null;
  };
  
  const redirectPath = getRoleRedirectPath();

  // Generate chart data from analytics
  const generateChartData = (baseValue, variance, days = 14) => {
    const data = [];
    for (let i = 0; i < days; i++) {
      const value = Math.max(0, baseValue + Math.floor(Math.random() * variance * 2) - variance);
      data.push({
        name: i + 1,
        value: value
      });
    }
    return data;
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // In a real implementation, we would fetch the data from the API
      // For now, we'll use sample data
      
      // Check if we should use mock data from our new system
      if (isEnabled) {
        // Use our new mock data system
        // Use mock data and assign to active variables
        const mockCourses = getMockData('courses', { count: 6, includeAdditional: true });
        const mockLandingPages = getMockData('landingPages', { count: 3 });
        const mockFunnels = getMockData('funnels', { count: 4 });
        const mockAnalytics = getMockData('analytics');
        
        setCourses(mockCourses);
        setLandingPages(mockLandingPages);
        setFunnels(mockFunnels);
        
        setStats({
          totalStudents: mockAnalytics.students.length,
          totalRevenue: mockAnalytics.sales.summary.totalRevenue,
          totalCourses: mockCourses.length,
          conversionRate: mockAnalytics.funnels.summary.averageConversionRate
        });
      } else {
        // Use hardcoded sample data
        const sampleCourses = [
          {
            id: 1,
            title: "Digital Marketing Masterclass",
            thumbnail: "https://picsum.photos/seed/digitalmarketing/300/200",
            students: 36,
            income: 1350
          },
          {
            id: 2,
            title: "Web Development Bootcamp",
            thumbnail: "https://picsum.photos/seed/webdev/300/200",
            students: 28,
            income: 980
          },
          {
            id: 3,
            title: "Social Media Strategy",
            thumbnail: "https://picsum.photos/seed/socialmedia/300/200",
            students: 21,
            income: 420
          }
        ];
        
        const sampleLandingPages = [
          {
            id: 1,
            title: "Black Friday Special",
            visitors: 540,
            conversions: 38,
            conversionRate: 7.04
          },
          {
            id: 2,
            title: "Free Webinar Registration",
            visitors: 320,
            conversions: 86,
            conversionRate: 26.88
          },
          {
            id: 3,
            title: "Course Bundle Offer",
            visitors: 210,
            conversions: 24,
            conversionRate: 11.43
          }
        ];
        
        const sampleFunnels = [
          {
            id: 1,
            title: "Main Sales Funnel",
            steps: 5,
            conversions: 24,
            revenue: 2880
          },
          {
            id: 2,
            title: "Webinar Funnel",
            steps: 4,
            conversions: 18,
            revenue: 1620
          },
          {
            id: 3,
            title: "Free Course Funnel",
            steps: 3,
            conversions: 32,
            revenue: 960
          }
        ];
        
        setCourses(sampleCourses);
        setLandingPages(sampleLandingPages);
        setFunnels(sampleFunnels);
        
        // Fallback to basic mock stats if mock data is disabled
        const mockStudents = 85;
        const mockRevenue = 12750;
        const mockCourseCount = sampleCourses.length;
        const mockConversionRate = 7.2;

        setStats({
          totalStudents: mockStudents,
          totalRevenue: mockRevenue,
          totalCourses: mockCourseCount,
          conversionRate: mockConversionRate
        });
      }
      
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      setLoading(false);
    }
  }, [isEnabled]);
  
  // Handle role-based redirection directly with window.location
  useEffect(() => {
    if (redirectPath && window.location.pathname === '/dashboard') {
      console.log(`Directly redirecting to role-specific dashboard: ${redirectPath}`);
      // Use window.location for a hard redirect that will actually change the URL
      window.location.href = redirectPath;
    }
  }, [redirectPath]);

  // Initialize data based on mock data availability
  useEffect(() => {
    // Initialize analytics data
    if (isEnabled) {
      const mockAnalytics = getMockData('analytics', { days: 14 });
      const salesData = mockAnalytics.sales;
      
      setAnalyticsData({
        visitors: {
          value: salesData.dailyData.reduce((sum, day) => sum + day.sales, 0),
          percentChange: 12.5,
          data: salesData.dailyData.map((day, i) => ({ name: i + 1, value: day.sales }))
        },
        leads: {
          value: Math.floor(salesData.summary.totalSales * 2.5),
          percentChange: 8.3,
          data: generateChartData(40, 15)
        },
        sales: {
          value: `EGP${salesData.summary.totalRevenue.toFixed(2)}`,
          percentChange: 15.7,
          data: salesData.dailyData.map((day, i) => ({ name: i + 1, value: day.revenue }))
        },
        conversionRate: {
          value: `${((salesData.summary.totalSales / (salesData.summary.totalSales * 2.5)) * 100).toFixed(2)}%`,
          percentChange: 5.2,
          data: generateChartData(5, 2)
        },
        aov: {
          value: `EGP${salesData.summary.averageOrderValue.toFixed(2)}`,
          percentChange: 3.8,
          data: generateChartData(80, 20)
        },
        epc: {
          value: `EGP${(salesData.summary.totalRevenue / (salesData.summary.totalSales * 2.5)).toFixed(2)}`,
          percentChange: 7.5,
          data: generateChartData(1, 0.5)
        }
      });
      
      // Initialize conversion data
      const funnelData = mockAnalytics.funnels;
      const totalVisitors = funnelData.summary.totalVisitors;
      
      setConversionData([
        {
          name: 'Add to cart',
          total: totalVisitors,
          percentage: '100.00',
          icon: <FaCartPlus />,
          iconColor: '#6366F1'
        },
        {
          name: 'Reached checkout',
          total: Math.floor(totalVisitors * 0.45),
          percentage: '45.00',
          icon: <FaShoppingCart />,
          iconColor: '#F59E0B'
        },
        {
          name: 'Purchased',
          total: funnelData.summary.totalConversions,
          percentage: (funnelData.summary.averageConversionRate).toFixed(2),
          icon: <FaMoneyBillWave />,
          iconColor: '#10B981'
        },
        {
          name: 'Upsells',
          total: Math.floor(funnelData.summary.totalConversions * 0.35),
          percentage: (funnelData.summary.totalConversions * 0.35 / totalVisitors * 100).toFixed(2),
          icon: <FaTag />,
          iconColor: '#8B5CF6'
        }
      ]);
      
      // Initialize funnel data
      const analyticsForFunnels = getMockData('analytics', { days: 30 });
      const funnels = analyticsForFunnels.funnels.funnels;
      
      setTopFunnels(funnels.map(funnel => ({
        nameKey: `dashboard.${funnel.name.replace(/\s+/g, '')}`,
        visitors: funnel.summary.totalVisitors,
        conversionRate: funnel.summary.conversionRate,
        revenue: funnel.summary.revenue
      })).slice(0, 3));
      
      // Initialize upsells data
      const mockCourses = getMockData('courses', { count: 10, includeAdditional: true });
      
      setUpsellsData([
        {
          name: "Course Completion Certificate",
          type: "One-time Offer",
          impressions: 1250,
          conversionRate: 12.5,
          revenue: 3750,
          active: true,
          iconColor: "#6366F1"
        },
        {
          name: "Advanced Masterclass",
          type: "Upsell",
          impressions: 980,
          conversionRate: 8.2,
          revenue: 5880,
          active: true,
          iconColor: "#F59E0B"
        },
        {
          name: "Private Coaching",
          type: "Downsell",
          impressions: 750,
          conversionRate: 6.5,
          revenue: 1950,
          active: true,
          iconColor: "#10B981"
        },
        {
          name: "Resources Bundle",
          type: "Cross-sell",
          impressions: 850,
          conversionRate: 9.8,
          revenue: 1225,
          active: false,
          iconColor: "#8B5CF6"
        }
      ]);
    } else {
      // Fallback to default values if mock data is disabled
      setAnalyticsData({
        visitors: {
          value: 42,
          percentChange: -3.33,
          data: generateChartData(40, 15)
        },
        leads: {
          value: 0,
          percentChange: -100,
          data: generateChartData(0, 0)
        },
        sales: {
          value: 'EGP0.00',
          percentChange: -100,
          data: generateChartData(0, 0)
        },
        conversionRate: {
          value: '0.00%',
          percentChange: -100,
          data: generateChartData(0, 0)
        },
        aov: {
          value: 'EGP0.00',
          percentChange: -100,
          data: generateChartData(0, 0)
        },
        epc: {
          value: 'EGP0.00',
          percentChange: -100,
          data: generateChartData(0, 0)
        }
      });
      
      setConversionData([
        {
          name: 'Add to cart',
          total: 42,
          percentage: '100.00',
          icon: <FaCartPlus />,
          iconColor: '#6366F1'
        },
        {
          name: 'Reached checkout',
          total: 18,
          percentage: '42.86',
          icon: <FaShoppingCart />,
          iconColor: '#F59E0B'
        },
        {
          name: 'Purchased',
          total: 5,
          percentage: '11.90',
          icon: <FaMoneyBillWave />,
          iconColor: '#10B981'
        },
        {
          name: 'Upsells',
          total: 2,
          percentage: '4.76',
          icon: <FaTag />,
          iconColor: '#8B5CF6'
        }
      ]);
      
      setTopFunnels([
        {
          nameKey: "dashboard.digitalMarketingMasterclass",
          visitors: 1250,
          conversionRate: 12.5,
          revenue: 3750
        },
        {
          nameKey: "dashboard.webDevelopmentBootcamp",
          visitors: 980,
          conversionRate: 8.2,
          revenue: 5880
        },
        {
          nameKey: "dashboard.socialMediaStrategyCourse",
          visitors: 1450,
          conversionRate: 15.3,
          revenue: 2175
        }
      ]);
      
      setUpsellsData([
        {
          name: "Course Completion Certificate",
          type: "One-time Offer",
          impressions: 1250,
          conversionRate: 12.5,
          revenue: 3750,
          active: true,
          iconColor: "#6366F1"
        },
        {
          name: "Advanced Masterclass",
          type: "Upsell",
          impressions: 980,
          conversionRate: 8.2,
          revenue: 5880,
          active: true,
          iconColor: "#F59E0B"
        },
        {
          name: "Private Coaching",
          type: "Downsell",
          impressions: 750,
          conversionRate: 6.5,
          revenue: 1950,
          active: true,
          iconColor: "#10B981"
        },
        {
          name: "Resources Bundle",
          type: "Cross-sell",
          impressions: 850,
          conversionRate: 9.8,
          revenue: 1225,
          active: false,
          iconColor: "#8B5CF6"
        }
      ]);
    }
    
    fetchData();
  }, [isEnabled, fetchData]);

  // Handle redirection if needed
  if (redirectPath) {
    return <Navigate to={redirectPath} replace />;
  }
  
  if (loading) {
    return (
      <div className="dashboard-loading">
        <p>{t('dashboard.loading')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>{t('dashboard.error')}: {error}</p>
        <button onClick={fetchData} className="retry-button">
          {t('dashboard.retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>{t('dashboard.overview')}</h1>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon students">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.students')}</h3>
              <p className="stat-value">{stats.totalStudents}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon revenue">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.revenue')}</h3>
              <p className="stat-value">EGP{stats.totalRevenue?.toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon courses">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.totalCourses')}</h3>
              <p className="stat-value">{stats.totalCourses}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon conversion">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{t('dashboard.conversionRate')}</h3>
              <p className="stat-value">{stats.conversionRate?.toFixed(2)}%</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.yourCourses')}</h2>
            <Link to="/courses/create" className="create-button">
              <i className="fas fa-plus"></i> {t('dashboard.createNewCourse')}
            </Link>
          </div>
          <div className="courses-grid">
            {courses.length > 0 ? (
              courses.map(course => (
                <div className="course-card" key={course.id}>
                  <div className="course-thumbnail">
                    <img src={course.thumbnail} alt={course.title} />
                  </div>
                  <div className="course-details">
                    <h3 className="course-title">{course.title}</h3>
                    <div className="course-stats">
                      <div className="course-stat">
                        <FaUsers className="stat-icon" />
                        <span>{course.students} {t('dashboard.students')}</span>
                      </div>
                      <div className="course-stat">
                        <FaDollarSign className="stat-icon" />
                        <span>EGP{course.income}</span>
                      </div>
                    </div>
                    <div className="course-actions">
                      <Link to={`/courses/${course.id}/edit`} className="course-action-button edit">
                        {t('dashboard.edit')}
                      </Link>
                      <Link to={`/courses/${course.id}/analytics`} className="course-action-button analytics">
                        {t('dashboard.analytics')}
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>{t('dashboard.noCoursesYet')}</p>
                <Link to="/courses/create" className="create-button">
                  {t('dashboard.createYourFirstCourse')}
                </Link>
              </div>
            )}
          </div>
        </div>
        
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">{t('dashboard.salesFunnels')}</h2>
            <Link to="/funnels/create" className="create-button">
              <i className="fas fa-plus"></i> {t('dashboard.createNewFunnel')}
            </Link>
          </div>
          <div className="funnels-grid">
            {funnels.length > 0 ? (
              funnels.map(funnel => (
                <div className="funnel-card" key={funnel.id}>
                  <div className="funnel-header">
                    <h3 className="funnel-title">{funnel.title}</h3>
                    <span className="funnel-steps">{funnel.steps} {t('dashboard.steps')}</span>
                  </div>
                  <div className="funnel-stats">
                    <div className="funnel-stat">
                      <span className="stat-label">{t('dashboard.conversions')}</span>
                      <span className="stat-value">{funnel.conversions}</span>
                    </div>
                    <div className="funnel-stat">
                      <span className="stat-label">{t('dashboard.revenue')}</span>
                      <span className="stat-value">EGP{funnel.revenue}</span>
                    </div>
                  </div>
                  <div className="funnel-actions">
                    <Link to={`/funnels/${funnel.id}/edit`} className="funnel-action-button edit">
                      {t('dashboard.edit')}
                    </Link>
                    <Link to={`/funnels/${funnel.id}/analytics`} className="funnel-action-button analytics">
                      {t('dashboard.analytics')}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>{t('dashboard.noFunnelsYet')}</p>
                <Link to="/funnels/create" className="create-button">
                  {t('dashboard.createYourFirstFunnel')}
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
