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
  
  // Convert height to string if it's a number
  const normalizedHeight = typeof height === 'number' ? `${height}px` : height;
  
  useEffect(() => {
    // Destroy existing chart if it exists
    if (chartRef.current) {
      chartRef.current.destroy();
    }
    
    // Create new chart only if we have valid data
    if (canvasRef.current && data && typeof data === 'object') {
      try {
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
      } catch (error) {
        console.error('Error creating chart:', error);
      }
    } else if (!data || typeof data !== 'object') {
      console.warn('Chart data is missing or invalid', { type, data });
    }
    
    // Cleanup on unmount
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [type, data, options]);
  
  const chartClasses = ['chart-container', className].filter(Boolean).join(' ');
  
  // If no data is provided, display a message instead of empty chart
  if (!data || typeof data !== 'object') {
    return (
      <div 
        className={`${chartClasses} chart-no-data`}
        style={{ height: normalizedHeight, width }}
      >
        <div className="chart-error-message">No data available</div>
      </div>
    );
  }
  
  // Filter out any non-standard HTML attributes to prevent React warnings
  // We don't need to pass chart-specific props to the div element
  return (
    <div 
      className={chartClasses} 
      style={{ height: normalizedHeight, width }}
    >
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

ChartComponent.propTypes = {
  type: PropTypes.oneOf(['bar', 'line', 'pie', 'doughnut', 'radar', 'polarArea', 'bubble', 'scatter']).isRequired,
  // Allow data to be undefined (component will handle it gracefully)
  data: PropTypes.object,
  options: PropTypes.object,
  // Allow height to be number or string
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string
};

export default ChartComponent;
