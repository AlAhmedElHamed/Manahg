import React, {useState, useEffect, useCallback} from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import { 
  FaBook, 
  FaCalendarAlt, 
  FaBookmark, 
  FaLightbulb,
  FaUsers,
  FaTrophy,
  FaCreditCard,
  FaHeadset,
  FaChartLine
} from 'react-icons/fa';
import './StudentDashboard.css';

// Import our UI components
import { Dashboard, StatsCard } from '../../common/charts';
import { Tabs } from '../../common/navigation';
import { Progress } from '../../common/feedback';

// Import dashboard feature components
import LearningProgress from './LearningProgress';
import CourseAccess from './CourseAccess';
 


const StudentDashboard = () => {
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();
  const { currentUser } = useAuth();
  
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [activeTab, setActiveTab] = useState('progress');
  const [loading, setLoading] = useState(true);
  
  // Fetch student data
  const fetchStudentData = useCallback(async () => {
    try {
      setLoading(true);
      
      // In a real implementation, these would be API calls
      // For now, we'll use mocconst mockCourses = mockData.StudentDashboard_mockCourses;ress: 90, instructor: 'Alex Johnson' }
   const mockProgress = mockData.StudentDashboard_mockProgress;y: '2025-05-20',
        timeSpent: 45
      };
      
      setCourses(mockCourses);
      setProgress(mockProgress);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching student data:', error);
      setLoading(false);
    }
  }, []);
  
  // Load additional data
  useEffect(() => {
    const loadAdditionalData = async () => {
     const mockRecommendations = mockData.StudentDashboard_mockRecommendations;ponsive Design Mastery', match: 82 }
      const mockSchedule = mockData.StudentDashboard_mockSchedule; Fundamentals', date: '2025-05-30' }
       const mockBookmarks = mockData.StudentDashboard_mockBookmarks;gn Fundamentals', type: 'resource' }
        ];const mockAchievements = mockData.StudentDashboard_mockAchievements;or 7 consecutive days', icon: '📆' }
        ];
        
        setRecommendations(mockRecommendations);
        setSchedule(mockSchedule);
        setBookmarks(mockBookmarks);
        setAchievements(mockAchievements);
      } catch (error) {
        console.error('Error loading additional data:', error);
      }
    };
    
    loadAdditionalData();
  }, []);
  
  // Initial data fetch
  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);
  const dashboardWidgets = mockData.StudentDashboard_dashboardWidgets;aTrophy />}
      variant="waconst tabs = mockData.StudentDashboard_tabs;dent.tabs.support'), icon: <FaHeadset /> }
  ];
  
  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };
  
  // Render course list
  const renderCourses = () => {
    return (
      <div className="student-courses">
        <h2>{t('student.courses.title')}</h2>
        {courses.length === 0 ? (
          <div className="empty-state">
            <p>{t('student.courses.empty')}</p>
          </div>
        ) : (
          <div className="course-list">
            {courses.map(course => (
              <div key={course.id} className="course-card">
                <h3>{course.title}</h3>
                <p>{t('student.courses.instructor')}: {course.instructor}</p>
                <div className="course-progress">
                  <Progress 
                    value={course.progress} 
                    variant="primary" 
                    showLabel 
                  />
                </div>
                <button className="course-continue-btn">
                  {t('student.courses.continue')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
  
  // Render recommendations
  const renderRecommendations = () => {
    return (
      <div className="student-recommendations">
        <h2>{t('student.recommendations.title')}</h2>
        {recommendations.length === 0 ? (
          <div className="empty-state">
            <p>{t('student.recommendations.empty')}</p>
          </div>
        ) : (
          <div className="recommendation-list">
            {recommendations.map(recommendation => (
              <div key={recommendation.id} className="recommendation-card">
                <div className="recommendation-match">
                  {recommendation.match}% {t('student.recommendations.match')}
                </div>
                <h3>{recommendation.title}</h3>
                <button className="recommendation-view-btn">
                  {t('student.recommendations.viewCourse')}
                </button>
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
      case 'recommendations':
        return renderRecommendations();
      // Additional tab content would be implemented here
      default:
        return <div>Content for {activeTab} tab</div>;
    }
  };
  
  if (loading) {
    return <div className="loading-state">Loading...</div>;
  }
  
  return (
    <div className="student-dashboard" dir={direction}>
      <div className="student-dashboard-header">
        <h1>{t('student.dashboard.welcome')}, {currentUser?.displayName || 'Student'}</h1>
        <p>{t('student.dashboard.subtitle')}</p>
      </div>
      
      <div className="student-dashboard-tabs">
        <Tabs 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabChange={handleTabChange}
        />
      </div>
      
      <div className="student-dashboard-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default StudentDashboard;
