import React, { useCallback } from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './AnalyticsCard.css';

const AnalyticsCard = ({ title, value, percentChange, data, dataKey, color }) => {
  const isPositive = percentChange >= 0;
  const { t } = useTranslation('courses');
  
  return (
    <div className="analytics-card">
      <div className="analytics-card-header">
        <h3 className="analytics-card-title">{title}</h3>
      </div>
      <div className="analytics-card-value">{value}</div>
      <div className={`analytics-card-change ${isPositive ? 'positive' : 'negative'}`}>
        <span className="analytics-card-change-icon">
          {isPositive ? <FaArrowUp /> : <FaArrowDown />}
        </span>
        <span>{Math.abs(percentChange)}% {isPositive ? t('dashboard.increase') : t('dashboard.decrease')}</span>
      </div>
      <div className="analytics-card-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`gradient-${title.replace(/\s+/g, '-')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="name" hide={true} />
            <Tooltip 
              formatter={(value) => [`${value}`, title]}
              labelFormatter={() => ''}
              cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            <Area 
              type="monotone" 
              dataKey={dataKey} 
              stroke={color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#gradient-${title.replace(/\s+/g, '-')})`} 
              dot={false}
              activeDot={{ r: 4, stroke: color, strokeWidth: 1, fill: '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnalyticsCard;

