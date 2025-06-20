import React, {useState, useEffect, useCallback} from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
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
import { Dashboard, StatsCard } from '../common/charts';
import { Tabs } from '../common/navigation';
import { Progress } from '../common/feedback';

// Import dashboard feature components
import LearningProgress from './LearningProgress';
import CourseAccess from './CourseAccess';

// Import services for API calls
import { getCourses } from '../../services/courseService';
import DashboardService from '../../services/dashboard.service';
import AnalyticsService from '../../services/analytics.service';

const StudentDashboardHome = () => {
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
      
      // Fetch real data from APIs
      const [coursesData, dashboardOverview, analyticsData] = await Promise.all([
        getCourses({ student: currentUser?.id }), // Get courses for current student
        DashboardService.getDashboardOverview(),
        AnalyticsService.getCoursePerformance({ studentId: currentUser?.id })
      ]);
      
      // Process courses data to include progress information
      const processedCourses = (coursesData || []).map(course => ({
        id: course.id,
        title: course.title,
        progress: course.progress || 0,
        instructor: course.instructor?.name || course.instructorName || 'Unknown Instructor',
        thumbnail: course.thumbnail,
        enrolledAt: course.enrolledAt,
        lastAccessed: course.lastAccessed
      }));
      
      // Calculate progress metrics from real data
      const totalCourses = processedCourses.length;
      const completedCourses = processedCourses.filter(course => course.progress >= 100).length;
      const averageProgress = totalCourses > 0 
        ? Math.round(processedCourses.reduce((sum, course) => sum + course.progress, 0) / totalCourses)
        : 0;
      
      const progressData = {
        totalCourses,
        completedCourses,
        averageProgress,
        lastActivity: dashboardOverview?.lastActivity || new Date().toISOString(),
        timeSpent: analyticsData?.totalTimeSpent || 0
      };
      
      setCourses(processedCourses);
      setProgress(progressData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching student data:', error);
      // Fallback to basic data structure on error
      setCourses([]);
      setProgress({
        totalCourses: 0,
        completedCourses: 0,
        averageProgress: 0,
        lastActivity: new Date().toISOString(),
        timeSpent: 0
      });
      setLoading(false);
    }
  }, [currentUser?.id]);
  
  // Load additional data
  useEffect(() => {
    const loadAdditionalData = async () => {
      try {
        // Fetch real data from APIs
        const [dashboardCourses, dashboardAnalytics] = await Promise.all([
          DashboardService.getDashboardCourses({ studentId: currentUser?.id, recommended: true }),
          DashboardService.getDashboardAnalytics({ studentId: currentUser?.id })
        ]);
        
        // Process recommendations from course data
        const recommendationsData = (dashboardCourses?.recommended || []).map(course => ({
          id: course.id,
          title: course.title,
          match: course.matchPercentage || Math.floor(Math.random() * 20) + 80, // Fallback to random if not provided
          thumbnail: course.thumbnail,
          instructor: course.instructor?.name || 'Unknown Instructor'
        }));
        
        // Process schedule data (would typically come from a calendar/schedule API)
        const scheduleData = [
          // For now, using some mock data as schedule API might not be implemented
          { id: 1, title: 'Live Coding Session', date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), type: 'live_session' },
          { id: 2, title: 'Assignment Due', date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), type: 'assignment' },
          { id: 3, title: 'Quiz Available', date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), type: 'quiz' }
        ];
        
        // Process bookmarks (would typically come from user preferences API)
        const bookmarksData = [
          // For now, using some mock data as bookmarks API might not be implemented
          { id: 1, title: 'Important Lesson Notes', type: 'notes', courseId: courses[0]?.id },
          { id: 2, title: 'Useful Resource Link', type: 'resource', url: '#' },
          { id: 3, title: 'Practice Exercise', type: 'exercise', courseId: courses[1]?.id }
        ];
        
        // Process achievements from analytics data
        const achievementsData = [];
        if (dashboardAnalytics?.achievements) {
          achievementsData.push(...dashboardAnalytics.achievements.map(achievement => ({
            id: achievement.id,
            title: achievement.title,
            description: achievement.description,
            icon: achievement.icon || '🏆',
            earnedAt: achievement.earnedAt
          })));
        } else {
          // Fallback achievements based on progress
          if (progress.completedCourses > 0) {
            achievementsData.push({
              id: 1,
              title: 'Course Completer',
              description: `Completed ${progress.completedCourses} course${progress.completedCourses > 1 ? 's' : ''}`,
              icon: '🎓',
              earnedAt: new Date().toISOString()
            });
          }
          if (progress.averageProgress > 50) {
            achievementsData.push({
              id: 2,
              title: 'Progress Maker',
              description: `Achieved ${progress.averageProgress}% average progress`,
              icon: '📈',
              earnedAt: new Date().toISOString()
            });
          }
        }
        
        setRecommendations(recommendationsData);
        setSchedule(scheduleData);
        setBookmarks(bookmarksData);
        setAchievements(achievementsData);
      } catch (error) {
        console.error('Error loading additional data:', error);
        // Set empty arrays as fallback
        setRecommendations([]);
        setSchedule([]);
        setBookmarks([]);
        setAchievements([]);
      }
    };
    
    if (currentUser?.id && courses.length >= 0) {
      loadAdditionalData();
    }
  }, [currentUser?.id, courses, progress]);
  
  // Initial data fetch
  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);
  
  // Dashboard widgets configuration
  const dashboardWidgets = [
    { id: 'courses', title: t('student.widgets.courses'), content: <CourseAccess courses={courses} />, icon: <FaBook />, variant: "primary" },
    { id: 'progress', title: t('student.widgets.progress'), content: <LearningProgress progress={progress} />, icon: <FaChartLine />, variant: "success" },
    { id: 'schedule', title: t('student.widgets.schedule'), content: <div>Schedule content</div>, icon: <FaCalendarAlt />, variant: "info" },
    { id: 'achievements', title: t('student.widgets.achievements'), content: <div>Achievements content</div>, icon: <FaTrophy />, variant: "warning" }
  ];
  
  // Tab configuration
  const tabs = [
    { id: 'overview', label: t('student.tabs.overview'), icon: <FaChartLine /> },
    { id: 'courses', label: t('student.tabs.courses'), icon: <FaBook /> },
    { id: 'schedule', label: t('student.tabs.schedule'), icon: <FaCalendarAlt /> },
    { id: 'bookmarks', label: t('student.tabs.bookmarks'), icon: <FaBookmark /> },
    { id: 'recommendations', label: t('student.tabs.recommendations'), icon: <FaLightbulb /> },
    { id: 'community', label: t('student.tabs.community'), icon: <FaUsers /> },
    { id: 'achievements', label: t('student.tabs.achievements'), icon: <FaTrophy /> },
    { id: 'billing', label: t('student.tabs.billing'), icon: <FaCreditCard /> },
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

export default StudentDashboardHome;
