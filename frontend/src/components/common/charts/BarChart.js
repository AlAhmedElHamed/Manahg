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
  datasets = [],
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
      height={height}
      width={width}
      className={className}
      {...rest}
    />
  );
};

BarChart.propTypes = {
  labels: PropTypes.array.isRequired,
  datasets: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      data: PropTypes.array.isRequired,
      backgroundColor: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
      borderColor: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
      borderWidth: PropTypes.number,
      borderRadius: PropTypes.number
    })
  ).isRequired,
  options: PropTypes.object,
  height: PropTypes.string,
  width: PropTypes.string,
  horizontal: PropTypes.bool,
  className: PropTypes.string
};

export default BarChart;
