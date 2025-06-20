import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './AdminSubscriptionAnalytics.css';
import './AdminDashboard.css';

/**
 * AdminSubscriptionAnalytics - Component for analyzing subscription metrics
 * 
 * Features:
 * - View subscription statistics across the platform
 * - Filter by date range, plan type, and school
 * - Visualize subscription trends with charts
 * - Monitor revenue, churn, and conversion rates
 * - Export analytics data
 */
const AdminSubscriptionAnalytics = () => {
  const { t } = useTranslation('admin');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('last30days');
  const [planType, setPlanType] = useState('all');
  const [schoolFilter, setSchoolFilter] = useState('all');

  useEffect(() => {
    // Fetch subscription analytics data
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        // API call would go here
        // const response = await adminService.getSubscriptionAnalytics(dateRange, planType, schoolFilter);
        // setAnalyticsData(response.data);
        
        // Mock data for now
        setTimeout(() => {
          setAnalyticsData({
            totalRevenue: 287650,
            activeSubscriptions: 3254,
            averageRevenue: 88.4,
            churnRate: '4.2%',
            conversionRate: '8.7%',
            planBreakdown: {
              basic: 45,
              premium: 35,
              enterprise: 20
            },
            monthlyRevenue: [
              { month: 'Jan', revenue: 18500 },
              { month: 'Feb', revenue: 19200 },
              { month: 'Mar', revenue: 21500 },
              { month: 'Apr', revenue: 22800 },
              { month: 'May', revenue: 24100 },
              { month: 'Jun', revenue: 25600 }
            ],
            subscriptionGrowth: [
              { month: 'Jan', subscriptions: 2850 },
              { month: 'Feb', subscriptions: 2920 },
              { month: 'Mar', subscriptions: 3050 },
              { month: 'Apr', subscriptions: 3120 },
              { month: 'May', subscriptions: 3190 },
              { month: 'Jun', subscriptions: 3254 }
            ],
            topPlans: [
              { plan: 'Premium Annual', subscribers: 845, revenue: 101400 },
              { plan: 'Basic Monthly', subscribers: 1230, revenue: 73800 },
              { plan: 'Enterprise Team', subscribers: 320, revenue: 64000 },
              { plan: 'Premium Monthly', subscribers: 580, revenue: 34800 },
              { plan: 'Basic Annual', subscribers: 279, revenue: 13950 }
            ],
            schoolRevenue: [
              { name: 'Tech Academy', subscribers: 1245, revenue: 112050 },
              { name: 'Design School', subscribers: 876, revenue: 78840 },
              { name: 'Business Institute', subscribers: 654, revenue: 58860 },
              { name: 'Language Center', subscribers: 479, revenue: 37900 }
            ]
          });
          setLoading(false);
        }, 1000);
      } catch (err) {
        setError('Failed to load subscription analytics data');
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [dateRange, planType, schoolFilter]);

  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
  };

  const handlePlanTypeChange = (e) => {
    setPlanType(e.target.value);
  };

  const handleSchoolFilterChange = (e) => {
    setSchoolFilter(e.target.value);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Render bar chart for monthly revenue
  const renderMonthlyRevenueChart = () => {
    if (!analyticsData || !analyticsData.monthlyRevenue) return null;
    
    const maxRevenue = Math.max(...analyticsData.monthlyRevenue.map(month => month.revenue));
    
    return (
      <div className="chart monthly-revenue-chart">
        <h3>{t('admin.monthlyRevenue', 'Monthly Revenue')}</h3>
        <div className="chart-container">
          {analyticsData.monthlyRevenue.map((month, index) => (
            <div key={index} className="chart-bar-container">
              <div 
                className="chart-bar revenue-bar" 
                style={{ height: `${(month.revenue / maxRevenue) * 100}%` }}
                title={`${month.month}: ${formatCurrency(month.revenue)}`}
              ></div>
              <div className="chart-label">
                {month.month}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render line chart for subscription growth
  const renderSubscriptionGrowthChart = () => {
    if (!analyticsData || !analyticsData.subscriptionGrowth) return null;
    
    const maxSubscriptions = Math.max(...analyticsData.subscriptionGrowth.map(month => month.subscriptions));
    const minSubscriptions = Math.min(...analyticsData.subscriptionGrowth.map(month => month.subscriptions));
    const range = maxSubscriptions - minSubscriptions;
    
    // Calculate points for the SVG polyline
    const points = analyticsData.subscriptionGrowth.map((month, index) => {
      const x = (index / (analyticsData.subscriptionGrowth.length - 1)) * 100;
      const y = 100 - (((month.subscriptions - minSubscriptions) / range) * 100);
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <div className="chart subscription-growth-chart">
        <h3>{t('admin.subscriptionGrowth', 'Subscription Growth')}</h3>
        <div className="line-chart-container">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline
              points={points}
              fill="none"
              stroke="#28a745"
              strokeWidth="2"
            />
          </svg>
          <div className="chart-labels">
            {analyticsData.subscriptionGrowth.map((month, index) => (
              <div key={index} className="chart-label" style={{ left: `${(index / (analyticsData.subscriptionGrowth.length - 1)) * 100}%` }}>
                {month.month}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Render donut chart for plan breakdown
  const renderPlanBreakdownChart = () => {
    if (!analyticsData || !analyticsData.planBreakdown) return null;
    
    return (
      <div className="chart plan-breakdown-chart">
        <h3>{t('admin.planBreakdown', 'Plan Breakdown')}</h3>
        <div className="donut-chart-container">
          <div className="donut-chart">
            <div className="donut-segment basic" style={{ '--percentage': `${analyticsData.planBreakdown.basic}%` }}></div>
            <div className="donut-segment premium" style={{ '--percentage': `${analyticsData.planBreakdown.premium}%` }}></div>
            <div className="donut-segment enterprise" style={{ '--percentage': `${analyticsData.planBreakdown.enterprise}%` }}></div>
          </div>
          <div className="donut-legend">
            <div className="legend-item">
              <span className="legend-color basic"></span>
              <span className="legend-label">Basic ({analyticsData.planBreakdown.basic}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color premium"></span>
              <span className="legend-label">Premium ({analyticsData.planBreakdown.premium}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color enterprise"></span>
              <span className="legend-label">Enterprise ({analyticsData.planBreakdown.enterprise}%)</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-component">
      <div className="admin-header">
        <h2>{t('admin.subscriptionAnalytics', 'Subscription Analytics')}</h2>
        <p>{t('admin.subscriptionAnalyticsDesc', 'Monitor and analyze subscription metrics and revenue')}</p>
      </div>

      {loading ? (
        <div className="loading-indicator">Loading subscription analytics data...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="admin-content">
          <div className="analytics-filters">
            <div className="filter-group">
              <label>{t('admin.dateRange', 'Date Range')}:</label>
              <select value={dateRange} onChange={handleDateRangeChange}>
                <option value="last30days">{t('admin.last30Days', 'Last 30 Days')}</option>
                <option value="last90days">{t('admin.last90Days', 'Last 90 Days')}</option>
                <option value="last6months">{t('admin.last6Months', 'Last 6 Months')}</option>
                <option value="thisYear">{t('admin.thisYear', 'This Year')}</option>
              </select>
            </div>
            <div className="filter-group">
              <label>{t('admin.planType', 'Plan Type')}:</label>
              <select value={planType} onChange={handlePlanTypeChange}>
                <option value="all">{t('admin.allPlans', 'All Plans')}</option>
                <option value="basic">{t('admin.basic', 'Basic')}</option>
                <option value="premium">{t('admin.premium', 'Premium')}</option>
                <option value="enterprise">{t('admin.enterprise', 'Enterprise')}</option>
              </select>
            </div>
            <div className="filter-group">
              <label>{t('admin.school', 'School')}:</label>
              <select value={schoolFilter} onChange={handleSchoolFilterChange}>
                <option value="all">{t('admin.allSchools', 'All Schools')}</option>
                <option value="techAcademy">{t('admin.techAcademy', 'Tech Academy')}</option>
                <option value="designSchool">{t('admin.designSchool', 'Design School')}</option>
                <option value="businessInstitute">{t('admin.businessInstitute', 'Business Institute')}</option>
              </select>
            </div>
            <button className="export-button">
              {t('admin.exportData', 'Export Data')}
            </button>
          </div>

          <div className="analytics-summary">
            <div className="summary-card">
              <div className="summary-title">{t('admin.totalRevenue', 'Total Revenue')}</div>
              <div className="summary-value">{formatCurrency(analyticsData.totalRevenue)}</div>
            </div>
            <div className="summary-card">
              <div className="summary-title">{t('admin.activeSubscriptions', 'Active Subscriptions')}</div>
              <div className="summary-value">{analyticsData.activeSubscriptions.toLocaleString()}</div>
            </div>
            <div className="summary-card">
              <div className="summary-title">{t('admin.averageRevenue', 'Avg. Revenue/User')}</div>
              <div className="summary-value">{formatCurrency(analyticsData.averageRevenue)}</div>
            </div>
            <div className="summary-card">
              <div className="summary-title">{t('admin.churnRate', 'Churn Rate')}</div>
              <div className="summary-value">{analyticsData.churnRate}</div>
            </div>
          </div>

          <div className="analytics-charts">
            <div className="charts-row">
              {renderMonthlyRevenueChart()}
              {renderSubscriptionGrowthChart()}
            </div>
            <div className="charts-row">
              {renderPlanBreakdownChart()}
            </div>
          </div>

          <div className="analytics-tables">
            <div className="analytics-table">
              <h3>{t('admin.topPlans', 'Top Plans')}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{t('admin.plan', 'Plan')}</th>
                    <th>{t('admin.subscribers', 'Subscribers')}</th>
                    <th>{t('admin.revenue', 'Revenue')}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.topPlans.map((plan, index) => (
                    <tr key={index}>
                      <td>{plan.plan}</td>
                      <td>{plan.subscribers.toLocaleString()}</td>
                      <td>{formatCurrency(plan.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="analytics-table">
              <h3>{t('admin.schoolRevenue', 'School Revenue')}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{t('admin.school', 'School')}</th>
                    <th>{t('admin.subscribers', 'Subscribers')}</th>
                    <th>{t('admin.revenue', 'Revenue')}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.schoolRevenue.map((school, index) => (
                    <tr key={index}>
                      <td>{school.name}</td>
                      <td>{school.subscribers.toLocaleString()}</td>
                      <td>{formatCurrency(school.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSubscriptionAnalytics;
