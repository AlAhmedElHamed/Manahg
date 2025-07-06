import React, {useState, useEffect, useCallback} from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import { 
  FaBook, 
  FaUsers, 
  FaChartLine, 
  FaDollarSign,
  FaFunnelDollar,
  FaEnvelope,
  FaCalendarAlt,
  FaGraduationCap,
  FaClipboardCheck,
  FaComments,
  FaSpinner,
  FaSync,
  FaExclamationTriangle
} from 'react-icons/fa';
import './InstructorDashboard.css';

// Import our UI components
import { Dashboard, StatsCard, BarChart, LineChart, PieChart } from '../../common/charts';
import { Tabs } from '../../common/navigation';

// Import instructor dashboard components
import ContentScheduling from './ContentScheduling';
import AssessmentManagement from './AssessmentManagement';
import FeedbackManagement from './FeedbackManagement';
import StudentProgressTracking from './StudentProgressTracking';
import CommunicationCenter from './CommunicationCenter';

// Import API services
import { getTeachingOverview, getStudentInsights, getPerformanceMetrics, getCourses, getStudents } from '../../../services/instructorService';
import { analyticsService } from '../../../services/analyticsService';

const InstructorDashboard = () => {
  const { currentUser } = useAuth();
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();

  // Dashboard data state
  const [teachingOverview, setTeachingOverview] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalRevenue: 0,
    avgRating: 0,
    completionRate: 0,
    activeStudents: 0
  });
  
  const [studentInsights, setStudentInsights] = useState({
    newEnrollments: [],
    topPerformers: [],
    strugglingStudents: [],
    engagementMetrics: {
      averageTimeSpent: 0,
      completionRate: 0,
      participationRate: 0
    }
  });
  
  const [performanceMetrics, setPerformanceMetrics] = useState({
    courseViews: [],
    enrollmentTrends: [],
    revenueData: [],
    ratingTrends: []
  });
  
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [funnels, setFunnels] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInstructorData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all dashboard data in parallel from both sources
      const [overviewData, insightsData, metricsData, coursesData, studentsData, analyticsData] = await Promise.all([
        getTeachingOverview(),
        getStudentInsights(),
        getPerformanceMetrics(),
        getCourses({ limit: 10 }),
        getStudents({ limit: 10 }),
        analyticsService.getInstructorAnalytics(currentUser?.id)
      ]);
      
      // Merge analytics data with existing data
      const enhancedOverview = {
        ...overviewData,
        ...analyticsData.teachingStats,
        totalRevenue: analyticsData.revenueStats?.totalRevenue || overviewData.totalRevenue,
        avgRating: analyticsData.performanceStats?.averageRating || overviewData.avgRating,
        completionRate: analyticsData.engagementStats?.completionRate || overviewData.completionRate
      };
      
      const enhancedInsights = {
        ...insightsData,
        engagementMetrics: {
          ...insightsData.engagementMetrics,
          ...analyticsData.engagementStats
        }
      };
      
      const enhancedMetrics = {
        ...metricsData,
        revenueData: analyticsData.chartData?.revenue || metricsData.revenueData,
        enrollmentTrends: analyticsData.chartData?.enrollments || metricsData.enrollmentTrends
      };
      
      setTeachingOverview(enhancedOverview);
      setStudentInsights(enhancedInsights);
      setPerformanceMetrics(enhancedMetrics);
      setCourses(coursesData.courses || coursesData);
      setStudents(studentsData.students || studentsData);
      
      // Mock funnels data (this would come from a real API in production)
      const mockFunnels = [
        { id: 1, name: 'React Course Funnel', views: 3200, conversions: 212, rate: 6.6 },
        { id: 2, name: 'JavaScript Funnel', views: 2100, conversions: 156, rate: 7.4 }
      ];
      setFunnels(mockFunnels);

    } catch (error) {
      console.error('Error fetching instructor data:', error);
      setError('Failed to load dashboard data. Please try again.');
      
      // Fallback to mock data if API fails
      const mockOverview = {
        totalCourses: 8,
        totalStudents: 457,
        totalRevenue: 22850,
        avgRating: 4.5,
        completionRate: 68,
        activeStudents: 234
      };
      
      const mockCourses = [
        { id: 1, title: 'React Fundamentals', students: 212, revenue: 10600, rating: 4.5, status: 'published' },
        { id: 2, title: 'JavaScript Advanced', students: 156, revenue: 7800, rating: 4.3, status: 'published' },
        { id: 3, title: 'Node.js Basics', students: 89, revenue: 4450, rating: 4.7, status: 'published' }
      ];
      
      const mockInsights = {
        newEnrollments: [
          { id: 1, name: 'John Doe', course: 'React Fundamentals', enrolledAt: new Date() },
          { id: 2, name: 'Jane Smith', course: 'Advanced JavaScript', enrolledAt: new Date() }
        ],
        topPerformers: [
          { id: 1, name: 'Alice Johnson', course: 'React Fundamentals', progress: 95, grade: 'A' },
          { id: 2, name: 'Bob Wilson', course: 'Node.js Basics', progress: 92, grade: 'A' }
        ],
        strugglingStudents: [
          { id: 1, name: 'Charlie Brown', course: 'JavaScript Basics', progress: 35, lastActive: '3 days ago' }
        ],
        engagementMetrics: {
          averageTimeSpent: 45,
          completionRate: 68,
          participationRate: 85
        }
      };
      
      const mockFunnels = [
        { id: 1, name: 'React Course Funnel', views: 3200, conversions: 212, rate: 6.6 },
        { id: 2, name: 'JavaScript Funnel', views: 2100, conversions: 156, rate: 7.4 }
      ];

      setTeachingOverview(mockOverview);
      setCourses(mockCourses);
      setStudentInsights(mockInsights);
      setStudents(mockInsights.newEnrollments);
      setFunnels(mockFunnels);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstructorData();
  }, [fetchInstructorData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchInstructorData();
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

  // Generate chart data from real API data
  const revenueChartData = {
    labels: performanceMetrics.revenueData?.map(item => item.month) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue',
      data: performanceMetrics.revenueData?.map(item => item.revenue) || [5000, 8000, 6000, 12000, 9000, 15000],
      backgroundColor: 'rgba(54, 162, 235, 0.1)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 2,
      fill: true
    }]
  };

  const studentsChartData = {
    labels: performanceMetrics.enrollmentTrends?.map(item => item.month) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Students',
      data: performanceMetrics.enrollmentTrends?.map(item => item.students) || [30, 45, 35, 60, 50, 75],
      backgroundColor: 'rgba(75, 192, 192, 0.1)',
      borderColor: 'var(--success)',
      borderWidth: 2,
      fill: true
    }]
  };
  
  // Generate chart data for course revenue distribution
  const courseRevenueData = {
    labels: courses.map(course => course.title) || [],
    data: courses.map(course => course.revenue) || []
  };

  const dashboardWidgets = [
    {
      id: 'total-students',
      title: t('instructor.stats.totalStudents') || 'Total Students',
      value: formatNumber(teachingOverview.totalStudents),
      icon: 'FaUsers',
      variant: 'primary'
    },
    {
      id: 'active-courses',
      title: t('instructor.stats.activeCourses') || 'Active Courses',
      value: formatNumber(teachingOverview.totalCourses),
      icon: 'FaBook',
      variant: 'success'
    },
    {
      id: 'total-revenue',
      title: t('instructor.stats.totalRevenue') || 'Total Revenue',
      value: formatCurrency(teachingOverview.totalRevenue),
      icon: 'FaDollarSign',
      variant: 'info'
    },
    {
      id: 'completion-rate',
      title: t('instructor.stats.completionRate') || 'Avg Completion Rate',
      value: `${teachingOverview.completionRate}%`,
      icon: 'FaChartLine',
      variant: 'warning'
    }
  ];
  
  // Render courses list
  const renderCourses = () => {
    return (
      <div className="instructor-courses">
        <div className="section-header">
          <h2>{t('instructor.courses.title') || 'My Courses'}</h2>
          <button className="create-course-btn">
            {t('instructor.courses.createNew') || 'Create New Course'}
          </button>
        </div>
        
        {courses.length === 0 ? (
          <div className="empty-state">
            <p>{t('instructor.courses.empty') || 'No courses found'}</p>
          </div>
        ) : (
          <div className="course-table">
            <div className="course-table-header">
              <div className="course-title-col">{t('instructor.courses.title') || 'Title'}</div>
              <div className="course-students-col">{t('instructor.courses.students') || 'Students'}</div>
              <div className="course-revenue-col">{t('instructor.courses.revenue') || 'Revenue'}</div>
              <div className="course-rating-col">{t('instructor.courses.rating') || 'Rating'}</div>
              <div className="course-actions-col">{t('instructor.courses.actions') || 'Actions'}</div>
            </div>
            
            {courses.map(course => (
              <div key={course.id} className="course-table-row">
                <div className="course-title-col">{course.title}</div>
                <div className="course-students-col">{formatNumber(course.students)}</div>
                <div className="course-revenue-col">{formatCurrency(course.revenue)}</div>
                <div className="course-rating-col">{course.rating?.toFixed(1) || 'N/A'} ★</div>
                <div className="course-actions-col">
                  <button className="course-edit-btn">{t('common.actions.edit') || 'Edit'}</button>
                  <button className="course-view-btn">{t('common.actions.view') || 'View'}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
  
  // Render funnels list
  const renderFunnels = () => {
    return (
      <div className="instructor-funnels">
        <div className="section-header">
          <h2>{t('instructor.funnels.title') || 'Sales Funnels'}</h2>
          <button className="create-funnel-btn">
            {t('instructor.funnels.createNew') || 'Create New Funnel'}
          </button>
        </div>
        
        {funnels.length === 0 ? (
          <div className="empty-state">
            <p>{t('instructor.funnels.empty') || 'No funnels found'}</p>
          </div>
        ) : (
          <div className="funnel-table">
            <div className="funnel-table-header">
              <div className="funnel-name-col">{t('instructor.funnels.name') || 'Name'}</div>
              <div className="funnel-visitors-col">{t('instructor.funnels.visitors') || 'Visitors'}</div>
              <div className="funnel-conversions-col">{t('instructor.funnels.conversions') || 'Conversions'}</div>
              <div className="funnel-rate-col">{t('instructor.funnels.conversionRate') || 'Conversion Rate'}</div>
              <div className="funnel-actions-col">{t('instructor.funnels.actions') || 'Actions'}</div>
            </div>
            
            {funnels.map(funnel => (
              <div key={funnel.id} className="funnel-table-row">
                <div className="funnel-name-col">{funnel.name}</div>
                <div className="funnel-visitors-col">{formatNumber(funnel.views)}</div>
                <div className="funnel-conversions-col">{formatNumber(funnel.conversions)}</div>
                <div className="funnel-rate-col">{funnel.rate}%</div>
                <div className="funnel-actions-col">
                  <button className="funnel-edit-btn">{t('common.actions.edit') || 'Edit'}</button>
                  <button className="funnel-view-btn">{t('common.actions.view') || 'View'}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
  
  // Convert dashboard widget objects to React elements
  const renderWidgetElement = (widget) => {
    // Safety check to ensure we're not rendering objects directly
    if (!widget || typeof widget !== 'object') {
      return null;
    }
    
    // Get the appropriate icon component
    let IconComponent = null;
    switch (widget.icon) {
      case 'FaUsers':
        IconComponent = FaUsers;
        break;
      case 'FaBook':
        IconComponent = FaBook;
        break;
      case 'FaDollarSign':
        IconComponent = FaDollarSign;
        break;
      case 'FaChartLine':
        IconComponent = FaChartLine;
        break;
      default:
        IconComponent = null;
    }
    
    // Return a proper React element instead of a plain object
    return (
      <div key={widget.id} className={`stats-card stats-card-${widget.variant || 'primary'}`}>
        <div className="stats-card-content">
          <div className="stats-card-value">{widget.value}</div>
          <div className="stats-card-title">{widget.title}</div>
        </div>
        <div className="stats-card-icon">
          {IconComponent && <IconComponent />}
        </div>
      </div>
    );
  };
  
  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <Dashboard 
            widgets={dashboardWidgets.map(widget => renderWidgetElement(widget))} 
            layout="grid"
          />
        );
      case 'courses':
        return renderCourses();
      case 'funnels':
        return renderFunnels();
      case 'communication':
        return <CommunicationCenter instructorId={currentUser?.uid} />;
      case 'content-scheduling':
        return <ContentScheduling instructorId={currentUser?.uid} />;
      case 'assessments':
        return <AssessmentManagement instructorId={currentUser?.uid} />;
      case 'feedback':
        return <FeedbackManagement instructorId={currentUser?.uid} />;
      case 'progress-tracking':
        return <StudentProgressTracking instructorId={currentUser?.uid} />;
      default:
        return <div>Content for {activeTab} tab</div>;
    }
  };
  
  // Create tab content mapping function to satisfy Tabs component PropTypes
  const getTabContent = (tabId) => {
    switch (tabId) {
      case 'overview':
        return (
          <Dashboard 
            widgets={dashboardWidgets.map(widget => renderWidgetElement(widget))} 
            layout="grid"
          />
        );
      case 'courses':
        return renderCourses();
      case 'funnels':
        return renderFunnels();
      case 'communication':
        return <CommunicationCenter instructorId={currentUser?.uid} />;
      case 'content-scheduling':
        return <ContentScheduling instructorId={currentUser?.uid} />;
      case 'assessments':
        return <AssessmentManagement instructorId={currentUser?.uid} />;
      case 'feedback':
        return <FeedbackManagement instructorId={currentUser?.uid} />;
      case 'progress-tracking':
        return <StudentProgressTracking instructorId={currentUser?.uid} />;
      default:
        return <div>Content for {tabId} tab</div>;
    }
  };

  const tabs = [
    { 
      id: 'overview', 
      label: t('instructor.tabs.overview') || 'Overview', 
      icon: <FaChartLine />,
      content: getTabContent('overview')
    },
    { 
      id: 'courses', 
      label: t('instructor.tabs.courses') || 'Courses', 
      icon: <FaBook />,
      content: getTabContent('courses')
    },
    { 
      id: 'funnels', 
      label: t('instructor.tabs.funnels') || 'Funnels', 
      icon: <FaFunnelDollar />,
      content: getTabContent('funnels')
    },
    { 
      id: 'communication', 
      label: t('instructor.tabs.communication') || 'Communication', 
      icon: <FaComments />,
      content: getTabContent('communication')
    },
    { 
      id: 'content-scheduling', 
      label: t('instructor.tabs.contentScheduling') || 'Content Scheduling', 
      icon: <FaCalendarAlt />,
      content: getTabContent('content-scheduling')
    },
    { 
      id: 'assessments', 
      label: t('instructor.tabs.assessments') || 'Assessments', 
      icon: <FaClipboardCheck />,
      content: getTabContent('assessments')
    },
    { 
      id: 'feedback', 
      label: t('instructor.tabs.feedback') || 'Feedback', 
      icon: <FaEnvelope />,
      content: getTabContent('feedback')
    },
    { 
      id: 'progress-tracking', 
      label: t('instructor.tabs.progressTracking') || 'Progress Tracking', 
      icon: <FaGraduationCap />,
      content: getTabContent('progress-tracking')
    }
  ];

  if (loading) {
    return (
      <div className="instructor-dashboard" dir={direction}>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
          <FaSpinner className="fa-spin fa-2x text-primary" />
          <span className="ms-2">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="instructor-dashboard" dir={direction}>
      <div className="instructor-dashboard-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1>{t('instructor.dashboard.welcome') || 'Welcome'}, {currentUser?.displayName || 'Instructor'}</h1>
            <p>{t('instructor.dashboard.subtitle') || 'Manage your courses and track your success'}</p>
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
      
      <div className="instructor-dashboard-tabs">
        <Tabs 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabChange={(tab) => setActiveTab(tab)}
        />
      </div>
      
      <div className="instructor-dashboard-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default InstructorDashboard;
