import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './FinancialReporting.css';

// Mock data for financial reports
const mockRevenueData = {
  monthly: [
    { month: 'Jan', revenue: 32500, expenses: 18750, profit: 13750 },
    { month: 'Feb', revenue: 35000, expenses: 19200, profit: 15800 },
    { month: 'Mar', revenue: 36800, expenses: 20100, profit: 16700 },
    { month: 'Apr', revenue: 38750, expenses: 21300, profit: 17450 },
    { month: 'May', revenue: 42500, expenses: 22800, profit: 19700 },
    { month: 'Jun', revenue: 45000, expenses: 23500, profit: 21500 }
  ],
  quarterly: [
    { quarter: 'Q1', revenue: 104300, expenses: 58050, profit: 46250 },
    { quarter: 'Q2', revenue: 126250, expenses: 67600, profit: 58650 }
  ],
  yearly: [
    { year: '2023', revenue: 385000, expenses: 210000, profit: 175000 },
    { year: '2024', revenue: 230550, expenses: 125650, profit: 104900 }
  ]
};

const mockRevenueBySource = [
  { source: 'Course Sales', amount: 156000, percentage: 60 },
  { source: 'Subscription Fees', amount: 78000, percentage: 30 },
  { source: 'Affiliate Commissions', amount: 15600, percentage: 6 },
  { source: 'Consulting Services', amount: 7800, percentage: 3 },
  { source: 'Other', amount: 2600, percentage: 1 }
];

const mockRevenueByCountry = [
  { country: 'United States', amount: 130000, percentage: 50 },
  { country: 'Canada', amount: 39000, percentage: 15 },
  { country: 'United Kingdom', amount: 26000, percentage: 10 },
  { country: 'Australia', amount: 20800, percentage: 8 },
  { country: 'Germany', amount: 15600, percentage: 6 },
  { country: 'France', amount: 10400, percentage: 4 },
  { country: 'Other', amount: 18200, percentage: 7 }
];

const mockTaxes = [
  { type: 'Sales Tax', amount: 15600, rate: '6%' },
  { type: 'VAT (EU)', amount: 7800, rate: '20%' },
  { type: 'GST (Australia)', amount: 2080, rate: '10%' },
  { type: 'Income Tax', amount: 52000, rate: '20%' }
];

const mockTransactions = [
  { id: 'TRX-001', date: '2024-05-20', customer: 'John Smith', amount: 99.99, type: 'Subscription', status: 'completed' },
  { id: 'TRX-002', date: '2024-05-19', customer: 'Sarah Johnson', amount: 299.99, type: 'Course Purchase', status: 'completed' },
  { id: 'TRX-003', date: '2024-05-18', customer: 'Michael Brown', amount: 39.99, type: 'Subscription', status: 'completed' },
  { id: 'TRX-004', date: '2024-05-17', customer: 'Emily Davis', amount: 149.99, type: 'Course Purchase', status: 'completed' },
  { id: 'TRX-005', date: '2024-05-16', customer: 'David Wilson', amount: 99.99, type: 'Subscription', status: 'completed' },
  { id: 'TRX-006', date: '2024-05-15', customer: 'Jennifer Miller', amount: 199.99, type: 'Course Purchase', status: 'refunded' },
  { id: 'TRX-007', date: '2024-05-14', customer: 'Robert Taylor', amount: 39.99, type: 'Subscription', status: 'completed' },
  { id: 'TRX-008', date: '2024-05-13', customer: 'Lisa Anderson', amount: 299.99, type: 'Course Purchase', status: 'completed' },
  { id: 'TRX-009', date: '2024-05-12', customer: 'James Thomas', amount: 99.99, type: 'Subscription', status: 'failed' },
  { id: 'TRX-010', date: '2024-05-11', customer: 'Patricia Jackson', amount: 149.99, type: 'Course Purchase', status: 'completed' }
];

const FinancialReporting = () => {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState('monthly');
  const [activeTab, setActiveTab] = useState('revenue');
  const [reportType, setReportType] = useState('revenue');
  const [reportFormat, setReportFormat] = useState('pdf');
  const [reportPeriod, setReportPeriod] = useState('monthly');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [gatewayStatus, setGatewayStatus] = useState({
    stripe: { status: 'operational', latency: '45ms', success_rate: '99.8%', last_checked: '2 mins ago' },
    paypal: { status: 'operational', latency: '62ms', success_rate: '99.5%', last_checked: '5 mins ago' },
    authorize: { status: 'degraded', latency: '120ms', success_rate: '97.2%', last_checked: '3 mins ago' },
    braintree: { status: 'operational', latency: '58ms', success_rate: '99.7%', last_checked: '4 mins ago' }
  });
  const [chargebacks, setChargebacks] = useState([
    { id: 'CB-001', date: '2024-05-15', customer: 'Jennifer Miller', amount: 199.99, reason: 'Item not as described', status: 'pending', transaction_id: 'TRX-006' },
    { id: 'CB-002', date: '2024-05-10', customer: 'Robert Johnson', amount: 99.99, reason: 'Unauthorized transaction', status: 'lost', transaction_id: 'TRX-012' },
    { id: 'CB-003', date: '2024-05-05', customer: 'Michael Brown', amount: 149.99, reason: 'Service not provided', status: 'won', transaction_id: 'TRX-018' },
    { id: 'CB-004', date: '2024-04-28', customer: 'Sarah Wilson', amount: 299.99, reason: 'Duplicate charge', status: 'pending', transaction_id: 'TRX-024' }
  ]);
  const [revenueData, setRevenueData] = useState(mockRevenueData.monthly);
  const [revenueBySource, setRevenueBySource] = useState(mockRevenueBySource);
  const [revenueByCountry, setRevenueByCountry] = useState(mockRevenueByCountry);
  const [taxes, setTaxes] = useState(mockTaxes);
  const [transactions, setTransactions] = useState(mockTransactions);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '2024-05-01',
    endDate: '2024-05-31'
  });
  const [filters, setFilters] = useState({
    transactionType: 'all',
    status: 'all',
    minAmount: '',
    maxAmount: ''
  });

  

const handleTimeRangeChange = useCallback(() => {, [useCallback, range]);const fetchData = useCallback(async () => { {
      setLoading(true);
      
      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Set data based on selected time range
      setRevenueData(mockRevenueData[timeRange]);
      
      setLoading(false);
    }, []);\n\n  useEffect(() => {
    // Simulate API call
    
    
    fetchData();
  }, [timeRange, fetchData]);

  // Handle time range change
  

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  // Handle report type change
  const handleReportTypeChange = (e) => {
    setReportType(e.target.value);
  };
  
  // Handle report format change
  const handleReportFormatChange = (e) => {
    setReportFormat(e.target.value);
  };
  
  // Handle report period change
  const handleReportPeriodChange = (e) => {
    setReportPeriod(e.target.value);
  };
  
  // Handle generate report
  const handleGenerateReport = () => {
    setIsGeneratingReport(true);
    
    // Simulate report generation
    setTimeout(() => {
      setIsGeneratingReport(false);
      
      // Simulate download
      alert(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report for ${reportPeriod} period generated in ${reportFormat.toUpperCase()} format.`);
    }, 2000);
  };
  
  // Handle refresh gateway status
  const handleRefreshGatewayStatus = () => {
    // Simulate refresh
    const updatedStatus = { ...gatewayStatus };
    
    // Update last checked time
    Object.keys(updatedStatus).forEach(gateway => {
      updatedStatus[gateway].last_checked = 'Just now';
    });
    
    setGatewayStatus(updatedStatus);
  };
  
  // Handle respond to chargeback
  const handleRespondToChargeback = (id, action) => {
    const updatedChargebacks = chargebacks.map(chargeback => {
      if (chargeback.id === id) {
        return {
          ...chargeback,
          status: action === 'accept' ? 'accepted' : 'contested'
        };
      }
      return chargeback;
    });
    
    setChargebacks(updatedChargebacks);
  };

  // Handle date range change
  const handleDateRangeChange = (e) => {
    const { name, value } = e.target;
    setDateRange({
      ...dateRange,
      [name]: value
    });
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  // Apply filters to transactions
  const filteredTransactions = transactions.filter(transaction => {
    // Filter by transaction type
    if (filters.transactionType !== 'all' && transaction.type !== filters.transactionType) {
      return false;
    }
    
    // Filter by status
    if (filters.status !== 'all' && transaction.status !== filters.status) {
      return false;
    }
    
    // Filter by min amount
    if (filters.minAmount && transaction.amount < parseFloat(filters.minAmount)) {
      return false;
    }
    
    // Filter by max amount
    if (filters.maxAmount && transaction.amount > parseFloat(filters.maxAmount)) {
      return false;
    }
    
    // Filter by date range
    const transactionDate = new Date(transaction.date);
    const startDate = new Date(dateRange.startDate);
    const endDate = new Date(dateRange.endDate);
    
    if (transactionDate < startDate || transactionDate > endDate) {
      return false;
    }
    
    return true;
  });

  // Calculate totals
  const calculateTotals = () => {
    const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0);
    const totalExpenses = revenueData.reduce((sum, item) => sum + item.expenses, 0);
    const totalProfit = revenueData.reduce((sum, item) => sum + item.profit, 0);
    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    
    return {
      totalRevenue,
      totalExpenses,
      totalProfit,
      profitMargin
    };
  };

  const totals = calculateTotals();

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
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

  // Render revenue overview
  const renderRevenueOverview = () => {
    return (
      <div className="revenue-overview">
        <div className="section-header">
          <h3>{t('admin.financial.revenueOverview')}</h3>
          <div className="time-range-selector">
            <button 
              className={timeRange === 'monthly' ? 'active' : ''}
              onClick={() => handleTimeRangeChange('monthly')}
            >
              {t('admin.financial.monthly')}
            </button>
            <button 
              className={timeRange === 'quarterly' ? 'active' : ''}
              onClick={() => handleTimeRangeChange('quarterly')}
            >
              {t('admin.financial.quarterly')}
            </button>
            <button 
              className={timeRange === 'yearly' ? 'active' : ''}
              onClick={() => handleTimeRangeChange('yearly')}
            >
              {t('admin.financial.yearly')}
            </button>
          </div>
        </div>
        
        <div className="financial-metrics">
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.totalRevenue')}</div>
            <div className="metric-value">{formatCurrency(totals.totalRevenue)}</div>
            <div className="metric-chart">
              <div className="bar-chart">
                {revenueData.map((item, index) => (
                  <div key={index} className="chart-bar-container">
                    <div 
                      className="chart-bar revenue-bar"
                      style={{ 
                        height: `${(item.revenue / Math.max(...revenueData.map(d => d.revenue))) * 100}%` 
                      }}
                    >
                      <span className="bar-value">{formatCurrency(item.revenue)}</span>
                    </div>
                    <div className="bar-label">
                      {timeRange === 'monthly' ? item.month : 
                       timeRange === 'quarterly' ? item.quarter : item.year}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.totalExpenses')}</div>
            <div className="metric-value">{formatCurrency(totals.totalExpenses)}</div>
            <div className="metric-chart">
              <div className="bar-chart">
                {revenueData.map((item, index) => (
                  <div key={index} className="chart-bar-container">
                    <div 
                      className="chart-bar expense-bar"
                      style={{ 
                        height: `${(item.expenses / Math.max(...revenueData.map(d => d.expenses))) * 100}%` 
                      }}
                    >
                      <span className="bar-value">{formatCurrency(item.expenses)}</span>
                    </div>
                    <div className="bar-label">
                      {timeRange === 'monthly' ? item.month : 
                       timeRange === 'quarterly' ? item.quarter : item.year}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.netProfit')}</div>
            <div className="metric-value">{formatCurrency(totals.totalProfit)}</div>
            <div className="metric-chart">
              <div className="bar-chart">
                {revenueData.map((item, index) => (
                  <div key={index} className="chart-bar-container">
                    <div 
                      className="chart-bar profit-bar"
                      style={{ 
                        height: `${(item.profit / Math.max(...revenueData.map(d => d.profit))) * 100}%` 
                      }}
                    >
                      <span className="bar-value">{formatCurrency(item.profit)}</span>
                    </div>
                    <div className="bar-label">
                      {timeRange === 'monthly' ? item.month : 
                       timeRange === 'quarterly' ? item.quarter : item.year}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.profitMargin')}</div>
            <div className="metric-value">{totals.profitMargin.toFixed(2)}%</div>
            <div className="profit-margin-gauge">
              <div className="gauge-container">
                <div 
                  className="gauge-fill"
                  style={{ width: `${totals.profitMargin}%` }}
                ></div>
              </div>
              <div className="gauge-markers">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
            <div className="profit-margin-info">
              <div className="info-item">
                <span className="info-label">{t('admin.financial.industry')}</span>
                <span className="info-value">35%</span>
              </div>
              <div className="info-item">
                <span className="info-label">{t('admin.financial.target')}</span>
                <span className="info-value">45%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render revenue breakdown
  const renderRevenueBreakdown = () => {
    return (
      <div className="revenue-breakdown">
        <div className="breakdown-section">
          <h3>{t('admin.financial.revenueBySource')}</h3>
          <div className="breakdown-chart">
            {revenueBySource.map((item, index) => (
              <div key={index} className="breakdown-item">
                <div className="breakdown-header">
                  <div className="breakdown-label">{item.source}</div>
                  <div className="breakdown-amount">{formatCurrency(item.amount)}</div>
                </div>
                <div className="breakdown-bar-container">
                  <div 
                    className="breakdown-bar"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                  <span className="breakdown-percentage">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="breakdown-section">
          <h3>{t('admin.financial.revenueByCountry')}</h3>
          <div className="breakdown-chart">
            {revenueByCountry.map((item, index) => (
              <div key={index} className="breakdown-item">
                <div className="breakdown-header">
                  <div className="breakdown-label">{item.country}</div>
                  <div className="breakdown-amount">{formatCurrency(item.amount)}</div>
                </div>
                <div className="breakdown-bar-container">
                  <div 
                    className="breakdown-bar"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                  <span className="breakdown-percentage">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Render tax management
  const renderTaxManagement = () => {
    return (
      <div className="tax-management">
        <div className="section-header">
          <h3>{t('admin.financial.taxManagement')}</h3>
          <button className="export-btn">
            <i className="fas fa-download"></i> {t('admin.financial.exportTaxReport')}
          </button>
        </div>
        
        <div className="tax-summary">
          <div className="tax-card">
            <div className="tax-title">{t('admin.financial.totalTaxCollected')}</div>
            <div className="tax-value">
              {formatCurrency(taxes.reduce((sum, tax) => sum + tax.amount, 0))}
            </div>
          </div>
          
          <div className="tax-card">
            <div className="tax-title">{t('admin.financial.taxRate')}</div>
            <div className="tax-value">Varies</div>
          </div>
          
          <div className="tax-card">
            <div className="tax-title">{t('admin.financial.taxPeriod')}</div>
            <div className="tax-value">Q2 2024</div>
          </div>
          
          <div className="tax-card">
            <div className="tax-title">{t('admin.financial.nextFiling')}</div>
            <div className="tax-value">Jul 15, 2024</div>
          </div>
        </div>
        
        <div className="tax-table">
          <table>
            <thead>
              <tr>
                <th>{t('admin.financial.taxType')}</th>
                <th>{t('admin.financial.rate')}</th>
                <th>{t('admin.financial.amount')}</th>
                <th>{t('admin.financial.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {taxes.map((tax, index) => (
                <tr key={index}>
                  <td>{tax.type}</td>
                  <td>{tax.rate}</td>
                  <td>{formatCurrency(tax.amount)}</td>
                  <td className="actions-cell">
                    <button className="view-btn">
                      <i className="fas fa-eye"></i>
                    </button>
                    <button className="export-btn">
                      <i className="fas fa-download"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Render transactions
  const renderTransactions = () => {
    return (
      <div className="transactions">
        <div className="section-header">
          <h3>{t('admin.financial.transactions')}</h3>
          <button className="export-btn">
            <i className="fas fa-download"></i> {t('admin.financial.exportTransactions')}
          </button>
        </div>
        
        <div className="transactions-filters">
          <div className="filter-group">
            <label>{t('admin.financial.dateRange')}</label>
            <div className="date-inputs">
              <input 
                type="date" 
                name="startDate" 
                value={dateRange.startDate} 
                onChange={handleDateRangeChange}
              />
              <span>to</span>
              <input 
                type="date" 
                name="endDate" 
                value={dateRange.endDate} 
                onChange={handleDateRangeChange}
              />
            </div>
          </div>
          
          <div className="filter-group">
            <label>{t('admin.financial.transactionType')}</label>
            <select 
              name="transactionType" 
              value={filters.transactionType} 
              onChange={handleFilterChange}
            >
              <option value="all">{t('admin.financial.allTypes')}</option>
              <option value="Subscription">{t('admin.financial.subscription')}</option>
              <option value="Course Purchase">{t('admin.financial.coursePurchase')}</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>{t('admin.financial.status')}</label>
            <select 
              name="status" 
              value={filters.status} 
              onChange={handleFilterChange}
            >
              <option value="all">{t('admin.financial.allStatuses')}</option>
              <option value="completed">{t('admin.financial.completed')}</option>
              <option value="refunded">{t('admin.financial.refunded')}</option>
              <option value="failed">{t('admin.financial.failed')}</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>{t('admin.financial.amount')}</label>
            <div className="amount-inputs">
              <input 
                type="number" 
                name="minAmount" 
                placeholder={t('admin.financial.min')} 
                value={filters.minAmount} 
                onChange={handleFilterChange}
              />
              <span>to</span>
              <input 
                type="number" 
                name="maxAmount" 
                placeholder={t('admin.financial.max')} 
                value={filters.maxAmount} 
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </div>
        
        <div className="transactions-table">
          <table>
            <thead>
              <tr>
                <th>{t('admin.financial.id')}</th>
                <th>{t('admin.financial.date')}</th>
                <th>{t('admin.financial.customer')}</th>
                <th>{t('admin.financial.type')}</th>
                <th>{t('admin.financial.amount')}</th>
                <th>{t('admin.financial.status')}</th>
                <th>{t('admin.financial.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="no-results">
                    {t('admin.financial.noTransactions')}
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction, index) => (
                  <tr key={index}>
                    <td>{transaction.id}</td>
                    <td>{formatDate(transaction.date)}</td>
                    <td>{transaction.customer}</td>
                    <td>{transaction.type}</td>
                    <td>{formatCurrency(transaction.amount)}</td>
                    <td>
                      <span className={`status-badge ${transaction.status}`}>
                        {t(`admin.financial.${transaction.status}`)}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button className="view-btn">
                        <i className="fas fa-eye"></i>
                      </button>
                      {transaction.status === 'completed' && (
                        <button className="refund-btn">
                          <i className="fas fa-undo"></i>
                        </button>
                      )}
                      <button className="receipt-btn">
                        <i className="fas fa-file-invoice"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('admin.financial.loading')}</div>
      </div>
    );
  }

  // Render report generation
  const renderReportGeneration = () => {
    return (
      <div className="report-generation">
        <div className="section-header">
          <h3>{t('admin.financial.reportGeneration')}</h3>
        </div>
        
        <div className="report-form">
          <div className="form-row">
            <div className="form-group">
              <label>{t('admin.financial.reportType')}</label>
              <select value={reportType} onChange={handleReportTypeChange}>
                <option value="revenue">{t('admin.financial.revenueReport')}</option>
                <option value="transactions">{t('admin.financial.transactionsReport')}</option>
                <option value="tax">{t('admin.financial.taxReport')}</option>
                <option value="subscription">{t('admin.financial.subscriptionReport')}</option>
                <option value="chargeback">{t('admin.financial.chargebackReport')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>{t('admin.financial.reportFormat')}</label>
              <select value={reportFormat} onChange={handleReportFormatChange}>
                <option value="pdf">{t('admin.financial.pdfFormat')}</option>
                <option value="csv">{t('admin.financial.csvFormat')}</option>
                <option value="excel">{t('admin.financial.excelFormat')}</option>
                <option value="json">{t('admin.financial.jsonFormat')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>{t('admin.financial.reportPeriod')}</label>
              <select value={reportPeriod} onChange={handleReportPeriodChange}>
                <option value="daily">{t('admin.financial.dailyPeriod')}</option>
                <option value="weekly">{t('admin.financial.weeklyPeriod')}</option>
                <option value="monthly">{t('admin.financial.monthlyPeriod')}</option>
                <option value="quarterly">{t('admin.financial.quarterlyPeriod')}</option>
                <option value="yearly">{t('admin.financial.yearlyPeriod')}</option>
                <option value="custom">{t('admin.financial.customPeriod')}</option>
              </select>
            </div>
          </div>
          
          {reportPeriod === 'custom' && (
            <div className="form-row date-range">
              <div className="form-group">
                <label>{t('admin.financial.startDate')}</label>
                <input type="date" />
              </div>
              
              <div className="form-group">
                <label>{t('admin.financial.endDate')}</label>
                <input type="date" />
              </div>
            </div>
          )}
          
          <div className="form-row">
            <div className="form-group checkboxes">
              <label className="checkbox-container">
                <input type="checkbox" defaultChecked />
                <span className="checkbox-label">{t('admin.financial.includeCharts')}</span>
              </label>
              
              <label className="checkbox-container">
                <input type="checkbox" defaultChecked />
                <span className="checkbox-label">{t('admin.financial.includeSummary')}</span>
              </label>
              
              <label className="checkbox-container">
                <input type="checkbox" defaultChecked />
                <span className="checkbox-label">{t('admin.financial.includeDetails')}</span>
              </label>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              className="generate-report-btn"
              onClick={handleGenerateReport}
              disabled={isGeneratingReport}
            >
              {isGeneratingReport ? (
                <>
                  <div className="btn-spinner"></div>
                  {t('admin.financial.generating')}
                </>
              ) : (
                <>
                  <i className="fas fa-file-download"></i> {t('admin.financial.generateReport')}
                </>
              )}
            </button>
          </div>
        </div>
        
        <div className="recent-reports">
          <h4>{t('admin.financial.recentReports')}</h4>
          <div className="reports-list">
            <div className="report-item">
              <div className="report-icon">
                <i className="fas fa-file-pdf"></i>
              </div>
              <div className="report-info">
                <div className="report-name">Revenue Report - May 2024</div>
                <div className="report-meta">PDF • Generated on May 20, 2024</div>
              </div>
              <div className="report-actions">
                <button className="download-btn">
                  <i className="fas fa-download"></i>
                </button>
              </div>
            </div>
            
            <div className="report-item">
              <div className="report-icon">
                <i className="fas fa-file-excel"></i>
              </div>
              <div className="report-info">
                <div className="report-name">Transaction Report - Q1 2024</div>
                <div className="report-meta">Excel • Generated on Apr 5, 2024</div>
              </div>
              <div className="report-actions">
                <button className="download-btn">
                  <i className="fas fa-download"></i>
                </button>
              </div>
            </div>
            
            <div className="report-item">
              <div className="report-icon">
                <i className="fas fa-file-csv"></i>
              </div>
              <div className="report-info">
                <div className="report-name">Tax Report - 2023</div>
                <div className="report-meta">CSV • Generated on Jan 15, 2024</div>
              </div>
              <div className="report-actions">
                <button className="download-btn">
                  <i className="fas fa-download"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // Render payment gateway monitoring
  const renderPaymentGatewayMonitoring = () => {
    return (
      <div className="payment-gateway-monitoring">
        <div className="section-header">
          <h3>{t('admin.financial.paymentGateways')}</h3>
          <button 
            className="refresh-btn"
            onClick={handleRefreshGatewayStatus}
          >
            <i className="fas fa-sync-alt"></i> {t('admin.financial.refreshStatus')}
          </button>
        </div>
        
        <div className="gateway-grid">
          {Object.entries(gatewayStatus).map(([gateway, data]) => (
            <div key={gateway} className={`gateway-card ${data.status}`}>
              <div className="gateway-header">
                <div className="gateway-logo">
                  <i className={`fab fa-${gateway === 'authorize' ? 'cc-visa' : gateway}`}></i>
                </div>
                <div className="gateway-name">
                  {gateway.charAt(0).toUpperCase() + gateway.slice(1)}
                </div>
                <div className={`status-indicator ${data.status}`}>
                  {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
                </div>
              </div>
              
              <div className="gateway-metrics">
                <div className="metric">
                  <div className="metric-label">{t('admin.financial.latency')}</div>
                  <div className="metric-value">{data.latency}</div>
                </div>
                
                <div className="metric">
                  <div className="metric-label">{t('admin.financial.successRate')}</div>
                  <div className="metric-value">{data.success_rate}</div>
                </div>
                
                <div className="metric">
                  <div className="metric-label">{t('admin.financial.lastChecked')}</div>
                  <div className="metric-value">{data.last_checked}</div>
                </div>
              </div>
              
              <div className="gateway-actions">
                <button className="view-logs-btn">
                  <i className="fas fa-list"></i> {t('admin.financial.viewLogs')}
                </button>
                <button className="configure-btn">
                  <i className="fas fa-cog"></i> {t('admin.financial.configure')}
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="gateway-transactions">
          <h4>{t('admin.financial.recentTransactions')}</h4>
          <div className="transaction-list">
            <div className="transaction-item success">
              <div className="transaction-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="transaction-info">
                <div className="transaction-title">Payment Processed</div>
                <div className="transaction-meta">Stripe • $99.99 • 2 mins ago</div>
              </div>
            </div>
            
            <div className="transaction-item success">
              <div className="transaction-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="transaction-info">
                <div className="transaction-title">Payment Processed</div>
                <div className="transaction-meta">PayPal • $149.99 • 15 mins ago</div>
              </div>
            </div>
            
            <div className="transaction-item error">
              <div className="transaction-icon">
                <i className="fas fa-times-circle"></i>
              </div>
              <div className="transaction-info">
                <div className="transaction-title">Payment Failed</div>
                <div className="transaction-meta">Authorize.net • $299.99 • 32 mins ago</div>
              </div>
            </div>
            
            <div className="transaction-item success">
              <div className="transaction-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="transaction-info">
                <div className="transaction-title">Payment Processed</div>
                <div className="transaction-meta">Braintree • $39.99 • 45 mins ago</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // Render refund and chargeback management
  const renderRefundChargebackManagement = () => {
    return (
      <div className="refund-chargeback-management">
        <div className="section-header">
          <h3>{t('admin.financial.refundsChargebacks')}</h3>
          <div className="header-actions">
            <button className="refund-policy-btn">
              <i className="fas fa-file-alt"></i> {t('admin.financial.refundPolicy')}
            </button>
            <button className="export-btn">
              <i className="fas fa-download"></i> {t('admin.financial.exportData')}
            </button>
          </div>
        </div>
        
        <div className="metrics-summary">
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.refundRate')}</div>
            <div className="metric-value">2.4%</div>
            <div className="metric-trend positive">
              <i className="fas fa-arrow-down"></i> 0.3% from last month
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.chargebackRate')}</div>
            <div className="metric-value">0.8%</div>
            <div className="metric-trend neutral">
              <i className="fas fa-equals"></i> Same as last month
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.avgRefundTime')}</div>
            <div className="metric-value">1.2 days</div>
            <div className="metric-trend positive">
              <i className="fas fa-arrow-down"></i> 0.3 days from last month
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-title">{t('admin.financial.disputeWinRate')}</div>
            <div className="metric-value">65%</div>
            <div className="metric-trend positive">
              <i className="fas fa-arrow-up"></i> 5% from last month
            </div>
          </div>
        </div>
        
        <div className="tabs-container">
          <div className="tabs">
            <button className="tab active">{t('admin.financial.chargebacks')}</button>
            <button className="tab">{t('admin.financial.refunds')}</button>
          </div>
          
          <div className="tab-content">
            <div className="chargeback-table">
              <table>
                <thead>
                  <tr>
                    <th>{t('admin.financial.id')}</th>
                    <th>{t('admin.financial.date')}</th>
                    <th>{t('admin.financial.customer')}</th>
                    <th>{t('admin.financial.amount')}</th>
                    <th>{t('admin.financial.reason')}</th>
                    <th>{t('admin.financial.status')}</th>
                    <th>{t('admin.financial.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {chargebacks.map(chargeback => (
                    <tr key={chargeback.id}>
                      <td>{chargeback.id}</td>
                      <td>{formatDate(chargeback.date)}</td>
                      <td>{chargeback.customer}</td>
                      <td>{formatCurrency(chargeback.amount)}</td>
                      <td>{chargeback.reason}</td>
                      <td>
                        <span className={`status-badge ${chargeback.status}`}>
                          {chargeback.status.charAt(0).toUpperCase() + chargeback.status.slice(1)}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {chargeback.status === 'pending' ? (
                          <>
                            <button 
                              className="accept-btn"
                              onClick={() => handleRespondToChargeback(chargeback.id, 'accept')}
                            >
                              <i className="fas fa-check"></i>
                            </button>
                            <button 
                              className="contest-btn"
                              onClick={() => handleRespondToChargeback(chargeback.id, 'contest')}
                            >
                              <i className="fas fa-gavel"></i>
                            </button>
                          </>
                        ) : (
                          <button className="view-btn">
                            <i className="fas fa-eye"></i>
                          </button>
                        )}
                        <button className="transaction-btn">
                          <i className="fas fa-link"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="financial-reporting">
      <div className="financial-reporting-header">
        <h2>{t('admin.financial.title')}</h2>
        <p>{t('admin.financial.subtitle')}</p>
      </div>
      
      <div className="financial-tabs">
        <button 
          className={activeTab === 'revenue' ? 'active' : ''}
          onClick={() => handleTabChange('revenue')}
        >
          <i className="fas fa-chart-line"></i> {t('admin.financial.revenueTab')}
        </button>
        <button 
          className={activeTab === 'breakdown' ? 'active' : ''}
          onClick={() => handleTabChange('breakdown')}
        >
          <i className="fas fa-chart-pie"></i> {t('admin.financial.breakdownTab')}
        </button>
        <button 
          className={activeTab === 'taxes' ? 'active' : ''}
          onClick={() => handleTabChange('taxes')}
        >
          <i className="fas fa-receipt"></i> {t('admin.financial.taxesTab')}
        </button>
        <button 
          className={activeTab === 'transactions' ? 'active' : ''}
          onClick={() => handleTabChange('transactions')}
        >
          <i className="fas fa-exchange-alt"></i> {t('admin.financial.transactionsTab')}
        </button>
        <button 
          className={activeTab === 'reports' ? 'active' : ''}
          onClick={() => handleTabChange('reports')}
        >
          <i className="fas fa-file-alt"></i> {t('admin.financial.reportsTab')}
        </button>
        <button 
          className={activeTab === 'gateways' ? 'active' : ''}
          onClick={() => handleTabChange('gateways')}
        >
          <i className="fas fa-credit-card"></i> {t('admin.financial.gatewaysTab')}
        </button>
        <button 
          className={activeTab === 'chargebacks' ? 'active' : ''}
          onClick={() => handleTabChange('chargebacks')}
        >
          <i className="fas fa-undo-alt"></i> {t('admin.financial.chargebacksTab')}
        </button>
      </div>
      
      <div className="financial-content">
        {activeTab === 'revenue' && renderRevenueOverview()}
        {activeTab === 'breakdown' && renderRevenueBreakdown()}
        {activeTab === 'taxes' && renderTaxManagement()}
        {activeTab === 'transactions' && renderTransactions()}
        {activeTab === 'reports' && renderReportGeneration()}
        {activeTab === 'gateways' && renderPaymentGatewayMonitoring()}
        {activeTab === 'chargebacks' && renderRefundChargebackManagement()}
      </div>
    </div>
  );
};

export default FinancialReporting;
