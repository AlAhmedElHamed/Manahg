import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import Chart from './Chart';
 


/**
 * Bar Chart component
 * 
 * @param {Object} props - Component props
 * @param {Array} props.labels - X-axis labels
 * @param {Array} props.datasets - Chart datasets
 * @param {Object} props.options - Chart options
 * @param {string} props.height - Chart height
 * @param {string} props.width - Chart width
 * @param {boolean} props.horizontal - Whether to display as horizontal bar chart
 * @param {string} props.className - Additional CSS classes
 */
const BarChart = ({
  labels = [],
  datasets,
  options = {},
  height = '300px',
  width = '100%',
  horizontal = false,
  className = '',
  // Extract props that would cause React DOM warnings
  yKey,
  yAxisFormatter,
  xAxisDataKey,
  series,
  ...rest
}) => {
  // Convert height to string if it's a number
  const normalizedHeight = typeof height === 'number' ? `${height}px` : height;
  
  // Handle undefined datasets gracefully
  if (!datasets) {
    return (
      <div 
        className={`chart-container chart-no-data ${className}`}
        style={{ height: normalizedHeight, width }}
      >
        <div className="chart-error-message">No data available</div>
      </div>
    );
  }
  
  // Prepare chart data
  const data = {
    labels,
    datasets: datasets.map(dataset => ({
      borderRadius: dataset.borderRadius || 4,
      ...dataset
    }))
  };

  // Default options
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x'
  };

  // Merge default options with provided options
  const mergedOptions = { ...defaultOptions, ...options };

  return (
    <Chart
      type="bar"
      data={data}
      options={mergedOptions}
      height={normalizedHeight}
      width={width}
      className={className}
      {...rest}
    />
  );
};

BarChart.propTypes = {
  labels: PropTypes.array,
  datasets: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      data: PropTypes.array.isRequired,
      backgroundColor: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
      borderColor: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
      borderWidth: PropTypes.number,
      borderRadius: PropTypes.number
    })
  ),
  options: PropTypes.object,
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  horizontal: PropTypes.bool,
  className: PropTypes.string
};

export default BarChart;
