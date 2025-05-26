import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, Tab } from 'react-bootstrap';
import LanguageSelector from '../components/common/LanguageSelector';
import AnalyticsFilter from '../components/analytics/filters/AnalyticsFilter';
import SummaryCards from '../components/analytics/SummaryCards';
import SalesChart from '../components/analytics/charts/SalesChart';
import EngagementChart from '../components/analytics/charts/EngagementChart';
import FunnelConversionChart from '../components/analytics/charts/FunnelConversionChart';
import CoursePerformanceChart from '../components/analytics/charts/CoursePerformanceChart';
import CustomReportGenerator from '../components/analytics/reports/CustomReportGenerator';
import DataExport from '../components/analytics/reports/DataExport';
import { 
  generateSalesData, 
  generateEngagementData, 
  generateFunnelData, 
  generateCourseData,
  generateStudentData
} from '../components/analytics/mockData';

import './AnalyticsDashboard.css';

const AnalyticsDashboard = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({
    timeRange: '30d',
    category: 'all',
    compareWith: 'none'
  });
  
  // Generate mock data
  const [analyticsData, setAnalyticsData] = useState({
    sales: generateSalesData(filters.timeRange),
    engagement: generateEngagementData(filters.timeRange),
    funnels: generateFunnelData(),
    courses: generateCourseData(),
    students: generateStudentData()
  });
  
  // Update data when filters change
  useEffect(() => {
    setAnalyticsData({
      sales: generateSalesData(filters.timeRange, filters.category),
      engagement: generateEngagementData(filters.timeRange, filters.category),
      funnels: generateFunnelData(),
      courses: generateCourseData(),
      students: generateStudentData()
    });
  }, [filters]);
  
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
    </div>
  );
};

export default AnalyticsDashboard;
