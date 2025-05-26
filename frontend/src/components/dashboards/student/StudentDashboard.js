import React, {useState, useEffect, useCallback} from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../context/LanguageContext';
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
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [activeTab, setActiveTab] = useState('progress');
  const [loading, setLoading] = useState(true);
  
  
const fetchStudentData = useCallback(async () => { {
      try {
        setLoading(true);
        
        // In a real implementation, these would be API calls
        // For now, we'll use mock data
        
        // Mock courses data
        const mockCourses = [
          { id: 1, title: 'Introduction to Web Development', progress: 75, instructor: 'John Doe' },
          { id: 2, title: 'Advanced JavaScript Concepts', progress: 30, instructor: 'Jane Smith' },
          { id: 3, title: 'UI/UX Design Fundamentals', progress: 90, instructor: 'Alex Johnson' }
        ];
        
        // Mock progress data
        const mockProgress = {
          totalCourses: 3,
          completedCourses: 1,
          inProgressCourses: 2,
          averageCompletion: 65,
          totalHoursLearned: 42
        }, []);\n\nconst { currentUser } = useAuth();
  const { t } = useTranslation();
  const { direction } = useLanguage();

  useEffect(() => {
    // Fetch student data
    
        
        // Mock recommendations
        const mockRecommendations = [
          { id: 4, title: 'React for Beginners', match: 95 },
          { id: 5, title: 'Node.js Fundamentals', match: 87 },
          { id: 6, title: 'Responsive Design Mastery', match: 82 }
        ];
        
        // Mock schedule
        const mockSchedule = [
          { id: 1, title: 'JavaScript Assignment Due', course: 'Advanced JavaScript Concepts', date: '2025-05-25' },
          { id: 2, title: 'Live Q&A Session', course: 'Introduction to Web Development', date: '2025-05-23' },
          { id: 3, title: 'Design Project Submission', course: 'UI/UX Design Fundamentals', date: '2025-05-30' }
        ];
        
        // Mock bookmarks
        const mockBookmarks = [
          { id: 1, title: 'CSS Grid Layout', course: 'Introduction to Web Development', type: 'lesson' },
          { id: 2, title: 'Closures in JavaScript', course: 'Advanced JavaScript Concepts', type: 'lesson' },
          { id: 3, title: 'Color Theory Basics', course: 'UI/UX Design Fundamentals', type: 'resource' }
        ];
        
        // Mock achievements
        const mockAchievements = [
          { id: 1, title: 'Fast Learner', description: 'Completed 5 lessons in one day', icon: '🚀' },
          { id: 2, title: 'Perfect Score', description: 'Scored 100% on an assessment', icon: '🏆' },
          { id: 3, title: 'Consistent Learner', description: 'Logged in for 7 consecutive days', icon: '📆' }
        ];
        
        setCourses(mockCourses);
        setProgress(mockProgress);
        setRecommendations(mockRecommendations);
        setSchedule(mockSchedule);
        setBookmarks(mockBookmarks);
        setAchievements(mockAchievements);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching student data:', error);
        setLoading(false);
      }
    };
    
    fetchStudentData();
  }, []);
  
  // Dashboard widgets for the overview tab
  const dashboardWidgets = [
    <StatsCard 
      key="courses"
      title={t('student.dashboard.totalCourses')}
      value={progress.totalCourses || 0}
      icon={<FaBook />}
      variant="primary"
    />,
    <StatsCard 
      key="completion"
      title={t('student.dashboard.averageCompletion')}
      value={progress.averageCompletion || 0}
      unit="%"
      icon={<FaBook />}
      variant="success"
    />,
    <StatsCard 
      key="hours"
      title={t('student.dashboard.hoursLearned')}
      value={progress.totalHoursLearned || 0}
      icon={<FaBook />}
      variant="info"
    />,
    <StatsCard 
      key="achievements"
      title={t('student.dashboard.achievements')}
      value={achievements.length || 0}
      icon={<FaTrophy />}
      variant="warning"
    />
  ];
  
  // Tab configuration
  const tabs = [
    { id: 'progress', label: t('student.tabs.progress'), icon: <FaChartLine /> },
    { id: 'courses', label: t('student.tabs.courses'), icon: <FaBook /> },
    { id: 'schedule', label: t('student.tabs.schedule'), icon: <FaCalendarAlt /> },
    { id: 'bookmarks', label: t('student.tabs.bookmarks'), icon: <FaBookmark /> },
    { id: 'recommendations', label: t('student.tabs.recommendations'), icon: <FaLightbulb /> },
    { id: 'community', label: t('student.tabs.community'), icon: <FaUsers /> },
    { id: 'achievements', label: t('student.tabs.achievements'), icon: <FaTrophy /> },
    { id: 'payments', label: t('student.tabs.payments'), icon: <FaCreditCard /> },
    { id: 'support', label: t('student.tabs.support'), icon: <FaHeadset /> }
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
