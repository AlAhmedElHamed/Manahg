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

// RevenueInsights component for the SaaS dashboard
const RevenueInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();

  // Use our shared data fetching hook with the analytics service
  const fetchRevenueDataFn = async () => {
    // Call the actual analytics service
    return analyticsService.getRevenueAnalytics({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockRevenueData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: revenueData, loading, error, refetch: refreshRevenueData } = useDataFetching(
    fetchRevenueDataFn,
    [timeRange],
    true
  );
  
  // Generate mock data for development and testing
  const getMockRevenueData = () => {
    return {
      overview: {
        totalRevenue: 128450.75,
        revenueChange: 12.8,
        mrr: 42350.50,
        mrrChange: 8.3,
        arpu: 87.25,
        arpuChange: 3.2,
        ltv: 1250.80,
        ltvChange: 5.7
      },
      subscriptions: {
        active: 1245,
        activeChange: 8.5,
        churnRate: 3.2,
        churnRateChange: -0.8,
        conversionRate: 12.5,
        conversionRateChange: 2.1
      },
      timeline: {
        revenue: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: 3800 + Math.floor(Math.random() * 1200)
        })),
        subscriptions: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: 1200 + Math.floor(Math.random() * 200)
        }))
      },
      revenueByPlan: [
        { plan: 'Monthly', revenue: 42350.50, percentage: 33.0 },
        { plan: 'Quarterly', revenue: 28950.25, percentage: 22.5 },
        { plan: 'Annual', revenue: 52150.00, percentage: 40.6 },
        { plan: 'Lifetime', revenue: 5000.00, percentage: 3.9 }
      ],
      revenueBySource: [
        { source: 'Direct', revenue: 58450.25, percentage: 45.5 },
        { source: 'Organic Search', revenue: 32150.50, percentage: 25.0 },
        { source: 'Referral', revenue: 18750.00, percentage: 14.6 },
        { source: 'Social Media', revenue: 12350.00, percentage: 9.6 },
        { source: 'Email', revenue: 6750.00, percentage: 5.3 }
      ],
      forecast: {
        nextMonth: 45200.00,
        nextQuarter: 142500.00,
        nextYear: 598000.00,
        growthRate: 8.5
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
  
  // Render the overview section
  const renderOverview = () => {
    if (!revenueData || !revenueData.overview) return null;
    
    const { overview, timeline } = revenueData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.totalRevenue')}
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
                {t('saas.revenue.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.monthlyRecurringRevenue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.mrr)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.mrrChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.mrrChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.mrrChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.revenue.mrr')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.averageRevenuePerUser')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.arpu)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.arpuChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.arpuChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.arpuChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.revenue.arpu')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.lifetimeValue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.ltv)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.ltvChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.ltvChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.ltvChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.revenue.ltv')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue Timeline Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.revenue.revenueOverTime')}</Typography>
              <Box height={300}>
                <LineChart
                  data={timeline.revenue}
                  xAxisDataKey="date"
                  series={[
                    { dataKey: 'value', name: t('saas.revenue.revenue'), color: '#4caf50' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.revenue.revenueTrend'),
                    xAxisLabel: t('saas.revenue.date'),
                    yAxisLabel: t('saas.revenue.revenue'),
                    yAxisFormatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the subscriptions section
  const renderSubscriptions = () => {
    if (!revenueData || !revenueData.subscriptions) return null;
    
    const { subscriptions, timeline } = revenueData;
    
    return (
      <Grid container spacing={3}>
        {/* Subscription Metrics Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.activeSubscriptions')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(subscriptions.active)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: subscriptions.activeChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {subscriptions.activeChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(subscriptions.activeChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.revenue.totalActiveSubscriptions')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.churnRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(subscriptions.churnRate)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: subscriptions.churnRateChange < 0 ? 'success.main' : 'error.main'
                }}>
                  {subscriptions.churnRateChange < 0 ? <TrendingDownIcon /> : <TrendingUpIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(subscriptions.churnRateChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.revenue.monthlyChurnRate')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.revenue.conversionRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(subscriptions.conversionRate)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: subscriptions.conversionRateChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {subscriptions.conversionRateChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(subscriptions.conversionRateChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.revenue.trialToSubscriptionRate')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Subscriptions Timeline Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.revenue.subscriptionsOverTime')}</Typography>
              <Box height={300}>
                <LineChart
                  data={timeline.subscriptions}
                  xKey="date"
                  yKey="value"
                  color="#2196f3"
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.revenue.subscriptionsTrend'),
                    xAxisLabel: t('saas.revenue.date'),
                    yAxisLabel: t('saas.revenue.subscriptions'),
                    yAxisFormatter: (value) => formatNumber(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue by Plan */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.revenue.revenueByPlan')}</Typography>
              <Box height={300}>
                <PieChart 
                  data={revenueData.revenueByPlan.map(item => ({
                    name: item.plan,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#2196f3', '#ff9800', '#4caf50', '#9c27b0']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.revenue.revenueByPlan'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.revenue.plan')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.revenue.revenue')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.revenue.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueData.revenueByPlan.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.plan}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.revenue)}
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
        
        {/* Revenue by Source */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.revenue.revenueBySource')}</Typography>
              <Box height={300}>
                <PieChart 
                  data={revenueData.revenueBySource.map(item => ({
                    name: item.source,
                    value: item.percentage
                  }))}
                  colors={['#4caf50', '#2196f3', '#ff9800', '#9c27b0', '#f44336']}
                  height={300}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.revenue.source')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.revenue.revenue')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.revenue.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueData.revenueBySource.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.source}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.revenue)}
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
  
  // Render the forecast section
  const renderForecast = () => {
    if (!revenueData || !revenueData.forecast) return null;
    
    const { forecast } = revenueData;
    
    return (
      <Grid container spacing={3}>
        {/* Forecast Cards */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.revenue.nextMonthForecast')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatCurrency(forecast.nextMonth)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                <TrendingUpIcon color="success" />
                <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                  {formatPercentage(forecast.growthRate)} {t('saas.revenue.projectedGrowth')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.revenue.nextQuarterForecast')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatCurrency(forecast.nextQuarter)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                <TrendingUpIcon color="success" />
                <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                  {formatPercentage(forecast.growthRate * 1.5)} {t('saas.revenue.projectedGrowth')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.revenue.nextYearForecast')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatCurrency(forecast.nextYear)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                <TrendingUpIcon color="success" />
                <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                  {formatPercentage(forecast.growthRate * 3)} {t('saas.revenue.projectedAnnualGrowth')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Forecast Notes */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.revenue.forecastNotes')}</Typography>
              <Typography variant="body2" paragraph>
                {t('saas.revenue.forecastDescription1')}
              </Typography>
              <Typography variant="body2" paragraph>
                {t('saas.revenue.forecastDescription2')}
              </Typography>
              <Typography variant="body2">
                {t('saas.revenue.forecastDescription3')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="revenueInsights" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshRevenueData} componentName="revenueInsights" />;
  }
  
  return (
    <div className="revenue-insights-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.revenue.revenueInsights')}
        </Typography>
        <Box>
          <Button 
            size="small" 
            variant={timeRange === '7d' ? 'contained' : 'outlined'} 
            onClick={() => handleTimeRangeChange('7d')}
            sx={{ mx: 0.5 }}
          >
            7D
          </Button>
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
        </Box>
      </Box>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="revenue insights tabs">
          <Tab label={t('saas.revenue.overview')} value="overview" />
          <Tab label={t('saas.revenue.subscriptions')} value="subscriptions" />
          <Tab label={t('saas.revenue.forecast')} value="forecast" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'subscriptions' && renderSubscriptions()}
        {activeTab === 'forecast' && renderForecast()}
      </Box>
    </div>
  );
};

export default RevenueInsights;
