import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box, Typography, Tabs, Tab, Button,
  Grid, Card, CardContent, Divider
} from '@mui/material';
import { useAuth } from '../../../../contexts/AuthContext';
import TenantTable from './TenantTable';
import TenantDetails from './TenantDetails';
import AddIcon from '@mui/icons-material/Add';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TableChartIcon from '@mui/icons-material/TableChart';
import LineChart from '../../../common/charts/LineChart';
import BarChart from '../../../common/charts/BarChart';
import PieChart from '../../../common/charts/PieChart';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage } from '../utils/uiUtils';
import { useDataFetching, createTenantService } from '../utils/apiUtils';

// SuperadminTenantManagement component for the SaaS dashboard
const SuperadminTenantManagement = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [showTenantDetails, setShowTenantDetails] = useState(false);
  const [managedTenants, setTenants] = useState([]);
  
  const { t } = useTranslation('tenants');
  const { user } = useAuth();

  // Use our shared data fetching hook with the tenant service
  // In production, this would use the actual tenant service
  // const tenantService = createTenantService();
  // const fetchTenantsData = () => tenantService.getAll();
  
  // For development, we'll use the mock data
  const fetchTenantsData = () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockTenants());
      }, 800); // Simulate network delay
    });
  };
  
  const { data: fetchedTenants, loading, error, refetch: refreshTenants } = useDataFetching(fetchTenantsData, [], true);
  
  // Sync fetched tenants with our state
  React.useEffect(() => {
    if (fetchedTenants) {
      setTenants(fetchedTenants);
    }
  }, [fetchedTenants]);
  
  // Generate mock data for development and testing
  const getMockTenants = () => {
    return [
      {
        id: '1',
        name: 'Acme Corporation',
        domain: 'acme.coursefunnels.com',
        plan: 'enterprise',
        status: 'active',
        users: 156,
        courses: 42,
        industry: 'Technology',
        region: 'North America',
        createdAt: '2023-01-15T08:30:00Z',
        contactName: 'John Smith',
        contactEmail: 'john@acme.com',
        contactPhone: '+1 555-123-4567',
        billingCycle: 'Annual',
        billingEnabled: true,
        nextBillingDate: '2024-01-15T08:30:00Z',
        storageUsed: 120,
        storageLimit: 500,
        bandwidthUsed: 350,
        bandwidthLimit: 1000,
        userRoles: {
          admin: 12,
          instructor: 34,
          student: 105,
          support: 5
        },
        courseTypes: {
          video: 18,
          interactive: 12,
          text: 5,
          mixed: 7
        }
      },
      {
        id: '2',
        name: 'TechLearn Inc.',
        domain: 'techlearn.coursefunnels.com',
        plan: 'professional',
        status: 'active',
        users: 89,
        courses: 28,
        industry: 'Education',
        region: 'Europe',
        createdAt: '2023-02-22T10:15:00Z',
        contactName: 'Sarah Johnson',
        contactEmail: 'sarah@techlearn.com',
        contactPhone: '+44 20 1234 5678',
        billingCycle: 'Monthly',
        billingEnabled: true,
        nextBillingDate: '2023-08-22T10:15:00Z',
        storageUsed: 85,
        storageLimit: 200,
        bandwidthUsed: 220,
        bandwidthLimit: 500,
        userRoles: {
          admin: 8,
          instructor: 21,
          student: 56,
          support: 4
        },
        courseTypes: {
          video: 12,
          interactive: 8,
          text: 3,
          mixed: 5
        }
      },
      {
        id: '3',
        name: 'Global Training Solutions',
        domain: 'gts.coursefunnels.com',
        plan: 'enterprise',
        status: 'active',
        users: 210,
        courses: 65,
        industry: 'Corporate Training',
        region: 'Global',
        createdAt: '2022-11-05T14:45:00Z',
        contactName: 'Michael Brown',
        contactEmail: 'michael@gts.com',
        contactPhone: '+1 555-987-6543',
        billingCycle: 'Annual',
        billingEnabled: true,
        nextBillingDate: '2023-11-05T14:45:00Z',
        storageUsed: 320,
        storageLimit: 750,
        bandwidthUsed: 580,
        bandwidthLimit: 1500,
        userRoles: {
          admin: 15,
          instructor: 45,
          student: 140,
          support: 10
        },
        courseTypes: {
          video: 30,
          interactive: 20,
          text: 5,
          mixed: 10
        }
      },
      {
        id: '4',
        name: 'EduStart Academy',
        domain: 'edustart.coursefunnels.com',
        plan: 'basic',
        status: 'active',
        users: 42,
        courses: 12,
        industry: 'K-12 Education',
        region: 'Asia Pacific',
        createdAt: '2023-04-10T09:20:00Z',
        contactName: 'Lisa Wong',
        contactEmail: 'lisa@edustart.com',
        contactPhone: '+61 2 9876 5432',
        billingCycle: 'Monthly',
        billingEnabled: true,
        nextBillingDate: '2023-08-10T09:20:00Z',
        storageUsed: 35,
        storageLimit: 100,
        bandwidthUsed: 85,
        bandwidthLimit: 200,
        userRoles: {
          admin: 4,
          instructor: 8,
          student: 28,
          support: 2
        },
        courseTypes: {
          video: 5,
          interactive: 4,
          text: 2,
          mixed: 1
        }
      },
      {
        id: '5',
        name: 'MediTraining Plus',
        domain: 'meditraining.coursefunnels.com',
        plan: 'professional',
        status: 'active',
        users: 78,
        courses: 24,
        industry: 'Healthcare',
        region: 'North America',
        createdAt: '2023-03-18T11:30:00Z',
        contactName: 'Robert Garcia',
        contactEmail: 'robert@meditraining.com',
        contactPhone: '+1 555-789-0123',
        billingCycle: 'Annual',
        billingEnabled: true,
        nextBillingDate: '2024-03-18T11:30:00Z',
        storageUsed: 95,
        storageLimit: 200,
        bandwidthUsed: 180,
        bandwidthLimit: 500,
        userRoles: {
          admin: 6,
          instructor: 18,
          student: 50,
          support: 4
        },
        courseTypes: {
          video: 10,
          interactive: 8,
          text: 2,
          mixed: 4
        }
      },
      {
        id: '6',
        name: 'FinLearn Solutions',
        domain: 'finlearn.coursefunnels.com',
        plan: 'enterprise',
        status: 'active',
        users: 120,
        courses: 35,
        industry: 'Finance',
        region: 'Europe',
        createdAt: '2022-12-12T13:45:00Z',
        contactName: 'Emma Thompson',
        contactEmail: 'emma@finlearn.com',
        contactPhone: '+44 20 8765 4321',
        billingCycle: 'Annual',
        billingEnabled: true,
        nextBillingDate: '2023-12-12T13:45:00Z',
        storageUsed: 180,
        storageLimit: 500,
        bandwidthUsed: 320,
        bandwidthLimit: 1000,
        userRoles: {
          admin: 10,
          instructor: 25,
          student: 80,
          support: 5
        },
        courseTypes: {
          video: 15,
          interactive: 12,
          text: 3,
          mixed: 5
        }
      },
      {
        id: '7',
        name: 'DevSkills Academy',
        domain: 'devskills.coursefunnels.com',
        plan: 'professional',
        status: 'pending',
        users: 0,
        courses: 0,
        industry: 'Technology',
        region: 'South America',
        createdAt: '2023-07-01T15:20:00Z',
        contactName: 'Carlos Mendez',
        contactEmail: 'carlos@devskills.com',
        contactPhone: '+55 11 9876 5432',
        billingCycle: 'Monthly',
        billingEnabled: false,
        nextBillingDate: '2023-08-01T15:20:00Z',
        storageUsed: 0,
        storageLimit: 200,
        bandwidthUsed: 0,
        bandwidthLimit: 500,
        userRoles: {
          admin: 0,
          instructor: 0,
          student: 0,
          support: 0
        },
        courseTypes: {
          video: 0,
          interactive: 0,
          text: 0,
          mixed: 0
        }
      },
      {
        id: '8',
        name: 'CreativePro Learning',
        domain: 'creativepro.coursefunnels.com',
        plan: 'basic',
        status: 'inactive',
        users: 28,
        courses: 8,
        industry: 'Creative Arts',
        region: 'North America',
        createdAt: '2023-02-05T09:15:00Z',
        contactName: 'Jessica Miller',
        contactEmail: 'jessica@creativepro.com',
        contactPhone: '+1 555-456-7890',
        billingCycle: 'Monthly',
        billingEnabled: false,
        nextBillingDate: null,
        storageUsed: 45,
        storageLimit: 100,
        bandwidthUsed: 65,
        bandwidthLimit: 200,
        userRoles: {
          admin: 3,
          instructor: 5,
          student: 18,
          support: 2
        },
        courseTypes: {
          video: 4,
          interactive: 2,
          text: 1,
          mixed: 1
        }
      },
      {
        id: '9',
        name: 'LegalEdu Institute',
        domain: 'legaledu.coursefunnels.com',
        plan: 'professional',
        status: 'suspended',
        users: 56,
        courses: 18,
        industry: 'Legal',
        region: 'Europe',
        createdAt: '2022-10-20T10:30:00Z',
        contactName: 'David Wilson',
        contactEmail: 'david@legaledu.com',
        contactPhone: '+44 20 3456 7890',
        billingCycle: 'Annual',
        billingEnabled: false,
        nextBillingDate: null,
        storageUsed: 75,
        storageLimit: 200,
        bandwidthUsed: 140,
        bandwidthLimit: 500,
        userRoles: {
          admin: 5,
          instructor: 12,
          student: 36,
          support: 3
        },
        courseTypes: {
          video: 8,
          interactive: 6,
          text: 3,
          mixed: 1
        }
      },
      {
        id: '10',
        name: 'SportCoach Academy',
        domain: 'sportcoach.coursefunnels.com',
        plan: 'basic',
        status: 'active',
        users: 35,
        courses: 10,
        industry: 'Sports',
        region: 'Asia Pacific',
        createdAt: '2023-05-15T08:45:00Z',
        contactName: 'James Lee',
        contactEmail: 'james@sportcoach.com',
        contactPhone: '+61 4 1234 5678',
        billingCycle: 'Monthly',
        billingEnabled: true,
        nextBillingDate: '2023-08-15T08:45:00Z',
        storageUsed: 30,
        storageLimit: 100,
        bandwidthUsed: 70,
        bandwidthLimit: 200,
        userRoles: {
          admin: 3,
          instructor: 7,
          student: 23,
          support: 2
        },
        courseTypes: {
          video: 6,
          interactive: 2,
          text: 1,
          mixed: 1
        }
      }
    ];
  };
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Handle view tenant details
  const handleViewTenant = (tenant) => {
    setSelectedTenant(tenant);
    setShowTenantDetails(true);
  };

  // Handle close tenant details
  const handleCloseTenantDetails = () => {
    setShowTenantDetails(false);
  };

  // Handle tenant status change
  const handleStatusChange = async (tenantId, newStatus) => {
    try {
      // In a real implementation, this would call the tenant service
      // await tenantService.updateStatus(tenantId, newStatus);

      // For development, we'll just simulate the update
      await new Promise(resolve => setTimeout(resolve, 500));

      // Refresh the tenants list
      refreshTenants();
    } catch (error) {
      console.error('Error updating tenant status:', error);
    }
  };

  // Handle tenant deletion
  const handleDeleteTenant = async (tenantId) => {
    try {
      // In a real implementation, this would call the tenant service
      // await tenantService.delete(tenantId);

      // For development, we'll just simulate the deletion
      await new Promise(resolve => setTimeout(resolve, 500));

      // Refresh the tenants list
      refreshTenants();
    } catch (error) {
      console.error('Error deleting tenant:', error);
    }
  };

  // Handle tenant creation
  const handleCreateTenant = () => {
    // In a real implementation, this would open a form to create a new tenant
    console.log('Create tenant');
  };

  // Handle tenant save
  const handleTenantSave = (tenantData) => {
    // In a real implementation, this would call the actual tenants service
    // await tenantsService.updateTenant(tenantData);

    // Update local state
    setTenants(managedTenants.map(tenant => {
      if (tenant.id === tenantData.id) {
        return tenantData;
      }
      return tenant;
    }));

    setShowTenantDetails(false);
    setSelectedTenant(null);
  };

  // Calculate metrics for the dashboard
  const calculateMetrics = () => {
    if (!managedTenants || managedTenants.length === 0) {
      return {
        totalTenants: 0,
        activeTenants: 0,
        inactiveTenants: 0,
        suspendedTenants: 0,
        pendingTenants: 0,
        totalUsers: 0,
        totalCourses: 0,
        averageUsersPerTenant: 0,
        averageCoursesPerTenant: 0,
        tenantsByPlan: {},
        tenantsByIndustry: {},
        tenantsByRegion: {}
      };
    }

    const totalTenants = managedTenants.length;
    const activeTenants = managedTenants.filter(tenant => tenant.status === 'active').length;
    const inactiveTenants = managedTenants.filter(tenant => tenant.status === 'inactive').length;
    const suspendedTenants = managedTenants.filter(tenant => tenant.status === 'suspended').length;
    const pendingTenants = managedTenants.filter(tenant => tenant.status === 'pending').length;
    
    const totalUsers = managedTenants.reduce((sum, tenant) => sum + tenant.users, 0);
    const totalCourses = managedTenants.reduce((sum, tenant) => sum + tenant.courses, 0);
    
    const averageUsersPerTenant = totalTenants > 0 ? Math.round(totalUsers / totalTenants) : 0;
    const averageCoursesPerTenant = totalTenants > 0 ? Math.round(totalCourses / totalTenants) : 0;
    
    // Calculate tenants by plan
    const tenantsByPlan = {};
    managedTenants.forEach(tenant => {
      if (tenantsByPlan[tenant.plan]) {
        tenantsByPlan[tenant.plan]++;
      } else {
        tenantsByPlan[tenant.plan] = 1;
      }
    });
    
    // Calculate tenants by industry
    const tenantsByIndustry = {};
    managedTenants.forEach(tenant => {
      if (tenantsByIndustry[tenant.industry]) {
        tenantsByIndustry[tenant.industry]++;
      } else {
        tenantsByIndustry[tenant.industry] = 1;
      }
    });

    // Calculate tenants by region
    const tenantsByRegion = {};
    managedTenants.forEach(tenant => {
      if (tenantsByRegion[tenant.region]) {
        tenantsByRegion[tenant.region]++;
      } else {
        tenantsByRegion[tenant.region] = 1;
      }
    });

    return {
      totalTenants,
      activeTenants,
      inactiveTenants,
      suspendedTenants,
      pendingTenants,
      totalUsers,
      totalCourses,
      averageUsersPerTenant,
      averageCoursesPerTenant,
      tenantsByPlan,
      tenantsByIndustry,
      tenantsByRegion
    };
  };

  // Prepare data for charts
  const prepareChartData = () => {
    const metrics = calculateMetrics();

    // Prepare data for tenants by plan chart
    const tenantsByPlanData = [
      { name: t('saas.tenants.free'), value: metrics.tenantsByPlan.free || 0 },
      { name: t('saas.tenants.basic'), value: metrics.tenantsByPlan.basic || 0 },
      { name: t('saas.tenants.professional'), value: metrics.tenantsByPlan.professional || 0 },
      { name: t('saas.tenants.enterprise'), value: metrics.tenantsByPlan.enterprise || 0 }
    ];

    // Prepare data for tenants by industry chart
    const tenantsByIndustryData = Object.entries(metrics.tenantsByIndustry).map(([industry, count]) => ({
      name: industry,
      value: count
    }));

    // Prepare data for tenants by region chart
    const tenantsByRegionData = Object.entries(metrics.tenantsByRegion).map(([region, count]) => ({
      name: region,
      value: count
    }));

    // Prepare data for tenant growth chart (mock data)
    const tenantGrowthData = [
      { month: 'Jan', tenants: 5 },
      { month: 'Feb', tenants: 6 },
      { month: 'Mar', tenants: 7 },
      { month: 'Apr', tenants: 8 },
      { month: 'May', tenants: 9 },
      { month: 'Jun', tenants: 10 },
      { month: 'Jul', tenants: 10 }
    ];

    return {
      tenantsByPlanData,
      tenantsByIndustryData,
      tenantsByRegionData,
      tenantGrowthData
    };
  };

  // Render the overview tab
  const renderOverviewTab = () => {
    const metrics = calculateMetrics();
    const chartData = prepareChartData();

    return (
      <Box>
        <Grid container spacing={3}>
          {/* Key Metrics */}
          <Grid item xs={12} md={6} lg={3}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  {t('saas.tenants.totalTenants')}
                </Typography>
                <Typography variant="h4">{metrics.totalTenants}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  {t('saas.tenants.activeTenants')}
                </Typography>
                <Typography variant="h4">{metrics.activeTenants}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  {t('saas.tenants.averageUsersPerTenant')}
                </Typography>
                <Typography variant="h4">{metrics.averageUsersPerTenant}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                  {t('saas.tenants.averageCoursesPerTenant')}
                </Typography>
                <Typography variant="h4">{metrics.averageCoursesPerTenant}</Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Tenant Growth Chart */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('saas.tenants.tenantGrowth')}
                </Typography>
                <Box height={300}>
                  <LineChart
                    data={chartData.tenantGrowthData}
                    xAxisDataKey="month"
                    series={[
                      { dataKey: 'tenants', name: t('saas.tenants.tenants'), color: '#8884d8' }
                    ]}
                    height={300}
                    options={getStandardChartOptions({
                      title: t('saas.tenants.tenantGrowth'),
                      subtitle: t('saas.tenants.tenantGrowthSubtitle'),
                      yAxisFormatter: (value) => formatNumber(value)
                    })}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Tenants by Plan */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('saas.tenants.tenantsByPlan')}
                </Typography>
                <Box height={300} display="flex" justifyContent="center" alignItems="center">
                  <PieChart
                    labels={chartData.tenantsByPlanData.map(item => item.name)}
                    data={chartData.tenantsByPlanData.map(item => item.value)}
                    backgroundColor={['#e0f2f1', '#80cbc4', '#26a69a', '#00796b']}
                    options={getStandardChartOptions({
                      title: t('saas.tenants.tenantsByPlan'),
                      formatter: (value) => `${value} ${t('saas.tenants.tenants')}`
                    })}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Tenants by Industry */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('saas.tenants.tenantsByIndustry')}
                </Typography>
                <Box height={300}>
                  <BarChart
                    data={chartData.tenantsByIndustryData}
                    xAxisDataKey="name"
                    series={[
                      { dataKey: 'value', name: t('saas.tenants.tenants'), color: '#3f51b5' }
                    ]}
                    height={300}
                    options={getStandardChartOptions({
                      title: t('saas.tenants.tenantsByIndustry'),
                      xAxisLabel: t('saas.tenants.industry'),
                      yAxisLabel: t('saas.tenants.tenants'),
                      yAxisFormatter: (value) => formatNumber(value)
                    })}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Tenants by Region */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('saas.tenants.tenantsByRegion')}
                </Typography>
                <Box height={300}>
                  <BarChart
                    data={chartData.tenantsByRegionData}
                    xAxisDataKey="name"
                    series={[
                      { dataKey: 'value', name: t('saas.tenants.tenants'), color: '#f50057' }
                    ]}
                    height={300}
                    options={getStandardChartOptions({
                      title: t('saas.tenants.tenantsByRegion'),
                      xAxisLabel: t('saas.tenants.region'),
                      yAxisLabel: t('saas.tenants.tenants'),
                      yAxisFormatter: (value) => formatNumber(value)
                    })}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Status Distribution */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('saas.tenants.statusDistribution')}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center" p={2} bgcolor="#e8f5e9" borderRadius={1}>
                      <Typography variant="h4">{metrics.activeTenants}</Typography>
                      <Typography variant="body2">{t('saas.tenants.active')}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center" p={2} bgcolor="#f3e5f5" borderRadius={1}>
                      <Typography variant="h4">{metrics.inactiveTenants}</Typography>
                      <Typography variant="body2">{t('saas.tenants.inactive')}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center" p={2} bgcolor="#ffebee" borderRadius={1}>
                      <Typography variant="h4">{metrics.suspendedTenants}</Typography>
                      <Typography variant="body2">{t('saas.tenants.suspended')}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center" p={2} bgcolor="#fff8e1" borderRadius={1}>
                      <Typography variant="h4">{metrics.pendingTenants}</Typography>
                      <Typography variant="body2">{t('saas.tenants.pending')}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  };

  // Render the tenants list tab
  const renderTenantsListTab = () => {
    return (
      <TenantTable
        tenants={managedTenants}
        onViewDetails={handleViewTenant}
        onDelete={handleDeleteTenant}
      />
    );
  };

  // Render loading state
  if (loading) {
    return <DashboardLoadingState componentName="tenantManagement" height={500} />;
  }

  // Render error state
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshTenants} componentName="tenantManagement" />;
  }

  return (
    <div className="superadmin-tenant-management-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.tenants.tenantManagement')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
        >
          {t('saas.tenants.addNewTenant')}
        </Button>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="tenant management tabs">
          <Tab
            icon={<DashboardIcon />}
            iconPosition="start"
            label={t('saas.tenants.overview')}
            value="overview"
          />
          <Tab
            icon={<TableChartIcon />}
            iconPosition="start"
            label={t('saas.tenants.tenantsList')}
            value="tenants"
          />
        </Tabs>
      </Box>

      <Box mt={3}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'tenants' && renderTenantsListTab()}
      </Box>

      {showTenantDetails && selectedTenant && (
        <TenantDetails
          tenant={selectedTenant}
          onClose={handleCloseTenantDetails}
          onSave={handleTenantSave}
        />
      )}
    </div>
  );
};

export default SuperadminTenantManagement;
