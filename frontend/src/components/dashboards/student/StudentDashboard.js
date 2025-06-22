import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import { 
  FaBook, 
  FaChartLine, 
  FaClock, 
  FaBookmark,
  FaTrophy,
  FaCalendarAlt,
  FaGraduationCap,
  FaComments,
  FaClipboardCheck,
  FaEnvelope,
  FaSpinner,
  FaSync,
  FaExclamationTriangle
} from 'react-icons/fa';
import './StudentDashboard.css';

// Import our UI components
import { Dashboard, StatsCard, LineChart } from '../../common/charts';
import { Tabs } from '../../common/navigation';

// Import student dashboard components
// Note: These components will be created in future phases
// import StudentCourses from './StudentCourses';
// import StudentProgress from './StudentProgress';
// import StudentAssignments from './StudentAssignments';
// import StudentCommunication from './StudentCommunication';
// import StudentCalendar from './StudentCalendar';

// Import API services
import { 
  getDashboardOverview, 
  getRecommendations, 
  getAchievements, 
  getEnrolledCourses, 
  getContinueLearning,
  getBookmarks,
  getNotes,
  getCourseProgress,
  getLessonProgress
} from '../../../services/studentService';
import analyticsService from '../../../services/analyticsService';
 


const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();

  // Dashboard data state
  const [dashboardOverview, setDashboardOverview] = useState({
    totalCourses: 0,
    completedCourses: 0,
    totalHours: 0,
    completedHours: 0,
    averageScore: 0,
    streak: 0,
    currentLevel: 1,
    pointsEarned: 0
  });
  
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [continueLearning, setContinueLearning] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStudentData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all dashboard data in parallel
      const [overviewData, coursesData, recommendationsData, achievementsData, bookmarksData, continueData, analyticsData] = await Promise.all([
        getDashboardOverview(),
        getEnrolledCourses({ limit: 10 }),
        getRecommendations({ limit: 5 }),
        getAchievements(),
        getBookmarks({ limit: 10 }),
        getContinueLearning({ limit: 5 }),
        analyticsService.getStudentAnalytics()
      ]);
      
      // Merge overview data with analytics data
      const mergedOverview = {
        ...overviewData,
        ...analyticsData.learningStats,
        totalHours: analyticsData.learningStats?.totalStudyTime || overviewData.totalHours,
        completedHours: analyticsData.learningStats?.completedStudyTime || overviewData.completedHours,
        averageScore: analyticsData.performanceStats?.averageScore || overviewData.averageScore,
        streak: analyticsData.engagementStats?.currentStreak || overviewData.streak
      };
      
      setDashboardOverview(mergedOverview);
      setCourses(coursesData.courses || coursesData);
      setRecommendations(recommendationsData.recommendations || recommendationsData);
      setAchievements(achievementsData.achievements || achievementsData);
      setBookmarks(bookmarksData.bookmarks || bookmarksData);
      setContinueLearning(continueData.suggestions || continueData);
      
      // Set progress from merged overview data
      setProgress({
        totalCourses: mergedOverview.totalCourses,
        completedCourses: mergedOverview.completedCourses,
        totalHours: mergedOverview.totalHours,
        completedHours: mergedOverview.completedHours,
        averageScore: mergedOverview.averageScore,
        streak: mergedOverview.streak
      });
      
      // Mock schedule data (this would come from a real API in production)
      const mockSchedule = [
        { id: 1, title: 'React Quiz', type: 'assignment', date: '2024-01-15', time: '10:00 AM' },
        { id: 2, title: 'JavaScript Project Review', type: 'meeting', date: '2024-01-16', time: '2:00 PM' },
        { id: 3, title: 'Node.js Final Exam', type: 'exam', date: '2024-01-18', time: '9:00 AM' }
      ];
      setSchedule(mockSchedule);

    } catch (error) {
      console.error('Error fetching student data:', error);
      setError('Failed to load dashboard data. Please try again.');
      
      // Fallback to mock data if API fails
      const mockOverview = {
        totalCourses: 5,
        completedCourses: 2,
        totalHours: 120,
        completedHours: 85,
        averageScore: 87,
        streak: 15,
        currentLevel: 3,
        pointsEarned: 1250
      };
      
      const mockCourses = [
        { id: 1, title: 'React Fundamentals', progress: 75, instructor: 'John Doe', nextLesson: 'State Management' },
        { id: 2, title: 'JavaScript Advanced', progress: 45, instructor: 'Jane Smith', nextLesson: 'Async/Await' },
        { id: 3, title: 'Node.js Basics', progress: 90, instructor: 'Bob Johnson', nextLesson: 'Express.js' }
      ];

      const mockRecommendations = [
        { id: 1, title: 'Advanced React Patterns', type: 'course', reason: 'Based on your React progress' },
        { id: 2, title: 'TypeScript Fundamentals', type: 'course', reason: 'Complements your JavaScript skills' },
        { id: 3, title: 'Database Design', type: 'course', reason: 'Popular among similar students' }
      ];

      const mockSchedule = [
        { id: 1, title: 'React Quiz', type: 'assignment', date: '2024-01-15', time: '10:00 AM' },
        { id: 2, title: 'JavaScript Project Review', type: 'meeting', date: '2024-01-16', time: '2:00 PM' },
        { id: 3, title: 'Node.js Final Exam', type: 'exam', date: '2024-01-18', time: '9:00 AM' }
      ];

      const mockBookmarks = [
        { id: 1, title: 'React Hooks Documentation', type: 'resource', course: 'React Fundamentals' },
        { id: 2, title: 'JavaScript ES6 Features', type: 'lesson', course: 'JavaScript Advanced' },
        { id: 3, title: 'Node.js Best Practices', type: 'article', course: 'Node.js Basics' }
      ];

      const mockAchievements = [
        { id: 1, title: 'First Course Completed', description: 'Completed your first course', earned: true, date: '2024-01-10' },
        { id: 2, title: 'Quiz Master', description: 'Scored 90%+ on 5 quizzes', earned: true, date: '2024-01-12' },
        { id: 3, title: 'Consistent Learner', description: 'Studied for 7 days straight', earned: false, progress: 5 }
      ];

      setDashboardOverview(mockOverview);
      setCourses(mockCourses);
      setRecommendations(mockRecommendations);
      setSchedule(mockSchedule);
      setBookmarks(mockBookmarks);
      setAchievements(mockAchievements);
      setProgress(mockOverview);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchStudentData();
    setRefreshing(false);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };
  
  const dashboardWidgets = [
    {
      id: 'total-courses',
      title: t('student.stats.totalCourses') || 'Total Courses',
      value: formatNumber(dashboardOverview.totalCourses),
      icon: 'FaBook',
      variant: 'primary'
    },
    {
      id: 'completed-courses',
      title: t('student.stats.completedCourses') || 'Completed',
      value: formatNumber(dashboardOverview.completedCourses),
      icon: 'FaGraduationCap',
      variant: 'success'
    },
    {
      id: 'time-spent',
      title: t('student.stats.timeSpent') || 'Hours Studied',
      value: `${formatNumber(dashboardOverview.completedHours)}h`,
      icon: 'FaClock',
      variant: 'info'
    },
    {
      id: 'achievements',
      title: t('student.stats.achievements') || 'Achievements',
      value: formatNumber(achievements.filter(a => a.earned).length),
      icon: 'FaTrophy',
      variant: 'warning'
    },
    {
      id: 'average-score',
      title: t('student.stats.averageScore') || 'Average Score',
      value: `${dashboardOverview.averageScore}%`,
      icon: 'FaChartLine',
      variant: 'info'
    },
    {
      id: 'learning-streak',
      title: t('student.stats.learningStreak') || 'Learning Streak',
      value: `${dashboardOverview.streak} days`,
      icon: 'FaTrophy',
      variant: 'success'
    }
  ];

  const tabs = [
    { id: 'overview', label: t('student.tabs.overview') || 'Overview', icon: <FaChartLine /> },
    { id: 'courses', label: t('student.tabs.courses') || 'Courses', icon: <FaBook /> },
    { id: 'progress', label: t('student.tabs.progress') || 'Progress', icon: <FaGraduationCap /> },
    { id: 'assignments', label: t('student.tabs.assignments') || 'Assignments', icon: <FaClipboardCheck /> },
    { id: 'communication', label: t('student.tabs.communication') || 'Communication', icon: <FaComments /> },
    { id: 'calendar', label: t('student.tabs.calendar') || 'Calendar', icon: <FaCalendarAlt /> }
  ];
  
  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };
  
  // Render courses list
  const renderCourses = () => {
    return (
      <div className="student-courses">
        <div className="section-header">
          <h2>{t('student.courses.title') || 'My Courses'}</h2>
        </div>
        
        {courses.length === 0 ? (
          <div className="empty-state">
            <p>{t('student.courses.empty') || 'No courses found'}</p>
          </div>
        ) : (
          <div className="course-grid">
            {courses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-header">
                  <h3>{course.title}</h3>
                  <span className="course-instructor">{course.instructor}</span>
                </div>
                <div className="course-progress">
                  <div className="progress-bar-container">
                    <div 
                      className="progress-bar-fill" 
                      style={{ width: `${course.progress || 0}%` }}
                    ></div>
                  </div>
                  <span className="progress-text">{course.progress || 0}% Complete</span>
                </div>
                {course.nextLesson && (
                  <div className="next-lesson">
                    <small>Next: {course.nextLesson}</small>
                  </div>
                )}
                <div className="course-actions">
                  <button className="continue-btn">
                    {t('student.courses.continue') || 'Continue Learning'}
                  </button>
                </div>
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
      case 'progress':
        return (
          <div className="placeholder-content">
            <h3>Student Progress</h3>
            <p>Progress tracking will be available in future phases.</p>
          </div>
        );
      case 'assignments':
        return (
          <div className="placeholder-content">
            <h3>Assignments</h3>
            <p>Assignment management will be available in future phases.</p>
          </div>
        );
      case 'communication':
        return (
          <div className="placeholder-content">
            <h3>Communication</h3>
            <p>Communication tools will be available in future phases.</p>
          </div>
        );
      case 'calendar':
        return (
          <div className="placeholder-content">
            <h3>Calendar</h3>
            <p>Calendar functionality will be available in future phases.</p>
          </div>
        );
      default:
        return <div>Content for {activeTab} tab</div>;
    }
  };
  
  if (loading) {
    return (
      <div className="student-dashboard" dir={direction}>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
          <FaSpinner className="fa-spin fa-2x text-primary" />
          <span className="ms-2">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="student-dashboard" dir={direction}>
      <div className="student-dashboard-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1>{t('student.dashboard.welcome') || 'Welcome'}, {currentUser?.displayName || 'Student'}</h1>
            <p>{t('student.dashboard.subtitle') || 'Continue your learning journey'}</p>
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
      
      <div className="student-dashboard-tabs">
        <Tabs 
          tabs={tabs} 
          activeTab={activeTab} 
          onTabChange={(tab) => setActiveTab(tab)}
        />
      </div>
      
      <div className="student-dashboard-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default StudentDashboard;
