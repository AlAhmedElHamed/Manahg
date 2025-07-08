import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import Chart from './Chart';
 


/**
 * Pie Chart component
 * 
 * @param {Object} props - Component props
 * @param {Array} props.labels - Data labels
 * @param {Array} props.data - Data values
 * @param {Array} props.backgroundColor - Background colors for each segment
 * @param {Array} props.borderColor - Border colors for each segment
 * @param {number} props.borderWidth - Border width for segments
 * @param {boolean} props.doughnut - Whether to display as doughnut chart
 * @param {Object} props.options - Chart options
 * @param {string} props.height - Chart height
 * @param {string} props.width - Chart width
 * @param {string} props.className - Additional CSS classes
 */
const PieChart = ({
  labels = [],
  data,
  backgroundColor,
  borderColor,
  borderWidth = 1,
  doughnut = false,
  options = {},
  height = '300px',
  width = '100%',
  className = '',
  // Extract props that would cause React DOM warnings
  nameKey,
  valueKey,
  yAxisFormatter,
  ...rest
}) => {
  // Convert height to string if it's a number
  const normalizedHeight = typeof height === 'number' ? `${height}px` : height;
  
  // Handle undefined or empty data gracefully
  if (!data || data.length === 0) {
    return (
      <div 
        className={`chart-container chart-no-data ${className}`}
        style={{ height: normalizedHeight, width }}
      >
        <div className="chart-error-message">No data available</div>
      </div>
    );
  }
  
  // Default colors for pie chart segments
  const defaultColors = [
    'rgba(var(--primary-rgb), 0.7)',
    'rgba(var(--secondary-rgb), 0.7)',
    'rgba(var(--success-rgb), 0.7)',
    'rgba(var(--warning-rgb), 0.7)',
    'rgba(var(--danger-rgb), 0.7)',
    'rgba(var(--info-rgb), 0.7)'
  ];

  // Format data for Chart.js
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: backgroundColor || defaultColors,
        borderColor: borderColor || defaultColors.map(color => color.replace('0.7', '1')),
        borderWidth
      }
    ]
  };

  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    cutout: doughnut ? '50%' : 0
  };

  // Merge default options with provided options
  const mergedOptions = { ...defaultOptions, ...options };

  return (
    <Chart
      type={doughnut ? 'doughnut' : 'pie'}
      data={chartData}
      options={mergedOptions}
      height={normalizedHeight}
      width={width}
      className={className}
      {...rest}
    />
  );
};

PieChart.propTypes = {
  labels: PropTypes.array,
  data: PropTypes.array,
  backgroundColor: PropTypes.array,
  borderColor: PropTypes.array,
  borderWidth: PropTypes.number,
  doughnut: PropTypes.bool,
  options: PropTypes.object,
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string
};

export default PieChart;
