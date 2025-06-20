import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaChartLine, FaDollarSign, FaCreditCard, FaUsers, FaCalendarAlt, 
  FaDownload, FaFilter, FaSearch, FaEye, FaExclamationTriangle,
  FaArrowUp, FaArrowDown, FaTrendingUp, FaTrendingDown, FaSync,
  FaFileInvoiceDollar, FaChartBar, FaChartPie, FaPiggyBank,
  FaReceipt, FaMoneyBillWave, FaPercentage, FaGlobe, FaTimes
} from 'react-icons/fa';
import './SuperadminBillingAnalytics.css';

const SuperadminBillingAnalytics = () => {
  const { t } = useTranslation('superadmin');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshing, setRefreshing] = useState(false);

  // Mock data for billing analytics
  const [analyticsData, setAnalyticsData] = useState({
    overview: {
      totalRevenue: 2847650.00,
      monthlyRecurringRevenue: 185420.00,
      averageRevenuePerUser: 89.50,
      churnRate: 3.2,
      lifetimeValue: 1250.00,
      conversionRate: 12.8,
      refundRate: 2.1,
      activeSubscriptions: 3247
    },
    trends: {
      revenue: [
        { period: 'Jan', value: 245000, growth: 8.5 },
        { period: 'Feb', value: 267000, growth: 9.0 },
        { period: 'Mar', value: 289000, growth: 8.2 },
        { period: 'Apr', value: 312000, growth: 8.0 },
        { period: 'May', value: 298000, growth: -4.5 },
        { period: 'Jun', value: 334000, growth: 12.1 }
      ],
      subscriptions: [
        { period: 'Jan', new: 145, cancelled: 23, net: 122 },
        { period: 'Feb', new: 167, cancelled: 31, net: 136 },
        { period: 'Mar', new: 189, cancelled: 28, net: 161 },
        { period: 'Apr', new: 203, cancelled: 35, net: 168 },
        { period: 'May', new: 178, cancelled: 42, net: 136 },
        { period: 'Jun', new: 234, cancelled: 29, net: 205 }
      ]
    },
    transactions: [
      {
        id: 'TXN-2024-001234',
        customer: 'Acme University',
        amount: 2499.00,
        currency: 'USD',
        status: 'completed',
        plan: 'Enterprise Annual',
        date: '2024-01-15T10:30:00Z',
        paymentMethod: 'Credit Card',
        region: 'North America'
      },
      {
        id: 'TXN-2024-001235',
        customer: 'Global Learning Institute',
        amount: 899.00,
        currency: 'USD',
        status: 'completed',
        plan: 'Professional Monthly',
        date: '2024-01-15T09:15:00Z',
        paymentMethod: 'Bank Transfer',
        region: 'Europe'
      },
      {
        id: 'TXN-2024-001236',
        customer: 'Tech Academy',
        amount: 1299.00,
        currency: 'USD',
        status: 'pending',
        plan: 'Business Annual',
        date: '2024-01-15T08:45:00Z',
        paymentMethod: 'Credit Card',
        region: 'Asia Pacific'
      },
      {
        id: 'TXN-2024-001237',
        customer: 'Education Hub',
        amount: 599.00,
        currency: 'USD',
        status: 'failed',
        plan: 'Standard Monthly',
        date: '2024-01-15T07:20:00Z',
        paymentMethod: 'Credit Card',
        region: 'North America'
      },
      {
        id: 'TXN-2024-001238',
        customer: 'Learning Solutions Ltd',
        amount: 3999.00,
        currency: 'USD',
        status: 'completed',
        plan: 'Enterprise Annual',
        date: '2024-01-14T16:30:00Z',
        paymentMethod: 'Invoice',
        region: 'Europe'
      }
    ],
    planPerformance: [
      {
        plan: 'Basic Monthly',
        subscribers: 1247,
        revenue: 62350.00,
        growth: 5.2,
        churnRate: 8.1,
        avgLifetime: 8.5
      },
      {
        plan: 'Professional Monthly',
        subscribers: 892,
        revenue: 80280.00,
        growth: 12.3,
        churnRate: 4.2,
        avgLifetime: 14.2
      },
      {
        plan: 'Business Annual',
        subscribers: 456,
        revenue: 591480.00,
        growth: 18.7,
        churnRate: 2.1,
        avgLifetime: 24.8
      },
      {
        plan: 'Enterprise Annual',
        subscribers: 234,
        revenue: 584100.00,
        growth: 22.1,
        churnRate: 1.2,
        avgLifetime: 36.5
      }
    ],
    regionalData: [
      {
        region: 'North America',
        revenue: 1423825.00,
        subscribers: 1789,
        growth: 8.9,
        avgRevenue: 795.50
      },
      {
        region: 'Europe',
        revenue: 892450.00,
        subscribers: 1156,
        growth: 12.3,
        avgRevenue: 772.10
      },
      {
        region: 'Asia Pacific',
        revenue: 531375.00,
        subscribers: 678,
        growth: 15.7,
        avgRevenue: 783.90
      }
    ]
  });

  useEffect(() => {
    // Simulate API call
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setError(null);
      } catch (err) {
        setError('Failed to load billing analytics data');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [selectedTimeRange, selectedRegion]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Simulate data refresh
    } finally {
      setRefreshing(false);
    }
  };

  const handleExportData = () => {
    // Simulate data export
    const dataToExport = {
      overview: analyticsData.overview,
      timeRange: selectedTimeRange,
      region: selectedRegion,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `billing-analytics-${selectedTimeRange}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'danger';
      default: return 'secondary';
    }
  };

  const filteredTransactions = analyticsData.transactions.filter(transaction => {
    const matchesSearch = transaction.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         transaction.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === 'all' || transaction.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  if (loading) {
    return (
      <div className="superadmin-billing-analytics">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t('Loading billing analytics...')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="superadmin-billing-analytics">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-content">
          <h1>
            <FaChartLine className="me-2" />
            {t('Billing Analytics')}
          </h1>
          <p>{t('Comprehensive billing and revenue analytics dashboard')}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-outline-primary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <FaSync className={`me-2 ${refreshing ? 'fa-spin' : ''}`} />
            {t('Refresh')}
          </button>
          <button className="btn btn-primary" onClick={handleExportData}>
            <FaDownload className="me-2" />
            {t('Export Data')}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          <FaExclamationTriangle />
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <FaTimes />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <label>{t('Time Range')}</label>
          <select 
            value={selectedTimeRange} 
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="filter-select"
          >
            <option value="7d">{t('Last 7 days')}</option>
            <option value="30d">{t('Last 30 days')}</option>
            <option value="90d">{t('Last 90 days')}</option>
            <option value="1y">{t('Last year')}</option>
          </select>
        </div>
        <div className="filter-group">
          <label>{t('Region')}</label>
          <select 
            value={selectedRegion} 
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('All Regions')}</option>
            <option value="North America">{t('North America')}</option>
            <option value="Europe">{t('Europe')}</option>
            <option value="Asia Pacific">{t('Asia Pacific')}</option>
          </select>
        </div>
        <div className="filter-group">
          <label>{t('Metric')}</label>
          <select 
            value={selectedMetric} 
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="filter-select"
          >
            <option value="revenue">{t('Revenue')}</option>
            <option value="subscriptions">{t('Subscriptions')}</option>
            <option value="churn">{t('Churn Rate')}</option>
            <option value="arpu">{t('ARPU')}</option>
          </select>
        </div>
      </div>

      {/* Analytics Tabs */}
      <div className="analytics-tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <FaChartBar className="me-2" />
          {t('Overview')}
        </button>
        <button 
          className={`tab ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          <FaTrendingUp className="me-2" />
          {t('Trends')}
        </button>
        <button 
          className={`tab ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          <FaReceipt className="me-2" />
          {t('Transactions')}
        </button>
        <button 
          className={`tab ${activeTab === 'plans' ? 'active' : ''}`}
          onClick={() => setActiveTab('plans')}
        >
          <FaChartPie className="me-2" />
          {t('Plan Performance')}
        </button>
        <button 
          className={`tab ${activeTab === 'regional' ? 'active' : ''}`}
          onClick={() => setActiveTab('regional')}
        >
          <FaGlobe className="me-2" />
          {t('Regional Analysis')}
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            {/* Key Metrics */}
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-icon revenue">
                  <FaDollarSign />
                </div>
                <div className="metric-content">
                  <h3>{formatCurrency(analyticsData.overview.totalRevenue)}</h3>
                  <p>{t('Total Revenue')}</p>
                  <span className="metric-change positive">
                    <FaArrowUp /> +12.5%
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon mrr">
                  <FaMoneyBillWave />
                </div>
                <div className="metric-content">
                  <h3>{formatCurrency(analyticsData.overview.monthlyRecurringRevenue)}</h3>
                  <p>{t('Monthly Recurring Revenue')}</p>
                  <span className="metric-change positive">
                    <FaArrowUp /> +8.3%
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon arpu">
                  <FaUsers />
                </div>
                <div className="metric-content">
                  <h3>{formatCurrency(analyticsData.overview.averageRevenuePerUser)}</h3>
                  <p>{t('Average Revenue Per User')}</p>
                  <span className="metric-change positive">
                    <FaArrowUp /> +5.7%
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon churn">
                  <FaPercentage />
                </div>
                <div className="metric-content">
                  <h3>{analyticsData.overview.churnRate}%</h3>
                  <p>{t('Churn Rate')}</p>
                  <span className="metric-change negative">
                    <FaArrowDown /> -0.8%
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon ltv">
                  <FaPiggyBank />
                </div>
                <div className="metric-content">
                  <h3>{formatCurrency(analyticsData.overview.lifetimeValue)}</h3>
                  <p>{t('Customer Lifetime Value')}</p>
                  <span className="metric-change positive">
                    <FaArrowUp /> +15.2%
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon conversion">
                  <FaTrendingUp />
                </div>
                <div className="metric-content">
                  <h3>{analyticsData.overview.conversionRate}%</h3>
                  <p>{t('Conversion Rate')}</p>
                  <span className="metric-change positive">
                    <FaArrowUp /> +2.1%
                  </span>
                </div>
              </div>
            </div>

            {/* Revenue Chart Placeholder */}
            <div className="chart-section">
              <h3>{t('Revenue Trend')}</h3>
              <div className="chart-placeholder">
                <FaChartLine />
                <p>{t('Revenue trend chart would be displayed here')}</p>
                <small>{t('Integration with charting library required')}</small>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="trends-tab">
            <div className="trends-grid">
              <div className="trend-section">
                <h3>{t('Revenue Trends')}</h3>
                <div className="trend-list">
                  {analyticsData.trends.revenue.map((item, index) => (
                    <div key={index} className="trend-item">
                      <div className="trend-period">{item.period}</div>
                      <div className="trend-value">{formatCurrency(item.value)}</div>
                      <div className={`trend-growth ${item.growth >= 0 ? 'positive' : 'negative'}`}>
                        {item.growth >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                        {formatPercentage(item.growth)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="trend-section">
                <h3>{t('Subscription Trends')}</h3>
                <div className="trend-list">
                  {analyticsData.trends.subscriptions.map((item, index) => (
                    <div key={index} className="subscription-trend-item">
                      <div className="trend-period">{item.period}</div>
                      <div className="subscription-metrics">
                        <span className="new-subs">+{item.new} {t('new')}</span>
                        <span className="cancelled-subs">-{item.cancelled} {t('cancelled')}</span>
                        <span className={`net-subs ${item.net >= 0 ? 'positive' : 'negative'}`}>
                          {item.net >= 0 ? '+' : ''}{item.net} {t('net')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="transactions-tab">
            <div className="transactions-header">
              <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder={t('Search transactions...')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="transactions-table">
              <div className="table-header">
                <div className="col-id">{t('Transaction ID')}</div>
                <div className="col-customer">{t('Customer')}</div>
                <div className="col-amount">{t('Amount')}</div>
                <div className="col-plan">{t('Plan')}</div>
                <div className="col-status">{t('Status')}</div>
                <div className="col-date">{t('Date')}</div>
                <div className="col-actions">{t('Actions')}</div>
              </div>
              <div className="table-body">
                {filteredTransactions.map((transaction) => (
                  <div key={transaction.id} className="table-row">
                    <div className="col-id">{transaction.id}</div>
                    <div className="col-customer">{transaction.customer}</div>
                    <div className="col-amount">
                      {formatCurrency(transaction.amount, transaction.currency)}
                    </div>
                    <div className="col-plan">{transaction.plan}</div>
                    <div className="col-status">
                      <span className={`status-badge ${getStatusColor(transaction.status)}`}>
                        {transaction.status}
                      </span>
                    </div>
                    <div className="col-date">
                      {new Date(transaction.date).toLocaleDateString()}
                    </div>
                    <div className="col-actions">
                      <button className="btn btn-sm btn-outline-primary">
                        <FaEye />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'plans' && (
          <div className="plans-tab">
            <div className="plans-performance">
              {analyticsData.planPerformance.map((plan, index) => (
                <div key={index} className="plan-performance-card">
                  <div className="plan-header">
                    <h4>{plan.plan}</h4>
                    <span className={`growth-badge ${plan.growth >= 0 ? 'positive' : 'negative'}`}>
                      {plan.growth >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                      {formatPercentage(plan.growth)}
                    </span>
                  </div>
                  <div className="plan-metrics">
                    <div className="plan-metric">
                      <label>{t('Subscribers')}</label>
                      <span>{plan.subscribers.toLocaleString()}</span>
                    </div>
                    <div className="plan-metric">
                      <label>{t('Revenue')}</label>
                      <span>{formatCurrency(plan.revenue)}</span>
                    </div>
                    <div className="plan-metric">
                      <label>{t('Churn Rate')}</label>
                      <span>{plan.churnRate}%</span>
                    </div>
                    <div className="plan-metric">
                      <label>{t('Avg Lifetime (months)')}</label>
                      <span>{plan.avgLifetime}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'regional' && (
          <div className="regional-tab">
            <div className="regional-analysis">
              {analyticsData.regionalData.map((region, index) => (
                <div key={index} className="region-card">
                  <div className="region-header">
                    <h4>{region.region}</h4>
                    <span className={`growth-badge ${region.growth >= 0 ? 'positive' : 'negative'}`}>
                      {region.growth >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                      {formatPercentage(region.growth)}
                    </span>
                  </div>
                  <div className="region-metrics">
                    <div className="region-metric">
                      <label>{t('Revenue')}</label>
                      <span>{formatCurrency(region.revenue)}</span>
                    </div>
                    <div className="region-metric">
                      <label>{t('Subscribers')}</label>
                      <span>{region.subscribers.toLocaleString()}</span>
                    </div>
                    <div className="region-metric">
                      <label>{t('Avg Revenue')}</label>
                      <span>{formatCurrency(region.avgRevenue)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperadminBillingAnalytics;
