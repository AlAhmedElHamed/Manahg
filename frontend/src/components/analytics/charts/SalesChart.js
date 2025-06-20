import React, {useState, useCallback} from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../../localization/useFormatting';

const SalesChart = ({ data, timeRange = '30d' }) => {
  const { t } = useTranslation('courses');
  const { formatCurrency, formatDate } = useFormatting();
  const [chartType, setChartType] = useState('area');
  
  // Format data for the chart
  const formatChartData = (data) => {
    if (!data || !data.dailyData) return [];
    
    return data.dailyData.map(item => ({
      ...item,
      date: formatDate(item.date, 'short'),
      formattedRevenue: formatCurrency(item.revenue)
    }));
  };
  
  const chartData = formatChartData(data);
  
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
          <p style={{ margin: '0', color: '#0088FE' }}>{`${t('analytics.sales')}: ${payload[0].value}`}</p>
          <p style={{ margin: '0', color: '#00C49F' }}>{`${t('analytics.revenue')}: ${formatCurrency(payload[1].value)}`}</p>
          {payload[2] && (
            <p style={{ margin: '0', color: '#FF8042' }}>{`${t('analytics.refunds')}: ${payload[2].value}`}</p>
          )}
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="sales-chart">
      <div className="chart-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3 style={{ margin: '0' }}>{t('analytics.salesAndRevenue')}</h3>
        <div className="chart-controls">
          <select 
            value={chartType} 
            onChange={(e) => setChartType(e.target.value)}
            style={{ marginRight: '10px', padding: '5px 10px' }}
          >
            <option value="area">{t('analytics.areaChart')}</option>
            <option value="bar">{t('analytics.barChart')}</option>
          </select>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        {chartType === 'area' ? (
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="sales" 
              name={t('analytics.sales')}
              stroke="#0088FE" 
              fill="#0088FE" 
              fillOpacity={0.3}
            />
            <Area 
              yAxisId="right"
              type="monotone" 
              dataKey="revenue" 
              name={t('analytics.revenue')}
              stroke="#00C49F" 
              fill="#00C49F" 
              fillOpacity={0.3}
            />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="refunds" 
              name={t('analytics.refunds')}
              stroke="#FF8042" 
              fill="#FF8042" 
              fillOpacity={0.3}
            />
          </AreaChart>
        ) : (
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar 
              yAxisId="left"
              dataKey="sales" 
              name={t('analytics.sales')}
              fill="#0088FE" 
            />
            <Bar 
              yAxisId="right"
              dataKey="revenue" 
              name={t('analytics.revenue')}
              fill="#00C49F" 
            />
            <Bar 
              yAxisId="left"
              dataKey="refunds" 
              name={t('analytics.refunds')}
              fill="#FF8042" 
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default SalesChart;

