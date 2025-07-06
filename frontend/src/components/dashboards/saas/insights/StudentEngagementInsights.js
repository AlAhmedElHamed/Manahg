import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, Typography, Box, Grid, Tabs, Tab, Button } from '@mui/material';
import { LineChart, BarChart, PieChart } from '../../../common/charts';
import analyticsService from '../../../../services/analyticsService';
import { useAuth } from '../../../../contexts/AuthContext';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage } from '../utils/uiUtils';
import { useDataFetching } from '../utils/apiUtils';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

// Basic component structure for StudentEngagementInsights
const StudentEngagementInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();

  // Use our shared data fetching hook with the analytics service
  const fetchEngagementDataFn = async () => {
    // Call the actual analytics service
    return analyticsService.getStudentEngagementData({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockEngagementData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: engagementData, loading, error, refetch: refreshEngagementData } = useDataFetching(
    fetchEngagementDataFn,
    [timeRange],
    true
  );
  
  // Generate mock data for development and testing
  const getMockEngagementData = () => {
    return {
      overview: {
        activeStudents: 1245,
        activeStudentsChange: 8.5,
        completionRate: 68.3,
        completionRateChange: 2.1,
        avgTimeSpent: 45, // in minutes
        avgTimeSpentChange: 5.2,
        retentionRate: 76.8,
        retentionRateChange: -1.2
      },
      timeline: {
        dailyActiveUsers: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: 800 + Math.floor(Math.random() * 500)
        })),
        courseCompletions: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: 30 + Math.floor(Math.random() * 40)
        }))
      },
      completion: {
        overall: 68.3,
        byModule: [
          { module: 'Introduction', completionRate: 92.4 },
          { module: 'Basic Concepts', completionRate: 87.6 },
          { module: 'Intermediate Skills', completionRate: 72.1 },
          { module: 'Advanced Techniques', completionRate: 61.8 },
          { module: 'Applied Projects', completionRate: 48.9 },
          { module: 'Final Assessment', completionRate: 42.3 }
        ],
        byCourse: [
          { course: 'Web Development Fundamentals', completionRate: 76.5, enrollmentCount: 842 },
          { course: 'Data Science Basics', completionRate: 68.2, enrollmentCount: 723 },
          { course: 'UX Design Principles', completionRate: 81.3, enrollmentCount: 519 },
          { course: 'Advanced JavaScript', completionRate: 59.8, enrollmentCount: 486 },
          { course: 'Mobile App Development', completionRate: 62.7, enrollmentCount: 397 }
        ],
        timeline: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionRate: 60 + Math.floor(Math.random() * 20),
          completions: 25 + Math.floor(Math.random() * 30)
        })),
        dropoutPoints: [
          { point: 'Module 3, Lesson 2', dropoutRate: 12.4 },
          { point: 'Module 4, Assessment', dropoutRate: 18.7 },
          { point: 'Module 5, Project', dropoutRate: 22.3 },
          { point: 'Final Quiz', dropoutRate: 9.8 },
          { point: 'Certificate Submission', dropoutRate: 6.2 }
        ]
      },
      retention: {
        overall: 76.8,
        byTimeSpan: [
          { period: '1 week', rate: 92.7 },
          { period: '2 weeks', rate: 87.4 },
          { period: '1 month', rate: 81.2 },
          { period: '2 months', rate: 73.6 },
          { period: '3 months', rate: 68.3 },
          { period: '6 months', rate: 58.9 }
        ],
        byCohort: [
          { cohort: 'May 2024', rate: 83.2 },
          { cohort: 'April 2024', rate: 78.6 },
          { cohort: 'March 2024', rate: 76.1 },
          { cohort: 'February 2024', rate: 71.8 },
          { cohort: 'January 2024', rate: 68.4 }
        ],
        bySubscription: [
          { plan: 'Monthly', rate: 67.3 },
          { plan: 'Quarterly', rate: 78.5 },
          { plan: 'Annual', rate: 91.2 },
          { plan: 'Lifetime', rate: 97.8 }
        ],
        timeline: Array(30).fill().map((_, i) => ({
          date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          newStudents: 40 + Math.floor(Math.random() * 30),
          returningStudents: 160 + Math.floor(Math.random() * 80)
        })),
        churnReasons: [
          { reason: 'Content not relevant', percentage: 32.5 },
          { reason: 'Too difficult', percentage: 27.4 },
          { reason: 'Lack of time', percentage: 18.6 },
          { reason: 'Poor experience', percentage: 12.3 },
          { reason: 'Found alternative', percentage: 9.2 }
        ]
      },
      activity: {
        byHour: Array(24).fill().map((_, i) => ({
          hour: i,
          activeUsers: Math.floor(100 + Math.random() * 500 * (i > 8 && i < 22 ? 1 : 0.3))
        })),
        byWeekday: [
          { day: 'Monday', activeUsers: 842, sessionsCount: 1523 },
          { day: 'Tuesday', activeUsers: 932, sessionsCount: 1732 },
          { day: 'Wednesday', activeUsers: 1044, sessionsCount: 1928 },
          { day: 'Thursday', activeUsers: 985, sessionsCount: 1854 },
          { day: 'Friday', activeUsers: 875, sessionsCount: 1738 },
          { day: 'Saturday', activeUsers: 623, sessionsCount: 1102 },
          { day: 'Sunday', activeUsers: 587, sessionsCount: 987 }
        ],
        topPages: [
          { page: 'Course Dashboard', views: 12453, avgTimeSpent: 327 },
          { page: 'Lesson Viewer', views: 8934, avgTimeSpent: 1254 },
          { page: 'Assessment Quizzes', views: 6821, avgTimeSpent: 945 },
          { page: 'Forum Discussions', views: 4532, avgTimeSpent: 486 },
          { page: 'Profile Settings', views: 2341, avgTimeSpent: 174 }
        ],
        deviceUsage: [
          { device: 'Desktop', percentage: 64.7 },
          { device: 'Mobile', percentage: 28.3 },
          { device: 'Tablet', percentage: 7.0 }
        ]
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
  
  // Format numbers for display
  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value);
  };
  
  // Format percentages for display
  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };
  
  // Format time duration in minutes to hours and minutes
  const formatTime = (minutes) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };
  
  // Render the retention section
  const renderRetention = () => {
    if (!engagementData || !engagementData.retention) return null;
    
    const { retention } = engagementData;
    
    return (
      <Grid container spacing={3}>
        {/* Overall Retention Rate Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.overallRetentionRate')}</Typography>
              <Box display="flex" justifyContent="center" alignItems="center" height="200px">
                <div style={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress
                    variant="determinate"
                    value={retention.overall}
                    size={160}
                    thickness={5}
                    sx={{ color: '#673ab7' }}
                  />
                  <Box
                    sx={{
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      position: 'absolute',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h4" component="div" color="text.primary">
                      {formatPercentage(retention.overall)}
                    </Typography>
                  </Box>
                </div>
              </Box>
              <Typography variant="caption" color="textSecondary" mt={2} display="block" textAlign="center">
                {t('saas.engagement.studentRetentionOverTime')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Retention by Time Span */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.retentionByTimeSpan')}</Typography>
              <Box height={300}>
                <LineChart
                  data={retention.trend}
                  xAxisDataKey="date"
                  series={[
                    { dataKey: 'value', name: t('saas.engagement.retentionRate'), color: '#ff9800' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.engagement.retentionTrend'),
                    xAxisLabel: t('saas.engagement.date'),
                    yAxisLabel: t('saas.engagement.retentionRate'),
                    yAxisFormatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.retentionOverVariousTimeSpans')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* New vs Returning Students Timeline */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.newVsReturningStudents')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={retention.timeline.map(item => ({
                    date: item.date,
                    'New Students': item.newStudents,
                    'Returning Students': item.returningStudents
                  }))}
                  xKey="date"
                  series={['New Students', 'Returning Students']}
                  colors={['#ff9800', '#2196f3']}
                  height={300}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.studentRetentionDaily')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Retention by Subscription Type */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.retentionBySubscription')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={retention.bySubscription}
                  xKey="plan"
                  yKey="rate"
                  color="#2196f3"
                  height={300}
                  xAxisLabel={t('saas.engagement.subscriptionPlan')}
                  yAxisLabel={t('saas.engagement.retentionRate')}
                  yDomain={[0, 100]}
                  valueFormatter={(value) => `${value.toFixed(1)}%`}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.retentionRateBySubscriptionType')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Churn Reasons */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.churnReasons')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={retention.churnReasons.map(item => ({
                    name: item.reason,
                    value: item.percentage
                  }))}
                  nameKey="name"
                  dataKey="value"
                  colors={['#f44336', '#ff9800', '#2196f3', '#4caf50', '#9c27b0']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.engagement.churnReasons'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block" textAlign="center">
                {t('saas.engagement.reasonsStudentsLeave')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the completion section
  const renderCompletion = () => {
    if (!engagementData || !engagementData.completion) return null;
    
    const { completion } = engagementData;
    
    return (
      <Grid container spacing={3}>
        {/* Overall Completion Rate Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.overallCompletionRate')}</Typography>
              <Box display="flex" justifyContent="center" alignItems="center" height="200px">
                <div style={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress
                    variant="determinate"
                    value={completion.overall}
                    size={160}
                    thickness={5}
                    sx={{ color: '#4caf50' }}
                  />
                  <Box
                    sx={{
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      position: 'absolute',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h4" component="div" color="text.primary">
                      {formatPercentage(completion.overall)}
                    </Typography>
                  </Box>
                </div>
              </Box>
              <Typography variant="caption" color="textSecondary" mt={2} display="block" textAlign="center">
                {t('saas.engagement.averageCourseCompletionRate')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Completion by Module */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.completionByModule')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={completion.byModule}
                  xKey="module"
                  yKey="completionRate"
                  color="#2196f3"
                  height={300}
                  xAxisLabel={t('saas.engagement.module')}
                  yAxisLabel={t('saas.engagement.completionRate')}
                  yDomain={[0, 100]}
                  valueFormatter={(value) => `${value.toFixed(1)}%`}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.moduleCompletionPattern')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Completion Timeline */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.completionTrend')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={completion.timeline}
                  xKey="date"
                  yKey="completionRate"
                  color="#4caf50"
                  height={300}
                  valueFormatter={(value) => `${value.toFixed(1)}%`}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.completionRateOverTime')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Dropout Points Table */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.dropoutPoints')}</Typography>
              <Box>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.contentPoint')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.dropoutRate')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {completion.dropoutPoints.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.point}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(item.dropoutRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Completion by Course */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.completionByCourse')}</Typography>
              <Box>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.course')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.completionRate')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.enrollments')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {completion.byCourse.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.course}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(item.completionRate)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatNumber(item.enrollmentCount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Completion by Category */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.completionByCategory')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart
                  data={completion.byCategory}
                  nameKey="name"
                  dataKey="value"
                  colors={['#e0f2f1', '#80cbc4', '#26a69a', '#00796b']}
                  options={getStandardChartOptions({
                    title: t('saas.engagement.completionByCategory'),
                    formatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the activity section
  const renderActivity = () => {
    if (!engagementData || !engagementData.activity) return null;
    
    const { activity } = engagementData;
    
    return (
      <Grid container spacing={3}>
        {/* Activity by Hour Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.activityByHour')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={activity.byHour}
                  xKey="hour"
                  yKey="activeUsers"
                  color="#ff9800"
                  height={300}
                  xAxisLabel={t('saas.engagement.hourOfDay')}
                  yAxisLabel={t('saas.engagement.activeUsers')}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.hourlyActivityPattern')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Activity by Weekday Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.activityByWeekday')}</Typography>
              <Box height={300}>
                <BarChart
                  data={activity.byWeekday}
                  xAxisDataKey="day"
                  series={[
                    { dataKey: 'activeUsers', name: t('saas.engagement.activeUsers'), color: '#2196f3' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.engagement.activityByWeekday'),
                    xAxisLabel: t('saas.engagement.dayOfWeek'),
                    yAxisLabel: t('saas.engagement.activeUsers')
                  })}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.engagement.weeklyActivityPattern')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Device Usage Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.deviceUsage')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={activity.deviceUsage.map(item => ({
                    name: item.device,
                    value: item.percentage
                  }))}
                  colors={['#2196f3', '#ff9800', '#4caf50']}
                  height={300}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block" textAlign="center">
                {t('saas.engagement.deviceDistribution')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Top Pages Table */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.topPages')}</Typography>
              <Box>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.page')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.views')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.engagement.avgTime')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {activity.topPages.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.page}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatNumber(item.views)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatTime(item.avgTimeSpent)}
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
  
  // Render the overview section
  const renderOverview = () => {
    if (!engagementData || !engagementData.overview) return null;
    
    const { overview, timeline } = engagementData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.engagement.activeStudents')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.activeStudents)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.activeStudentsChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.activeStudentsChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.activeStudentsChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.engagement.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.engagement.courseCompletionRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(overview.completionRate)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.completionRateChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.completionRateChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.completionRateChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.engagement.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.engagement.averageTimeSpent')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatTime(overview.avgTimeSpent)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.avgTimeSpentChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.avgTimeSpentChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.avgTimeSpentChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.engagement.perStudentPerDay')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.engagement.studentRetentionRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(overview.retentionRate)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.retentionRateChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.retentionRateChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.retentionRateChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.engagement.returningStudents')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Charts */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.dailyActiveStudents')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={timeline.dailyActiveUsers}
                  xKey="date"
                  yKey="value"
                  color="#4caf50"
                  height={300}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.engagement.courseCompletions')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={timeline.courseCompletions}
                  xKey="date"
                  yKey="value"
                  color="#2196f3"
                  height={300}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="studentEngagementInsights" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshEngagementData} componentName="studentEngagementInsights" />;
  }
  
  return (
    <div className="student-engagement-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.engagement.studentEngagementInsights')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="engagement insights tabs">
          <Tab label={t('saas.engagement.overview')} value="overview" />
          <Tab label={t('saas.engagement.activity')} value="activity" />
          <Tab label={t('saas.engagement.completion')} value="completion" />
          <Tab label={t('saas.engagement.retention')} value="retention" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'activity' && renderActivity()}
        {activeTab === 'completion' && renderCompletion()}
        {activeTab === 'retention' && renderRetention()}
      </Box>
    </div>
  );
};

export default StudentEngagementInsights;
