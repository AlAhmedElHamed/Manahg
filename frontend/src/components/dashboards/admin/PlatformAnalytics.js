import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LineChart, BarChart, PieChart } from '../../common/charts';
import './PlatformAnalytics.css';
import { getMockData } from '../../../mock-data/mockDataIntegration';
import useMockData from '../../../hooks/useMockData';

const PlatformAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMetric, setActiveMetric] = useState('users');
  
  const { t } = useTranslation();
  
  // Use the mock data hook for platform analytics
  const { isEnabled } = useMockData('admin');

  // Move fetchAnalyticsData outside useEffect with useCallback
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
        
        // Get data from our centralized mock data system
        // In a real implementation, this would be an API call with the timeRange parameter
        const mockData = isEnabled ? getMockData('platform', { timeRange }) : {
          users: {
            total: 12458,
            active: 8734,
            growth: 12.4,
            trend: 'up',
            newUsers: 876,
            churnRate: 2.3,
            timeline: generateTimelineData(timeRange, 'users'),
            byRole: [
              { name: 'Students', value: 11245 },
              { name: 'Instructors', value: 1124 },
              { name: 'Admins', value: 89 }
            ],
            byPlan: [
              { name: 'Free', value: 8245 },
              { name: 'Basic', value: 2456 },
              { name: 'Pro', value: 1568 },
              { name: 'Enterprise', value: 189 }
            ],
            byLocation: [
              { name: 'North America', value: 5678 },
              { name: 'Europe', value: 3245 },
              { name: 'Asia', value: 2134 },
              { name: 'South America', value: 876 },
              { name: 'Africa', value: 345 },
              { name: 'Oceania', value: 180 }
            ]
          },
          revenue: {
            total: 1245800,
            growth: 18.7,
            trend: 'up',
            mrr: 187500,
            arr: 2250000,
            timeline: generateTimelineData(timeRange, 'revenue'),
            byPlan: [
              { name: 'Basic', value: 245600 },
              { name: 'Pro', value: 784500 },
              { name: 'Enterprise', value: 215700 }
            ],
            byPaymentMethod: [
              { name: 'Credit Card', value: 865400 },
              { name: 'PayPal', value: 245600 },
              { name: 'Bank Transfer', value: 134800 }
            ]
          },
          courses: {
            total: 1876,
            active: 1543,
            growth: 8.2,
            trend: 'up',
            published: 1245,
            drafts: 631,
            timeline: generateTimelineData(timeRange, 'courses'),
            byCategory: [
              { name: 'Development', value: 456 },
              { name: 'Business', value: 345 },
              { name: 'Design', value: 287 },
              { name: 'Marketing', value: 245 },
              { name: 'Photography', value: 187 },
              { name: 'Music', value: 156 },
              { name: 'Health', value: 123 },
              { name: 'Other', value: 77 }
            ],
            byRating: [
              { name: '5 Stars', value: 567 },
              { name: '4 Stars', value: 456 },
              { name: '3 Stars', value: 187 },
              { name: '2 Stars', value: 23 },
              { name: '1 Star', value: 12 }
            ]
          },
          system: {
            uptime: 99.98,
            responseTime: 187, // ms
            errorRate: 0.05,
            timeline: generateTimelineData(timeRange, 'system'),
            byEndpoint: [
              { name: '/api/courses', value: 245 },
              { name: '/api/users', value: 187 },
              { name: '/api/auth', value: 156 },
              { name: '/api/payments', value: 123 },
              { name: '/api/analytics', value: 98 }
            ],
            byStatus: [
              { name: '200 OK', value: 95.4 },
              { name: '201 Created', value: 3.2 },
              { name: '400 Bad Request', value: 0.8 },
              { name: '401 Unauthorized', value: 0.4 },
              { name: '404 Not Found', value: 0.1 },
              { name: '500 Server Error', value: 0.1 }
            ]
          }
        };
        
        setAnalyticsData(mockData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching analytics data', error);
        setLoading(false);
      }
  }, [timeRange, isEnabled]);
  
  // Use the memoized fetchAnalyticsData function in useEffect
  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);
  
  // Helper function to generate timeline data
  const generateTimelineData = useCallback((range, metric) => {
    const now = new Date();
    const data = [];
    let days;
    
    switch (range) {
      case '7d':
        days = 7;
        break;
      case '30d':
        days = 30;
        break;
      case '90d':
        days = 90;
        break;
      case '1y':
        days = 365;
        break;
      default:
        days = 30;
    }
    
    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      let value;
      
      switch (metric) {
        case 'users':
          value = 300 + Math.floor(Math.random() * 100);
          value = Math.floor(value * (1 + (days - i) * 0.01));
          break;
        case 'revenue':
          value = 7000 + Math.floor(Math.random() * 3000);
          value = Math.floor(value * (1 + (days - i) * 0.003));
          break;
        case 'courses':
          value = 50 + Math.floor(Math.random() * 20);
          value = Math.floor(value * (1 + (days - i) * 0.002));
          break;
        case 'system':
          // For system metrics like response time (ms)
          value = 180 + Math.floor(Math.random() * 20);
          break;
        default:
          value = Math.floor(Math.random() * 1000);
      }
      
      data.push({
        date: date.toISOString().split('T')[0],
        value
      });
    }
    
    return data;
  }, []);
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };
  
  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value);
  };
  
  const renderMetricOverview = () => {
    if (!analyticsData || !analyticsData[activeMetric]) return null;
    
    const data = analyticsData[activeMetric];
    
    return (
      <div className="metric-overview">
        <div className="metric-cards">
          {activeMetric === 'users' && (
            <>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.totalUsers')}</div>
                <div className="metric-value">{formatNumber(data.total)}</div>
                <div className={`metric-trend ${data.trend}`}>
                  {data.trend === 'up' ? '↑' : '↓'} {data.growth}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.activeUsers')}</div>
                <div className="metric-value">{formatNumber(data.active)}</div>
                <div className="metric-subtitle">
                  {Math.round((data.active / data.total) * 100)}% {t('admin.analytics.ofTotal')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.newUsers')}</div>
                <div className="metric-value">{formatNumber(data.newUsers)}</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.lastPeriod', { period: timeRange })}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.churnRate')}</div>
                <div className="metric-value">{data.churnRate}%</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.lastPeriod', { period: timeRange })}
                </div>
              </div>
            </>
          )}
          
          {activeMetric === 'revenue' && (
            <>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.totalRevenue')}</div>
                <div className="metric-value">{formatCurrency(data.total)}</div>
                <div className={`metric-trend ${data.trend}`}>
                  {data.trend === 'up' ? '↑' : '↓'} {data.growth}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.mrr')}</div>
                <div className="metric-value">{formatCurrency(data.mrr)}</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.monthlyRecurringRevenue')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.arr')}</div>
                <div className="metric-value">{formatCurrency(data.arr)}</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.annualRecurringRevenue')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.averageRevenue')}</div>
                <div className="metric-value">
                  {formatCurrency(data.total / analyticsData.users.total)}
                </div>
                <div className="metric-subtitle">
                  {t('admin.analytics.perUser')}
                </div>
              </div>
            </>
          )}
          
          {activeMetric === 'courses' && (
            <>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.totalCourses')}</div>
                <div className="metric-value">{formatNumber(data.total)}</div>
                <div className={`metric-trend ${data.trend}`}>
                  {data.trend === 'up' ? '↑' : '↓'} {data.growth}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.publishedCourses')}</div>
                <div className="metric-value">{formatNumber(data.published)}</div>
                <div className="metric-subtitle">
                  {Math.round((data.published / data.total) * 100)}% {t('admin.analytics.ofTotal')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.draftCourses')}</div>
                <div className="metric-value">{formatNumber(data.drafts)}</div>
                <div className="metric-subtitle">
                  {Math.round((data.drafts / data.total) * 100)}% {t('admin.analytics.ofTotal')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.averageRating')}</div>
                <div className="metric-value">4.7</div>
                <div className="metric-subtitle">
                  <span className="rating-stars">★★★★★</span>
                </div>
              </div>
            </>
          )}
          
          {activeMetric === 'system' && (
            <>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.systemUptime')}</div>
                <div className="metric-value">{data.uptime}%</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.lastPeriod', { period: timeRange })}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.responseTime')}</div>
                <div className="metric-value">{data.responseTime} ms</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.averageApiResponse')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.errorRate')}</div>
                <div className="metric-value">{data.errorRate}%</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.apiRequests')}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-title">{t('admin.analytics.serverLoad')}</div>
                <div className="metric-value">42%</div>
                <div className="metric-subtitle">
                  {t('admin.analytics.averageCpuUsage')}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };
  
  const renderCharts = () => {
    if (!analyticsData || !analyticsData[activeMetric]) return null;
    
    const data = analyticsData[activeMetric];
    
    return (
      <div className="analytics-charts">
        <div className="chart-row">
          <div className="chart-container timeline-chart">
            <h3>{t(`admin.analytics.${activeMetric}OverTime`)}</h3>
            <LineChart 
              data={data.timeline}
              xKey="date"
              yKey="value"
              color={getMetricColor(activeMetric)}
              height={300}
              yAxisFormatter={activeMetric === 'revenue' ? formatCurrency : formatNumber}
            />
          </div>
        </div>
        
        <div className="chart-row">
          {activeMetric === 'users' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.usersByRole')}</h3>
                <PieChart 
                  data={data.byRole}
                  nameKey="name"
                  valueKey="value"
                  height={300}
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.usersByPlan')}</h3>
                <BarChart 
                  data={data.byPlan}
                  xKey="name"
                  yKey="value"
                  height={300}
                />
              </div>
            </>
          )}
          
          {activeMetric === 'revenue' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.revenueByPlan')}</h3>
                <PieChart 
                  data={data.byPlan}
                  nameKey="name"
                  valueKey="value"
                  height={300}
                  valueFormatter={formatCurrency}
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.revenueByPaymentMethod')}</h3>
                <BarChart 
                  data={data.byPaymentMethod}
                  xKey="name"
                  yKey="value"
                  height={300}
                  yAxisFormatter={formatCurrency}
                />
              </div>
            </>
          )}
          
          {activeMetric === 'courses' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.coursesByCategory')}</h3>
                <PieChart 
                  data={data.byCategory}
                  nameKey="name"
                  valueKey="value"
                  height={300}
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.coursesByRating')}</h3>
                <BarChart 
                  data={data.byRating}
                  xKey="name"
                  yKey="value"
                  height={300}
                />
              </div>
            </>
          )}
          
          {activeMetric === 'system' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.responseTimeByEndpoint')}</h3>
                <BarChart 
                  data={data.byEndpoint}
                  xKey="name"
                  yKey="value"
                  height={300}
                  yAxisLabel="ms"
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.requestsByStatus')}</h3>
                <PieChart 
                  data={data.byStatus}
                  nameKey="name"
                  valueKey="value"
                  height={300}
                  valueFormatter={(value) => `${value}%`}
                />
              </div>
            </>
          )}
        </div>
      </div>
    );
  };
  
  // Helper function to get color for metric
  const getMetricColor = (metric) => {
    switch (metric) {
      case 'users':
        return '#4285F4'; // Blue
      case 'revenue':
        return '#34A853'; // Green
      case 'courses':
        return '#FBBC05'; // Yellow
      case 'system':
        return '#EA4335'; // Red
      default:
        return '#4285F4'; // Default blue
    }
  };
  
  if (loading) {
    return <div className="loading-state">Loading analytics data...</div>;
  }
  
  return (
    <div className="platform-analytics">
      <div className="analytics-header">
        <h2>{t('admin.analytics.title')}</h2>
        <div className="time-range-selector">
          <button 
            className={`time-range-btn ${timeRange === '7d' ? 'active' : ''}`}
            onClick={() => setTimeRange('7d')}
          >
            {t('admin.analytics.last7Days')}
          </button>
          <button 
            className={`time-range-btn ${timeRange === '30d' ? 'active' : ''}`}
            onClick={() => setTimeRange('30d')}
          >
            {t('admin.analytics.last30Days')}
          </button>
          <button 
            className={`time-range-btn ${timeRange === '90d' ? 'active' : ''}`}
            onClick={() => setTimeRange('90d')}
          >
            {t('admin.analytics.last90Days')}
          </button>
          <button 
            className={`time-range-btn ${timeRange === '1y' ? 'active' : ''}`}
            onClick={() => setTimeRange('1y')}
          >
            {t('admin.analytics.lastYear')}
          </button>
        </div>
      </div>
      
      <div className="metrics-selector">
        <button 
          className={`metric-btn ${activeMetric === 'users' ? 'active' : ''}`}
          onClick={() => setActiveMetric('users')}
          style={{ '--metric-color': getMetricColor('users') }}
        >
          <i className="fas fa-users"></i>
          {t('admin.analytics.users')}
        </button>
        <button 
          className={`metric-btn ${activeMetric === 'revenue' ? 'active' : ''}`}
          onClick={() => setActiveMetric('revenue')}
          style={{ '--metric-color': getMetricColor('revenue') }}
        >
          <i className="fas fa-dollar-sign"></i>
          {t('admin.analytics.revenue')}
        </button>
        <button 
          className={`metric-btn ${activeMetric === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveMetric('courses')}
          style={{ '--metric-color': getMetricColor('courses') }}
        >
          <i className="fas fa-book"></i>
          {t('admin.analytics.courses')}
        </button>
        <button 
          className={`metric-btn ${activeMetric === 'system' ? 'active' : ''}`}
          onClick={() => setActiveMetric('system')}
          style={{ '--metric-color': getMetricColor('system') }}
        >
          <i className="fas fa-server"></i>
          {t('admin.analytics.system')}
        </button>
      </div>
      
      {renderMetricOverview()}
      {renderCharts()}
      
      <div className="analytics-footer">
        <div className="export-options">
          <button className="export-btn">
            <i className="fas fa-file-csv"></i> {t('admin.analytics.exportCsv')}
          </button>
          <button className="export-btn">
            <i className="fas fa-file-pdf"></i> {t('admin.analytics.exportPdf')}
          </button>
          <button className="export-btn">
            <i className="fas fa-print"></i> {t('admin.analytics.print')}
          </button>
        </div>
        <div className="data-timestamp">
          {t('admin.analytics.lastUpdated')}: {new Date().toLocaleString()}
        </div>
      </div>
    </div>
  );
};

export default PlatformAnalytics;
