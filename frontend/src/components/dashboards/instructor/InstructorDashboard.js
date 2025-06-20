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
  FaComments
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
 


const InstructorDashboard = () => {
  const { currentUser } = useAuth();
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();

  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState({});
  const [revenue, setRevenue] = useState({});
  const [analytics, setAnalytics] = useState({});
  const [funnels, setFunnels] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const fetchInstructorData = useCallback(async () => {
    try {
      setLoading(true);

      // In a real implementation, these would be API calls
      // For now, we'll uconst mockCourses = mockData.InstructorDashboard_mockCourses;ts: 212, revenue: 10600, rating: 4.5const mockStudents = mockData.InstructorDashboard_mockStudents;sMonth: 45,
        completionRate: 6const mockAnalytics = mockData.InstructorDashboard_mockAnalytics;Theory Basics', views: 691 }
      const mockRevenue = mockData.InstructorDashboard_mockRevenue;damentals', revenue: 10600 }
      const mockFunnels = mockData.InstructorDashboard_mockFunnels;s: 3200, conversions: 212, rate: 6.6 }
      ];

      setCourses(mockCourses);
      setStudents(mockStudents);
      setAnalytics(mockAnalytics);
      setRevenue(mockRevenue);
      setFunnels(mockFunnels);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching instructor data:', error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstructorData();
  }, [fetchInstructorDconst revenueChartData = mockData.InstructorDashboard_revenueChartData;), 0.1)',
        fill: true
      }
    ]
 const studentsChartData = mockData.InstructorDashboard_studentsChartData;roundColor: 'var(--success)'
      }
    ]
  };
  
  // Generate chart data for course revenue distribution
  const courseRevenueData = {
    labels: revenue.byCourse?.map(item => item.course) || [],
    data: revenue.byCourse?.map(item => item.revenue) || []
  };
  const dashboardWidgets = mockData.InstructorDashboard_dashboardWidgets;        height="250px"
      />
    </div>
  ];
  
  // Render courses list
  const renderCourses = () => {
    return (
      <div className="instructor-courses">
        <div className="section-header">
          <h2>{t('instructor.courses.title')}</h2>
          <button className="create-course-btn">
            {t('instructor.courses.createNew')}
          </button>
        </div>
        
        {courses.length === 0 ? (
          <div className="empty-state">
            <p>{t('instructor.courses.empty')}</p>
          </div>
        ) : (
          <div className="course-table">
            <div className="course-table-header">
              <div className="course-title-col">{t('instructor.courses.title')}</div>
              <div className="course-students-col">{t('instructor.courses.students')}</div>
              <div className="course-revenue-col">{t('instructor.courses.revenue')}</div>
              <div className="course-rating-col">{t('instructor.courses.rating')}</div>
              <div className="course-actions-col">{t('instructor.courses.actions')}</div>
            </div>
            
            {courses.map(course => (
              <div key={course.id} className="course-table-row">
                <div className="course-title-col">{course.title}</div>
                <div className="course-students-col">{course.students}</div>
                <div className="course-revenue-col">${course.revenue}</div>
                <div className="course-rating-col">{course.rating} ★</div>
                <div className="course-actions-col">
                  <button className="course-edit-btn">{t('common.actions.edit')}</button>
                  <button className="course-view-btn">{t('common.actions.view')}</button>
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
          <h2>{t('instructor.funnels.title')}</h2>
          <button className="create-funnel-btn">
            {t('instructor.funnels.createNew')}
          </button>
        </div>
        
        {funnels.length === 0 ? (
          <div className="empty-state">
            <p>{t('instructor.funnels.empty')}</p>
          </div>
        ) : (
          <div className="funnel-table">
            <div className="funnel-table-header">
              <div className="funnel-name-col">{t('instructor.funnels.name')}</div>
              <div className="funnel-visitors-col">{t('instructor.funnels.visitors')}</div>
              <div className="funnel-conversions-col">{t('instructor.funnels.conversions')}</div>
              <div className="funnel-rate-col">{t('instructor.funnels.conversionRate')}</div>
              <div className="funnel-actions-col">{t('instructor.funnels.actions')}</div>
            </div>
            
            {funnels.map(funnel => (
              <div key={funnel.id} className="funnel-table-row">
                <div className="funnel-name-col">{funnel.name}</div>
                <div className="funnel-visitors-col">{funnel.visitors}</div>
                <div className="funnel-conversions-col">{funnel.conversions}</div>
                <div className="funnel-rate-col">{funnel.rate}%</div>
                <div className="funnel-actions-col">
                  <button className="funnel-edit-btn">{t('common.actions.edit')}</button>
                  <button className="funnel-view-btn">{t('common.actions.view')}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
  
  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <Dashboard 
            widgets={dashboardWidgets} 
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
      // Additional tab content would be implemented here
      default:
        return <div>Content for {activeTab} tab</div>;
    }
  };
  
  if (loading) {
    return <div className="loading-state">Loading.const tabs = mockData.InstructorDashboard_tabs;ssTracking'), icon: <FaGraduationCap /> }
  ];

  return (
    <div className="instructor-dashboard" dir={direction}>
      <div className="instructor-dashboard-header">
        <h1>{t('instructor.dashboard.welcome')}, {currentUser?.displayName || 'Instructor'}</h1>
        <p>{t('instructor.dashboard.subtitle')}</p>
      </div>
      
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
