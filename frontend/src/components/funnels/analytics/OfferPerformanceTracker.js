import React, { useState, useEffect } from 'react';
import { 
  FaChartLine, FaUsers, FaDollarSign, FaPercent, FaClock,
  FaArrowUp, FaArrowDown, FaEye, FaMousePointer, FaShoppingCart,
  FaCalendarAlt, FaFilter, FaDownload, FaRefresh, FaTrendingUp,
  FaTrendingDown, FaEquals, FaChartBar, FaChartPie, FaTable
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './OfferPerformanceTracker.css';

const OfferPerformanceTracker = ({ 
  offerId,
  dateRange = '7d',
  onDateRangeChange,
  onExportData 
}) => {
  const { t } = useTranslation('analytics');
  const [viewMode, setViewMode] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('conversion');
  
  // State for analytics data from API
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Mock performance data (fallback)
  const [mockPerformanceData] = useState({
    overview: {
      totalViews: 15420,
      totalClicks: 2847,
      totalConversions: 456,
      totalRevenue: 45600,
      conversionRate: 16.02,
      clickThroughRate: 18.46,
      averageOrderValue: 100,
      revenuePerVisitor: 2.96
    },
    trends: {
      views: {
        current: 15420,
        previous: 13890,
        change: 11.01,
        trend: 'up'
      },
      clicks: {
        current: 2847,
        previous: 2654,
        change: 7.27,
        trend: 'up'
      },
      conversions: {
        current: 456,
        previous: 398,
        change: 14.57,
        trend: 'up'
      },
      revenue: {
        current: 45600,
        previous: 39800,
        change: 14.57,
        trend: 'up'
      }
    },
    timeSeriesData: [
      { date: '2024-01-01', views: 1200, clicks: 220, conversions: 35, revenue: 3500 },
      { date: '2024-01-02', views: 1350, clicks: 245, conversions: 42, revenue: 4200 },
      { date: '2024-01-03', views: 1180, clicks: 210, conversions: 38, revenue: 3800 },
      { date: '2024-01-04', views: 1420, clicks: 280, conversions: 48, revenue: 4800 },
      { date: '2024-01-05', views: 1650, clicks: 315, conversions: 55, revenue: 5500 },
      { date: '2024-01-06', views: 1580, clicks: 298, conversions: 52, revenue: 5200 },
      { date: '2024-01-07', views: 1740, clicks: 340, conversions: 58, revenue: 5800 }
    ],
    demographics: {
      ageGroups: [
        { range: '18-24', percentage: 15, conversions: 68 },
        { range: '25-34', percentage: 35, conversions: 160 },
        { range: '35-44', percentage: 28, conversions: 128 },
        { range: '45-54', percentage: 15, conversions: 68 },
        { range: '55+', percentage: 7, conversions: 32 }
      ],
      locations: [
        { country: 'United States', percentage: 45, conversions: 205 },
        { country: 'Canada', percentage: 12, conversions: 55 },
        { country: 'United Kingdom', percentage: 10, conversions: 46 },
        { country: 'Australia', percentage: 8, conversions: 36 },
        { country: 'Germany', percentage: 7, conversions: 32 },
        { country: 'Others', percentage: 18, conversions: 82 }
      ],
      devices: [
        { type: 'Desktop', percentage: 52, conversions: 237 },
        { type: 'Mobile', percentage: 38, conversions: 173 },
        { type: 'Tablet', percentage: 10, conversions: 46 }
      ]
    },
    funnelAnalysis: {
      steps: [
        { name: 'Page View', count: 15420, percentage: 100, dropOff: 0 },
        { name: 'Offer View', count: 8950, percentage: 58.05, dropOff: 41.95 },
        { name: 'Click CTA', count: 2847, percentage: 18.46, dropOff: 68.20 },
        { name: 'Add to Cart', count: 1420, percentage: 9.21, dropOff: 50.12 },
        { name: 'Checkout', count: 680, percentage: 4.41, dropOff: 52.11 },
        { name: 'Purchase', count: 456, percentage: 2.96, dropOff: 32.94 }
      ]
    },
    abTestResults: {
      variants: [
        {
          name: 'Original',
          traffic: 50,
          views: 7710,
          conversions: 218,
          conversionRate: 2.83,
          revenue: 21800,
          confidence: 95
        },
        {
          name: 'Variant A',
          traffic: 50,
          views: 7710,
          conversions: 238,
          conversionRate: 3.09,
          revenue: 23800,
          confidence: 95
        }
      ],
      winner: 'Variant A',
      improvement: 9.17,
      significance: true
    }
  });
  
  // Load analytics data on component mount
  useEffect(() => {
    loadAnalyticsData();
  }, [offerId, dateRange]);
  
  // Load analytics data from API
  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [offerAnalytics, funnelAnalytics, engagementData] = await Promise.all([
        courseFunnelsService.getOfferAnalytics(offerId, { dateRange }),
        courseFunnelsService.getFunnelAnalytics(offerId, { dateRange }),
        courseFunnelsService.getEngagementAnalytics({ offerId, dateRange })
      ]);
      
      if (offerAnalytics.success && funnelAnalytics.success && engagementData.success) {
        // Transform and combine API data
        const transformedData = {
          overview: {
            totalViews: offerAnalytics.data.views || 0,
            totalClicks: offerAnalytics.data.clicks || 0,
            totalConversions: offerAnalytics.data.conversions || 0,
            totalRevenue: offerAnalytics.data.revenue || 0,
            clickThroughRate: offerAnalytics.data.ctr || 0,
            conversionRate: offerAnalytics.data.conversionRate || 0,
            averageOrderValue: offerAnalytics.data.aov || 0,
            revenuePerVisitor: offerAnalytics.data.rpv || 0
          },
          trends: {
            views: {
              current: offerAnalytics.data.views || 0,
              previous: offerAnalytics.data.previousViews || 0,
              change: offerAnalytics.data.trends?.views || 0,
              trend: offerAnalytics.data.trends?.viewsTrend || 'up'
            },
            clicks: {
              current: offerAnalytics.data.clicks || 0,
              previous: offerAnalytics.data.previousClicks || 0,
              change: offerAnalytics.data.trends?.clicks || 0,
              trend: offerAnalytics.data.trends?.clicksTrend || 'up'
            },
            conversions: {
              current: offerAnalytics.data.conversions || 0,
              previous: offerAnalytics.data.previousConversions || 0,
              change: offerAnalytics.data.trends?.conversions || 0,
              trend: offerAnalytics.data.trends?.conversionsTrend || 'up'
            },
            revenue: {
              current: offerAnalytics.data.revenue || 0,
              previous: offerAnalytics.data.previousRevenue || 0,
              change: offerAnalytics.data.trends?.revenue || 0,
              trend: offerAnalytics.data.trends?.revenueTrend || 'up'
            }
          },
          timeSeriesData: offerAnalytics.data.timeSeries || [],
          demographics: {
            ageGroups: engagementData.data.demographics?.age || [],
            locations: engagementData.data.demographics?.location || [],
            devices: engagementData.data.demographics?.device || []
          },
          funnelAnalysis: {
            steps: funnelAnalytics.data.steps || []
          },
          abTestResults: offerAnalytics.data.abTests || {}
        };
        
        setPerformanceData(transformedData);
      } else {
        const errorMsg = offerAnalytics.error || funnelAnalytics.error || engagementData.error;
        setError(errorMsg);
        // Use mock data as fallback
        setPerformanceData(mockPerformanceData);
      }
    } catch (err) {
      setError('Failed to load analytics data. Please try again.');
      console.error('Error loading analytics:', err);
      // Use mock data as fallback
      setPerformanceData(mockPerformanceData);
    } finally {
      setLoading(false);
    }
  };
  
  const dateRangeOptions = [
    { value: '1d', label: t('analytics.last24Hours', 'Last 24 Hours') },
    { value: '7d', label: t('analytics.last7Days', 'Last 7 Days') },
    { value: '30d', label: t('analytics.last30Days', 'Last 30 Days') },
    { value: '90d', label: t('analytics.last90Days', 'Last 90 Days') },
    { value: 'custom', label: t('analytics.customRange', 'Custom Range') }
  ];
  
  const viewModes = [
    { id: 'overview', label: t('analytics.overview', 'Overview'), icon: FaChartLine },
    { id: 'funnel', label: t('analytics.funnelAnalysis', 'Funnel Analysis'), icon: FaChartBar },
    { id: 'demographics', label: t('analytics.demographics', 'Demographics'), icon: FaChartPie },
    { id: 'abtest', label: t('analytics.abTesting', 'A/B Testing'), icon: FaTable }
  ];
  
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  const formatPercentage = (value) => {
    return `${value.toFixed(2)}%`;
  };
  
  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return FaArrowUp;
      case 'down': return FaArrowDown;
      default: return FaEquals;
    }
  };
  
  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up': return '#10b981';
      case 'down': return '#ef4444';
      default: return '#6b7280';
    }
  };
  
  const handleRefresh = () => {
    loadAnalyticsData();
  };
  
  const handleExport = async () => {
    try {
      const response = await courseFunnelsService.exportAnalytics('csv', {
        offerId,
        dateRange,
        viewMode
      });
      
      if (response.success) {
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', response.filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } else {
        console.error('Export failed:', response.error);
      }
    } catch (err) {
      console.error('Error exporting analytics:', err);
    }
    
    if (onExportData) {
      onExportData(performanceData, dateRange, viewMode);
    }
  };

  const renderOverview = () => (
    <div className="overview-content">
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <FaEye className="metric-icon views" />
            <span className="metric-label">{t('analytics.totalViews', 'Total Views')}</span>
          </div>
          <div className="metric-value">{formatNumber(performanceData.overview.totalViews)}</div>
          <div className="metric-trend">
            {React.createElement(getTrendIcon(performanceData.trends.views.trend), {
              className: 'trend-icon',
              style: { color: getTrendColor(performanceData.trends.views.trend) }
            })}
            <span style={{ color: getTrendColor(performanceData.trends.views.trend) }}>
              {formatPercentage(performanceData.trends.views.change)}
            </span>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaMousePointer className="metric-icon clicks" />
            <span className="metric-label">{t('analytics.totalClicks', 'Total Clicks')}</span>
          </div>
          <div className="metric-value">{formatNumber(performanceData.overview.totalClicks)}</div>
          <div className="metric-trend">
            {React.createElement(getTrendIcon(performanceData.trends.clicks.trend), {
              className: 'trend-icon',
              style: { color: getTrendColor(performanceData.trends.clicks.trend) }
            })}
            <span style={{ color: getTrendColor(performanceData.trends.clicks.trend) }}>
              {formatPercentage(performanceData.trends.clicks.change)}
            </span>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaShoppingCart className="metric-icon conversions" />
            <span className="metric-label">{t('analytics.conversions', 'Conversions')}</span>
          </div>
          <div className="metric-value">{formatNumber(performanceData.overview.totalConversions)}</div>
          <div className="metric-trend">
            {React.createElement(getTrendIcon(performanceData.trends.conversions.trend), {
              className: 'trend-icon',
              style: { color: getTrendColor(performanceData.trends.conversions.trend) }
            })}
            <span style={{ color: getTrendColor(performanceData.trends.conversions.trend) }}>
              {formatPercentage(performanceData.trends.conversions.change)}
            </span>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaDollarSign className="metric-icon revenue" />
            <span className="metric-label">{t('analytics.revenue', 'Revenue')}</span>
          </div>
          <div className="metric-value">{formatCurrency(performanceData.overview.totalRevenue)}</div>
          <div className="metric-trend">
            {React.createElement(getTrendIcon(performanceData.trends.revenue.trend), {
              className: 'trend-icon',
              style: { color: getTrendColor(performanceData.trends.revenue.trend) }
            })}
            <span style={{ color: getTrendColor(performanceData.trends.revenue.trend) }}>
              {formatPercentage(performanceData.trends.revenue.change)}
            </span>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaPercent className="metric-icon conversion-rate" />
            <span className="metric-label">{t('analytics.conversionRate', 'Conversion Rate')}</span>
          </div>
          <div className="metric-value">{formatPercentage(performanceData.overview.conversionRate)}</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaMousePointer className="metric-icon ctr" />
            <span className="metric-label">{t('analytics.clickThroughRate', 'Click-Through Rate')}</span>
          </div>
          <div className="metric-value">{formatPercentage(performanceData.overview.clickThroughRate)}</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaDollarSign className="metric-icon aov" />
            <span className="metric-label">{t('analytics.averageOrderValue', 'Average Order Value')}</span>
          </div>
          <div className="metric-value">{formatCurrency(performanceData.overview.averageOrderValue)}</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-header">
            <FaUsers className="metric-icon rpv" />
            <span className="metric-label">{t('analytics.revenuePerVisitor', 'Revenue Per Visitor')}</span>
          </div>
          <div className="metric-value">{formatCurrency(performanceData.overview.revenuePerVisitor)}</div>
        </div>
      </div>
      
      <div className="chart-container">
        <div className="chart-header">
          <h4>{t('analytics.performanceTrend', 'Performance Trend')}</h4>
          <div className="chart-controls">
            <select 
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="metric-selector"
            >
              <option value="conversion">{t('analytics.conversions', 'Conversions')}</option>
              <option value="revenue">{t('analytics.revenue', 'Revenue')}</option>
              <option value="views">{t('analytics.views', 'Views')}</option>
              <option value="clicks">{t('analytics.clicks', 'Clicks')}</option>
            </select>
          </div>
        </div>
        
        <div className="chart-placeholder">
          <FaChartLine className="chart-icon" />
          <p>{t('analytics.chartPlaceholder', 'Interactive chart would be rendered here')}</p>
          <div className="chart-data-preview">
            {performanceData.timeSeriesData.map((data, index) => (
              <div key={index} className="data-point">
                <span className="date">{new Date(data.date).toLocaleDateString()}</span>
                <span className="value">
                  {selectedMetric === 'revenue' ? formatCurrency(data[selectedMetric]) : formatNumber(data[selectedMetric])}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  
  const renderFunnelAnalysis = () => (
    <div className="funnel-content">
      <div className="funnel-header">
        <h4>{t('analytics.conversionFunnel', 'Conversion Funnel')}</h4>
        <p>{t('analytics.funnelDescription', 'Track user journey through your offer')}</p>
      </div>
      
      <div className="funnel-steps">
        {performanceData.funnelAnalysis.steps.map((step, index) => (
          <div key={index} className="funnel-step">
            <div className="step-info">
              <div className="step-name">{step.name}</div>
              <div className="step-metrics">
                <span className="step-count">{formatNumber(step.count)}</span>
                <span className="step-percentage">{formatPercentage(step.percentage)}</span>
              </div>
            </div>
            
            <div className="step-bar">
              <div 
                className="step-fill"
                style={{ width: `${step.percentage}%` }}
              />
            </div>
            
            {index < performanceData.funnelAnalysis.steps.length - 1 && (
              <div className="step-dropoff">
                <FaArrowDown className="dropoff-icon" />
                <span>{formatPercentage(step.dropOff)} {t('analytics.dropOff', 'drop-off')}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="funnel-insights">
        <h5>{t('analytics.keyInsights', 'Key Insights')}</h5>
        <div className="insights-list">
          <div className="insight-item">
            <FaTrendingDown className="insight-icon negative" />
            <span>{t('analytics.highestDropOff', 'Highest drop-off at Offer View to Click CTA (68.20%)')}</span>
          </div>
          <div className="insight-item">
            <FaTrendingUp className="insight-icon positive" />
            <span>{t('analytics.strongCheckout', 'Strong checkout completion rate (67.06%)')}</span>
          </div>
          <div className="insight-item">
            <FaChartLine className="insight-icon neutral" />
            <span>{t('analytics.overallConversion', 'Overall conversion rate: 2.96%')}</span>
          </div>
        </div>
      </div>
    </div>
  );
  
  const renderDemographics = () => (
    <div className="demographics-content">
      <div className="demographics-grid">
        <div className="demo-section">
          <h4>{t('analytics.ageGroups', 'Age Groups')}</h4>
          <div className="demo-chart">
            {performanceData.demographics.ageGroups.map((group, index) => (
              <div key={index} className="demo-item">
                <div className="demo-label">
                  <span>{group.range}</span>
                  <span>{formatPercentage(group.percentage)}</span>
                </div>
                <div className="demo-bar">
                  <div 
                    className="demo-fill"
                    style={{ width: `${group.percentage}%` }}
                  />
                </div>
                <div className="demo-conversions">
                  {group.conversions} {t('analytics.conversions', 'conversions')}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="demo-section">
          <h4>{t('analytics.topLocations', 'Top Locations')}</h4>
          <div className="demo-chart">
            {performanceData.demographics.locations.map((location, index) => (
              <div key={index} className="demo-item">
                <div className="demo-label">
                  <span>{location.country}</span>
                  <span>{formatPercentage(location.percentage)}</span>
                </div>
                <div className="demo-bar">
                  <div 
                    className="demo-fill"
                    style={{ width: `${location.percentage}%` }}
                  />
                </div>
                <div className="demo-conversions">
                  {location.conversions} {t('analytics.conversions', 'conversions')}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="demo-section">
          <h4>{t('analytics.deviceTypes', 'Device Types')}</h4>
          <div className="demo-chart">
            {performanceData.demographics.devices.map((device, index) => (
              <div key={index} className="demo-item">
                <div className="demo-label">
                  <span>{device.type}</span>
                  <span>{formatPercentage(device.percentage)}</span>
                </div>
                <div className="demo-bar">
                  <div 
                    className="demo-fill"
                    style={{ width: `${device.percentage}%` }}
                  />
                </div>
                <div className="demo-conversions">
                  {device.conversions} {t('analytics.conversions', 'conversions')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  
  const renderABTesting = () => (
    <div className="abtest-content">
      <div className="abtest-header">
        <h4>{t('analytics.abTestResults', 'A/B Test Results')}</h4>
        <div className="test-status">
          <span className="status-badge completed">
            {t('analytics.testCompleted', 'Test Completed')}
          </span>
          <span className="winner-badge">
            {t('analytics.winner', 'Winner')}: {performanceData.abTestResults.winner}
          </span>
        </div>
      </div>
      
      <div className="variants-comparison">
        {performanceData.abTestResults.variants.map((variant, index) => (
          <div 
            key={index} 
            className={`variant-card ${variant.name === performanceData.abTestResults.winner ? 'winner' : ''}`}
          >
            <div className="variant-header">
              <h5>{variant.name}</h5>
              {variant.name === performanceData.abTestResults.winner && (
                <span className="winner-icon">🏆</span>
              )}
            </div>
            
            <div className="variant-metrics">
              <div className="variant-metric">
                <span className="metric-label">{t('analytics.traffic', 'Traffic')}</span>
                <span className="metric-value">{formatPercentage(variant.traffic)}</span>
              </div>
              
              <div className="variant-metric">
                <span className="metric-label">{t('analytics.views', 'Views')}</span>
                <span className="metric-value">{formatNumber(variant.views)}</span>
              </div>
              
              <div className="variant-metric">
                <span className="metric-label">{t('analytics.conversions', 'Conversions')}</span>
                <span className="metric-value">{formatNumber(variant.conversions)}</span>
              </div>
              
              <div className="variant-metric">
                <span className="metric-label">{t('analytics.conversionRate', 'Conversion Rate')}</span>
                <span className="metric-value">{formatPercentage(variant.conversionRate)}</span>
              </div>
              
              <div className="variant-metric">
                <span className="metric-label">{t('analytics.revenue', 'Revenue')}</span>
                <span className="metric-value">{formatCurrency(variant.revenue)}</span>
              </div>
              
              <div className="variant-metric">
                <span className="metric-label">{t('analytics.confidence', 'Confidence')}</span>
                <span className="metric-value">{formatPercentage(variant.confidence)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="test-summary">
        <div className="summary-item">
          <FaTrendingUp className="summary-icon positive" />
          <div className="summary-content">
            <strong>{formatPercentage(performanceData.abTestResults.improvement)} {t('analytics.improvement', 'Improvement')}</strong>
            <p>{t('analytics.improvementDescription', 'Variant A shows significant improvement over the original')}</p>
          </div>
        </div>
        
        <div className="summary-item">
          <FaChartLine className="summary-icon neutral" />
          <div className="summary-content">
            <strong>{t('analytics.statisticalSignificance', 'Statistical Significance')}</strong>
            <p>
              {performanceData.abTestResults.significance 
                ? t('analytics.significantResult', 'Results are statistically significant')
                : t('analytics.notSignificant', 'Results are not statistically significant')
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="offer-performance-tracker">
      <div className="tracker-header">
        <div className="header-info">
          <h3>{t('analytics.offerPerformance', 'Offer Performance')}</h3>
          <p>{t('analytics.trackAndOptimize', 'Track and optimize your offer performance')}</p>
        </div>
        
        <div className="header-controls">
          <div className="date-range-selector">
            <FaCalendarAlt className="calendar-icon" />
            <select 
              value={dateRange}
              onChange={(e) => onDateRangeChange && onDateRangeChange(e.target.value)}
            >
              {dateRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          <button 
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <FaRefresh className={`refresh-icon ${isLoading ? 'spinning' : ''}`} />
            {t('analytics.refresh', 'Refresh')}
          </button>
          
          <button className="export-btn" onClick={handleExport}>
            <FaDownload className="export-icon" />
            {t('analytics.export', 'Export')}
          </button>
        </div>
      </div>
      
      <div className="view-mode-tabs">
        {viewModes.map(mode => {
          const IconComponent = mode.icon;
          return (
            <button
              key={mode.id}
              className={`view-tab ${viewMode === mode.id ? 'active' : ''}`}
              onClick={() => setViewMode(mode.id)}
            >
              <IconComponent className="tab-icon" />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>
      
      <div className="tracker-content">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>{t('analytics.loadingData', 'Loading analytics data...')}</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p className="error-message">{error}</p>
            <button className="btn-retry" onClick={loadAnalyticsData}>
              {t('analytics.retry', 'Retry')}
            </button>
          </div>
        ) : !performanceData ? (
          <div className="empty-state">
            <FaChartLine className="empty-icon" />
            <h3>{t('analytics.noData', 'No analytics data available')}</h3>
            <p>{t('analytics.noDataDescription', 'Analytics data will appear here once your offer starts receiving traffic.')}</p>
          </div>
        ) : (
          <>
            {viewMode === 'overview' && renderOverview()}
            {viewMode === 'funnel' && renderFunnelAnalysis()}
            {viewMode === 'demographics' && renderDemographics()}
            {viewMode === 'abtest' && renderABTesting()}
          </>
        )}
      </div>
    </div>
  );
};

export default OfferPerformanceTracker;