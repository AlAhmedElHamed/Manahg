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
import './analytics.css';
import RevenueAnalytics from './RevenueAnalytics';
import EngagementAnalytics from './EngagementAnalytics';
import TeacherPerformance from './TeacherPerformance';
import CoursePopularity from './CoursePopularity';

const SchoolAnalytics = () => {
  const { t } = useTranslation('analytics');
  const [activeTab, setActiveTab] = useState('revenue');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [timeframe, setTimeframe] = useState('month'); // 'week', 'month', 'quarter', 'year'

  useEffect(() => {
    // Fetch analytics data based on active tab
    const fetchAnalyticsData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        let data;
        
        // Fetch data based on active tab
        switch (activeTab) {
          case 'revenue':
            data = await getRevenueAnalytics({ timeframe });
            break;
          case 'engagement':
            data = await getEngagementAnalytics({ timeframe });
            break;
          case 'teachers':
            data = await getTeacherPerformanceAnalytics({ timeframe });
            break;
          case 'courses':
            data = await getCoursePopularityAnalytics({ timeframe });
            break;
          default:
            // Fetch all analytics data
            data = await getSchoolAnalytics({ timeframe });
        }
        
        if (data) {
          setAnalyticsData(data);
        } else {
          setError('No data available for the selected timeframe');
        }
      } catch (error) {
        console.error(`Error fetching ${activeTab} analytics data:`, error);
        setError(`Failed to load ${activeTab} analytics. Please try again.`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [activeTab, timeframe]);

  // Loading state
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }
  
  // Error state
  if (error && !analyticsData) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p className="error-message">{error}</p>
        <button 
          className="btn btn-primary retry-button"
          onClick={() => setActiveTab(activeTab)} // This will trigger a re-fetch
        >
          <FaSync className="icon-left" /> {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="school-analytics">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.analytics', 'School Analytics')}</h1>
          <p className="page-description">{t('school.analyticsDesc', 'Comprehensive analytics and insights for your school performance.')}</p>
        </div>
        
        {/* Timeframe selector */}
        <div className="timeframe-selector">
          <label htmlFor="timeframe">{t('analytics.timeframe', 'Timeframe')}:</label>
          <select 
            id="timeframe" 
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value)}
            className="form-control"
          >
            <option value="week">{t('analytics.week', 'Last Week')}</option>
            <option value="month">{t('analytics.month', 'Last Month')}</option>
            <option value="quarter">{t('analytics.quarter', 'Last Quarter')}</option>
            <option value="year">{t('analytics.year', 'Last Year')}</option>
          </select>
        </div>
      </div>

      <div className="analytics-tabs">
        <div 
          className={`tab-item ${activeTab === 'revenue' ? 'active' : ''}`}
          onClick={() => setActiveTab('revenue')}
        >
          <FaMoneyBillWave />
          <span>{t('school.revenueAnalytics', 'Revenue Analytics')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'engagement' ? 'active' : ''}`}
          onClick={() => setActiveTab('engagement')}
        >
          <FaUserGraduate />
          <span>{t('school.engagementMetrics', 'Engagement Metrics')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'teachers' ? 'active' : ''}`}
          onClick={() => setActiveTab('teachers')}
        >
          <FaChalkboardTeacher />
          <span>{t('school.teacherPerformance', 'Teacher Performance')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          <FaBook />
          <span>{t('school.coursePopularity', 'Course Popularity')}</span>
        </div>
      </div>

      <div className="tab-content">
        {/* Show loading indicator for specific tab content */}
        {isLoading && (
          <div className="content-loading">
            <div className="loading-spinner-small"></div>
            <p>{t('common.loadingData', 'Loading data...')}</p>
          </div>
        )}
        
        {/* Show error message for specific tab content */}
        {error && analyticsData && (
          <div className="content-error-message">
            <FaExclamationTriangle /> {error}
            <button 
              className="btn btn-link" 
              onClick={() => setActiveTab(activeTab)}
            >
              <FaSync /> {t('common.retry', 'Retry')}
            </button>
          </div>
        )}
        
        {/* Render appropriate component based on active tab */}
        {!isLoading && analyticsData && (
          <>
            {activeTab === 'revenue' && (
              <RevenueAnalytics data={analyticsData} />
            )}
            
            {activeTab === 'engagement' && (
              <EngagementAnalytics data={analyticsData} />
            )}
            
            {activeTab === 'teachers' && (
              <TeacherPerformance data={analyticsData} />
            )}
            
            {activeTab === 'courses' && (
              <CoursePopularity data={analyticsData} />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SchoolAnalytics;
