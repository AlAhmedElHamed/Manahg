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
import DateRangeIcon from '@mui/icons-material/DateRange';
import FilterListIcon from '@mui/icons-material/FilterList';
import GetAppIcon from '@mui/icons-material/GetApp';

const SalesInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();

  // Use our shared data fetching hook with the analytics service
  const fetchSalesDataFn = async () => {
    // Get comprehensive sales analytics data using Promise.all for parallel requests
    const [revenueData, productData, channelData, customerData] = await Promise.all([
      analyticsService.getSalesRevenueAnalytics({ timeRange }),
      analyticsService.getSalesProductAnalytics({ timeRange }),
      analyticsService.getSalesChannelAnalytics({ timeRange }),
      analyticsService.getSalesCustomerAnalytics({ timeRange })
    ]);
      
    // Transform API data to component format
    return {
      revenue: {
        total: revenueData.total || 0,
        mrr: revenueData.mrr || 0,
        growth: revenueData.growth || 0,
        trend: revenueData.trend || 'up',
        timeline: revenueData.timeline || [],
        byProduct: revenueData.byProduct || [],
        byChannel: revenueData.byChannel || []
      },
      products: {
        totalSold: productData.totalSold || 0,
        topSellers: productData.topSellers || [],
          byCategory: productData.byCategory || [],
          byPrice: productData.byPrice || []
        },
        channels: {
          conversionRate: channelData.conversionRate || 0,
          byChannel: channelData.byChannel || [],
          byDevice: channelData.byDevice || [],
          byRegion: channelData.byRegion || []
        },
        customers: {
          newCustomers: customerData.newCustomers || 0,
          repeatRate: customerData.repeatRate || 0,
          ltv: customerData.ltv || 0,
          bySegment: customerData.bySegment || [],
          byLocation: customerData.byLocation || []
        }
      };
    };
  
  // Generate mock data for development and testing
  const getMockSalesData = () => {
    return {
      revenue: {
        total: 125750,
        mrr: 42500,
        growth: 15.8,
        trend: 'up',
        timeline: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: 4000 + Math.random() * 1000
        })),
        byProduct: [
          { name: 'Course Bundle', value: 45000 },
          { name: 'Single Courses', value: 32500 },
          { name: 'Monthly Subscriptions', value: 28250 },
          { name: 'Annual Subscriptions', value: 20000 }
        ],
        byChannel: [
          { name: 'Direct', value: 55000 },
          { name: 'Affiliate', value: 27500 },
          { name: 'Search', value: 22250 },
          { name: 'Social', value: 21000 }
        ]
      },
      products: {
        totalSold: 853,
        topSellers: [
          { name: 'Web Development Bootcamp', sales: 142, revenue: 28400 },
          { name: 'Digital Marketing Masterclass', sales: 98, revenue: 14700 },
          { name: 'Data Science Fundamentals', sales: 85, revenue: 12750 }
        ],
        byCategory: [
          { name: 'Development', value: 350 },
          { name: 'Business', value: 245 },
          { name: 'Design', value: 158 },
          { name: 'Marketing', value: 100 }
        ],
        byPrice: [
          { name: '$0-49', value: 320 },
          { name: '$50-99', value: 275 },
          { name: '$100-199', value: 180 },
          { name: '$200+', value: 78 }
        ]
      },
      channels: {
        conversionRate: 4.2,
        byChannel: [
          { name: 'Direct', value: 5.8 },
          { name: 'Affiliate', value: 4.5 },
          { name: 'Search', value: 3.2 },
          { name: 'Social', value: 2.7 }
        ],
        byDevice: [
          { name: 'Desktop', value: 62 },
          { name: 'Mobile', value: 29 },
          { name: 'Tablet', value: 9 }
        ],
        byRegion: [
          { name: 'North America', value: 48 },
          { name: 'Europe', value: 27 },
          { name: 'Asia', value: 18 },
          { name: 'Other', value: 7 }
        ]
      },
      customers: {
        newCustomers: 215,
        repeatRate: 28.5,
        ltv: 275,
        bySegment: [
          { name: 'New', value: 215 },
          { name: 'Returning', value: 86 },
          { name: 'Loyal', value: 52 }
        ],
        byLocation: [
          { name: 'United States', value: 180 },
          { name: 'Canada', value: 45 },
          { name: 'United Kingdom', value: 38 },
          { name: 'Germany', value: 25 },
          { name: 'Other', value: 65 }
        ]
      }
    };
  };
  
  // Use our shared data fetching hook
  const { data: salesData, loading, error, refetch: refreshSalesData } = useDataFetching(
    fetchSalesDataFn,
    [timeRange],
    true
  );
  
  // Handle time range change
  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    // The useDataFetching hook will automatically refetch when timeRange changes
  };
  
  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };
  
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
  
  // Render the sales overview section
  const renderOverview = () => {
    if (!salesData) return null;
    
    const { revenue, products, channels, customers } = salesData;
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.sales.totalRevenue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(revenue.total)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: revenue.trend === 'up' ? 'success.main' : 'error.main'
                }}>
                  {revenue.trend === 'up' ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {revenue.growth}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.sales.comparedTo', { period: timeRange })}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.sales.monthlyRecurringRevenue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(revenue.mrr)}</Typography>
                <Box display="flex" alignItems="center" sx={{ color: 'info.main' }}>
                  <Typography variant="body2">
                    {Math.round((revenue.mrr / revenue.total) * 100)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.sales.ofTotalRevenue')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.sales.productsSold')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(products.totalSold)}</Typography>
                <Box display="flex" alignItems="center" sx={{ color: 'primary.main' }}>
                  <Typography variant="body2">
                    {formatCurrency(revenue.total / products.totalSold)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.sales.avgOrderValue')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.sales.conversionRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{channels.conversionRate}%</Typography>
                <Box display="flex" alignItems="center" sx={{ color: 'warning.main' }}>
                  <Typography variant="body2">
                    {customers.newCustomers} {t('saas.sales.newCustomers')}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.sales.overSelectedPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">{t('saas.sales.revenueOverTime')}</Typography>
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
              <Box height={300}>
                <LineChart
                  data={revenue.timeline}
                  xAxisDataKey="date"
                  series={[
                    { dataKey: 'value', name: t('saas.sales.revenue'), color: '#4caf50' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.sales.revenueOverTime'),
                    xAxisLabel: t('saas.sales.date'),
                    yAxisLabel: t('saas.sales.revenue'),
                    yAxisFormatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue by Product & Channel */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.revenueByProduct')}</Typography>
              <Box height={300}>
                <PieChart
                  data={revenue.byProduct}
                  nameKey="name"
                  dataKey="value"
                  colors={['#e0f2f1', '#80cbc4', '#26a69a', '#00796b']}
                  options={getStandardChartOptions({
                    title: t('saas.sales.revenueByProduct'),
                    formatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.revenueByChannel')}</Typography>
              <Box height={300}>
                <BarChart
                  data={revenue.byChannel}
                  xAxisDataKey="name"
                  series={[
                    { dataKey: 'value', name: t('saas.sales.revenue'), color: '#3f51b5' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.sales.revenueByChannel'),
                    xAxisLabel: t('saas.sales.channel'),
                    yAxisLabel: t('saas.sales.revenue'),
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
  
  // Render the products section
  const renderProducts = () => {
    if (!salesData) return null;
    
    const { products } = salesData;
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.topSellingProducts')}</Typography>
              <Box>
                {products.topSellers.map((product, index) => (
                  <Box 
                    key={index} 
                    display="flex" 
                    justifyContent="space-between" 
                    alignItems="center"
                    py={1.5}
                    borderBottom={index < products.topSellers.length - 1 ? 1 : 0}
                    borderColor="divider"
                  >
                    <Box>
                      <Typography variant="body1">{product.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {formatNumber(product.sales)} {t('saas.sales.unitsSold')}
                      </Typography>
                    </Box>
                    <Typography variant="body1" fontWeight="bold">
                      {formatCurrency(product.revenue)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.salesByCategory')}</Typography>
              <Box height={300}>
                <PieChart 
                  data={products.byCategory}
                  nameKey="name"
                  valueKey="value"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.salesByPrice')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={products.byPrice}
                  xKey="name"
                  yKey="value"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the channels section
  const renderChannels = () => {
    if (!salesData) return null;
    
    const { channels } = salesData;
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.conversionByChannel')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={channels.byChannel}
                  xKey="name"
                  yKey="value"
                  yAxisFormatter={(value) => `${value}%`}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.salesByDevice')}</Typography>
              <Box height={300}>
                <PieChart 
                  data={channels.byDevice}
                  nameKey="name"
                  valueKey="value"
                  valueFormatter={(value) => `${value}%`}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.salesByRegion')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={channels.byRegion}
                  xKey="name"
                  yKey="value"
                  yAxisFormatter={(value) => `${value}%`}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the customers section
  const renderCustomers = () => {
    if (!salesData) return null;
    
    const { customers } = salesData;
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.customersBySegment')}</Typography>
              <Box height={300}>
                <PieChart 
                  data={customers.bySegment}
                  nameKey="name"
                  valueKey="value"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.sales.customersByLocation')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={customers.byLocation}
                  xKey="name"
                  yKey="value"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" flexWrap="wrap">
                <Box width={{ xs: '100%', sm: 'auto' }} mb={{ xs: 2, sm: 0 }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    {t('saas.sales.newCustomers')}
                  </Typography>
                  <Typography variant="h5">{formatNumber(customers.newCustomers)}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t('saas.sales.overSelectedPeriod')}
                  </Typography>
                </Box>
                <Box width={{ xs: '100%', sm: 'auto' }} mb={{ xs: 2, sm: 0 }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    {t('saas.sales.repeatPurchaseRate')}
                  </Typography>
                  <Typography variant="h5">{customers.repeatRate}%</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t('saas.sales.customersWhoPurchasedAgain')}
                  </Typography>
                </Box>
                <Box width={{ xs: '100%', sm: 'auto' }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    {t('saas.sales.averageLifetimeValue')}
                  </Typography>
                  <Typography variant="h5">{formatCurrency(customers.ltv)}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t('saas.sales.averageRevenuePerCustomer')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="salesInsights" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshSalesData} componentName="salesInsights" />;
  }
  
  return (
    <div className="sales-insights-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.sales.salesInsights')}
        </Typography>
        <Box>
          <Button startIcon={<DateRangeIcon />} variant="outlined" sx={{ mr: 1 }}>
            {t('common.dateRange')}
          </Button>
          <Button startIcon={<FilterListIcon />} variant="outlined" sx={{ mr: 1 }}>
            {t('common.filter')}
          </Button>
          <Button startIcon={<GetAppIcon />} variant="contained" color="primary">
            {t('common.export')}
          </Button>
        </Box>
      </Box>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="sales insights tabs">
          <Tab label={t('saas.sales.overview')} value="overview" />
          <Tab label={t('saas.sales.products')} value="products" />
          <Tab label={t('saas.sales.channels')} value="channels" />
          <Tab label={t('saas.sales.customers')} value="customers" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'products' && renderProducts()}
        {activeTab === 'channels' && renderChannels()}
        {activeTab === 'customers' && renderCustomers()}
      </Box>
    </div>
  );
};

export default SalesInsights;
