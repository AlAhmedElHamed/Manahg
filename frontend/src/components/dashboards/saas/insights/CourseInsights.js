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
import SchoolIcon from '@mui/icons-material/School';

// CourseInsights component for the SaaS dashboard
const CourseInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();

  // Use our shared data fetching hook with the analytics service
  const fetchCourseDataFn = async () => {
    // Call the actual analytics service
    return analyticsService.getCourseAnalytics({ timeRange });
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockCourseData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: courseData, loading, error, refetch: refreshCourseData } = useDataFetching(
    fetchCourseDataFn,
    [timeRange],
    true
  );
  
  // Generate mock data for development and testing
  const getMockCourseData = () => {
    return {
      overview: {
        totalCourses: 48,
        totalCoursesChange: 6.7,
        activeCourses: 42,
        activeCoursesChange: 8.2,
        averageRating: 4.7,
        averageRatingChange: 0.2,
        totalEnrollments: 12850,
        totalEnrollmentsChange: 12.3
      },
      performance: {
        completionRate: 68.5,
        completionRateChange: 3.2,
        averageCompletionTime: 18, // in days
        averageCompletionTimeChange: -2.1,
        studentSatisfaction: 92.3,
        studentSatisfactionChange: 1.8
      },
      enrollmentTimeline: Array(30).fill().map((_, i) => ({
        date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        enrollments: 380 + Math.floor(Math.random() * 120)
      })),
      topCourses: [
        { name: 'Web Development Fundamentals', enrollments: 2450, rating: 4.8, completionRate: 76.5 },
        { name: 'Data Science Basics', enrollments: 1980, rating: 4.7, completionRate: 68.2 },
        { name: 'UX Design Principles', enrollments: 1750, rating: 4.9, completionRate: 81.3 },
        { name: 'Advanced JavaScript', enrollments: 1620, rating: 4.6, completionRate: 59.8 },
        { name: 'Mobile App Development', enrollments: 1480, rating: 4.5, completionRate: 62.7 }
      ],
      categoryDistribution: [
        { category: 'Development', courses: 18, percentage: 37.5 },
        { category: 'Design', courses: 12, percentage: 25.0 },
        { category: 'Business', courses: 8, percentage: 16.7 },
        { category: 'Marketing', courses: 6, percentage: 12.5 },
        { category: 'Other', courses: 4, percentage: 8.3 }
      ],
      feedback: {
        positive: [
          { aspect: 'Content Quality', percentage: 94.2 },
          { aspect: 'Instructor Expertise', percentage: 92.8 },
          { aspect: 'Course Structure', percentage: 88.5 },
          { aspect: 'Learning Materials', percentage: 86.3 },
          { aspect: 'Platform Experience', percentage: 90.1 }
        ],
        negative: [
          { aspect: 'Technical Issues', percentage: 8.5 },
          { aspect: 'Content Outdated', percentage: 6.2 },
          { aspect: 'Pace Too Fast', percentage: 12.4 },
          { aspect: 'Lack of Practice', percentage: 9.8 },
          { aspect: 'Limited Interaction', percentage: 7.3 }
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
  
  // Format days for display
  const formatDays = (days) => {
    return `${days} ${days === 1 ? t('saas.courses.day') : t('saas.courses.days')}`;
  };
  
  // Render the overview section
  const renderOverview = () => {
    if (!courseData || !courseData.overview) return null;
    
    const { overview, enrollmentTimeline } = courseData;
    
    return (
      <Grid container spacing={3}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.courses.totalCourses')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.totalCourses)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.totalCoursesChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.totalCoursesChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.totalCoursesChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.courses.comparedToPreviousPeriod')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.courses.activeCourses')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.activeCourses)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.activeCoursesChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.activeCoursesChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.activeCoursesChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.courses.currentlyActive')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.courses.averageRating')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{overview.averageRating.toFixed(1)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.averageRatingChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.averageRatingChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.averageRatingChange).toFixed(1)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.courses.outOf5')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.courses.totalEnrollments')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatNumber(overview.totalEnrollments)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: overview.totalEnrollmentsChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {overview.totalEnrollmentsChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(overview.totalEnrollmentsChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.courses.allTimeEnrollments')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Enrollment Timeline Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courses.enrollmentTrends')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={enrollmentTimeline}
                  xKey="date"
                  yKey="enrollments"
                  color="#4caf50"
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courses.enrollmentTrend'),
                    xAxisLabel: t('saas.courses.date'),
                    yAxisLabel: t('saas.courses.enrollments'),
                    yAxisFormatter: (value) => formatNumber(value)
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Category Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courses.categoryDistribution')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={courseData.categoryDistribution.map(item => ({
                    name: item.category,
                    value: item.percentage
                  }))}
                  colors={['#4caf50', '#2196f3', '#ff9800', '#9c27b0', '#f44336']}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courses.coursesByCategory'),
                    formatter: (value) => formatNumber(value)
                  })}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.category')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.courses')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {courseData.categoryDistribution.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.category}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.courses}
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
        
        {/* Top Courses */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courses.topCourses')}</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.courseName')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.enrollments')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.rating')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courses.completion')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {courseData.topCourses.map((course, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {course.name}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatNumber(course.enrollments)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {course.rating.toFixed(1)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(course.completionRate)}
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
  
  // Render the performance section
  const renderPerformance = () => {
    if (!courseData || !courseData.performance) return null;
    
    const { performance } = courseData;
    
    return (
      <Grid container spacing={3}>
        {/* Performance Metrics Cards */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <SchoolIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.courses.completionRate')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatPercentage(performance.completionRate)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                {performance.completionRateChange > 0 ? (
                  <TrendingUpIcon color="success" />
                ) : (
                  <TrendingDownIcon color="error" />
                )}
                <Typography 
                  variant="body2" 
                  color={performance.completionRateChange > 0 ? 'success.main' : 'error.main'} 
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(performance.completionRateChange)}% {t('saas.courses.fromPrevious')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <SchoolIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.courses.averageCompletionTime')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatDays(performance.averageCompletionTime)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                {performance.averageCompletionTimeChange < 0 ? (
                  <TrendingDownIcon color="success" />
                ) : (
                  <TrendingUpIcon color="error" />
                )}
                <Typography 
                  variant="body2" 
                  color={performance.averageCompletionTimeChange < 0 ? 'success.main' : 'error.main'} 
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(performance.averageCompletionTimeChange)} {t('saas.courses.daysChange')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <SchoolIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.courses.studentSatisfaction')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatPercentage(performance.studentSatisfaction)}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center">
                {performance.studentSatisfactionChange > 0 ? (
                  <TrendingUpIcon color="success" />
                ) : (
                  <TrendingDownIcon color="error" />
                )}
                <Typography 
                  variant="body2" 
                  color={performance.studentSatisfactionChange > 0 ? 'success.main' : 'error.main'} 
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(performance.studentSatisfactionChange)}% {t('saas.courses.fromPrevious')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Positive Feedback */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courses.positiveFeedback')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={courseData.feedback.positive}
                  xKey="aspect"
                  yKey="percentage"
                  color="#4caf50"
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courses.positiveAspects'),
                    xAxisLabel: t('saas.courses.aspect'),
                    yAxisLabel: t('saas.courses.satisfaction'),
                    yDomain: [0, 100],
                    valueFormatter: (value) => `${value.toFixed(1)}%`
                  })}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.courses.positiveAspects')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Negative Feedback */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courses.negativeFeedback')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={courseData.feedback.negative}
                  xKey="aspect"
                  yKey="percentage"
                  color="#f44336"
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courses.improvementAreas'),
                    xAxisLabel: t('saas.courses.aspect'),
                    yAxisLabel: t('saas.courses.percentage'),
                    yDomain: [0, 20],
                    valueFormatter: (value) => `${value.toFixed(1)}%`
                  })}
                />
              </Box>
              <Typography variant="caption" color="textSecondary" mt={1} display="block">
                {t('saas.courses.improvementAreas')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Performance Notes */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courses.performanceNotes')}</Typography>
              <Typography variant="body2" paragraph>
                {t('saas.courses.performanceDescription1')}
              </Typography>
              <Typography variant="body2" paragraph>
                {t('saas.courses.performanceDescription2')}
              </Typography>
              <Typography variant="body2">
                {t('saas.courses.performanceDescription3')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="courseInsights" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshCourseData} componentName="courseInsights" />;
  }
  
  return (
    <div className="course-insights-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.courses.courseInsights')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="course insights tabs">
          <Tab label={t('saas.courses.overview')} value="overview" />
          <Tab label={t('saas.courses.performance')} value="performance" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'performance' && renderPerformance()}
      </Box>
    </div>
  );
};

export default CourseInsights;
