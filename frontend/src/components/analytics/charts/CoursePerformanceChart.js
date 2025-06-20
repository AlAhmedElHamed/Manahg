import React, {useState, useCallback} from 'react';
import { 
  BarChart, 
  Bar, 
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
import { useTranslation } from 'react-i18next';
import useFormatting from '../../../localization/useFormatting';
 


const CoursePerformanceChart = ({ data }) => {
  const { t } = useTranslation('courses');
  const { formatCurrency, formatNumber } = useFormatting();
  const [sortBy, setSortBy] = useState('revenue');
  const [chartType, setChartType] = useState('bar');
  
  if (!data || data.length === 0) {
    return <div>{t('analytics.noCourseData')}</div>;
  }
  
  // Sort and process the real data based on the selected sort criteria
  const sortedCourses = [...data].sort((a, b) => {
    if (sortBy === 'revenue') {
      return b.revenue - a.revenue;
    } else if (sortBy === 'enrollments') {
      return b.enrollments - a.enrollments;
    } else if (sortBy === 'completionRate') {
      return b.completionRate - a.completionRate;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    }
    return 0;
  }).slice(0, 10); // Limit to top 10 courses
  
  // Define chart colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  
  // Format data for pie chart
  const pieData = sortedCourses.map(course => ({
    name: course.name,
    value: course[sortBy]
  }));
  
  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const course = sortBy === 'revenue' 
        ? data.find(c => c.name === (label || payload[0].name))
        : data.find(c => c.name === (label || payload[0].name));
      
      return (
        <div className="custom-tooltip" style={{ 
          backgroundColor: '#fff', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
        }}>
          <p className="label" style={{ margin: '0 0 5px', fontWeight: 'bold' }}>{course.name}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.category')}: ${course.category}`}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.enrollments')}: ${formatNumber(course.enrollments, 0)}`}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.completionRate')}: ${course.completionRate.toFixed(2)}%`}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.revenue')}: ${formatCurrency(course.revenue)}`}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.rating')}: ${course.averageRating} (${course.reviewCount})`}</p>
        </div>
      );
    }
    return null;
  };
  
  // Custom label for pie chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };
  
  return (
    <div className="course-performance-chart">
      <div className="chart-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3 style={{ margin: '0' }}>{t('analytics.topPerformingCourses')}</h3>
        <div className="chart-controls" style={{ display: 'flex', gap: '10px' }}>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '5px 10px' }}
          >
            <option value="revenue">{t('analytics.revenue')}</option>
            <option value="enrollments">{t('analytics.enrollments')}</option>
            <option value="completionRate">{t('analytics.completionRate')}</option>
            <option value="averageRating">{t('analytics.rating')}</option>
          </select>
          <select 
            value={chartType} 
            onChange={(e) => setChartType(e.target.value)}
            style={{ padding: '5px 10px' }}
          >
            <option value="bar">{t('analytics.barChart')}</option>
            <option value="pie">{t('analytics.pieChart')}</option>
          </select>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        {chartType === 'bar' ? (
          <BarChart
            data={sortedCourses}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            layout="vertical"
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={150} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar 
              dataKey={sortBy} 
              name={t(`analytics.${sortBy}`)} 
              fill="#8884d8"
            >
              {sortedCourses.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        ) : (
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomizedLabel}
              outerRadius={150}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default CoursePerformanceChart;

