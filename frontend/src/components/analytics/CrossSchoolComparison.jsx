import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  CircularProgress,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
// Define chart colors for visualization
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d', '#ffc658', '#8dd1e1', '#a4de6c', '#d0ed57'];

const CrossSchoolComparison = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState([]);
  const [selectedSchools, setSelectedSchools] = useState([]);
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)); // 30 days ago
  const [endDate, setEndDate] = useState(new Date());
  const [comparisonType, setComparisonType] = useState('overview');
  const [comparisonData, setComparisonData] = useState(null);
  const [error, setError] = useState(null);

  // Fetch available schools
  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await axios.get('/api/schools', {
          headers: {
            Authorization: `Bearer ${currentUser.token}`
          }
        });
        setSchools(response.data.schools || []);
      } catch (err) {
        console.error('Error fetching schools:', err);
        setError('Failed to fetch schools. Please try again later.');
      }
    };

    fetchSchools();
  }, [currentUser]);

  // Handle school selection
  const handleSchoolChange = (event) => {
    setSelectedSchools(event.target.value);
  };

  // Fetch comparison data
  const fetchComparisonData = async () => {
    if (selectedSchools.length === 0) {
      setError('Please select at least one school to compare');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      let endpoint;
      switch (comparisonType) {
        case 'overview':
          endpoint = '/api/analytics/cross-school/comparative-overview';
          break;
        case 'engagement':
          endpoint = '/api/analytics/cross-school/engagement-comparison';
          break;
        case 'course-performance':
          endpoint = '/api/analytics/cross-school/course-performance';
          break;
        case 'growth-trends':
          endpoint = '/api/analytics/cross-school/growth-trends';
          break;
        default:
          endpoint = '/api/analytics/cross-school/comparative-overview';
      }

      const response = await axios.post(
        endpoint,
        {
          schoolIds: selectedSchools,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          interval: comparisonType === 'growth-trends' ? 'weekly' : undefined
        },
        {
          headers: {
            Authorization: `Bearer ${currentUser.token}`
          }
        }
      );

      setComparisonData(response.data);
    } catch (err) {
      console.error(`Error fetching ${comparisonType} comparison:`, err);
      setError(`Failed to fetch comparison data. ${err.response?.data?.message || 'Please try again later.'}`);
    } finally {
      setLoading(false);
    }
  };

  // Render overview comparison
  const renderOverviewComparison = () => {
    if (!comparisonData || !comparisonData.schoolMetrics) return null;

    const { schoolMetrics, benchmarks } = comparisonData;
    
    // Prepare data for charts
    const studentData = schoolMetrics.map((school, index) => ({
      name: school.schoolName,
      students: parseInt(school.metrics.totalStudents),
      activeStudents: parseInt(school.metrics.activeStudents),
      color: COLORS[index % COLORS.length]
    }));

    const retentionData = schoolMetrics.map((school, index) => ({
      name: school.schoolName,
      retentionRate: parseFloat(school.metrics.retentionRate),
      color: COLORS[index % COLORS.length]
    }));

    const completionData = schoolMetrics.map((school, index) => ({
      name: school.schoolName,
      completionRate: parseFloat(school.metrics.avgCourseCompletionRate),
      color: COLORS[index % COLORS.length]
    }));

    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            School Comparison Overview
          </Typography>
          <Typography variant="body2" color="textSecondary" paragraph>
            Benchmark averages across all selected schools:
            <Chip 
              label={`Students: ${benchmarks.avgStudentsPerSchool}`} 
              size="small" 
              sx={{ ml: 1, mr: 1 }} 
            />
            <Chip 
              label={`Retention: ${benchmarks.avgRetentionRate}%`} 
              size="small" 
              sx={{ ml: 1, mr: 1 }} 
            />
            <Chip 
              label={`Completion: ${benchmarks.avgCourseCompletionRate}%`} 
              size="small" 
              sx={{ ml: 1, mr: 1 }} 
            />
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Student Enrollment & Activity" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={studentData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="students" name="Total Students" fill="#8884d8" />
                    <Bar dataKey="activeStudents" name="Active Students" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Retention Rate Comparison" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={retentionData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="retentionRate" 
                      name="Retention Rate (%)" 
                      fill="#FFBB28" 
                    />
                    <Bar 
                      dataKey={benchmarks.avgRetentionRate} 
                      name="Benchmark" 
                      fill="#FF8042" 
                      stackId="benchmark" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="Course Completion Rate Comparison" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={completionData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="completionRate" 
                      name="Course Completion Rate (%)" 
                      fill="#0088FE" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>School</TableCell>
                  <TableCell align="right">Total Students</TableCell>
                  <TableCell align="right">Total Teachers</TableCell>
                  <TableCell align="right">Total Courses</TableCell>
                  <TableCell align="right">Active Students</TableCell>
                  <TableCell align="right">Retention Rate</TableCell>
                  <TableCell align="right">Avg. Completion Rate</TableCell>
                  <TableCell align="right">Avg. Assessment Score</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {schoolMetrics.map((school) => (
                  <TableRow key={school.schoolId}>
                    <TableCell component="th" scope="row">
                      {school.schoolName}
                    </TableCell>
                    <TableCell align="right">{school.metrics.totalStudents}</TableCell>
                    <TableCell align="right">{school.metrics.totalTeachers}</TableCell>
                    <TableCell align="right">{school.metrics.totalCourses}</TableCell>
                    <TableCell align="right">{school.metrics.activeStudents}</TableCell>
                    <TableCell align="right">{school.metrics.retentionRate}%</TableCell>
                    <TableCell align="right">{school.metrics.avgCourseCompletionRate}%</TableCell>
                    <TableCell align="right">{school.metrics.avgAssessmentScore}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Grid>
    );
  };

  // Render engagement comparison
  const renderEngagementComparison = () => {
    if (!comparisonData || !comparisonData.dailyActiveUsersBySchool) return null;

    const { dailyActiveUsersBySchool, sessionDurationBySchool, deviceUsageBySchool } = comparisonData;
    
    // Prepare data for daily active users chart
    // We need to transform the data to have dates as x-axis and schools as series
    const dateMap = new Map();
    
    // Collect all dates from all schools
    dailyActiveUsersBySchool.forEach(school => {
      school.dailyActiveUsers.forEach(day => {
        if (!dateMap.has(day.date)) {
          dateMap.set(day.date, { date: day.date });
        }
        dateMap.get(day.date)[school.schoolName] = day.activeUsers;
      });
    });
    
    // Convert map to array
    const dailyActiveUsersData = Array.from(dateMap.values()).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    // Prepare data for device usage chart
    const deviceData = [];
    deviceUsageBySchool.forEach(school => {
      school.deviceUsage.forEach(device => {
        deviceData.push({
          name: `${school.schoolName} - ${device.deviceType}`,
          value: device.count
        });
      });
    });

    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            School Engagement Comparison
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="Daily Active Users Comparison" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={dailyActiveUsersData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {dailyActiveUsersBySchool.map((school, index) => (
                      <Line
                        key={school.schoolId}
                        type="monotone"
                        dataKey={school.schoolName}
                        stroke={COLORS[index % COLORS.length]}
                        activeDot={{ r: 8 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Device Usage Breakdown" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deviceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Session Duration Comparison" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sessionDurationBySchool.map(school => ({
                      name: school.schoolName,
                      duration: school.avgSessionDuration.reduce((sum, item) => 
                        sum + parseFloat(item.durationMinutes), 0) / 
                        (school.avgSessionDuration.length || 1)
                    }))}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="duration" 
                      name="Avg. Session Duration (min)" 
                      fill="#82ca9d" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render course performance comparison
  const renderCoursePerformanceComparison = () => {
    if (!comparisonData || !comparisonData.courseCompletionBySchool) return null;

    const { courseCompletionBySchool, assessmentPerformanceBySchool, benchmarks } = comparisonData;
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Course Performance Comparison
          </Typography>
          <Typography variant="body2" color="textSecondary" paragraph>
            Benchmark averages across all selected schools:
            <Chip 
              label={`Completion Rate: ${benchmarks.courses.avgCompletionRate}%`} 
              size="small" 
              sx={{ ml: 1, mr: 1 }} 
            />
            <Chip 
              label={`Assessment Score: ${benchmarks.assessments.avgScore}`} 
              size="small" 
              sx={{ ml: 1, mr: 1 }} 
            />
          </Typography>
        </Grid>

        {courseCompletionBySchool.map((school, index) => (
          <Grid item xs={12} md={6} key={school.schoolId}>
            <Card>
              <CardHeader title={`${school.schoolName} - Top Courses by Completion Rate`} />
              <Divider />
              <CardContent>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={school.courseCompletionRates.map(course => ({
                        name: course.courseName.length > 20 
                          ? course.courseName.substring(0, 20) + '...' 
                          : course.courseName,
                        completionRate: parseFloat(course.avgCompletionRate)
                      }))}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 100]} />
                      <YAxis type="category" dataKey="name" width={150} />
                      <Tooltip />
                      <Legend />
                      <Bar 
                        dataKey="completionRate" 
                        name="Completion Rate (%)" 
                        fill={COLORS[index % COLORS.length]} 
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {assessmentPerformanceBySchool.map((school, index) => (
          <Grid item xs={12} md={6} key={school.schoolId}>
            <Card>
              <CardHeader title={`${school.schoolName} - Top Courses by Assessment Score`} />
              <Divider />
              <CardContent>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={school.assessmentPerformance.map(course => ({
                        name: course.courseName.length > 20 
                          ? course.courseName.substring(0, 20) + '...' 
                          : course.courseName,
                        score: parseFloat(course.avgScore),
                        submissions: course.submissions
                      }))}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 100]} />
                      <YAxis type="category" dataKey="name" width={150} />
                      <Tooltip />
                      <Legend />
                      <Bar 
                        dataKey="score" 
                        name="Avg. Score" 
                        fill={COLORS[(index + 5) % COLORS.length]} 
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  // Render growth trends comparison
  const renderGrowthTrendsComparison = () => {
    if (!comparisonData || !comparisonData.studentGrowthBySchool) return null;

    const { studentGrowthBySchool, courseGrowthBySchool, growthRates, interval } = comparisonData;
    
    // Prepare data for growth rates chart
    const growthRatesData = growthRates.map(school => ({
      name: school.schoolName,
      studentGrowth: parseFloat(school.studentGrowthRate),
      courseGrowth: parseFloat(school.courseGrowthRate)
    }));

    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Growth Trends Comparison ({interval})
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="Growth Rates Comparison" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={growthRatesData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="studentGrowth" 
                      name="Student Growth Rate (%)" 
                      fill="#8884d8" 
                    />
                    <Bar 
                      dataKey="courseGrowth" 
                      name="Course Growth Rate (%)" 
                      fill="#82ca9d" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="Student Growth Trends" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="period" 
                      type="category" 
                      allowDuplicatedCategory={false} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {studentGrowthBySchool.map((school, index) => (
                      <Line
                        key={school.schoolId}
                        data={school.studentGrowth}
                        type="monotone"
                        dataKey="count"
                        name={school.schoolName}
                        stroke={COLORS[index % COLORS.length]}
                        activeDot={{ r: 8 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardHeader title="Course Growth Trends" />
            <Divider />
            <CardContent>
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="period" 
                      type="category" 
                      allowDuplicatedCategory={false} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {courseGrowthBySchool.map((school, index) => (
                      <Line
                        key={school.schoolId}
                        data={school.courseGrowth}
                        type="monotone"
                        dataKey="count"
                        name={school.schoolName}
                        stroke={COLORS[index % COLORS.length]}
                        activeDot={{ r: 8 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render the appropriate comparison view
  const renderComparisonView = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return (
        <Box sx={{ p: 2 }}>
          <Typography color="error">{error}</Typography>
        </Box>
      );
    }

    if (!comparisonData) {
      return (
        <Box sx={{ p: 2 }}>
          <Typography>
            Select schools and date range, then click "Generate Comparison" to view data.
          </Typography>
        </Box>
      );
    }

    switch (comparisonType) {
      case 'overview':
        return renderOverviewComparison();
      case 'engagement':
        return renderEngagementComparison();
      case 'course-performance':
        return renderCoursePerformanceComparison();
      case 'growth-trends':
        return renderGrowthTrendsComparison();
      default:
        return renderOverviewComparison();
    }
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Card>
        <CardHeader title="Cross-School Analytics Comparison" />
        <Divider />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Select Schools</InputLabel>
                <Select
                  multiple
                  value={selectedSchools}
                  onChange={handleSchoolChange}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const school = schools.find(s => s._id === value);
                        return (
                          <Chip 
                            key={value} 
                            label={school ? school.name : value} 
                            size="small" 
                          />
                        );
                      })}
                    </Box>
                  )}
                >
                  {schools.map((school) => (
                    <MenuItem key={school._id} value={school._id}>
                      {school.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Comparison Type</InputLabel>
                <Select
                  value={comparisonType}
                  onChange={(e) => setComparisonType(e.target.value)}
                >
                  <MenuItem value="overview">Overview</MenuItem>
                  <MenuItem value="engagement">Engagement</MenuItem>
                  <MenuItem value="course-performance">Course Performance</MenuItem>
                  <MenuItem value="growth-trends">Growth Trends</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            
            <Grid item xs={12} md={1}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={fetchComparisonData}
                disabled={loading || selectedSchools.length === 0}
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Compare'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ mt: 3 }}>
        {renderComparisonView()}
      </Box>
    </Box>
  );
};

export default CrossSchoolComparison;
