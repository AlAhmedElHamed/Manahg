import React, {useRef, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import Chart from 'chart.js/auto';
import './Chart.css';
 


/**
 * Base Chart component using Chart.js
 * 
 * @param {Object} props - Component props
 * @param {string} props.type - Chart type (bar, line, pie, doughnut, etc.)
 * @param {Object} props.data - Chart data
 * @param {Object} props.options - Chart options
 * @param {string} props.height - Chart height
 * @param {string} props.width - Chart width
 * @param {string} props.className - Additional CSS classes
 */
const ChartComponent = ({
  type,
  data,
  options = {},
  height = '300px',
  width = '100%',
  className = '',
  ...rest
}) => {
  const chartRef = useRef(null);
  const canvasRef = useRef(null);
  
  useEffect(() => {
    // Destroy existing chart if it exists
    if (chartRef.current) {
      chartRef.current.destroy();
    }
    
    // Create new chart
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      
      // Default options
      const defaultOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true
          }
        }
      };
      
      const mergedOptions = { ...defaultOptions, ...options };
      
      // Create chart instance
      chartRef.current = new Chart(ctx, {
        type,
        data,
        options: mergedOptions,
      });
    }
    
    // Cleanup on unmount
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [type, data, options]);
  
  const chartClasses = ['chart-container', className].filter(Boolean).join(' ');
  
  // Filter out any non-standard HTML attributes to prevent React warnings
  // We don't need to pass chart-specific props to the div element
  return (
    <div 
      className={chartClasses} 
      style={{ height, width }}
    >
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

ChartComponent.propTypes = {
  type: PropTypes.oneOf(['bar', 'line', 'pie', 'doughnut', 'radar', 'polarArea', 'bubble', 'scatter']).isRequired,
  data: PropTypes.object.isRequired,
  options: PropTypes.object,
  height: PropTypes.string,
  width: PropTypes.string,
  className: PropTypes.string
};

export default ChartComponent;
