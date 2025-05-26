import React, {useState, useCallback} from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../../localization/useFormatting';

const EngagementChart = ({ data, timeRange = '30d' }) => {
  const { t } = useTranslation();
  const { formatDate, formatNumber } = useFormatting();
  const [chartType, setChartType] = useState('line');
  const [metrics, setMetrics] = useState(['activeUsers', 'lessonViews']);
  
  // Format data for the chart
  const formatChartData = (data) => {
    if (!data || !data.dailyData) return [];
    
    return data.dailyData.map(item => ({
      ...item,
      date: formatDate(item.date, 'short')
    }));
  };
  
  const chartData = formatChartData(data);
  
  // Available metrics for selection
  const availableMetrics = [
    { id: 'activeUsers', name: t('analytics.activeUsers'), color: '#8884d8' },
    { id: 'courseCompletions', name: t('analytics.courseCompletions'), color: '#82ca9d' },
    { id: 'lessonViews', name: t('analytics.lessonViews'), color: '#ffc658' },
    { id: 'quizAttempts', name: t('analytics.quizAttempts'), color: '#ff8042' },
    { id: 'quizCompletions', name: t('analytics.quizCompletions'), color: '#0088fe' }
  ];
  
  // Handle metric selection
  const handleMetricToggle = (metricId) => {
    if (metrics.includes(metricId)) {
      setMetrics(metrics.filter(id => id !== metricId));
    } else {
      setMetrics([...metrics, metricId]);
    }
  };
  
  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip" style={{ 
          backgroundColor: '#fff', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
        }}>
          <p className="label" style={{ margin: '0 0 5px', fontWeight: 'bold' }}>{`${label}`}</p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ margin: '0', color: entry.color }}>
              {`${entry.name}: ${formatNumber(entry.value, 0)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="engagement-chart">
      <div className="chart-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3 style={{ margin: '0' }}>{t('analytics.studentEngagement')}</h3>
        <div className="chart-controls">
          <select 
            value={chartType} 
            onChange={(e) => setChartType(e.target.value)}
            style={{ marginRight: '10px', padding: '5px 10px' }}
          >
            <option value="line">{t('analytics.lineChart')}</option>
            <option value="area">{t('analytics.areaChart')}</option>
          </select>
        </div>
      </div>
      
      <div className="metric-toggles" style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
        {availableMetrics.map(metric => (
          <button
            key={metric.id}
            onClick={() => handleMetricToggle(metric.id)}
            style={{
              padding: '5px 10px',
              backgroundColor: metrics.includes(metric.id) ? metric.color : '#f0f0f0',
              color: metrics.includes(metric.id) ? '#fff' : '#333',
              border: `1px solid ${metric.color}`,
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {metric.name}
          </button>
        ))}
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        {chartType === 'line' ? (
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {metrics.includes('activeUsers') && (
              <Line 
                type="monotone" 
                dataKey="activeUsers" 
                name={t('analytics.activeUsers')}
                stroke="#8884d8" 
                activeDot={{ r: 8 }}
              />
            )}
            {metrics.includes('courseCompletions') && (
              <Line 
                type="monotone" 
                dataKey="courseCompletions" 
                name={t('analytics.courseCompletions')}
                stroke="#82ca9d" 
              />
            )}
            {metrics.includes('lessonViews') && (
              <Line 
                type="monotone" 
                dataKey="lessonViews" 
                name={t('analytics.lessonViews')}
                stroke="#ffc658" 
              />
            )}
            {metrics.includes('quizAttempts') && (
              <Line 
                type="monotone" 
                dataKey="quizAttempts" 
                name={t('analytics.quizAttempts')}
                stroke="#ff8042" 
              />
            )}
            {metrics.includes('quizCompletions') && (
              <Line 
                type="monotone" 
                dataKey="quizCompletions" 
                name={t('analytics.quizCompletions')}
                stroke="#0088fe" 
              />
            )}
          </LineChart>
        ) : (
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {metrics.includes('activeUsers') && (
              <Area 
                type="monotone" 
                dataKey="activeUsers" 
                name={t('analytics.activeUsers')}
                stroke="#8884d8" 
                fill="#8884d8"
                fillOpacity={0.3}
              />
            )}
            {metrics.includes('courseCompletions') && (
              <Area 
                type="monotone" 
                dataKey="courseCompletions" 
                name={t('analytics.courseCompletions')}
                stroke="#82ca9d" 
                fill="#82ca9d"
                fillOpacity={0.3}
              />
            )}
            {metrics.includes('lessonViews') && (
              <Area 
                type="monotone" 
                dataKey="lessonViews" 
                name={t('analytics.lessonViews')}
                stroke="#ffc658" 
                fill="#ffc658"
                fillOpacity={0.3}
              />
            )}
            {metrics.includes('quizAttempts') && (
              <Area 
                type="monotone" 
                dataKey="quizAttempts" 
                name={t('analytics.quizAttempts')}
                stroke="#ff8042" 
                fill="#ff8042"
                fillOpacity={0.3}
              />
            )}
            {metrics.includes('quizCompletions') && (
              <Area 
                type="monotone" 
                dataKey="quizCompletions" 
                name={t('analytics.quizCompletions')}
                stroke="#0088fe" 
                fill="#0088fe"
                fillOpacity={0.3}
              />
            )}
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default EngagementChart;
