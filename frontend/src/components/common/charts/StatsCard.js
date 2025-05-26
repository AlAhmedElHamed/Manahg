import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './StatsCard.css';

/**
 * Stats card component for displaying key metrics
 * 
 * @param {Object} props - Component props
 * @param {string} props.title - Card title
 * @param {string|number} props.value - Main value to display
 * @param {string|number} props.previousValue - Previous value for comparison
 * @param {string} props.unit - Unit of measurement (%, $, etc.)
 * @param {string} props.icon - Icon to display
 * @param {string} props.trend - Trend direction (up, down, neutral)
 * @param {number} props.changePercentage - Percentage change
 * @param {string} props.timeFrame - Time frame for the data (daily, weekly, monthly, yearly)
 * @param {React.ReactNode} props.chart - Optional chart component
 * @param {string} props.variant - Card variant (default, success, danger, warning, info)
 * @param {string} props.className - Additional CSS classes
 */
const StatsCard = ({
  title,
  value,
  previousValue,
  unit = '',
  icon,
  trend,
  changePercentage,
  timeFrame,
  chart,
  variant = 'default',
  className = '',
  ...rest
}) => {
  const statsCardClasses = [
    'stats-card',
    `stats-card-${variant}`,
    className
  ].filter(Boolean).join(' ');

  // Determine trend direction if not explicitly provided
  const determineTrend = () => {
    if (trend) return trend;
    if (previousValue === undefined || value === undefined) return 'neutral';
    
    const numValue = Number(value);
    const numPrevValue = Number(previousValue);
    
    if (isNaN(numValue) || isNaN(numPrevValue)) return 'neutral';
    
    return numValue > numPrevValue ? 'up' : numValue < numPrevValue ? 'down' : 'neutral';
  };

  const calculatedTrend = determineTrend();
  
  // Calculate percentage change if not provided
  const calculateChangePercentage = () => {
    if (changePercentage !== undefined) return changePercentage;
    if (previousValue === undefined || value === undefined) return null;
    
    const numValue = Number(value);
    const numPrevValue = Number(previousValue);
    
    if (isNaN(numValue) || isNaN(numPrevValue) || numPrevValue === 0) return null;
    
    return ((numValue - numPrevValue) / numPrevValue) * 100;
  };

  const calculatedChangePercentage = calculateChangePercentage();

  // Trend icons
  const getTrendIcon = () => {
    switch (calculatedTrend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  };

  // Trend class
  const trendClass = `trend-${calculatedTrend}`;

  return (
    <div className={statsCardClasses} {...rest}>
      <div className="stats-card-header">
        <div className="stats-card-title">{title}</div>
        {icon && <div className="stats-card-icon">{icon}</div>}
      </div>
      
      <div className="stats-card-value">
        {value}{unit}
      </div>
      
      {(calculatedChangePercentage !== null || calculatedTrend !== 'neutral') && (
        <div className={`stats-card-trend ${trendClass}`}>
          <span className="trend-icon">{getTrendIcon()}</span>
          {calculatedChangePercentage !== null && (
            <span className="trend-percentage">
              {Math.abs(calculatedChangePercentage).toFixed(1)}%
            </span>
          )}
          {timeFrame && <span className="trend-timeframe">{timeFrame}</span>}
        </div>
      )}
      
      {chart && <div className="stats-card-chart">{chart}</div>}
    </div>
  );
};

StatsCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  previousValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  unit: PropTypes.string,
  icon: PropTypes.node,
  trend: PropTypes.oneOf(['up', 'down', 'neutral']),
  changePercentage: PropTypes.number,
  timeFrame: PropTypes.string,
  chart: PropTypes.node,
  variant: PropTypes.oneOf(['default', 'success', 'danger', 'warning', 'info']),
  className: PropTypes.string
};

export default StatsCard;
