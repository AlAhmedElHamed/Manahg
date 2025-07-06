import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import Chart from './Chart';
 


/**
 * Line Chart component
 * 
 * @param {Object} props - Component props
 * @param {Array} props.labels - X-axis labels
 * @param {Array} props.datasets - Chart datasets
 * @param {Object} props.options - Chart options
 * @param {string} props.height - Chart height
 * @param {string} props.width - Chart width
 * @param {boolean} props.fill - Whether to fill area under the line
 * @param {string} props.className - Additional CSS classes
 */
const LineChart = ({
  labels = [],
  datasets = [],
  options = {},
  height = '300px',
  width = '100%',
  fill = false,
  className = '',
  // Extract props that would cause React DOM warnings
  yKey,
  yAxisFormatter,
  ...rest
}) => {
  // Prepare chart data
  const data = {
    labels,
    datasets: datasets.map(dataset => ({
      fill: dataset.fill !== undefined ? dataset.fill : fill,
      ...dataset,
      pointStyle: {
        tension: 0.4
      }
    }))
  };

  // Default options
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    elements: {
      line: {
        tension: 0.4
      }
    }
  };

  // Merge default options with provided options
  const mergedOptions = { ...defaultOptions, ...options };

  return (
    <Chart
      type="line"
      data={data}
      options={mergedOptions}
      height={height}
      width={width}
      className={className}
      {...rest}
    />
  );
};

LineChart.propTypes = {
  labels: PropTypes.array.isRequired,
  datasets: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      data: PropTypes.array.isRequired,
      borderColor: PropTypes.string,
      backgroundColor: PropTypes.string,
      borderWidth: PropTypes.number,
      pointBackgroundColor: PropTypes.string,
      pointBorderColor: PropTypes.string,
      pointRadius: PropTypes.number,
      pointHoverRadius: PropTypes.number,
      tension: PropTypes.number,
      fill: PropTypes.bool
    })
  ).isRequired,
  options: PropTypes.object,
  height: PropTypes.string,
  width: PropTypes.string,
  fill: PropTypes.bool,
  className: PropTypes.string
};

export default LineChart;
