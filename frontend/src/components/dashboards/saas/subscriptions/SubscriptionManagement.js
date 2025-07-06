import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Card, CardContent, Typography, Box, Grid, Tabs, Tab, Button, 
  Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, Chip, IconButton, TextField, InputAdornment
} from '@mui/material';
import { LineChart, BarChart, PieChart } from '../../../common/charts';
import { useAuth } from '../../../../contexts/AuthContext';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage, formatCurrency } from '../utils/uiUtils';
import { useDataFetching, createSubscriptionService } from '../utils/apiUtils';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/Add';
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';

// SubscriptionManagement component for the SaaS dashboard
const SubscriptionManagement = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { t } = useTranslation('subscriptions');
  const { user } = useAuth();

  // Use our shared data fetching hook with the subscription service
  const subscriptionService = createSubscriptionService();
  
  const fetchSubscriptionsData = () => {
    // Call the actual subscription service
    return subscriptionService.getMetrics({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockSubscriptionData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: subscriptionData, loading, error, refetch: refreshSubscriptions } = useDataFetching(
    fetchSubscriptionsData, 
    [timeRange], 
    true
  );
  
  // Generate mock data for development and testing
  const getMockSubscriptionData = () => {
    return {
      overview: {
        totalSubscriptions: 2458,
        activeSubscriptions: 2312,
        canceledSubscriptions: 146,
        newSubscriptions: 128,
        subscriptionGrowth: 5.2,
        monthlyRecurringRevenue: 187450.75,
        mrrgrowth: 6.8,
        annualRecurringRevenue: 2249409.00,
        arrgrowth: 6.8,
        averageRevenuePerUser: 81.08,
        churnRate: 2.4,
        subscriptionsByPlan: [
          { plan: 'Enterprise', count: 342, percentage: 13.9, revenue: 85500.00 },
          { plan: 'Professional', count: 978, percentage: 39.8, revenue: 73350.00 },
          { plan: 'Starter', count: 1138, percentage: 46.3, revenue: 28600.75 }
        ],
        subscriptionsByStatus: [
          { status: 'Active', count: 2312, percentage: 94.1 },
          { status: 'Trial', count: 86, percentage: 3.5 },
          { status: 'Past Due', count: 42, percentage: 1.7 },
          { status: 'Canceled', count: 18, percentage: 0.7 }
        ],
        subscriptionGrowthByMonth: [
          { month: 'Jan', value: 2120 },
          { month: 'Feb', value: 2165 },
          { month: 'Mar', value: 2210 },
          { month: 'Apr', value: 2258 },
          { month: 'May', value: 2305 },
          { month: 'Jun', value: 2350 },
          { month: 'Jul', value: 2390 },
          { month: 'Aug', value: 2410 },
          { month: 'Sep', value: 2425 },
          { month: 'Oct', value: 2440 },
          { month: 'Nov', value: 2450 },
          { month: 'Dec', value: 2458 }
        ],
        revenueByMonth: [
          { month: 'Jan', value: 162450.25 },
          { month: 'Feb', value: 165780.50 },
          { month: 'Mar', value: 169320.75 },
          { month: 'Apr', value: 172840.30 },
          { month: 'May', value: 176380.45 },
          { month: 'Jun', value: 179650.80 },
          { month: 'Jul', value: 182450.25 },
          { month: 'Aug', value: 184320.50 },
          { month: 'Sep', value: 185450.75 },
          { month: 'Oct', value: 186280.30 },
          { month: 'Nov', value: 186950.45 },
          { month: 'Dec', value: 187450.75 }
        ]
      },
      subscriptions: [
        {
          id: 'sub-001',
          tenant: 'Acme University',
          plan: 'Enterprise',
          status: 'Active',
          startDate: '2023-01-15',
          nextBillingDate: '2023-08-15',
          amount: 250.00,
          billingCycle: 'Monthly',
          users: 156,
          paymentMethod: 'Credit Card'
        },
        {
          id: 'sub-002',
          tenant: 'TechCorp Learning',
          plan: 'Enterprise',
          status: 'Active',
          startDate: '2023-02-08',
          nextBillingDate: '2023-08-08',
          amount: 250.00,
          billingCycle: 'Monthly',
          users: 245,
          paymentMethod: 'Credit Card'
        },
        {
          id: 'sub-003',
          tenant: 'MediSkills Academy',
          plan: 'Professional',
          status: 'Active',
          startDate: '2023-03-12',
          nextBillingDate: '2023-08-12',
          amount: 75.00,
          billingCycle: 'Monthly',
          users: 78,
          paymentMethod: 'PayPal'
        },
        {
          id: 'sub-004',
          tenant: 'GovTraining Portal',
          plan: 'Enterprise',
          status: 'Active',
          startDate: '2023-01-30',
          nextBillingDate: '2023-08-30',
          amount: 250.00,
          billingCycle: 'Monthly',
          users: 112,
          paymentMethod: 'Bank Transfer'
        },
        {
          id: 'sub-005',
          tenant: 'EduForAll Foundation',
          plan: 'Professional',
          status: 'Active',
          startDate: '2023-04-05',
          nextBillingDate: '2023-08-05',
          amount: 75.00,
          billingCycle: 'Monthly',
          users: 45,
          paymentMethod: 'Credit Card'
        },
        {
          id: 'sub-006',
          tenant: 'Pacific Tech Institute',
          plan: 'Professional',
          status: 'Active',
          startDate: '2023-02-18',
          nextBillingDate: '2023-08-18',
          amount: 75.00,
          billingCycle: 'Monthly',
          users: 92,
          paymentMethod: 'Credit Card'
        },
        {
          id: 'sub-007',
          tenant: 'Global Health Training',
          plan: 'Starter',
          status: 'Past Due',
          startDate: '2023-05-10',
          nextBillingDate: '2023-07-10',
          amount: 25.00,
          billingCycle: 'Monthly',
          users: 34,
          paymentMethod: 'Credit Card'
        },
        {
          id: 'sub-008',
          tenant: 'StartupEdu Hub',
          plan: 'Starter',
          status: 'Trial',
          startDate: '2023-06-01',
          nextBillingDate: '2023-08-01',
          amount: 0.00,
          billingCycle: 'Monthly',
          users: 28,
          paymentMethod: 'None'
        },
        {
          id: 'sub-009',
          tenant: 'Community College Network',
          plan: 'Professional',
          status: 'Active',
          startDate: '2023-01-20',
          nextBillingDate: '2023-08-20',
          amount: 75.00,
          billingCycle: 'Monthly',
          users: 120,
          paymentMethod: 'Credit Card'
        },
        {
          id: 'sub-010',
          tenant: 'LatAm Learning Alliance',
          plan: 'Professional',
          status: 'Active',
          startDate: '2023-03-25',
          nextBillingDate: '2023-08-25',
          amount: 75.00,
          billingCycle: 'Monthly',
          users: 68,
          paymentMethod: 'PayPal'
        }
      ]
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
  
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };
  
  // Format currency for display
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };
  
  // Format numbers for display
  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value);
  };
  
  // Format percentages for display
  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };
  
  // Filter subscriptions based on search query
  const filteredSubscriptions = subscriptionData?.subscriptions.filter(subscription => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      subscription.tenant.toLowerCase().includes(query) ||
      subscription.plan.toLowerCase().includes(query) ||
      subscription.status.toLowerCase().includes(query) ||
      subscription.paymentMethod.toLowerCase().includes(query)
    );
  });
  
  // Render the overview section
  const renderOverview = () => {
    if (!subscriptionData || !subscriptionData.overview) return null;
    
    const { overview } = subscriptionData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.subscriptions.monthlyRecurringRevenue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.monthlyRecurringRevenue)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.mrrgrowth > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.mrrgrowth > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.mrrgrowth)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.subscriptions.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.subscriptions.activeSubscriptions')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.activeSubscriptions)}</Typography>
                <Box sx={{ 
                  backgroundColor: 'success.light', 
                  color: 'success.contrastText',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1
                }}>
                  <Typography variant="body2">
                    {formatPercentage((overview.activeSubscriptions / overview.totalSubscriptions) * 100)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.subscriptions.ofTotalSubscriptions')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.subscriptions.averageRevenuePerUser')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.averageRevenuePerUser)}</Typography>
                <SubscriptionsIcon color="primary" />
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.subscriptions.perUserMonthly')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.subscriptions.churnRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(overview.churnRate)}</Typography>
                <Box sx={{ 
                  backgroundColor: overview.churnRate > 5 ? 'error.light' : 'warning.light', 
                  color: overview.churnRate > 5 ? 'error.contrastText' : 'warning.contrastText',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1
                }}>
                  <Typography variant="body2">
                    {t('saas.subscriptions.monthly')}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {formatNumber(overview.canceledSubscriptions)} {t('saas.subscriptions.canceledThisPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.subscriptions.revenueOverTime')}</Typography>
              <Box height={300}>
                <LineChart
                  data={subscriptionData.revenueData}
                  xAxisDataKey="date"
                  series={[
                    { dataKey: 'amount', name: t('subscriptions.revenue'), color: '#4caf50' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('subscriptions.revenueOverTime'),
                    xAxisLabel: t('subscriptions.date'),
                    yAxisLabel: t('subscriptions.revenue'),
                    yAxisFormatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Subscriptions by Plan */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.subscriptions.subscriptionsByPlan')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={overview.subscriptionsByPlan.map(item => ({
                    name: item.plan,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#4caf50', '#2196f3', '#ff9800']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.subscriptions.subscriptionsByPlan'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.subscriptions.plan')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.subscriptions.count')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.subscriptions.revenue')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.subscriptionsByPlan.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.plan}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatNumber(item.count)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatCurrency(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Subscriptions Growth */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.subscriptions.subscriptionGrowth')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={subscriptionData.subscriptionGrowthByMonth}
                  xAxisDataKey="month"
                  series={[
                    { dataKey: 'value', name: t('subscriptions.subscriptionCount'), color: '#2196f3' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('subscriptions.subscriptionGrowth'),
                    xAxisLabel: t('subscriptions.month'),
                    yAxisLabel: t('subscriptions.subscriptionCount'),
                    yAxisFormatter: (value) => formatNumber(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Subscriptions by Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.subscriptions.subscriptionsByStatus')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={overview.subscriptionsByStatus.map(item => ({
                    name: item.status,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#4caf50', '#2196f3', '#ff9800', '#f44336']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.subscriptions.subscriptionsByStatus'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.subscriptions.status')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.subscriptions.count')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.subscriptions.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.subscriptionsByStatus.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.status}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatNumber(item.count)}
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
  
  // Render the subscriptions list section
  const renderSubscriptionsList = () => {
    if (!filteredSubscriptions) return null;
    
    return (
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <TextField
            placeholder={t('saas.subscriptions.searchSubscriptions')}
            variant="outlined"
            size="small"
            value={searchQuery}
            onChange={handleSearchChange}
            sx={{ width: '300px' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Box>
            <Button 
              variant="outlined" 
              startIcon={<FilterListIcon />}
              sx={{ mr: 1 }}
            >
              {t('saas.subscriptions.filter')}
            </Button>
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<AddIcon />}
            >
              {t('saas.subscriptions.addSubscription')}
            </Button>
          </Box>
        </Box>
        
        <TableContainer component={Paper}>
          <Table aria-label="subscriptions table">
            <TableHead>
              <TableRow>
                <TableCell>{t('saas.subscriptions.tenant')}</TableCell>
                <TableCell>{t('saas.subscriptions.plan')}</TableCell>
                <TableCell>{t('saas.subscriptions.status')}</TableCell>
                <TableCell>{t('saas.subscriptions.startDate')}</TableCell>
                <TableCell>{t('saas.subscriptions.nextBillingDate')}</TableCell>
                <TableCell align="right">{t('saas.subscriptions.amount')}</TableCell>
                <TableCell>{t('saas.subscriptions.billingCycle')}</TableCell>
                <TableCell align="right">{t('saas.subscriptions.users')}</TableCell>
                <TableCell>{t('saas.subscriptions.paymentMethod')}</TableCell>
                <TableCell>{t('saas.subscriptions.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredSubscriptions.map((subscription) => (
                <TableRow key={subscription.id}>
                  <TableCell component="th" scope="row">
                    {subscription.tenant}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={subscription.plan} 
                      color={
                        subscription.plan === 'Enterprise' ? 'primary' : 
                        subscription.plan === 'Professional' ? 'info' : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={subscription.status} 
                      color={
                        subscription.status === 'Active' ? 'success' : 
                        subscription.status === 'Trial' ? 'info' : 
                        subscription.status === 'Past Due' ? 'warning' : 'error'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{subscription.startDate}</TableCell>
                  <TableCell>{subscription.nextBillingDate}</TableCell>
                  <TableCell align="right">{formatCurrency(subscription.amount)}</TableCell>
                  <TableCell>{subscription.billingCycle}</TableCell>
                  <TableCell align="right">{formatNumber(subscription.users)}</TableCell>
                  <TableCell>{subscription.paymentMethod}</TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="subscriptionManagement" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshSubscriptions} componentName="subscriptionManagement" />;
  }
  
  return (
    <div className="subscription-management-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.subscriptions.subscriptionManagement')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="subscription management tabs">
          <Tab label={t('saas.subscriptions.overview')} value="overview" />
          <Tab label={t('saas.subscriptions.subscriptions')} value="subscriptions" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'subscriptions' && renderSubscriptionsList()}
      </Box>
    </div>
  );
};

export default SubscriptionManagement;
