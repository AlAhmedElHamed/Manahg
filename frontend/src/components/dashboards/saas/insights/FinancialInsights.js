import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, Typography, Box, Grid, Tabs, Tab, Button } from '@mui/material';
import { LineChart, BarChart, PieChart } from '../../../common/charts';
import analyticsService from '../../../../services/analyticsService';
import { useAuth } from '../../../../contexts/AuthContext';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage, formatCurrency } from '../utils/uiUtils';
import { useDataFetching } from '../utils/apiUtils';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

// FinancialInsights component for the SaaS dashboard
const FinancialInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();

  // Use our shared data fetching hook with the analytics service
  const fetchFinancialDataFn = async () => {
    // Call the actual analytics service
    return analyticsService.getFinancialInsights({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockFinancialData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: financialData, loading, error, refetch: refreshFinancialData } = useDataFetching(
    fetchFinancialDataFn,
    [timeRange],
    true
  );
  
  // Generate mock data for development and testing
  const getMockFinancialData = () => {
    return {
      overview: {
        totalRevenue: 1285450.75,
        revenueChange: 12.8,
        totalExpenses: 876320.45,
        expensesChange: 8.2,
        netProfit: 409130.30,
        netProfitChange: 21.5,
        profitMargin: 31.8,
        profitMarginChange: 2.3
      },
      revenue: {
        byMonth: [
          { month: 'Jan', value: 98450.25 },
          { month: 'Feb', value: 102350.50 },
          { month: 'Mar', value: 105780.30 },
          { month: 'Apr', value: 108920.45 },
          { month: 'May', value: 112540.80 },
          { month: 'Jun', value: 118650.75 },
          { month: 'Jul', value: 122380.90 },
          { month: 'Aug', value: 125740.60 },
          { month: 'Sep', value: 128950.30 },
          { month: 'Oct', value: 132450.75 },
          { month: 'Nov', value: 138750.25 },
          { month: 'Dec', value: 142480.90 }
        ],
        bySource: [
          { source: 'Course Sales', value: 845320.50, percentage: 65.8 },
          { source: 'Subscription Fees', value: 325780.25, percentage: 25.3 },
          { source: 'Consulting Services', value: 78450.00, percentage: 6.1 },
          { source: 'Affiliate Revenue', value: 35900.00, percentage: 2.8 }
        ]
      },
      expenses: {
        byCategory: [
          { category: 'Staff Salaries', value: 425680.30, percentage: 48.6 },
          { category: 'Marketing', value: 185450.75, percentage: 21.2 },
          { category: 'Infrastructure', value: 124350.80, percentage: 14.2 },
          { category: 'Content Creation', value: 98750.60, percentage: 11.3 },
          { category: 'Administrative', value: 42090.00, percentage: 4.7 }
        ],
        byMonth: [
          { month: 'Jan', value: 68450.25 },
          { month: 'Feb', value: 70350.50 },
          { month: 'Mar', value: 71780.30 },
          { month: 'Apr', value: 72920.45 },
          { month: 'May', value: 73540.80 },
          { month: 'Jun', value: 74650.75 },
          { month: 'Jul', value: 75380.90 },
          { month: 'Aug', value: 76740.60 },
          { month: 'Sep', value: 77950.30 },
          { month: 'Oct', value: 78450.75 },
          { month: 'Nov', value: 79750.25 },
          { month: 'Dec', value: 80480.90 }
        ]
      },
      cashFlow: {
        currentBalance: 685420.50,
        balanceChange: 15.8,
        monthlyFlow: [
          { month: 'Jan', income: 98450.25, expenses: 68450.25, net: 30000.00 },
          { month: 'Feb', income: 102350.50, expenses: 70350.50, net: 32000.00 },
          { month: 'Mar', income: 105780.30, expenses: 71780.30, net: 34000.00 },
          { month: 'Apr', income: 108920.45, expenses: 72920.45, net: 36000.00 },
          { month: 'May', income: 112540.80, expenses: 73540.80, net: 39000.00 },
          { month: 'Jun', income: 118650.75, expenses: 74650.75, net: 44000.00 },
          { month: 'Jul', income: 122380.90, expenses: 75380.90, net: 47000.00 },
          { month: 'Aug', income: 125740.60, expenses: 76740.60, net: 49000.00 },
          { month: 'Sep', income: 128950.30, expenses: 77950.30, net: 51000.00 },
          { month: 'Oct', income: 132450.75, expenses: 78450.75, net: 54000.00 },
          { month: 'Nov', income: 138750.25, expenses: 79750.25, net: 59000.00 },
          { month: 'Dec', income: 142480.90, expenses: 80480.90, net: 62000.00 }
        ],
        projectedBalance: 825000.00,
        projectedChange: 20.4
      }
    };
  };
  
  // Handle time range change
  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    // The useDataFetching hook will automatically refetch when timeRange changes
  };
  
  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };
  
  // Using shared formatters from uiUtils.js
  
  // Render the overview section
  const renderOverview = () => {
    if (!financialData || !financialData.overview) return null;
    
    const { overview } = financialData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.financial.totalRevenue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.totalRevenue)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.revenueChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.revenueChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.revenueChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.financial.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.financial.totalExpenses')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.totalExpenses)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.expensesChange < 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.expensesChange < 0 ? <TrendingDownIcon /> : <TrendingUpIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.expensesChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.financial.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.financial.netProfit')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.netProfit)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.netProfitChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.netProfitChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.netProfitChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.financial.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.financial.profitMargin')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(overview.profitMargin)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.profitMarginChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.profitMarginChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.profitMarginChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.financial.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue by Month */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.financial.revenueByMonth')}</Typography>
              <Box height={300}>
                <BarChart
                  data={financialData.revenue.byMonth}
                  xAxisDataKey="month"
                  series={[
                    { dataKey: 'value', name: t('saas.financial.revenue'), color: '#4caf50' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.financial.revenueByMonth'),
                    xAxisLabel: t('saas.financial.month'),
                    yAxisLabel: t('saas.financial.revenue'),
                    yAxisFormatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Expenses by Month */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.financial.expensesByMonth')}</Typography>
              <Box height={300}>
                <BarChart
                  data={financialData.expenses.byMonth}
                  xAxisDataKey="month"
                  series={[
                    { dataKey: 'value', name: t('saas.financial.expenses'), color: '#f44336' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.financial.expensesByMonth'),
                    xAxisLabel: t('saas.financial.month'),
                    yAxisLabel: t('saas.financial.expenses'),
                    yAxisFormatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue by Source */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.financial.revenueBySource')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={financialData.revenue.bySource.map(item => ({
                    name: item.source,
                    value: item.percentage
                  }))}
                  colors={['#4caf50', '#2196f3', '#ff9800', '#9c27b0']}
                  height={300}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.source')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.amount')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {financialData.revenue.bySource.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.source}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.value)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(item.percentage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Expenses by Category */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.financial.expensesByCategory')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={financialData.expenses.byCategory.map(item => ({
                    name: item.category,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#f44336', '#ff9800', '#2196f3', '#4caf50', '#9c27b0']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.financial.expensesByCategory'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.category')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.amount')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {financialData.expenses.byCategory.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.category}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.value)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(item.percentage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the cash flow section
  const renderCashFlow = () => {
    if (!financialData || !financialData.cashFlow) return null;
    
    const { cashFlow } = financialData;
    
    return (
      <Grid container spacing={3}>
        {/* Cash Flow Metrics Cards */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.financial.currentBalance')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatCurrency(cashFlow.currentBalance)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                {cashFlow.balanceChange > 0 ? (
                  <TrendingUpIcon color="success" />
                ) : (
                  <TrendingDownIcon color="error" />
                )}
                <Typography 
                  variant="body2" 
                  color={cashFlow.balanceChange > 0 ? 'success.main' : 'error.main'} 
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(cashFlow.balanceChange)}% {t('saas.financial.fromPreviousPeriod')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.financial.projectedBalance')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatCurrency(cashFlow.projectedBalance)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                {cashFlow.projectedChange > 0 ? (
                  <TrendingUpIcon color="success" />
                ) : (
                  <TrendingDownIcon color="error" />
                )}
                <Typography 
                  variant="body2" 
                  color={cashFlow.projectedChange > 0 ? 'success.main' : 'error.main'} 
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(cashFlow.projectedChange)}% {t('saas.financial.projectedGrowth')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Monthly Cash Flow */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.financial.monthlyCashFlow')}</Typography>
              <Box height={400}>
                <LineChart 
                  data={cashFlow.monthlyFlow.map(item => ({
                    month: item.month,
                    'Income': item.income,
                    'Expenses': item.expenses,
                    'Net': item.net
                  }))}
                  xKey="month"
                  series={['Income', 'Expenses', 'Net']}
                  colors={['#4caf50', '#f44336', '#2196f3']}
                  height={400}
                  valueFormatter={(value) => formatCurrency(value)}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Monthly Cash Flow Table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.financial.monthlyCashFlowDetails')}</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.month')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.income')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.expenses')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.netCashFlow')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashFlow.monthlyFlow.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.month}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.income)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.expenses)}
                        </td>
                        <td style={{ 
                          textAlign: 'right', 
                          padding: '8px', 
                          borderBottom: '1px solid rgba(0,0,0,0.06)',
                          color: item.net >= 0 ? '#4caf50' : '#f44336'
                        }}>
                          {formatCurrency(item.net)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderTop: '2px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.financial.total')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderTop: '2px solid rgba(0,0,0,0.12)' }}>
                        {formatCurrency(cashFlow.monthlyFlow.reduce((sum, item) => sum + item.income, 0))}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderTop: '2px solid rgba(0,0,0,0.12)' }}>
                        {formatCurrency(cashFlow.monthlyFlow.reduce((sum, item) => sum + item.expenses, 0))}
                      </th>
                      <th style={{ 
                        textAlign: 'right', 
                        padding: '8px', 
                        borderTop: '2px solid rgba(0,0,0,0.12)',
                        color: cashFlow.monthlyFlow.reduce((sum, item) => sum + item.net, 0) >= 0 ? '#4caf50' : '#f44336'
                      }}>
                        {formatCurrency(cashFlow.monthlyFlow.reduce((sum, item) => sum + item.net, 0))}
                      </th>
                    </tr>
                  </tfoot>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="financialInsights" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshFinancialData} componentName="financialInsights" />;
  }
  
  return (
    <div className="financial-insights-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.financial.financialInsights')}
        </Typography>
        <Box>
          <Button 
            size="small" 
            variant={timeRange === '30d' ? 'contained' : 'outlined'} 
            onClick={() => handleTimeRangeChange('30d')}
            sx={{ mx: 0.5 }}
          >
            30D
          </Button>
          <Button 
            size="small" 
            variant={timeRange === '90d' ? 'contained' : 'outlined'}
            onClick={() => handleTimeRangeChange('90d')}
            sx={{ mx: 0.5 }}
          >
            90D
          </Button>
          <Button 
            size="small" 
            variant={timeRange === '1y' ? 'contained' : 'outlined'}
            onClick={() => handleTimeRangeChange('1y')}
            sx={{ mx: 0.5 }}
          >
            1Y
          </Button>
        </Box>
      </Box>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="financial insights tabs">
          <Tab label={t('saas.financial.overview')} value="overview" />
          <Tab label={t('saas.financial.cashFlow')} value="cashFlow" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'cashFlow' && renderCashFlow()}
      </Box>
    </div>
  );
};

export default FinancialInsights;
