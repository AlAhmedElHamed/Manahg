import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LineChart, BarChart, PieChart } from '../../common/charts';
import './PlatformAnalytics.css';
import analyticsService from '../../../services/analyticsService';
import { useAuth } from '../../../contexts/AuthContext';

const PlatformAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMetric, setActiveMetric] = useState('users');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();
  const [, setError] = useState(null);

  // Move fetchAnalyticsData outside useEffect with useCallback
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
        
      // Get comprehensive analytics data from new service
      const [platformData, engagementData, revenueData, systemData] = await Promise.all([
        analyticsService.getPlatformAnalytics({ timeRange }),
        analyticsService.getUserEngagementAnalytics({ timeRange }),
        analyticsService.getAdminRevenueAnalytics({ timeRange }),
        analyticsService.getSystemPerformance({ timeRange })
      ]);
        
      // Transform API data to component format
      const analyticsData = {
        users: {
          total: platformData.users?.total || 0,
          active: platformData.users?.active || 0,
          newUsers: platformData.users?.newUsers || 0,
          churnRate: platformData.users?.churnRate || 0,
          growth: platformData.users?.growth || 0,
          trend: platformData.users?.trend || 'up'
        },
        revenue: {
          total: revenueData.total || 0,
          mrr: revenueData.mrr || 0,
          arr: revenueData.arr || 0,
          growth: revenueData.growth || 0,
          trend: revenueData.trend || 'up'
        },
        courses: {
          total: platformData.courses?.total || 0,
          active: platformData.courses?.active || 0,
          published: platformData.courses?.published || 0,
          enrollments: platformData.courses?.enrollments || 0,
          growth: platformData.courses?.growth || 0,
          trend: platformData.courses?.trend || 'up'
        },
        system: {
          responseTime: systemData.responseTime || 0,
          uptime: systemData.uptime || 100,
          errorRate: systemData.errorRate || 0,
          throughput: systemData.throughput || 0
        },
        engagement: {
          dailyActiveUsers: engagementData.dailyActiveUsers || 0,
          sessionDuration: engagementData.sessionDuration || 0,
          pageViews: engagementData.pageViews || 0,
          bounceRate: engagementData.bounceRate || 0
        }
      };
        
      setAnalyticsData(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setError(error.message || 'Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  }, [timeRange]);
  
  // Use the memoized fetchAnalyticsData function in useEffect
  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);
  
  // Generate timeline data for charts from analytics data
  const generateTimelineData = useCallback((metric) => {
    if (!analyticsData || !analyticsData[metric]) return [];
    
    // Use timeline data from API if available, otherwise generate placeholder
    const timelineData = analyticsData[metric].timeline || [];
    
    if (timelineData.length > 0) {
      return timelineData.map(item => ({
        date: item.date,
        value: item.value
      }));
    }
    
    // Fallback: generate basic timeline structure
    const data = [];
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const baseValue = analyticsData[metric].total || 0;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toISOString().split('T')[0],
        value: Math.floor(baseValue / days) // Distribute total evenly
      });
    }
    
    return data;
  }, [analyticsData, timeRange]);
  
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
    const timelineData = generateTimelineData(activeMetric);
    
    // Prepare data for LineChart component
    const chartLabels = timelineData.map(item => item.date);
    const chartDatasets = [{
      label: t(`admin.analytics.${activeMetric}`),
      data: timelineData.map(item => item.value),
      borderColor: getMetricColor(activeMetric),
      backgroundColor: getMetricColor(activeMetric) + '20', // Add transparency
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.4
    }];
    
    return (
      <div className="analytics-charts">
        <div className="chart-row">
          <div className="chart-container timeline-chart">
            <h3>{t(`admin.analytics.${activeMetric}OverTime`)}</h3>
            <LineChart 
              labels={chartLabels}
              datasets={chartDatasets}
              height="300px"
              options={{
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: activeMetric === 'revenue' ? formatCurrency : formatNumber
                    }
                  }
                }
              }}
            />
          </div>
        </div>
        
        <div className="chart-row">
          {activeMetric === 'users' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.usersByRole')}</h3>
                <PieChart 
                  labels={data.byRole ? data.byRole.map(item => item.name) : []}
                  data={data.byRole ? data.byRole.map(item => item.value) : []}
                  backgroundColor={['#4285F4', '#34A853', '#FBBC05', '#EA4335', '#9AA0A6']}
                  height="300px"
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.usersByPlan')}</h3>
                <BarChart 
                  labels={data.byPlan ? data.byPlan.map(item => item.name) : []}
                  datasets={[{
                    label: t('admin.analytics.users'),
                    data: data.byPlan ? data.byPlan.map(item => item.value) : [],
                    backgroundColor: getMetricColor('users')
                  }]}
                  height="300px"
                />
              </div>
            </>
          )}
          
          {activeMetric === 'revenue' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.revenueByPlan')}</h3>
                <PieChart 
                  labels={data.byPlan ? data.byPlan.map(item => item.name) : []}
                  data={data.byPlan ? data.byPlan.map(item => item.value) : []}
                  backgroundColor={['#34A853', '#4285F4', '#FBBC05', '#EA4335', '#9AA0A6']}
                  height="300px"
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.revenueByPaymentMethod')}</h3>
                <BarChart 
                  labels={data.byPaymentMethod ? data.byPaymentMethod.map(item => item.name) : []}
                  datasets={[{
                    label: t('admin.analytics.revenue'),
                    data: data.byPaymentMethod ? data.byPaymentMethod.map(item => item.value) : [],
                    backgroundColor: getMetricColor('revenue')
                  }]}
                  height="300px"
                  options={{
                    scales: {
                      y: {
                        ticks: {
                          callback: formatCurrency
                        }
                      }
                    }
                  }}
                />
              </div>
            </>
          )}
          
          {activeMetric === 'courses' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.coursesByCategory')}</h3>
                <PieChart 
                  labels={data.byCategory ? data.byCategory.map(item => item.name) : []}
                  data={data.byCategory ? data.byCategory.map(item => item.value) : []}
                  backgroundColor={['#FBBC05', '#4285F4', '#34A853', '#EA4335', '#9AA0A6']}
                  height="300px"
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.coursesByRating')}</h3>
                <BarChart 
                  labels={data.byRating ? data.byRating.map(item => item.name) : []}
                  datasets={[{
                    label: t('admin.analytics.courses'),
                    data: data.byRating ? data.byRating.map(item => item.value) : [],
                    backgroundColor: getMetricColor('courses')
                  }]}
                  height="300px"
                />
              </div>
            </>
          )}
          
          {activeMetric === 'system' && (
            <>
              <div className="chart-container">
                <h3>{t('admin.analytics.responseTimeByEndpoint')}</h3>
                <BarChart 
                  labels={data.byEndpoint ? data.byEndpoint.map(item => item.name) : []}
                  datasets={[{
                    label: 'Response Time (ms)',
                    data: data.byEndpoint ? data.byEndpoint.map(item => item.value) : [],
                    backgroundColor: getMetricColor('system')
                  }]}
                  height="300px"
                  options={{
                    scales: {
                      y: {
                        title: {
                          display: true,
                          text: 'ms'
                        }
                      }
                    }
                  }}
                />
              </div>
              <div className="chart-container">
                <h3>{t('admin.analytics.requestsByStatus')}</h3>
                <PieChart 
                  labels={data.byStatus ? data.byStatus.map(item => item.name) : []}
                  data={data.byStatus ? data.byStatus.map(item => item.value) : []}
                  backgroundColor={['#34A853', '#FBBC05', '#EA4335', '#9AA0A6']}
                  height="300px"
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

