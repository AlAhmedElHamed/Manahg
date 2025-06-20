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
  FunnelChart,
  Funnel,
  LabelList,
  Cell
} from 'recharts';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../../localization/useFormatting';
 


const FunnelConversionChart = ({ data }) => {
  const { t } = useTranslation('courses');
  const { formatCurrency, formatNumber } = useFormatting();
  const [selectedFunnel, setSelectedFunnel] = useState(data?.funnels?.[0]?.id || 1);
  
  if (!data || !data.funnels || data.funnels.length === 0) {
    return <div>{t('analytics.noFunnelData')}</div>;
  }
  
  // Get the selected funnel data
  const funnelData = data.funnels.find(funnel => funnel.id === selectedFunnel) || data.funnels[0];
  
  // Define chart colors
  const colors = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b'];
  
  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip" style={{ 
          backgroundColor: '#fff', 
          padding: '10px', 
          border: '1px solid #ccc',
          borderRadius: '4px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
        }}>
          <p className="label" style={{ margin: '0 0 5px', fontWeight: 'bold' }}>{data.name}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.visitors')}: ${formatNumber(data.visitors, 0)}`}</p>
          <p style={{ margin: '0' }}>{`${t('analytics.conversionRate')}: ${data.conversionRate.toFixed(2)}%`}</p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="funnel-conversion-chart">
      <div className="chart-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3 style={{ margin: '0' }}>{t('analytics.funnelConversion')}</h3>
        <div className="chart-controls">
          <select 
            value={selectedFunnel} 
            onChange={(e) => setSelectedFunnel(parseInt(e.target.value))}
            style={{ padding: '5px 10px' }}
          >
            {data.funnels.map(funnel => (
              <option key={funnel.id} value={funnel.id}>{funnel.name}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="funnel-summary" style={{ 
        display: 'flex', 
        gap: '20px', 
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div className="summary-card" style={{ 
          flex: '1 1 200px',
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <h4 style={{ margin: '0 0 10px', color: '#666' }}>{t('analytics.totalVisitors')}</h4>
          <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
            {formatNumber(funnelData.summary.totalVisitors, 0)}
          </p>
        </div>
        
        <div className="summary-card" style={{ 
          flex: '1 1 200px',
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <h4 style={{ margin: '0 0 10px', color: '#666' }}>{t('analytics.conversionRate')}</h4>
          <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
            {funnelData.summary.conversionRate.toFixed(2)}%
          </p>
        </div>
        
        <div className="summary-card" style={{ 
          flex: '1 1 200px',
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <h4 style={{ margin: '0 0 10px', color: '#666' }}>{t('analytics.revenue')}</h4>
          <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
            {formatCurrency(funnelData.summary.revenue)}
          </p>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        <FunnelChart>
          <Tooltip content={<CustomTooltip />} />
          <Funnel
            dataKey="visitors"
            data={funnelData.steps}
            isAnimationActive
          >
            <LabelList 
              position="right"
              fill="#000"
              stroke="none"
              dataKey="name"
            />
            {funnelData.steps.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
      
      <div style={{ marginTop: '20px' }}>
        <h4>{t('analytics.conversionByStep')}</h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={funnelData.steps}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis label={{ value: t('analytics.conversionRate'), angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="conversionRate" name={t('analytics.conversionRate')} fill="#8884d8">
              {funnelData.steps.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default FunnelConversionChart;

