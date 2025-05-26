import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AffiliateAnalytics.css';
import PerformanceChart from './charts/PerformanceChart';
import AnalyticsFilter from './filters/AnalyticsFilter';
import { getMockData } from '../../mock-data/mockDataIntegration';
import useMockData from '../../hooks/useMockData';
import GeoMap from './charts/GeoMap';

/**
 * Component for displaying affiliate performance analytics
 */
const AffiliateAnalytics = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [dateRange, setDateRange] = useState('month');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [chartType, setChartType] = useState('line');
  const [activeMetric, setActiveMetric] = useState('clicks');
  
  // Use the mock data hook for affiliate analytics
  const { isEnabled } = useMockData('affiliate');

  // Fetch analytics data
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call to fetch analytics data
        // For now, we'll use mock data from our centralized system
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Get data from our centralized mock data system
        const mockData = isEnabled ? getMockData('affiliate', { days: 30 }) : {
          summary: {
            clicks: 1245,
            conversions: 87,
            conversionRate: 6.99,
            revenue: 8745.50,
            commission: 2186.38,
            averageOrderValue: 100.52
          },
          trends: {
            clicks: [120, 145, 132, 150, 165, 178, 190, 182, 195, 210, 225, 240],
            conversions: [8, 10, 9, 12, 14, 15, 16, 15, 18, 19, 20, 22],
            revenue: [800, 1000, 900, 1200, 1400, 1500, 1600, 1500, 1800, 1900, 2000, 2200],
            commission: [200, 250, 225, 300, 350, 375, 400, 375, 450, 475, 500, 550]
          },
          topProducts: [
            { id: 'prod1', name: 'JavaScript Masterclass', sales: 28, revenue: 2800, commission: 700 },
            { id: 'prod2', name: 'React Advanced', sales: 22, revenue: 2200, commission: 550 },
            { id: 'prod3', name: 'Python Data Science', sales: 18, revenue: 1800, commission: 450 },
            { id: 'prod4', name: 'Frontend Developer Bundle', sales: 12, revenue: 1500, commission: 375 },
            { id: 'prod5', name: 'UX Design Fundamentals', sales: 7, revenue: 700, commission: 175 }
          ],
          topCampaigns: [
            { id: 'camp1', name: 'blog_post', clicks: 450, conversions: 32, revenue: 3200, commission: 800 },
            { id: 'camp2', name: 'youtube', clicks: 380, conversions: 25, revenue: 2500, commission: 625 },
            { id: 'camp3', name: 'social_media', clicks: 250, conversions: 18, revenue: 1800, commission: 450 },
            { id: 'camp4', name: 'newsletter', clicks: 165, conversions: 12, revenue: 1200, commission: 300 }
          ],
          geoData: [
            { country: 'United States', clicks: 520, conversions: 38, revenue: 3800 },
            { country: 'United Kingdom', clicks: 210, conversions: 15, revenue: 1500 },
            { country: 'Canada', clicks: 180, conversions: 12, revenue: 1200 },
            { country: 'Australia', clicks: 120, conversions: 8, revenue: 800 },
            { country: 'Germany', clicks: 95, conversions: 7, revenue: 700 },
            { country: 'France', clicks: 80, conversions: 5, revenue: 500 },
            { country: 'Other', clicks: 40, conversions: 2, revenue: 200 }
          ],
          devices: [
            { device: 'Desktop', clicks: 745, conversions: 52, percentage: 59.8 },
            { device: 'Mobile', clicks: 410, conversions: 29, percentage: 33.3 },
            { device: 'Tablet', clicks: 90, conversions: 6, percentage: 6.9 }
          ],
          referrals: [
            { id: 'ref1', customer: 'John D.', date: '2025-05-08T14:30:00Z', product: 'JavaScript Masterclass', amount: 100, commission: 25, status: 'completed' },
            { id: 'ref2', customer: 'Sarah M.', date: '2025-05-07T10:15:00Z', product: 'React Advanced', amount: 120, commission: 30, status: 'completed' },
            { id: 'ref3', customer: 'Michael B.', date: '2025-05-06T16:45:00Z', product: 'Python Data Science', amount: 100, commission: 25, status: 'completed' },
            { id: 'ref4', customer: 'Emily L.', date: '2025-05-05T09:20:00Z', product: 'Frontend Developer Bundle', amount: 150, commission: 37.5, status: 'completed' },
            { id: 'ref5', customer: 'David R.', date: '2025-05-04T13:10:00Z', product: 'UX Design Fundamentals', amount: 80, commission: 20, status: 'completed' },
            { id: 'ref6', customer: 'Jessica T.', date: '2025-05-03T11:30:00Z', product: 'JavaScript Masterclass', amount: 100, commission: 25, status: 'completed' },
            { id: 'ref7', customer: 'Robert K.', date: '2025-05-02T15:40:00Z', product: 'React Advanced', amount: 120, commission: 30, status: 'completed' },
            { id: 'ref8', customer: 'Amanda P.', date: '2025-05-01T08:55:00Z', product: 'Python Data Science', amount: 100, commission: 25, status: 'completed' }
          ]
        };
        
        setAnalyticsData(mockData);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchAnalyticsData();
  }, [isEnabled, dateRange, campaignFilter, productFilter]);
  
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
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  // Format percentage
  const formatPercentage = (value) => {
    return `${value.toFixed(2)}%`;
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };
  
  // Get chart data based on active metric
  const getChartData = () => {
    if (!analyticsData) return null;
    
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    switch (activeMetric) {
      case 'clicks':
        return {
          labels,
          datasets: [{
            label: t('affiliate.clicks'),
            data: analyticsData.trends.clicks,
            borderColor: '#4a6cf7',
            backgroundColor: 'rgba(74, 108, 247, 0.1)'
          }]
        };
      case 'conversions':
        return {
          labels,
          datasets: [{
            label: t('affiliate.conversions'),
            data: analyticsData.trends.conversions,
            borderColor: '#28a745',
            backgroundColor: 'rgba(40, 167, 69, 0.1)'
          }]
        };
      case 'revenue':
        return {
          labels,
          datasets: [{
            label: t('affiliate.revenue'),
            data: analyticsData.trends.revenue,
            borderColor: '#ffc107',
            backgroundColor: 'rgba(255, 193, 7, 0.1)'
          }]
        };
      case 'commission':
        return {
          labels,
          datasets: [{
            label: t('affiliate.commissions'),
            data: analyticsData.trends.commission,
            borderColor: '#dc3545',
            backgroundColor: 'rgba(220, 53, 69, 0.1)'
          }]
        };
      default:
        return {
          labels,
          datasets: [{
            label: t('affiliate.clicks'),
            data: analyticsData.trends.clicks,
            borderColor: '#4a6cf7',
            backgroundColor: 'rgba(74, 108, 247, 0.1)'
          }]
        };
    }
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="affiliate-analytics loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }
  
  // Render no data state
  if (!analyticsData) {
    return (
      <div className="affiliate-analytics no-data">
        <div className="no-data-message">
          <i className="fas fa-chart-bar no-data-icon"></i>
          <h2>{t('affiliate.noAnalyticsData')}</h2>
          <p>{t('affiliate.noAnalyticsDescription')}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="affiliate-analytics">
      <div className="analytics-header">
        <h1>{t('affiliate.performanceAnalytics')}</h1>
        
        <AnalyticsFilter 
          dateRange={dateRange}
          campaignFilter={campaignFilter}
          productFilter={productFilter}
          onDateRangeChange={handleDateRangeChange}
          onCampaignFilterChange={handleCampaignFilterChange}
          onProductFilterChange={handleProductFilterChange}
        />
      </div>
      
      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon clicks-icon">
            <i className="fas fa-mouse-pointer"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.clicks')}</h3>
            <div className="card-value">{analyticsData.summary.clicks}</div>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon conversions-icon">
            <i className="fas fa-shopping-cart"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.conversions')}</h3>
            <div className="card-value">{analyticsData.summary.conversions}</div>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon rate-icon">
            <i className="fas fa-percentage"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.conversionRate')}</h3>
            <div className="card-value">{formatPercentage(analyticsData.summary.conversionRate)}</div>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon revenue-icon">
            <i className="fas fa-dollar-sign"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.revenue')}</h3>
            <div className="card-value">{formatCurrency(analyticsData.summary.revenue)}</div>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon commission-icon">
            <i className="fas fa-coins"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.commission')}</h3>
            <div className="card-value">{formatCurrency(analyticsData.summary.commission)}</div>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon aov-icon">
            <i className="fas fa-tags"></i>
          </div>
          <div className="card-content">
            <h3>{t('affiliate.averageOrderValue')}</h3>
            <div className="card-value">{formatCurrency(analyticsData.summary.averageOrderValue)}</div>
          </div>
        </div>
      </div>
      
      <div className="chart-section">
        <div className="chart-header">
          <div className="chart-title">
            <h2>{t('affiliate.performanceTrends')}</h2>
            <p>{t('affiliate.performanceTrendsDescription')}</p>
          </div>
          
          <div className="chart-controls">
            <div className="metric-selector">
              <button 
                className={`metric-btn ${activeMetric === 'clicks' ? 'active' : ''}`}
                onClick={() => handleMetricChange('clicks')}
              >
                {t('affiliate.clicks')}
              </button>
              <button 
                className={`metric-btn ${activeMetric === 'conversions' ? 'active' : ''}`}
                onClick={() => handleMetricChange('conversions')}
              >
                {t('affiliate.conversions')}
              </button>
              <button 
                className={`metric-btn ${activeMetric === 'revenue' ? 'active' : ''}`}
                onClick={() => handleMetricChange('revenue')}
              >
                {t('affiliate.revenue')}
              </button>
              <button 
                className={`metric-btn ${activeMetric === 'commission' ? 'active' : ''}`}
                onClick={() => handleMetricChange('commission')}
              >
                {t('affiliate.commissions')}
              </button>
            </div>
            
            <div className="chart-type-selector">
              <button 
                className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`}
                onClick={() => handleChartTypeChange('line')}
                title={t('affiliate.lineChart')}
              >
                <i className="fas fa-chart-line"></i>
              </button>
              <button 
                className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`}
                onClick={() => handleChartTypeChange('bar')}
                title={t('affiliate.barChart')}
              >
                <i className="fas fa-chart-bar"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div className="chart-container">
          <PerformanceChart 
            data={getChartData()}
            type={chartType}
          />
        </div>
      </div>
      
      <div className="analytics-grid">
        <div className="grid-item top-products">
          <h2>{t('affiliate.topProducts')}</h2>
          
          <div className="table-container">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>{t('affiliate.product')}</th>
                  <th>{t('affiliate.sales')}</th>
                  <th>{t('affiliate.revenue')}</th>
                  <th>{t('affiliate.commission')}</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.topProducts.map(product => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.sales}</td>
                    <td>{formatCurrency(product.revenue)}</td>
                    <td>{formatCurrency(product.commission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="grid-item top-campaigns">
          <h2>{t('affiliate.topCampaigns')}</h2>
          
          <div className="table-container">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>{t('affiliate.campaign')}</th>
                  <th>{t('affiliate.clicks')}</th>
                  <th>{t('affiliate.conversions')}</th>
                  <th>{t('affiliate.revenue')}</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.topCampaigns.map(campaign => (
                  <tr key={campaign.id}>
                    <td>{campaign.name}</td>
                    <td>{campaign.clicks}</td>
                    <td>{campaign.conversions}</td>
                    <td>{formatCurrency(campaign.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="grid-item geo-distribution">
          <h2>{t('affiliate.geographicDistribution')}</h2>
          
          <div className="geo-map-container">
            <GeoMap data={analyticsData.geoData} />
          </div>
          
          <div className="table-container">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>{t('affiliate.country')}</th>
                  <th>{t('affiliate.clicks')}</th>
                  <th>{t('affiliate.conversions')}</th>
                  <th>{t('affiliate.revenue')}</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.geoData.map((item, index) => (
                  <tr key={index}>
                    <td>{item.country}</td>
                    <td>{item.clicks}</td>
                    <td>{item.conversions}</td>
                    <td>{formatCurrency(item.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="grid-item device-breakdown">
          <h2>{t('affiliate.deviceBreakdown')}</h2>
          
          <div className="device-stats">
            {analyticsData.devices.map((device, index) => (
              <div key={index} className="device-stat">
                <div className="device-icon">
                  <i className={`fas fa-${device.device.toLowerCase() === 'desktop' ? 'desktop' : device.device.toLowerCase() === 'mobile' ? 'mobile-alt' : 'tablet-alt'}`}></i>
                </div>
                <div className="device-info">
                  <div className="device-name">{device.device}</div>
                  <div className="device-percentage">{device.percentage.toFixed(1)}%</div>
                  <div className="device-bar-container">
                    <div 
                      className="device-bar"
                      style={{ width: `${device.percentage}%` }}
                    ></div>
                  </div>
                  <div className="device-details">
                    <span>{device.clicks} {t('affiliate.clicks')}</span>
                    <span>{device.conversions} {t('affiliate.conversions')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="recent-referrals">
        <h2>{t('affiliate.recentReferrals')}</h2>
        
        <div className="table-container">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>{t('affiliate.customer')}</th>
                <th>{t('affiliate.date')}</th>
                <th>{t('affiliate.product')}</th>
                <th>{t('affiliate.amount')}</th>
                <th>{t('affiliate.commission')}</th>
                <th>{t('affiliate.status')}</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.referrals.map(referral => (
                <tr key={referral.id}>
                  <td>{referral.customer}</td>
                  <td>{formatDate(referral.date)}</td>
                  <td>{referral.product}</td>
                  <td>{formatCurrency(referral.amount)}</td>
                  <td>{formatCurrency(referral.commission)}</td>
                  <td>
                    <span className={`status-badge status-${referral.status}`}>
                      {t(`affiliate.status${referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}`)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="export-section">
        <button className="btn btn-primary export-btn">
          <i className="fas fa-file-export"></i>
          {t('affiliate.exportReport')}
        </button>
      </div>
    </div>
  );
};

export default AffiliateAnalytics;
