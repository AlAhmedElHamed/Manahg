import React, {useEffect, useRef, useCallback} from 'react';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import './PerformanceChart.css';

// Register Chart.js components
Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

/**
 * Component for rendering performance charts
 */
const PerformanceChart = ({ data, type = 'line' }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  
  useEffect(() => {
    // If no data is provided, don't render the chart
    if (!data) return;
    
    // If a chart instance already exists, destroy it
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    
    // Get the canvas context
    const ctx = chartRef.current.getContext('2d');
    
    // Create a new chart instance
    chartInstance.current = new Chart(ctx, {
      type: type,
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 12,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            titleColor: '#333',
            bodyColor: '#666',
            borderColor: '#ddd',
            borderWidth: 1,
            padding: 10,
            boxPadding: 5,
            usePointStyle: true,
            callbacks: {
              // Format the tooltip label based on the dataset
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                
                if (context.parsed.y !== null) {
                  // If the dataset is revenue or commission, format as currency
                  if (label.includes('Revenue') || label.includes('Commission')) {
                    label += new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD'
                    }).format(context.parsed.y);
                  } else {
                    label += context.parsed.y;
                  }
                }
                return label;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              // Format y-axis ticks based on the dataset
              callback: function(value) {
                if (data.datasets[0].label.includes('Revenue') || 
                    data.datasets[0].label.includes('Commission')) {
                  return '$' + value;
                }
                return value;
              }
            }
          }
        },
        elements: {
          line: {
            tension: 0.4
          },
          point: {
            radius: 3,
            hoverRadius: 5
          }
        },
        interaction: {
          mode: 'index',
          intersect: false
        }
      }
    });
    
    // Cleanup function to destroy the chart when the component unmounts
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data, type]);
  
  return (
    <div className="performance-chart">
      <canvas ref={chartRef}></canvas>
    </div>
  );
};

export default PerformanceChart;
