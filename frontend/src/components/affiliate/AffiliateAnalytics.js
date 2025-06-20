import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AffiliateAnalytics.css';
import PerformanceChart from './charts/PerformanceChart';
import AnalyticsFilter from './filters/AnalyticsFilter';
import { getAffiliateAnalytics, getAffiliateStats } from '../../services/affiliateService';
import GeoMap from './charts/GeoMap';

/**
 * Component for displaying affiliate performance analytics
 */
const AffiliateAnalytics = () => {
  const { t } = useTranslation('courses');
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [dateRange, setDateRange] = useState('month');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [chartType, setChartType] = useState('line');
  const [activeMetric, setActiveMetric] = useState('clicks');
  
  // Mock affiliate ID - should be replaced with real user ID from auth context
  const affiliateId = "current-user-affiliate-id";

  // Fetch analytics data
  const fetchAnalyticsData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Get analytics data from API
      const [analyticsResponse, statsResponse] = await Promise.all([
        getAffiliateAnalytics(affiliateId, {
          dateRange,
          campaign: campaignFilter !== 'all' ? campaignFilter : undefined,
          product: productFilter !== 'all' ? productFilter : undefined
        }),
        getAffiliateStats(affiliateId)
      ]);
      
      // Transform API data to component format
      setAnalyticsData({
        // Time series data for charts
        timeSeriesData: analyticsResponse.timeSeriesData,
        
        // Summary metrics
        metrics: {
          clicks: statsResponse.clicks.total || 0,
          uniqueClicks: statsResponse.clicks.unique || 0,
          conversions: statsResponse.referrals.converted || 0,
          revenue: statsResponse.earnings.total || 0,
          conversionRate: statsResponse.referrals.conversionRate || 0,
          averageOrderValue: statsResponse.earnings.total / statsResponse.referrals.converted || 0
        },
        
        // Conversion data
        conversionData: analyticsResponse.conversionData,
        
        // Geographic data
        geoData: analyticsResponse.geographicData,
        
        // Device data
        deviceData: analyticsResponse.deviceData,
        
        // Available filters
        filters: {
          campaigns: [
            { id: 'all', name: t('All Campaigns') },
            // Add actual campaigns from API response if available
          ],
          products: [
            { id: 'all', name: t('All Products') },
            // Add actual products from API response if available
          ],
          dateRanges: [
            { id: 'week', name: t('Last 7 Days') },
            { id: 'month', name: t('Last 30 Days') },
            { id: 'quarter', name: t('Last 90 Days') },
            { id: 'year', name: t('Last 12 Months') },
            { id: 'custom', name: t('Custom Range') }
          ]
        }
      });
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching affiliate analytics:', error);
      setIsLoading(false);
      
      // Set default data structure if API fails
      setAnalyticsData({
        timeSeriesData: [],
        metrics: {
          clicks: 0,
          uniqueClicks: 0,
          conversions: 0,
          revenue: 0,
          conversionRate: 0,
          averageOrderValue: 0
        },
        conversionData: {
          rate: 0,
          bySource: [],
          byProduct: []
        },
        geoData: [],
        deviceData: [],
        filters: {
          campaigns: [{ id: 'all', name: t('All Campaigns') }],
          products: [{ id: 'all', name: t('All Products') }],
          dateRanges: [
            { id: 'week', name: t('Last 7 Days') },
            { id: 'month', name: t('Last 30 Days') },
            { id: 'quarter', name: t('Last 90 Days') },
            { id: 'year', name: t('Last 12 Months') },
            { id: 'custom', name: t('Custom Range') }
          ]
        }
      });
    }
  }, [affiliateId, dateRange, campaignFilter, productFilter, t]);

  // Initial data fetch
  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  // Handle filter changes
  const handleDateRangeChange = (range) => {
    setDateRange(range);
  };

  const handleCampaignFilterChange = (campaign) => {
    setCampaignFilter(campaign);
  };

  const handleProductFilterChange = (product) => {
    setProductFilter(product);
  };

  const handleChartTypeChange = (type) => {
    setChartType(type);
  };

  const handleMetricChange = (metric) => {
    setActiveMetric(metric);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `$${amount.toFixed(2)}`;
  };

  // Format percentage
  const formatPercentage = (value) => {
    return `${value.toFixed(2)}%`;
  };

  // Format number with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Loading state
  if (isLoading || !analyticsData) {
    return (
      <div className="affiliate-analytics">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('Loading analytics data...')}</p>
        </div>
      </div>
    );
  }

  // Get chart data for the active metric
  const getChartData = () => {
    if (!analyticsData.timeSeriesData || analyticsData.timeSeriesData.length === 0) {
      return [];
    }

    return analyticsData.timeSeriesData.map(item => ({
      date: item.date,
      value: item[activeMetric] || 0
    }));
  };

  // Get chart label for the active metric
  const getChartLabel = () => {
    switch (activeMetric) {
      case 'clicks':
        return t('Clicks');
      case 'uniqueClicks':
        return t('Unique Clicks');
      case 'conversions':
        return t('Conversions');
      case 'revenue':
        return t('Revenue');
      case 'conversionRate':
        return t('Conversion Rate');
      default:
        return '';
    }
  };

  // Get chart color for the active metric
  const getChartColor = () => {
    switch (activeMetric) {
      case 'clicks':
        return '#4A90E2';
      case 'uniqueClicks':
        return '#50E3C2';
      case 'conversions':
        return '#F5A623';
      case 'revenue':
        return '#7ED321';
      case 'conversionRate':
        return '#BD10E0';
      default:
        return '#4A90E2';
    }
  };

  return (
    <div className="affiliate-analytics">
      <div className="analytics-header">
        <h2>{t('Performance Analytics')}</h2>
        <AnalyticsFilter
          dateRange={dateRange}
          campaignFilter={campaignFilter}
          productFilter={productFilter}
          chartType={chartType}
          campaigns={analyticsData.filters.campaigns}
          products={analyticsData.filters.products}
          dateRanges={analyticsData.filters.dateRanges}
          onDateRangeChange={handleDateRangeChange}
          onCampaignFilterChange={handleCampaignFilterChange}
          onProductFilterChange={handleProductFilterChange}
          onChartTypeChange={handleChartTypeChange}
        />
      </div>

      <div className="metrics-summary">
        <div 
          className={`metric-card ${activeMetric === 'clicks' ? 'active' : ''}`}
          onClick={() => handleMetricChange('clicks')}
        >
          <h3>{t('Clicks')}</h3>
          <div className="metric-value">{formatNumber(analyticsData.metrics.clicks)}</div>
        </div>
        <div 
          className={`metric-card ${activeMetric === 'uniqueClicks' ? 'active' : ''}`}
          onClick={() => handleMetricChange('uniqueClicks')}
        >
          <h3>{t('Unique Clicks')}</h3>
          <div className="metric-value">{formatNumber(analyticsData.metrics.uniqueClicks)}</div>
        </div>
        <div 
          className={`metric-card ${activeMetric === 'conversions' ? 'active' : ''}`}
          onClick={() => handleMetricChange('conversions')}
        >
          <h3>{t('Conversions')}</h3>
          <div className="metric-value">{formatNumber(analyticsData.metrics.conversions)}</div>
        </div>
        <div 
          className={`metric-card ${activeMetric === 'revenue' ? 'active' : ''}`}
          onClick={() => handleMetricChange('revenue')}
        >
          <h3>{t('Revenue')}</h3>
          <div className="metric-value">{formatCurrency(analyticsData.metrics.revenue)}</div>
        </div>
        <div 
          className={`metric-card ${activeMetric === 'conversionRate' ? 'active' : ''}`}
          onClick={() => handleMetricChange('conversionRate')}
        >
          <h3>{t('Conversion Rate')}</h3>
          <div className="metric-value">{formatPercentage(analyticsData.metrics.conversionRate)}</div>
        </div>
      </div>

      <div className="chart-container">
        <h3>{getChartLabel()} {t('Over Time')}</h3>
        <PerformanceChart
          data={getChartData()}
          type={chartType}
          color={getChartColor()}
          metric={activeMetric}
          isPercentage={activeMetric === 'conversionRate'}
          isCurrency={activeMetric === 'revenue' || activeMetric === 'averageOrderValue'}
        />
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>{t('Conversion by Source')}</h3>
          {analyticsData.conversionData.bySource && analyticsData.conversionData.bySource.length > 0 ? (
            <div className="conversion-table">
              <table>
                <thead>
                  <tr>
                    <th>{t('Source')}</th>
                    <th>{t('Clicks')}</th>
                    <th>{t('Conversions')}</th>
                    <th>{t('Rate')}</th>
                    <th>{t('Revenue')}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.conversionData.bySource.map((source, index) => (
                    <tr key={index}>
                      <td>{source.name}</td>
                      <td>{formatNumber(source.clicks)}</td>
                      <td>{formatNumber(source.conversions)}</td>
                      <td>{formatPercentage(source.conversionRate)}</td>
                      <td>{formatCurrency(source.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p>{t('No conversion data available.')}</p>
            </div>
          )}
        </div>

        <div className="analytics-card">
          <h3>{t('Conversion by Product')}</h3>
          {analyticsData.conversionData.byProduct && analyticsData.conversionData.byProduct.length > 0 ? (
            <div className="conversion-table">
              <table>
                <thead>
                  <tr>
                    <th>{t('Product')}</th>
                    <th>{t('Clicks')}</th>
                    <th>{t('Conversions')}</th>
                    <th>{t('Rate')}</th>
                    <th>{t('Revenue')}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.conversionData.byProduct.map((product, index) => (
                    <tr key={index}>
                      <td>{product.name}</td>
                      <td>{formatNumber(product.clicks)}</td>
                      <td>{formatNumber(product.conversions)}</td>
                      <td>{formatPercentage(product.conversionRate)}</td>
                      <td>{formatCurrency(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p>{t('No product conversion data available.')}</p>
            </div>
          )}
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>{t('Geographic Distribution')}</h3>
          {analyticsData.geoData && analyticsData.geoData.length > 0 ? (
            <GeoMap data={analyticsData.geoData} />
          ) : (
            <div className="empty-state">
              <p>{t('No geographic data available.')}</p>
            </div>
          )}
        </div>

        <div className="analytics-card">
          <h3>{t('Device Distribution')}</h3>
          {analyticsData.deviceData && analyticsData.deviceData.length > 0 ? (
            <div className="device-stats">
              {analyticsData.deviceData.map((device, index) => (
                <div key={index} className="device-stat">
                  <div className="device-name">{device.name}</div>
                  <div className="device-bar">
                    <div 
                      className="device-bar-fill"
                      style={{ 
                        width: `${device.percentage}%`,
                        backgroundColor: 
                          device.name === 'Desktop' ? '#4A90E2' :
                          device.name === 'Mobile' ? '#F5A623' :
                          device.name === 'Tablet' ? '#50E3C2' : '#BD10E0'
                      }}
                    ></div>
                  </div>
                  <div className="device-percentage">{formatPercentage(device.percentage)}</div>
                  <div className="device-count">{formatNumber(device.count)} {t('clicks')}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>{t('No device data available.')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AffiliateAnalytics;
