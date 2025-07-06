import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Card, CardContent, Typography, Box, Grid, Tabs, Tab, Button, 
  Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, Chip, IconButton, TextField, InputAdornment
} from '@mui/material';
import { LineChart, BarChart, PieChart } from '../../../common/charts';
import { useAuth } from '../../../../contexts/AuthContext';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage } from '../utils/uiUtils';
import { useDataFetching } from '../utils/apiUtils';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import BusinessIcon from '@mui/icons-material/Business';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/Add';

// TenantDashboard component for the SaaS dashboard
const TenantDashboard = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { t } = useTranslation('tenants');
  const { user } = useAuth();

  // Use our shared data fetching hook with the tenant service
  const tenantService = createTenantService();
  
  const fetchTenantDataFn = () => {
    // Call the actual tenant service
    return tenantService.getMetrics({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockTenantData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: tenantData, loading, error, refetch: refreshTenantData } = useDataFetching(
    fetchTenantDataFn,
    [timeRange],
    true
  );
  
  // Generate mock data for development and testing
  const getMockTenantData = () => {
    return {
      overview: {
        totalTenants: 156,
        activeTenants: 142,
        inactiveTenants: 14,
        newTenants: 8,
        tenantGrowth: 5.2,
        averageUsersPerTenant: 24.7,
        averageCoursesPerTenant: 12.3,
        tenantsByPlan: [
          { plan: 'Enterprise', count: 42, percentage: 26.9 },
          { plan: 'Professional', count: 78, percentage: 50.0 },
          { plan: 'Starter', count: 36, percentage: 23.1 }
        ],
        tenantsByIndustry: [
          { industry: 'Education', count: 58, percentage: 37.2 },
          { industry: 'Corporate', count: 45, percentage: 28.8 },
          { industry: 'Healthcare', count: 22, percentage: 14.1 },
          { industry: 'Government', count: 18, percentage: 11.5 },
          { industry: 'Non-profit', count: 13, percentage: 8.4 }
        ],
        tenantsByRegion: [
          { region: 'North America', count: 76, percentage: 48.7 },
          { region: 'Europe', count: 42, percentage: 26.9 },
          { region: 'Asia Pacific', count: 24, percentage: 15.4 },
          { region: 'Latin America', count: 10, percentage: 6.4 },
          { region: 'Africa & Middle East', count: 4, percentage: 2.6 }
        ],
        tenantGrowthByMonth: [
          { month: 'Jan', value: 124 },
          { month: 'Feb', value: 128 },
          { month: 'Mar', value: 130 },
          { month: 'Apr', value: 134 },
          { month: 'May', value: 138 },
          { month: 'Jun', value: 142 },
          { month: 'Jul', value: 148 },
          { month: 'Aug', value: 150 },
          { month: 'Sep', value: 152 },
          { month: 'Oct', value: 154 },
          { month: 'Nov', value: 155 },
          { month: 'Dec', value: 156 }
        ]
      },
      tenants: [
        {
          id: 'tenant-001',
          name: 'Acme University',
          domain: 'acmeuniversity.edu',
          plan: 'Enterprise',
          status: 'Active',
          users: 156,
          courses: 42,
          createdAt: '2023-01-15',
          lastActive: '2023-07-03',
          industry: 'Education',
          region: 'North America'
        },
        {
          id: 'tenant-002',
          name: 'TechCorp Learning',
          domain: 'learning.techcorp.com',
          plan: 'Enterprise',
          status: 'Active',
          users: 245,
          courses: 38,
          createdAt: '2023-02-08',
          lastActive: '2023-07-04',
          industry: 'Corporate',
          region: 'North America'
        },
        {
          id: 'tenant-003',
          name: 'MediSkills Academy',
          domain: 'academy.mediskills.org',
          plan: 'Professional',
          status: 'Active',
          users: 78,
          courses: 24,
          createdAt: '2023-03-12',
          lastActive: '2023-07-01',
          industry: 'Healthcare',
          region: 'Europe'
        },
        {
          id: 'tenant-004',
          name: 'GovTraining Portal',
          domain: 'training.gov-agency.gov',
          plan: 'Enterprise',
          status: 'Active',
          users: 112,
          courses: 16,
          createdAt: '2023-01-30',
          lastActive: '2023-07-02',
          industry: 'Government',
          region: 'North America'
        },
        {
          id: 'tenant-005',
          name: 'EduForAll Foundation',
          domain: 'learning.eduforall.org',
          plan: 'Professional',
          status: 'Active',
          users: 45,
          courses: 12,
          createdAt: '2023-04-05',
          lastActive: '2023-06-28',
          industry: 'Non-profit',
          region: 'Europe'
        },
        {
          id: 'tenant-006',
          name: 'Pacific Tech Institute',
          domain: 'pti.edu',
          plan: 'Professional',
          status: 'Active',
          users: 92,
          courses: 28,
          createdAt: '2023-02-18',
          lastActive: '2023-07-03',
          industry: 'Education',
          region: 'Asia Pacific'
        },
        {
          id: 'tenant-007',
          name: 'Global Health Training',
          domain: 'training.globalhealth.org',
          plan: 'Starter',
          status: 'Inactive',
          users: 34,
          courses: 8,
          createdAt: '2023-05-10',
          lastActive: '2023-06-15',
          industry: 'Healthcare',
          region: 'Europe'
        },
        {
          id: 'tenant-008',
          name: 'StartupEdu Hub',
          domain: 'learn.startupedu.co',
          plan: 'Starter',
          status: 'Active',
          users: 28,
          courses: 6,
          createdAt: '2023-06-01',
          lastActive: '2023-07-02',
          industry: 'Corporate',
          region: 'North America'
        },
        {
          id: 'tenant-009',
          name: 'Community College Network',
          domain: 'ccn.edu',
          plan: 'Professional',
          status: 'Active',
          users: 120,
          courses: 32,
          createdAt: '2023-01-20',
          lastActive: '2023-07-04',
          industry: 'Education',
          region: 'North America'
        },
        {
          id: 'tenant-010',
          name: 'LatAm Learning Alliance',
          domain: 'alliance.latamlearning.org',
          plan: 'Professional',
          status: 'Active',
          users: 68,
          courses: 18,
          createdAt: '2023-03-25',
          lastActive: '2023-06-30',
          industry: 'Education',
          region: 'Latin America'
        }
      ]
    };
  };
  
  // No need for useEffect to fetch data as our useDataFetching hook handles this
  
  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };
  
  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };
  
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };
  
  // Using shared formatters from uiUtils.js
  
  // Render loading state
  if (loading) {
    return <DashboardLoadingState componentName="tenantDashboard" height={500} />;
  }
  
  // Render error state
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshTenantData} componentName="tenantDashboard" />;
  }

  // Filter tenants based on search query
  const filteredTenants = tenantData?.tenants.filter(tenant => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      tenant.name.toLowerCase().includes(query) ||
      tenant.domain.toLowerCase().includes(query) ||
      tenant.plan.toLowerCase().includes(query) ||
      tenant.industry.toLowerCase().includes(query) ||
      tenant.region.toLowerCase().includes(query)
    );
  });
  
  // Render the overview section
  const renderOverview = () => {
    if (!tenantData || !tenantData.overview) return null;
    
    const { overview } = tenantData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.tenants.totalTenants')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.totalTenants)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.tenantGrowth > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.tenantGrowth > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.tenantGrowth)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.tenants.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.tenants.activeTenants')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.activeTenants)}</Typography>
                <Box sx={{ 
                  backgroundColor: 'success.light', 
                  color: 'success.contrastText',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1
                }}>
                  <Typography variant="body2">
                    {formatPercentage((overview.activeTenants / overview.totalTenants) * 100)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.tenants.ofTotalTenants')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.tenants.newTenants')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.newTenants)}</Typography>
                <Box sx={{ 
                  backgroundColor: 'info.light', 
                  color: 'info.contrastText',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1
                }}>
                  <Typography variant="body2">
                    {t('saas.tenants.thisMonth')}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {formatPercentage((overview.newTenants / overview.totalTenants) * 100)} {t('saas.tenants.ofTotalTenants')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.tenants.averageUsersPerTenant')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{overview.averageUsersPerTenant.toFixed(1)}</Typography>
                <BusinessIcon color="primary" />
              </Box>
              <Typography variant="caption" color="textSecondary">
                {formatNumber(overview.averageCoursesPerTenant)} {t('saas.tenants.averageCoursesPerTenant')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Tenant Growth Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.tenants.tenantGrowthOverTime')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={overview.tenantGrowthByMonth}
                  xKey="month"
                  yKey="value"
                  color="#4caf50"
                  height={300}
                  xAxisLabel={t('saas.tenants.month')}
                  yAxisLabel={t('saas.tenants.tenantCount')}
                  valueFormatter={(value) => formatNumber(value)}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Tenants by Plan */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.tenants.tenantsByPlan')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={overview.tenantsByPlan.map(item => ({
                    name: item.plan,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#4caf50', '#2196f3', '#ff9800']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.tenants.tenantsByPlan'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.tenants.plan')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.tenants.count')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.tenants.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.tenantsByPlan.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.plan}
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
        
        {/* Tenants by Industry */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.tenants.tenantsByIndustry')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={overview.tenantsByIndustry}
                  xAxisDataKey="industry"
                  series={[
                    { dataKey: 'count', name: t('saas.tenants.tenantCount'), color: '#2196f3' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.tenants.tenantsByIndustry'),
                    xAxisLabel: t('saas.tenants.industry'),
                    yAxisLabel: t('saas.tenants.tenantCount'),
                    yAxisFormatter: (value) => formatNumber(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Tenants by Region */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.tenants.tenantsByRegion')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={overview.tenantsByRegion}
                  xAxisDataKey="region"
                  series={[
                    { dataKey: 'count', name: t('saas.tenants.tenantCount'), color: '#9c27b0' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.tenants.tenantsByRegion'),
                    xAxisLabel: t('saas.tenants.region'),
                    yAxisLabel: t('saas.tenants.tenantCount'),
                    yAxisFormatter: (value) => formatNumber(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the tenants list section
  const renderTenantsList = () => {
    if (!filteredTenants) return null;
    
    return (
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <TextField
            placeholder={t('saas.tenants.searchTenants')}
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
              {t('saas.tenants.filter')}
            </Button>
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<AddIcon />}
            >
              {t('saas.tenants.addTenant')}
            </Button>
          </Box>
        </Box>
        
        <TableContainer component={Paper}>
          <Table aria-label="tenants table">
            <TableHead>
              <TableRow>
                <TableCell>{t('saas.tenants.name')}</TableCell>
                <TableCell>{t('saas.tenants.domain')}</TableCell>
                <TableCell>{t('saas.tenants.plan')}</TableCell>
                <TableCell>{t('saas.tenants.status')}</TableCell>
                <TableCell align="right">{t('saas.tenants.users')}</TableCell>
                <TableCell align="right">{t('saas.tenants.courses')}</TableCell>
                <TableCell>{t('saas.tenants.industry')}</TableCell>
                <TableCell>{t('saas.tenants.region')}</TableCell>
                <TableCell>{t('saas.tenants.createdAt')}</TableCell>
                <TableCell>{t('saas.tenants.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTenants.map((tenant) => (
                <TableRow key={tenant.id}>
                  <TableCell component="th" scope="row">
                    {tenant.name}
                  </TableCell>
                  <TableCell>{tenant.domain}</TableCell>
                  <TableCell>
                    <Chip 
                      label={tenant.plan} 
                      color={
                        tenant.plan === 'Enterprise' ? 'primary' : 
                        tenant.plan === 'Professional' ? 'info' : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={tenant.status} 
                      color={tenant.status === 'Active' ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">{formatNumber(tenant.users)}</TableCell>
                  <TableCell align="right">{formatNumber(tenant.courses)}</TableCell>
                  <TableCell>{tenant.industry}</TableCell>
                  <TableCell>{tenant.region}</TableCell>
                  <TableCell>{tenant.createdAt}</TableCell>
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
  return (
    <div className="tenant-dashboard-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.tenants.tenantDashboard')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="tenant dashboard tabs">
          <Tab label={t('saas.tenants.overview')} value="overview" />
          <Tab label={t('saas.tenants.tenants')} value="tenants" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'tenants' && renderTenantsList()}
      </Box>
    </div>
  );
};

export default TenantDashboard;
