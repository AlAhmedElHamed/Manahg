import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, Typography, Box, Grid, Tabs, Tab, Button } from '@mui/material';
import { LineChart, BarChart, PieChart } from '../../../common/charts';
import courseReportService from '../../../../services/api/courseReportService';
import { useAuth } from '../../../../contexts/AuthContext';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage } from '../utils/uiUtils';
import { useDataFetching } from '../utils/apiUtils';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import MenuBookIcon from '@mui/icons-material/MenuBook';

// CourseReportsInsights component for the SaaS dashboard
const CourseReportsInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('content');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();

  // Use our shared data fetching hook with the course report service
  const fetchCourseReportDataFn = async () => {
    try {
      // Call the actual course report service
      const response = await courseReportService.getCourseReports({ 
        timeRange,
        courseId: user?.selectedCourseId,
        schoolId: user?.schoolId
      });
      
      // Process and return the data from the response
      return response.data;
    } catch (error) {
      console.error('Error fetching course report data:', error);
      // Fallback to mock data during development or if API fails
      return getMockCourseReportData();
    }
  };
  
  const { data: courseReportData, loading, error, refetch: refreshCourseReportData } = useDataFetching(
    fetchCourseReportDataFn,
    [timeRange],
    true
  );
  
  // Generate mock data for development and testing
  const getMockCourseReportData = () => {
    return {
      content: {
        mostEngagingModules: [
          { module: 'Introduction to JavaScript', engagementScore: 92.5, completionRate: 94.8 },
          { module: 'React Fundamentals', engagementScore: 88.7, completionRate: 86.3 },
          { module: 'Advanced CSS Techniques', engagementScore: 85.2, completionRate: 82.9 },
          { module: 'Database Design', engagementScore: 83.6, completionRate: 78.4 },
          { module: 'API Development', engagementScore: 81.9, completionRate: 76.2 }
        ],
        leastEngagingModules: [
          { module: 'Software Testing Principles', engagementScore: 62.3, completionRate: 58.7 },
          { module: 'DevOps Fundamentals', engagementScore: 65.8, completionRate: 61.2 },
          { module: 'Advanced Algorithms', engagementScore: 68.4, completionRate: 63.5 },
          { module: 'Security Best Practices', engagementScore: 70.1, completionRate: 65.8 },
          { module: 'System Architecture', engagementScore: 72.5, completionRate: 67.3 }
        ],
        contentQuality: {
          overall: 84.6,
          byCategory: [
            { category: 'Video Quality', score: 87.2 },
            { category: 'Written Materials', score: 83.5 },
            { category: 'Exercises', score: 85.9 },
            { category: 'Quizzes', score: 82.3 },
            { category: 'Projects', score: 84.1 }
          ]
        }
      },
      effectiveness: {
        learningOutcomes: {
          overall: 78.5,
          bySkillLevel: [
            { level: 'Beginner', score: 86.3 },
            { level: 'Intermediate', score: 79.5 },
            { level: 'Advanced', score: 69.8 }
          ]
        },
        skillAcquisition: [
          { skill: 'Programming Fundamentals', acquisitionRate: 88.2 },
          { skill: 'Problem Solving', acquisitionRate: 82.7 },
          { skill: 'Database Management', acquisitionRate: 76.5 },
          { skill: 'Web Development', acquisitionRate: 84.3 },
          { skill: 'System Design', acquisitionRate: 72.9 }
        ],
        assessmentResults: {
          averageScore: 76.8,
          passRate: 84.5,
          scoreDistribution: [
            { range: '90-100', percentage: 18.5 },
            { range: '80-89', percentage: 32.7 },
            { range: '70-79', percentage: 28.3 },
            { range: '60-69', percentage: 12.4 },
            { range: 'Below 60', percentage: 8.1 }
          ]
        }
      },
      feedback: {
        overallRating: 4.3,
        ratingDistribution: [
          { stars: 5, percentage: 42.5 },
          { stars: 4, percentage: 38.7 },
          { stars: 3, percentage: 12.3 },
          { stars: 2, percentage: 4.8 },
          { stars: 1, percentage: 1.7 }
        ],
        positiveComments: [
          { theme: 'Engaging Content', count: 284, percentage: 32.6 },
          { theme: 'Clear Explanations', count: 246, percentage: 28.2 },
          { theme: 'Practical Examples', count: 198, percentage: 22.7 },
          { theme: 'Helpful Exercises', count: 145, percentage: 16.5 }
        ],
        negativeComments: [
          { theme: 'Too Fast Paced', count: 87, percentage: 38.3 },
          { theme: 'Outdated Material', count: 65, percentage: 28.6 },
          { theme: 'Not Enough Practice', count: 48, percentage: 21.1 },
          { theme: 'Technical Issues', count: 27, percentage: 12.0 }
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
  
  // Render the content section
  const renderContent = () => {
    if (!courseReportData || !courseReportData.content) return null;
    
    const { content } = courseReportData;
    
    return (
      <Grid container spacing={3}>
        {/* Content Quality Overview */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <MenuBookIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.courseReports.contentQuality')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatPercentage(content.contentQuality.overall)}
              </Typography>
              <Typography variant="body2" align="center" color="textSecondary">
                {t('saas.courseReports.overallQualityScore')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Content Quality by Category */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.qualityByCategory')}</Typography>
              <Box height={300}>
                <BarChart
                  data={content.contentQuality.byCategory}
                  xAxisDataKey="category"
                  series={[
                    { dataKey: 'score', name: t('saas.courses.qualityScore'), color: '#4caf50' }
                  ]}
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courses.qualityByCategory'),
                    xAxisLabel: t('saas.courses.category'),
                    yAxisLabel: t('saas.courses.qualityScore'),
                    yDomain: [0, 100],
                    yAxisFormatter: (value) => `${formatPercentage(value)}`
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Most Engaging Modules */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.mostEngagingModules')}</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.module')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.engagementScore')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.completionRate')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.mostEngagingModules.map((module, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {module.module}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(module.engagementScore)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(module.completionRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Least Engaging Modules */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.leastEngagingModules')}</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.module')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.engagementScore')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.completionRate')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.leastEngagingModules.map((module, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {module.module}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(module.engagementScore)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(module.completionRate)}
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
  
  // Render the effectiveness section
  const renderEffectiveness = () => {
    if (!courseReportData || !courseReportData.effectiveness) return null;
    
    const { effectiveness } = courseReportData;
    
    return (
      <Grid container spacing={3}>
        {/* Learning Outcomes */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <MenuBookIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.courseReports.learningOutcomes')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {formatPercentage(effectiveness.learningOutcomes.overall)}
              </Typography>
              <Typography variant="body2" align="center" color="textSecondary">
                {t('saas.courseReports.overallOutcomeAchievement')}
              </Typography>
              <Box mt={3}>
                <Typography variant="subtitle2" mb={1}>
                  {t('saas.courseReports.bySkillLevel')}
                </Typography>
                {effectiveness.learningOutcomes.bySkillLevel.map((level, index) => (
                  <Box key={index} display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">{level.level}</Typography>
                    <Typography variant="body2">{formatPercentage(level.score)}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Skill Acquisition */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.skillAcquisition')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={effectiveness.skillAcquisition}
                  xKey="skill"
                  yKey="acquisitionRate"
                  color="#2196f3"
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courseReports.skillAcquisition'),
                    xAxisLabel: t('saas.courseReports.skill'),
                    yAxisLabel: t('saas.courseReports.acquisitionRate'),
                    yDomain: [0, 100],
                    yAxisFormatter: (value) => `${formatPercentage(value)}`
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Assessment Results */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.assessmentResults')}</Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center" p={2} border="1px solid rgba(0,0,0,0.12)" borderRadius={1}>
                    <Typography variant="h3" color="primary">
                      {effectiveness.assessmentResults.averageScore.toFixed(1)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {t('saas.courseReports.averageScore')}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center" p={2} border="1px solid rgba(0,0,0,0.12)" borderRadius={1}>
                    <Typography variant="h3" color="primary">
                      {formatPercentage(effectiveness.assessmentResults.passRate)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {t('saas.courseReports.passRate')}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center" p={2} border="1px solid rgba(0,0,0,0.12)" borderRadius={1}>
                    <Typography variant="h3" color="primary">
                      {formatPercentage(effectiveness.assessmentResults.scoreDistribution[0].percentage + 
                                       effectiveness.assessmentResults.scoreDistribution[1].percentage)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {t('saas.courseReports.scoreAbove80')}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
              <Box mt={3} height={250}>
                <BarChart 
                  data={effectiveness.assessmentResults.scoreDistribution}
                  xKey="range"
                  yKey="percentage"
                  color="#ff9800"
                  height={250}
                  options={getStandardChartOptions({
                    title: t('saas.courseReports.scoreDistribution'),
                    xAxisLabel: t('saas.courseReports.scoreRange'),
                    yAxisLabel: t('saas.courseReports.percentage'),
                    yAxisFormatter: (value) => `${formatPercentage(value)}`
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };
  
  // Render the feedback section
  const renderFeedback = () => {
    if (!courseReportData || !courseReportData.feedback) return null;
    
    const { feedback } = courseReportData;
    
    return (
      <Grid container spacing={3}>
        {/* Overall Rating */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <MenuBookIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
                <Typography variant="h6">{t('saas.courseReports.overallRating')}</Typography>
              </Box>
              <Typography variant="h3" align="center" my={3}>
                {feedback.overallRating.toFixed(1)}
              </Typography>
              <Typography variant="body2" align="center" color="textSecondary">
                {t('saas.courseReports.outOf5Stars')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Rating Distribution */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.ratingDistribution')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={feedback.ratingDistribution.map(item => ({
                    stars: `${item.stars} ${t('saas.courseReports.stars')}`,
                    percentage: item.percentage
                  }))}
                  xKey="stars"
                  yKey="percentage"
                  color="#ff9800"
                  height={300}
                  options={getStandardChartOptions({
                    title: t('saas.courseReports.ratingDistribution'),
                    xAxisLabel: t('saas.courseReports.rating'),
                    yAxisLabel: t('saas.courseReports.percentage'),
                    yDomain: [0, 100],
                    valueFormatter: (value) => `${formatPercentage(value)}%`
                  })}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Positive Comments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.positiveComments')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={feedback.positiveComments.map(item => ({
                    name: item.theme,
                    value: item.percentage
                  }))}
                  colors={['#4caf50', '#8bc34a', '#cddc39', '#ffeb3b']}
                  height={300}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.theme')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.count')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {feedback.positiveComments.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.theme}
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
        
        {/* Negative Comments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.courseReports.negativeComments')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={feedback.negativeComments.map(item => ({
                    name: item.theme,
                    value: item.percentage
                  }))}
                  colors={['#f44336', '#ff5722', '#ff9800', '#ffc107']}
                  height={300}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.theme')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.count')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.courseReports.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {feedback.negativeComments.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.theme}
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
  
  // Main render
  if (loading) {
    return <DashboardLoadingState componentName="courseReportsInsights" height={500} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} retryFn={refreshCourseReportData} componentName="courseReportsInsights" />;
  }

  return (
    <div className="course-reports-insights-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.courseReports.courseReports')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="course reports tabs">
          <Tab label={t('saas.courseReports.content')} value="content" />
          <Tab label={t('saas.courseReports.effectiveness')} value="effectiveness" />
          <Tab label={t('saas.courseReports.feedback')} value="feedback" />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'content' && renderContent()}
        {activeTab === 'effectiveness' && renderEffectiveness()}
        {activeTab === 'feedback' && renderFeedback()}
      </Box>
    </div>
  );
};

export default CourseReportsInsights;
