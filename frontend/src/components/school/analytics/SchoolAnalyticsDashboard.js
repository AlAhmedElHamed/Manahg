import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaChartLine, FaMoneyBillWave, FaUserGraduate, 
  FaChalkboardTeacher, FaBook, FaExclamationTriangle, 
  FaSync 
} from 'react-icons/fa';
import { 
  getSchoolAnalytics, 
  getRevenueAnalytics,
  getEngagementAnalytics,
  getTeacherPerformanceAnalytics,
  getCoursePopularityAnalytics
} from '../../../services/schoolService';
import analyticsService from '../../../services/analyticsService';
import './analytics.css';
import RevenueAnalytics from './RevenueAnalytics';
import EngagementAnalytics from './EngagementAnalytics';
import TeacherPerformance from './TeacherPerformance';
import CoursePopularity from './CoursePopularity';

const SchoolAnalyticsDashboard = () => {
  const { t } = useTranslation('analytics');
  const [activeTab, setActiveTab] = useState('overview');
  const [overviewData, setOverviewData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [engagementData, setEngagementData] = useState(null);
  const [teacherData, setTeacherData] = useState(null);
  const [courseData, setCourseData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('month'); // 'week', 'month', 'quarter', 'year'

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch overview data using analytics service
        const [overview, schoolAnalytics] = await Promise.all([
          getSchoolAnalytics(dateRange),
          analyticsService.getSchoolAnalytics(dateRange)
        ]);
        
        // Merge data from both sources
        const mergedOverview = {
          ...overview,
          ...schoolAnalytics,
          totalRevenue: schoolAnalytics.revenueStats?.totalRevenue || overview.totalRevenue,
          totalStudents: schoolAnalytics.studentStats?.totalStudents || overview.totalStudents,
          totalTeachers: schoolAnalytics.teacherStats?.totalTeachers || overview.totalTeachers,
          totalCourses: schoolAnalytics.courseStats?.totalCourses || overview.totalCourses
        };
        
        setOverviewData(mergedOverview);

        // Fetch data for the active tab
        if (activeTab === 'revenue' || activeTab === 'overview') {
          const [revenue, revenueAnalytics] = await Promise.all([
            getRevenueAnalytics(dateRange),
            analyticsService.getRevenueAnalytics(dateRange)
          ]);
          setRevenueData({ ...revenue, ...revenueAnalytics });
        }
        
        if (activeTab === 'engagement' || activeTab === 'overview') {
          const [engagement, engagementAnalytics] = await Promise.all([
            getEngagementAnalytics(dateRange),
            analyticsService.getStudentEngagementAnalytics(dateRange)
          ]);
          setEngagementData({ ...engagement, ...engagementAnalytics });
        }
        
        if (activeTab === 'teachers' || activeTab === 'overview') {
          const [teachers, teacherAnalytics] = await Promise.all([
            getTeacherPerformanceAnalytics(dateRange),
            analyticsService.getInstructorAnalytics(dateRange)
          ]);
          setTeacherData({ ...teachers, ...teacherAnalytics });
        }
        
        if (activeTab === 'courses' || activeTab === 'overview') {
          const [courses, courseAnalytics] = await Promise.all([
            getCoursePopularityAnalytics(dateRange),
            analyticsService.getCourseAnalytics(dateRange)
          ]);
          setCourseData({ ...courses, ...courseAnalytics });
        }
      } catch (error) {
        console.error('Error fetching analytics data:', error);
        setError('Failed to load analytics data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [activeTab, dateRange]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleDateRangeChange = (range) => {
    setDateRange(range);
  };

  if (isLoading && !overviewData) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading analytics data...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <h2>{t('common.error', 'Error')}</h2>
        <p>{error}</p>
        <button 
          className="retry-button" 
          onClick={() => {
            setError(null);
            setIsLoading(true);
            // Re-fetch data
          }}
        >
          <FaSync />
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.analytics', 'School Analytics')}</h1>
          <p className="page-description">{t('school.analyticsDesc', 'View comprehensive analytics and insights about your school performance.')}</p>
        </div>
        <div className="header-actions">
          <div className="date-range-selector">
            <span>{t('common.dateRange', 'Date Range')}:</span>
            <select 
              value={dateRange} 
              onChange={(e) => handleDateRangeChange(e.target.value)}
            >
              <option value="week">{t('common.lastWeek', 'Last Week')}</option>
              <option value="month">{t('common.lastMonth', 'Last Month')}</option>
              <option value="quarter">{t('common.lastQuarter', 'Last Quarter')}</option>
              <option value="year">{t('common.lastYear', 'Last Year')}</option>
            </select>
          </div>
        </div>
      </div>

      {overviewData && (
        <div className="analytics-overview">
          <div className="stat-card">
            <div className="stat-icon revenue">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">${overviewData.totalRevenue.toLocaleString()}</h3>
              <p className="stat-label">{t('analytics.totalRevenue', 'Total Revenue')}</p>
              <div className={`stat-change ${overviewData.revenueChange >= 0 ? 'positive' : 'negative'}`}>
                {overviewData.revenueChange >= 0 ? '+' : ''}{overviewData.revenueChange}%
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon students">
              <FaUserGraduate />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{overviewData.totalStudents.toLocaleString()}</h3>
              <p className="stat-label">{t('analytics.totalStudents', 'Total Students')}</p>
              <div className={`stat-change ${overviewData.studentsChange >= 0 ? 'positive' : 'negative'}`}>
                {overviewData.studentsChange >= 0 ? '+' : ''}{overviewData.studentsChange}%
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon teachers">
              <FaChalkboardTeacher />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{overviewData.totalTeachers.toLocaleString()}</h3>
              <p className="stat-label">{t('analytics.totalTeachers', 'Total Instructors')}</p>
              <div className={`stat-change ${overviewData.teachersChange >= 0 ? 'positive' : 'negative'}`}>
                {overviewData.teachersChange >= 0 ? '+' : ''}{overviewData.teachersChange}%
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon courses">
              <FaBook />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{overviewData.totalCourses.toLocaleString()}</h3>
              <p className="stat-label">{t('analytics.totalCourses', 'Total Courses')}</p>
              <div className={`stat-change ${overviewData.coursesChange >= 0 ? 'positive' : 'negative'}`}>
                {overviewData.coursesChange >= 0 ? '+' : ''}{overviewData.coursesChange}%
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="analytics-tabs">
        <div 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => handleTabChange('overview')}
        >
          <FaChartLine />
          <span>{t('analytics.overview', 'Overview')}</span>
        </div>
        <div 
          className={`tab ${activeTab === 'revenue' ? 'active' : ''}`}
          onClick={() => handleTabChange('revenue')}
        >
          <FaMoneyBillWave />
          <span>{t('analytics.revenue', 'Revenue')}</span>
        </div>
        <div 
          className={`tab ${activeTab === 'engagement' ? 'active' : ''}`}
          onClick={() => handleTabChange('engagement')}
        >
          <FaUserGraduate />
          <span>{t('analytics.engagement', 'Engagement')}</span>
        </div>
        <div 
          className={`tab ${activeTab === 'teachers' ? 'active' : ''}`}
          onClick={() => handleTabChange('teachers')}
        >
          <FaChalkboardTeacher />
          <span>{t('analytics.teachers', 'Instructors')}</span>
        </div>
        <div 
          className={`tab ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => handleTabChange('courses')}
        >
          <FaBook />
          <span>{t('analytics.courses', 'Courses')}</span>
        </div>
      </div>

      <div className="analytics-content">
        {activeTab === 'overview' && (
          <div className="overview-content">
            {revenueData && <RevenueAnalytics data={revenueData} compact={true} />}
            {engagementData && <EngagementAnalytics data={engagementData} compact={true} />}
            {teacherData && <TeacherPerformance data={teacherData} compact={true} />}
            {courseData && <CoursePopularity data={courseData} compact={true} />}
          </div>
        )}
        
        {activeTab === 'revenue' && revenueData && (
          <RevenueAnalytics data={revenueData} compact={false} />
        )}
        
        {activeTab === 'engagement' && engagementData && (
          <EngagementAnalytics data={engagementData} compact={false} />
        )}
        
        {activeTab === 'teachers' && teacherData && (
          <TeacherPerformance data={teacherData} compact={false} />
        )}
        
        {activeTab === 'courses' && courseData && (
          <CoursePopularity data={courseData} compact={false} />
        )}
        
        {isLoading && (
          <div className="tab-loading">
            <div className="loading-spinner small"></div>
            <p>{t('common.updatingData', 'Updating data...')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchoolAnalyticsDashboard;
