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
import { useDataFetching, createBillingService } from '../utils/apiUtils';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptIcon from '@mui/icons-material/Receipt';

// BillingAnalytics component for the SaaS dashboard
const BillingAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { t } = useTranslation('billing');
  const { user } = useAuth();

  // Use our shared data fetching hook with the billing service
  const billingService = createBillingService();
  
  const fetchBillingDataFn = () => {
    // Call the actual billing service
    return billingService.getMetrics({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockBillingData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: billingData, loading, error, refetch: refreshBillingData } = useDataFetching(
    fetchBillingDataFn, 
    [timeRange], 
    true
  );
  
  // Generate mock data for development and testing
  const getMockBillingData = () => {
    return {
      overview: {
        totalRevenue: 2249409.00,
        revenueGrowth: 6.8,
        totalInvoices: 3124,
        paidInvoices: 2986,
        overdueInvoices: 138,
        averageInvoiceValue: 720.04,
        collectionRate: 95.6,
        averageDaysToPay: 12.4,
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
        ],
        revenueByPlan: [
          { plan: 'Enterprise', value: 1026000.00, percentage: 45.6 },
          { plan: 'Professional', value: 880200.00, percentage: 39.1 },
          { plan: 'Starter', value: 343209.00, percentage: 15.3 }
        ],
        revenueByPaymentMethod: [
          { method: 'Credit Card', value: 1574586.30, percentage: 70.0 },
          { method: 'PayPal', value: 337411.35, percentage: 15.0 },
          { method: 'Bank Transfer', value: 224940.90, percentage: 10.0 },
          { method: 'Other', value: 112470.45, percentage: 5.0 }
        ],
        invoicesByStatus: [
          { status: 'Paid', count: 2986, percentage: 95.6 },
          { status: 'Overdue', count: 138, percentage: 4.4 }
        ]
      },
      invoices: [
        {
          id: 'INV-001',
          tenant: 'Acme University',
          amount: 250.00,
          status: 'Paid',
          issueDate: '2023-06-15',
          dueDate: '2023-07-15',
          paidDate: '2023-06-20',
          plan: 'Enterprise',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-002',
          tenant: 'TechCorp Learning',
          amount: 250.00,
          status: 'Paid',
          issueDate: '2023-06-08',
          dueDate: '2023-07-08',
          paidDate: '2023-06-10',
          plan: 'Enterprise',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-003',
          tenant: 'MediSkills Academy',
          amount: 75.00,
          status: 'Paid',
          issueDate: '2023-06-12',
          dueDate: '2023-07-12',
          paidDate: '2023-06-15',
          plan: 'Professional',
          paymentMethod: 'PayPal'
        },
        {
          id: 'INV-004',
          tenant: 'GovTraining Portal',
          amount: 250.00,
          status: 'Paid',
          issueDate: '2023-06-30',
          dueDate: '2023-07-30',
          paidDate: '2023-07-02',
          plan: 'Enterprise',
          paymentMethod: 'Bank Transfer'
        },
        {
          id: 'INV-005',
          tenant: 'EduForAll Foundation',
          amount: 75.00,
          status: 'Overdue',
          issueDate: '2023-06-05',
          dueDate: '2023-07-05',
          paidDate: null,
          plan: 'Professional',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-006',
          tenant: 'Pacific Tech Institute',
          amount: 75.00,
          status: 'Paid',
          issueDate: '2023-06-18',
          dueDate: '2023-07-18',
          paidDate: '2023-06-20',
          plan: 'Professional',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-007',
          tenant: 'Global Health Training',
          amount: 25.00,
          status: 'Overdue',
          issueDate: '2023-06-10',
          dueDate: '2023-07-10',
          paidDate: null,
          plan: 'Starter',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-008',
          tenant: 'StartupEdu Hub',
          amount: 25.00,
          status: 'Paid',
          issueDate: '2023-06-01',
          dueDate: '2023-07-01',
          paidDate: '2023-06-28',
          plan: 'Starter',
          paymentMethod: 'PayPal'
        },
        {
          id: 'INV-009',
          tenant: 'Community College Network',
          amount: 75.00,
          status: 'Paid',
          issueDate: '2023-06-20',
          dueDate: '2023-07-20',
          paidDate: '2023-06-25',
          plan: 'Professional',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-010',
          tenant: 'LatAm Learning Alliance',
          amount: 75.00,
          status: 'Paid',
          issueDate: '2023-06-25',
          dueDate: '2023-07-25',
          paidDate: '2023-06-30',
          plan: 'Professional',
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
  
  // Filter invoices based on search query
  const filteredInvoices = billingData?.invoices.filter(invoice => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      invoice.tenant.toLowerCase().includes(query) ||
      invoice.id.toLowerCase().includes(query) ||
      invoice.status.toLowerCase().includes(query) ||
      invoice.plan.toLowerCase().includes(query) ||
      invoice.paymentMethod.toLowerCase().includes(query)
    );
  });
  
  // Render the overview section
  const renderOverview = () => {
    if (!billingData || !billingData.overview) return null;
    
    const { overview } = billingData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.billing.totalRevenue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.totalRevenue)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.revenueGrowth > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.revenueGrowth > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.revenueGrowth)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.billing.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.billing.collectionRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(overview.collectionRate)}</Typography>
                <Box sx={{ 
                  backgroundColor: overview.collectionRate > 90 ? 'success.light' : 'warning.light', 
                  color: overview.collectionRate > 90 ? 'success.contrastText' : 'warning.contrastText',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1
                }}>
                  <Typography variant="body2">
                    {formatNumber(overview.paidInvoices)} / {formatNumber(overview.totalInvoices)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {formatNumber(overview.overdueInvoices)} {t('saas.billing.overdueInvoices')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.billing.averageInvoiceValue')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatCurrency(overview.averageInvoiceValue)}</Typography>
                <ReceiptIcon color="primary" />
              </Box>
              <Typography variant="caption" color="textSecondary">
                {formatNumber(overview.totalInvoices)} {t('saas.billing.totalInvoices')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.billing.averageDaysToPay')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{overview.averageDaysToPay.toFixed(1)}</Typography>
                <AttachMoneyIcon color="primary" />
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.billing.daysOnAverage')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.billing.revenueOverTime')}</Typography>
              <Box height={300}>
                <LineChart
                  data={overview.revenueByMonth}
                  xAxisDataKey="month"
                  series={[
                    { dataKey: 'value', name: t('saas.billing.revenue'), color: '#4caf50' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.billing.revenueOverTime'),
                    xAxisLabel: t('saas.billing.month'),
                    yAxisLabel: t('saas.billing.revenue'),
                    yAxisFormatter: (value) => formatCurrency(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Revenue by Plan */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.billing.revenueByPlan')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={overview.revenueByPlan.map(item => ({
                    name: item.plan,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#4caf50', '#2196f3', '#ff9800']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.billing.revenueByPlan'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.plan')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.revenue')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.revenueByPlan.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.plan}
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
        
        {/* Revenue by Payment Method */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.billing.revenueByPaymentMethod')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={overview.revenueByPaymentMethod.map(item => ({
                    name: item.method,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#4caf50', '#2196f3', '#ff9800', '#9c27b0']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.billing.revenueByPaymentMethod'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.paymentMethod')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.revenue')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.revenueByPaymentMethod.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.method}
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
        
        {/* Invoices by Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.billing.invoicesByStatus')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={overview.invoicesByStatus.map(item => ({
                    name: item.status,
                    value: item.percentage
                  }))}
                  colors={['#4caf50', '#f44336']}
                  height={300}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.status')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.count')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.billing.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.invoicesByStatus.map((item, index) => (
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
  
  // Render the invoices list section
  const renderInvoicesList = () => {
    if (!filteredInvoices) return null;
    
    return (
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <TextField
            placeholder={t('saas.billing.searchInvoices')}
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
              {t('saas.billing.filter')}
            </Button>
          </Box>
        </Box>
        
        <TableContainer component={Paper}>
          <Table aria-label="invoices table">
            <TableHead>
              <TableRow>
                <TableCell>{t('saas.billing.invoiceId')}</TableCell>
                <TableCell>{t('saas.billing.tenant')}</TableCell>
                <TableCell>{t('saas.billing.plan')}</TableCell>
                <TableCell align="right">{t('saas.billing.amount')}</TableCell>
                <TableCell>{t('saas.billing.status')}</TableCell>
                <TableCell>{t('saas.billing.issueDate')}</TableCell>
                <TableCell>{t('saas.billing.dueDate')}</TableCell>
                <TableCell>{t('saas.billing.paidDate')}</TableCell>
                <TableCell>{t('saas.billing.paymentMethod')}</TableCell>
                <TableCell>{t('saas.billing.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell component="th" scope="row">
                    {invoice.id}
                  </TableCell>
                  <TableCell>{invoice.tenant}</TableCell>
                  <TableCell>
                    <Chip 
                      label={invoice.plan} 
                      color={
                        invoice.plan === 'Enterprise' ? 'primary' : 
                        invoice.plan === 'Professional' ? 'info' : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">{formatCurrency(invoice.amount)}</TableCell>
                  <TableCell>
                    <Chip 
                      label={invoice.status} 
                      color={invoice.status === 'Paid' ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{invoice.issueDate}</TableCell>
                  <TableCell>{invoice.dueDate}</TableCell>
                  <TableCell>{invoice.paidDate || '-'}</TableCell>
                  <TableCell>{invoice.paymentMethod}</TableCell>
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
    return <DashboardLoadingState componentName="billingAnalytics" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshBillingData} componentName="billingAnalytics" />;
  }
  
  return (
    <div className="billing-analytics-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.billing.billingAnalytics')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="billing analytics tabs">
          <Tab label={t('saas.billing.overview')} value="overview" />
          <Tab label={t('saas.billing.invoices')} value="invoices" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'invoices' && renderInvoicesList()}
      </Box>
    </div>
  );
};

export default BillingAnalytics;
