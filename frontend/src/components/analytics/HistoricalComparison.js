/**
 * HistoricalComparison.js
 * Component for comparing funnel performance across different time periods
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCalendarAlt, 
  FaChartLine, 
  FaDownload, 
  FaExclamationTriangle, 
  FaInfoCircle,
  FaArrowUp,
  FaArrowDown,
  FaMinus
} from 'react-icons/fa';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import './HistoricalComparison.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const HistoricalComparison = ({ funnelId, analyticsData }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [comparisonPeriod, setComparisonPeriod] = useState('week');
  const [dateRange, setDateRange] = useState({
    current: {
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    previous: {
      start: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  });
  const [comparisonMetrics, setComparisonMetrics] = useState([]);
  const [chartData, setChartData] = useState(null);
  
  // Fetch historical data
  useEffect(() => {
    if (!funnelId) {
      setLoading(false);
      return;
    }
    
    // For demo purposes, we'll use the analyticsData prop and simulate historical data
    // In a real implementation, this would make an API call to fetch historical data
    if (analyticsData) {
      try {
        // Simulate historical data based on current analytics data
        const simulatedHistoricalData = generateSimulatedHistoricalData(analyticsData);
        setHistoricalData(simulatedHistoricalData);
        
        // Generate comparison metrics
        const metrics = generateComparisonMetrics(simulatedHistoricalData);
        setComparisonMetrics(metrics);
        
        // Generate chart data
        const chartData = generateChartData(simulatedHistoricalData);
        setChartData(chartData);
        
        setLoading(false);
      } catch (err) {
        console.error('Error processing historical data:', err);
        setError('Failed to process historical data');
        setLoading(false);
      }
    } else {
      setLoading(false);
      setError('No analytics data available');
    }
  }, [funnelId, analyticsData, comparisonPeriod, dateRange]);
  
  // Generate simulated historical data based on current analytics data
  const generateSimulatedHistoricalData = (currentData) => {
    // In a real implementation, this would be replaced with actual API data
    const currentPeriodData = {
      views: currentData?.totalViews || 0,
      conversions: currentData?.totalConversions || 0,
      conversionRate: currentData?.overallConversionRate || 0,
      revenue: currentData?.totalRevenue || 0,
      averageTimeOnPage: currentData?.averageTimeOnPage || 0,
      bounceRate: currentData?.bounceRate || 0,
      dailyData: generateDailyData(7, 1.0) // Current period (baseline)
    };
    
    // Generate previous period data with some variance
    const previousPeriodData = {
      views: Math.round(currentPeriodData.views * 0.85),
      conversions: Math.round(currentPeriodData.conversions * 0.8),
      conversionRate: currentPeriodData.conversionRate * 0.9,
      revenue: currentPeriodData.revenue * 0.75,
      averageTimeOnPage: currentPeriodData.averageTimeOnPage * 0.95,
      bounceRate: currentPeriodData.bounceRate * 1.1,
      dailyData: generateDailyData(7, 0.85) // Previous period (85% of current)
    };
    
    return {
      current: currentPeriodData,
      previous: previousPeriodData
    };
  };
  
  // Generate daily data for charts
  const generateDailyData = (days, multiplier) => {
    const result = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Generate random but somewhat realistic data
      const baseViews = Math.floor(Math.random() * 100) + 50;
      const views = Math.floor(baseViews * multiplier);
      const conversions = Math.floor(views * (Math.random() * 0.2 + 0.1)); // 10-30% conversion
      
      result.push({
        date: date.toISOString().split('T')[0],
        views,
        conversions,
        conversionRate: (conversions / views) * 100
      });
    }
    
    return result;
  };
  
  // Generate comparison metrics
  const generateComparisonMetrics = (data) => {
    if (!data || !data.current || !data.previous) return [];
    
    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };
    
    return [
      {
        name: t('analytics.views'),
        current: data.current.views,
        previous: data.previous.views,
        change: calculateChange(data.current.views, data.previous.views),
        format: 'number'
      },
      {
        name: t('analytics.conversions'),
        current: data.current.conversions,
        previous: data.previous.conversions,
        change: calculateChange(data.current.conversions, data.previous.conversions),
        format: 'number'
      },
      {
        name: t('analytics.conversionRate'),
        current: data.current.conversionRate,
        previous: data.previous.conversionRate,
        change: calculateChange(data.current.conversionRate, data.previous.conversionRate),
        format: 'percent'
      },
      {
        name: t('analytics.revenue'),
        current: data.current.revenue,
        previous: data.previous.revenue,
        change: calculateChange(data.current.revenue, data.previous.revenue),
        format: 'currency'
      }
    ];
  };
  
  // Generate chart data for Line chart
  const generateChartData = (data) => {
    if (!data || !data.current || !data.previous || 
        !data.current.dailyData || !data.previous.dailyData) {
      return null;
    }
    
    const labels = data.current.dailyData.map(day => day.date);
    
    return {
      labels,
      datasets: [
        {
          label: t('analytics.currentPeriod'),
          data: data.current.dailyData.map(day => day.views),
          borderColor: '#4a6cf7',
          backgroundColor: 'rgba(74, 108, 247, 0.2)',
          tension: 0.4
        },
        {
          label: t('analytics.previousPeriod'),
          data: data.previous.dailyData.map(day => day.views),
          borderColor: '#6c757d',
          backgroundColor: 'rgba(108, 117, 125, 0.2)',
          tension: 0.4,
          borderDash: [5, 5]
        }
      ]
    };
  };
  
  // Format values based on type
  const formatValue = (value, format) => {
    switch (format) {
      case 'percent':
        return `${value.toFixed(1)}%`;
      case 'currency':
        return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'number':
      default:
        return value.toLocaleString();
    }
  };
  
  // Handle period change
  const handlePeriodChange = (e) => {
    const period = e.target.value;
    setComparisonPeriod(period);
    
    // Update date ranges based on selected period
    const today = new Date();
    let currentStart, previousStart, previousEnd;
    
    switch (period) {
      case 'day':
        currentStart = new Date(today);
        previousStart = new Date(today);
        previousStart.setDate(previousStart.getDate() - 1);
        previousEnd = new Date(previousStart);
        break;
      case 'week':
        currentStart = new Date(today);
        currentStart.setDate(currentStart.getDate() - 7);
        previousStart = new Date(currentStart);
        previousStart.setDate(previousStart.getDate() - 7);
        previousEnd = new Date(currentStart);
        previousEnd.setDate(previousEnd.getDate() - 1);
        break;
      case 'month':
        currentStart = new Date(today);
        currentStart.setMonth(currentStart.getMonth() - 1);
        previousStart = new Date(currentStart);
        previousStart.setMonth(previousStart.getMonth() - 1);
        previousEnd = new Date(currentStart);
        previousEnd.setDate(previousEnd.getDate() - 1);
        break;
      case 'quarter':
        currentStart = new Date(today);
        currentStart.setMonth(currentStart.getMonth() - 3);
        previousStart = new Date(currentStart);
        previousStart.setMonth(previousStart.getMonth() - 3);
        previousEnd = new Date(currentStart);
        previousEnd.setDate(previousEnd.getDate() - 1);
        break;
      default:
        return;
    }
    
    setDateRange({
      current: {
        start: currentStart.toISOString().split('T')[0],
        end: today.toISOString().split('T')[0]
      },
      previous: {
        start: previousStart.toISOString().split('T')[0],
        end: previousEnd.toISOString().split('T')[0]
      }
    });
  };
  
  // Handle export data
  const handleExportData = (format) => {
    if (!historicalData) return;
    
    try {
      let exportData;
      let fileName;
      let dataStr;
      
      switch (format) {
        case 'csv':
          exportData = convertToCSV(historicalData);
          fileName = `funnel-analytics-${funnelId}-${new Date().toISOString().split('T')[0]}.csv`;
          dataStr = 'data:text/csv;charset=utf-8,' + encodeURIComponent(exportData);
          break;
        case 'json':
          exportData = JSON.stringify(historicalData, null, 2);
          fileName = `funnel-analytics-${funnelId}-${new Date().toISOString().split('T')[0]}.json`;
          dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(exportData);
          break;
        default:
          return;
      }
      
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute('href', dataStr);
      downloadAnchorNode.setAttribute('download', fileName);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    } catch (err) {
      console.error('Error exporting data:', err);
      setError('Failed to export data');
    }
  };
  
  // Convert data to CSV format
  const convertToCSV = (data) => {
    const headers = ['Metric', 'Current Period', 'Previous Period', 'Change (%)'];
    const rows = comparisonMetrics.map(metric => [
      metric.name,
      metric.current,
      metric.previous,
      `${metric.change.toFixed(1)}%`
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    return csvContent;
  };
  
  if (loading) {
    return (
      <div className="historical-comparison loading">
        <div className="loading-spinner"></div>
        <p>{t('Loading historical data...')}</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="historical-comparison error">
        <FaExclamationTriangle />
        <p>{error}</p>
      </div>
    );
  }
  
  if (!historicalData) {
    return (
      <div className="historical-comparison empty">
        <FaInfoCircle />
        <p>{t('No historical data available')}</p>
        <small>{t('Start collecting data to enable historical comparison')}</small>
      </div>
    );
  }
  
  return (
    <div className="historical-comparison">
      <div className="comparison-header">
        <div className="header-title">
          <h3>
            <FaChartLine />
            {t('Historical Comparison')}
          </h3>
          <p className="date-range">
            <FaCalendarAlt />
            {dateRange.current.start} - {dateRange.current.end} vs. {dateRange.previous.start} - {dateRange.previous.end}
          </p>
        </div>
        
        <div className="header-controls">
          <div className="period-selector">
            <label htmlFor="period-select">{t('Compare')}:</label>
            <select 
              id="period-select" 
              value={comparisonPeriod} 
              onChange={handlePeriodChange}
            >
              <option value="day">{t('Today vs Yesterday')}</option>
              <option value="week">{t('This Week vs Last Week')}</option>
              <option value="month">{t('This Month vs Last Month')}</option>
              <option value="quarter">{t('This Quarter vs Last Quarter')}</option>
            </select>
          </div>
          
          <div className="export-controls">
            <button 
              className="export-btn" 
              onClick={() => handleExportData('csv')}
              title={t('Export as CSV')}
            >
              <FaDownload />
              CSV
            </button>
            <button 
              className="export-btn" 
              onClick={() => handleExportData('json')}
              title={t('Export as JSON')}
            >
              <FaDownload />
              JSON
            </button>
          </div>
        </div>
      </div>
      
      <div className="metrics-grid">
        {comparisonMetrics.map((metric, index) => {
          // Determine change indicator and class
          let changeIndicator = <FaMinus />;
          let changeClass = 'neutral';
          
          if (metric.change > 0) {
            changeIndicator = <FaArrowUp />;
            changeClass = 'positive';
          } else if (metric.change < 0) {
            changeIndicator = <FaArrowDown />;
            changeClass = 'negative';
          }
          
          // For some metrics like bounce rate, negative change is actually positive
          if (metric.name.toLowerCase().includes('bounce')) {
            changeClass = metric.change > 0 ? 'negative' : metric.change < 0 ? 'positive' : 'neutral';
          }
          
          return (
            <div key={index} className="metric-card">
              <div className="metric-header">
                <h4>{metric.name}</h4>
                <div className={`change-indicator ${changeClass}`}>
                  {changeIndicator}
                  <span>{Math.abs(metric.change).toFixed(1)}%</span>
                </div>
              </div>
              
              <div className="metric-values">
                <div className="current-value">
                  <span className="value-label">{t('Current')}</span>
                  <span className="value">{formatValue(metric.current, metric.format)}</span>
                </div>
                
                <div className="previous-value">
                  <span className="value-label">{t('Previous')}</span>
                  <span className="value">{formatValue(metric.previous, metric.format)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="chart-container">
        <h4>{t('Views Comparison')}</h4>
        {chartData && (
          <Line 
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                },
                tooltip: {
                  mode: 'index',
                  intersect: false,
                }
              },
              scales: {
                y: {
                  beginAtZero: true
                }
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export default HistoricalComparison;
