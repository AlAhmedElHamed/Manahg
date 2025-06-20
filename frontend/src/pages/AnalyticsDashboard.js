import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, Tab, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import LanguageSelector from '../components/common/LanguageSelector';
import AnalyticsFilter from '../components/analytics/filters/AnalyticsFilter';
import SummaryCards from '../components/analytics/SummaryCards';
import SalesChart from '../components/analytics/charts/SalesChart';
import EngagementChart from '../components/analytics/charts/EngagementChart';
import FunnelConversionChart from '../components/analytics/charts/FunnelConversionChart';
import CoursePerformanceChart from '../components/analytics/charts/CoursePerformanceChart';
import CustomReportGenerator from '../components/analytics/reports/CustomReportGenerator';
import DataExport from '../components/analytics/reports/DataExport';

import './AnalyticsDashboard.css';

const AnalyticsDashboard = () => {
  const { t } = useTranslation('analytics');
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({
    timeRange: '30d',
    category: 'all',
    compareWith: 'none'
  });
  
  // State for analytics data
  const [analyticsData, setAnalyticsData] = useState({
    sales: [],
    engagement: [],
    funnels: [],
    courses: [],
    students: []
  });
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Fetch analytics data from API
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Construct query parameters from filters
        const params = new URLSearchParams({
          timeRange: filters.timeRange,
          category: filters.category,
          compareWith: filters.compareWith
        });
        
        // Fetch all analytics data in parallel
        const [salesResponse, engagementResponse, funnelsResponse, coursesResponse, studentsResponse] = await Promise.all([
          axios.get(`/api/analytics/sales?${params}`),
          axios.get(`/api/analytics/engagement?${params}`),
          axios.get(`/api/analytics/funnels?${params}`),
          axios.get(`/api/analytics/courses?${params}`),
          axios.get(`/api/analytics/students?${params}`)
        ]);
        
        setAnalyticsData({
          sales: salesResponse.data,
          engagement: engagementResponse.data,
          funnels: funnelsResponse.data,
          courses: coursesResponse.data,
          students: studentsResponse.data
        });
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setError(t('analytics.fetchError'));
        setLoading(false);
      }
    };
    
    fetchAnalyticsData();
  }, [filters, t]);
  
  // Handle filter changes
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };
  
  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>{t('analytics.dashboardTitle')}</h1>
          <p>{t('analytics.dashboardDescription')}</p>
        </div>
        <div className="header-right">
          <LanguageSelector variant="dropdown" />
        </div>
      </div>
      
      <AnalyticsFilter onFilterChange={handleFilterChange} initialFilters={filters} />
      
      {/* Display error message if there's an error */}
      {error && (
        <Alert variant="danger" className="my-3">
          <Alert.Heading>{t('common.error')}</Alert.Heading>
          <p>{error}</p>
          <div className="d-flex justify-content-end">
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-outline-danger"
            >
              {t('common.retry')}
            </button>
          </div>
        </Alert>
      )}
      
      {/* Display loading spinner when loading */}
      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">{t('common.loading')}</span>
          </Spinner>
          <p className="mt-2">{t('analytics.loadingData')}</p>
        </div>
      ) : (
        <>
          <SummaryCards 
            salesData={analyticsData.sales} 
            engagementData={analyticsData.engagement} 
            funnelData={analyticsData.funnels} 
          />
          
          <Tabs
        activeKey={activeTab}
        onSelect={(key) => setActiveTab(key)}
        className="analytics-tabs"
      >
        <Tab eventKey="overview" title={t('analytics.overview')}>
          <div className="tab-content-container">
            <div className="chart-row">
              <div className="chart-container">
                <SalesChart data={analyticsData.sales} />
              </div>
            </div>
            
            <div className="chart-row">
              <div className="chart-container">
                <EngagementChart data={analyticsData.engagement} />
              </div>
            </div>
            
            <div className="chart-row">
              <div className="chart-container">
                <FunnelConversionChart data={analyticsData.funnels} />
              </div>
            </div>
            
            <div className="chart-row">
              <div className="chart-container">
                <CoursePerformanceChart data={analyticsData.courses} />
              </div>
            </div>
          </div>
        </Tab>
        
        <Tab eventKey="sales" title={t('analytics.salesAndRevenue')}>
          <div className="tab-content-container">
            <div className="chart-container full-width">
              <SalesChart data={analyticsData.sales} />
            </div>
          </div>
        </Tab>
        
        <Tab eventKey="engagement" title={t('analytics.studentEngagement')}>
          <div className="tab-content-container">
            <div className="chart-container full-width">
              <EngagementChart data={analyticsData.engagement} />
            </div>
          </div>
        </Tab>
        
        <Tab eventKey="funnels" title={t('analytics.funnelConversion')}>
          <div className="tab-content-container">
            <div className="chart-container full-width">
              <FunnelConversionChart data={analyticsData.funnels} />
            </div>
          </div>
        </Tab>
        
        <Tab eventKey="courses" title={t('analytics.coursePerformance')}>
          <div className="tab-content-container">
            <div className="chart-container full-width">
              <CoursePerformanceChart data={analyticsData.courses} />
            </div>
          </div>
        </Tab>
        
        <Tab eventKey="reports" title={t('analytics.customReports')}>
          <div className="tab-content-container">
            <CustomReportGenerator analyticsData={analyticsData} />
          </div>
        </Tab>
        
        <Tab eventKey="export" title={t('analytics.dataExport')}>
          <div className="tab-content-container">
            <DataExport analyticsData={analyticsData} />
          </div>
        </Tab>
      </Tabs>
        </>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
