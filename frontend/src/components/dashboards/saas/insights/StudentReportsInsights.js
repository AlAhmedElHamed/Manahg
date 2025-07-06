import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, Typography, Box, Grid, Tabs, Tab, Button, CircularProgress } from '@mui/material';
import { LineChart, BarChart, PieChart } from '../../../common/charts';
import analyticsService from '../../../../services/analyticsService';
import { useAuth } from '../../../../contexts/AuthContext';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import PersonIcon from '@mui/icons-material/Person';

// StudentReportsInsights component for the SaaS dashboard
const StudentReportsInsights = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('performance');
  
  const { t } = useTranslation('courses');
  const { user } = useAuth();
  const [error, setError] = useState(null);

  // Fetch student data with useCallback
  const fetchStudentData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
        
      // In a real implementation, this would call the actual analytics service
      // const response = await analyticsService.getStudentReports(timeRange);
      // setStudentData(response.data);
      
      // Mock data for development purposes
      const mockData = getMockStudentData();
      setStudentData(mockData);
      
    } catch (error) {
      console.error('Error fetching student data:', error);
      setError(error.message || 'Failed to fetch student reports');
    } finally {
      setLoading(false);
    }
  }, [timeRange]);
  
  // Generate mock data for development and testing
  const getMockStudentData = () => {
    return {
      performance: {
        averageGrade: 82.5,
        averageGradeChange: 2.3,
        passRate: 88.7,
        passRateChange: 1.5,
        completionRate: 76.4,
        completionRateChange: 3.2,
        studentsAtRisk: 42,
        studentsAtRiskChange: -8.5
      },
      progressTimeline: Array(30).fill().map((_, i) => ({
        date: new Date(Date.now() - (30-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        averageProgress: 60 + Math.floor(Math.random() * 20)
      })),
      gradeDistribution: [
        { grade: 'A', count: 320, percentage: 28.6 },
        { grade: 'B', count: 425, percentage: 37.9 },
        { grade: 'C', count: 215, percentage: 19.2 },
        { grade: 'D', count: 95, percentage: 8.5 },
        { grade: 'F', count: 65, percentage: 5.8 }
      ],
      topPerformers: [
        { name: 'Sarah Johnson', grade: 98.2, completionRate: 100, coursesCompleted: 5 },
        { name: 'Michael Chen', grade: 97.5, completionRate: 100, coursesCompleted: 4 },
        { name: 'Emma Williams', grade: 96.8, completionRate: 95, coursesCompleted: 6 },
        { name: 'James Smith', grade: 95.4, completionRate: 100, coursesCompleted: 3 },
        { name: 'Olivia Brown', grade: 94.7, completionRate: 90, coursesCompleted: 5 }
      ],
      atRiskStudents: [
        { name: 'Robert Davis', grade: 58.3, lastActivity: '7 days ago', completionRate: 32 },
        { name: 'Jessica Miller', grade: 62.1, lastActivity: '5 days ago', completionRate: 45 },
        { name: 'David Wilson', grade: 60.8, lastActivity: '10 days ago', completionRate: 28 },
        { name: 'Amanda Taylor', grade: 63.5, lastActivity: '6 days ago', completionRate: 40 },
        { name: 'Thomas Moore', grade: 59.2, lastActivity: '12 days ago', completionRate: 25 }
      ],
      demographics: {
        ageGroups: [
          { group: '18-24', percentage: 42.5 },
          { group: '25-34', percentage: 28.3 },
          { group: '35-44', percentage: 15.7 },
          { group: '45-54', percentage: 8.2 },
          { group: '55+', percentage: 5.3 }
        ],
        education: [
          { level: 'High School', percentage: 18.5 },
          { level: 'Some College', percentage: 24.3 },
          { level: 'Bachelor\'s', percentage: 38.7 },
          { level: 'Master\'s', percentage: 14.2 },
          { level: 'PhD', percentage: 4.3 }
        ]
      }
    };
  };
  
  // Use the memoized fetchStudentData function in useEffect
  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);
  
  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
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
  
  // Render the performance section
  const renderPerformance = () => {
    if (!studentData || !studentData.performance) return null;
    
    const { performance, progressTimeline } = studentData;
    
    return (
      <Grid container spacing={3}>
        {/* Performance Metrics Cards */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.students.averageGrade')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{performance.averageGrade.toFixed(1)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: performance.averageGradeChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {performance.averageGradeChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(performance.averageGradeChange).toFixed(1)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.students.outOf100')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.students.passRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(performance.passRate)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: performance.passRateChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {performance.passRateChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(performance.passRateChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.students.studentsPassingCourses')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.students.completionRate')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{formatPercentage(performance.completionRate)}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: performance.completionRateChange > 0 ? 'success.main' : 'error.main'
                }}>
                  {performance.completionRateChange > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(performance.completionRateChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.students.averageCourseCompletion')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.students.studentsAtRisk')}
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
                <Typography variant="h4">{performance.studentsAtRisk}</Typography>
                <Box display="flex" alignItems="center" sx={{
                  color: performance.studentsAtRiskChange < 0 ? 'success.main' : 'error.main'
                }}>
                  {performance.studentsAtRiskChange < 0 ? <TrendingDownIcon /> : <TrendingUpIcon />}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {Math.abs(performance.studentsAtRiskChange)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary">
                {t('saas.students.needingIntervention')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Progress Timeline Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.students.progressOverTime')}</Typography>
              <Box height={300}>
                <LineChart 
                  data={progressTimeline}
                  xKey="date"
                  yKey="averageProgress"
                  color="#4caf50"
                  height={300}
                  valueFormatter={(value) => `${value.toFixed(1)}%`}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Grade Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.students.gradeDistribution')}</Typography>
              <Box height={300}>
                <BarChart 
                  data={studentData.gradeDistribution}
                  xKey="grade"
                  yKey="percentage"
                  color="#2196f3"
                  height={300}
                  xAxisLabel={t('saas.students.grade')}
                  yAxisLabel={t('saas.students.percentage')}
                  valueFormatter={(value) => `${value.toFixed(1)}%`}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* At Risk Students */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.students.atRiskStudents')}</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.studentName')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.grade')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.lastActivity')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.completion')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.atRiskStudents.map((student, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {student.name}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {student.grade.toFixed(1)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {student.lastActivity}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(student.completionRate)}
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
  
  // Render the demographics section
  const renderDemographics = () => {
    if (!studentData || !studentData.demographics) return null;
    
    const { demographics } = studentData;
    
    return (
      <Grid container spacing={3}>
        {/* Age Groups */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.students.ageDistribution')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={demographics.ageGroups.map(item => ({
                    name: item.group,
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
                        {t('saas.students.ageGroup')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {demographics.ageGroups.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.group}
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
        
        {/* Education Level */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.students.educationDistribution')}</Typography>
              <Box height={300} display="flex" justifyContent="center">
                <PieChart 
                  data={demographics.education.map(item => ({
                    name: item.level,
                    value: item.percentage
                  }))}
                  colors={['#673ab7', '#03a9f4', '#4caf50', '#ff5722', '#795548']}
                  height={300}
                />
              </Box>
              <Box mt={2}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.educationLevel')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {demographics.education.map((item, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {item.level}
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
        
        {/* Top Performers */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>{t('saas.students.topPerformers')}</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.studentName')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.averageGrade')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.completionRate')}
                      </th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                        {t('saas.students.coursesCompleted')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.topPerformers.map((student, index) => (
                      <tr key={index}>
                        <td style={{ padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {student.name}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {student.grade.toFixed(1)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {formatPercentage(student.completionRate)}
                        </td>
                        <td style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                          {student.coursesCompleted}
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
  return (
    <div className="student-reports-insights-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.students.studentReports')}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="student reports tabs">
          <Tab label={t('saas.students.performance')} value="performance" />
          <Tab label={t('saas.students.demographics')} value="demographics" />
        </Tabs>
      </Box>
      
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress />
        </Box>
      ) : error ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <Typography color="error">{error}</Typography>
        </Box>
      ) : (
        <Box mt={3}>
          {activeTab === 'performance' && renderPerformance()}
          {activeTab === 'demographics' && renderDemographics()}
        </Box>
      )}
    </div>
  );
};

export default StudentReportsInsights;
