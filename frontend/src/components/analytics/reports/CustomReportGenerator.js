import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import useFormatting from '../../../localization/useFormatting';
 


const CustomReportGenerator = ({ analyticsData }) => {
  const { t } = useTranslation('courses');
  const { formatCurrency, formatNumber, formatDate } = useFormatting();
  
  // State for report configuration
  const [reportConfig, setReportConfig] = useState({
    title: '',
    dataSource: 'sales',
    metrics: ['revenue'],
    chartType: 'bar',
    timeRange: '30d',
    groupBy: 'day'
  });
  
  // State for generated report
  const [generatedReport, setGeneratedReport] = useState(null);
  
  // Available data sources
  const dataSources = [
    { value: 'sales', label: t('analytics.sales') },
    { value: 'engagement', label: t('analytics.engagement') },
    { value: 'courses', label: t('analytics.courses') },
    { value: 'users', label: t('analytics.users') }
  ];
  
  // Available metrics based on data source
  const getAvailableMetrics = (dataSource) => {
    switch (dataSource) {
      case 'sales':
        return [
          { value: 'sales', label: t('analytics.sales') },
          { value: 'revenue', label: t('analytics.revenue') },
          { value: 'refunds', label: t('analytics.refunds') }
        ];
      case 'engagement':
        return [
          { value: 'activeUsers', label: t('analytics.activeUsers') },
          { value: 'courseCompletions', label: t('analytics.courseCompletions') },
          { value: 'lessonViews', label: t('analytics.lessonViews') },
          { value: 'quizAttempts', label: t('analytics.quizAttempts') },
          { value: 'quizCompletions', label: t('analytics.quizCompletions') }
        ];
      case 'funnels':
        return [
          { value: 'visitors', label: t('analytics.visitors') },
          { value: 'conversionRate', label: t('analytics.conversionRate') },
          { value: 'revenue', label: t('analytics.revenue') }
        ];
      case 'courses':
        return [
          { value: 'enrollments', label: t('analytics.enrollments') },
          { value: 'completionRate', label: t('analytics.completionRate') },
          { value: 'revenue', label: t('analytics.revenue') },
          { value: 'averageRating', label: t('analytics.rating') }
        ];
      default:
        return [];
    }
  };
  
  // Available chart types
  const chartTypes = [
    { value: 'bar', label: t('analytics.barChart') },
    { value: 'line', label: t('analytics.lineChart') },
    { value: 'pie', label: t('analytics.pieChart') }
  ];
  
  // Available time ranges
  const timeRanges = [
    { value: '7d', label: t('analytics.last7Days') },
    { value: '30d', label: t('analytics.last30Days') },
    { value: '90d', label: t('analytics.last90Days') },
    { value: '6m', label: t('analytics.last6Months') },
    { value: '1y', label: t('analytics.lastYear') }
  ];
  
  // Available grouping options
  const groupByOptions = [
    { value: 'day', label: t('analytics.byDay') },
    { value: 'week', label: t('analytics.byWeek') },
    { value: 'month', label: t('analytics.byMonth') },
    { value: 'course', label: t('analytics.byCourse') },
    { value: 'category', label: t('analytics.byCategory') }
  ];
  
  // Handle input change
  const handleInputChange = (field, value) => {
    const newConfig = { ...reportConfig, [field]: value };
    
    // Reset metrics if data source changes
    if (field === 'dataSource') {
      newConfig.metrics = [getAvailableMetrics(value)[0].value];
    }
    
    setReportConfig(newConfig);
  };
  
  // Handle metric toggle
  const handleMetricToggle = (metric) => {
    const updatedMetrics = [...reportConfig.metrics];
    const index = updatedMetrics.indexOf(metric);
    
    if (index === -1) {
      updatedMetrics.push(metric);
    } else {
      updatedMetrics.splice(index, 1);
    }
    
    setReportConfig({
      ...reportConfig,
      metrics: updatedMetrics
    });
  };
  
  // Generate report data based on configuration
  const generateReport = () => {
    // Validate configuration
    if (!reportConfig.title.trim()) {
      alert(t('analytics.pleaseEnterTitle'));
      return;
    }
    
    if (reportConfig.metrics.length === 0) {
      alert(t('analytics.pleaseSelectMetrics'));
      return;
    }
    
    // Get data based on data source
    let reportData;
    let chartData;
    
    switch (reportConfig.dataSource) {
      case 'sales':
        reportData = analyticsData.sales;
        chartData = prepareTimeSeriesData(reportData.dailyData, reportConfig.metrics);
        break;
      case 'engagement':
        reportData = analyticsData.engagement;
        chartData = prepareTimeSeriesData(reportData.dailyData, reportConfig.metrics);
        break;
      case 'funnels':
        reportData = analyticsData.funnels;
        if (reportConfig.metrics.includes('conversionRate')) {
          chartData = reportData.funnels.map(funnel => ({
            name: funnel.name,
            conversionRate: funnel.summary.conversionRate,
            visitors: funnel.summary.totalVisitors,
            revenue: funnel.summary.revenue
          }));
        } else {
          chartData = reportData.funnels.map(funnel => ({
            name: funnel.name,
            visitors: funnel.summary.totalVisitors,
            revenue: funnel.summary.revenue
          }));
        }
        break;
      case 'courses':
        reportData = analyticsData.courses;
        chartData = reportData.map(course => ({
          name: course.name,
          enrollments: course.enrollments,
          completionRate: course.completionRate,
          revenue: course.revenue,
          averageRating: parseFloat(course.averageRating)
        }));
        break;
      default:
        reportData = null;
        chartData = [];
    }
    
    // Set generated report
    setGeneratedReport({
      config: { ...reportConfig },
      data: chartData,
      timestamp: new Date()
    });
  };
  
  // Prepare time series data
  const prepareTimeSeriesData = (data, metrics) => {
    if (!data) return [];
    
    return data.map(item => {
      const formattedItem = { date: formatDate(item.date, 'short') };
      
      metrics.forEach(metric => {
        formattedItem[metric] = item[metric];
      });
      
      return formattedItem;
    });
  };
  
  // Export report as CSV
  const exportAsCSV = () => {
    if (!generatedReport || !generatedReport.data || generatedReport.data.length === 0) {
      alert(t('analytics.noDataToExport'));
      return;
    }
    
    // Create CSV content
    const headers = Object.keys(generatedReport.data[0]).join(',');
    const rows = generatedReport.data.map(item => Object.values(item).join(',')).join('\n');
    const csvContent = `${headers}\n${rows}`;
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${generatedReport.config.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Export report as PDF (simplified - in a real app, you would use a library like jsPDF)
  const exportAsPDF = () => {
    alert(t('analytics.pdfExportNotImplemented'));
  };
  
  // Render chart based on configuration
  const renderChart = () => {
    if (!generatedReport || !generatedReport.data || generatedReport.data.length === 0) {
      return <div>{t('analytics.noDataToDisplay')}</div>;
    }
    
    const { chartType, metrics, dataSource } = generatedReport.config;
    
    // Chart colors
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
    
    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }) => {
      if (active && payload && payload.length) {
        return (
          <div className="custom-tooltip" style={{ 
            backgroundColor: '#fff', 
            padding: '10px', 
            border: '1px solid #ccc',
            borderRadius: '4px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
          }}>
            <p className="label" style={{ margin: '0 0 5px', fontWeight: 'bold' }}>{label}</p>
            {payload.map((entry, index) => {
              let formattedValue = entry.value;
              
              // Format based on metric type
              if (entry.dataKey === 'revenue') {
                formattedValue = formatCurrency(entry.value);
              } else if (entry.dataKey === 'conversionRate' || entry.dataKey === 'completionRate') {
                formattedValue = `${entry.value.toFixed(2)}%`;
              } else {
                formattedValue = formatNumber(entry.value, 0);
              }
              
              return (
                <p key={`item-${index}`} style={{ margin: '0', color: entry.color }}>
                  {`${entry.name}: ${formattedValue}`}
                </p>
              );
            })}
          </div>
        );
      }
      return null;
    };
    
    // Render based on chart type
    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={generatedReport.data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={dataSource === 'sales' || dataSource === 'engagement' ? 'date' : 'name'} />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {metrics.map((metric, index) => (
                <Bar 
                  key={metric} 
                  dataKey={metric} 
                  name={t(`analytics.${metric}`)} 
                  fill={COLORS[index % COLORS.length]} 
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={generatedReport.data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={dataSource === 'sales' || dataSource === 'engagement' ? 'date' : 'name'} />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {metrics.map((metric, index) => (
                <Line 
                  key={metric} 
                  type="monotone" 
                  dataKey={metric} 
                  name={t(`analytics.${metric}`)} 
                  stroke={COLORS[index % COLORS.length]} 
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        // For pie chart, we can only use one metric
        const metric = metrics[0];
        const pieData = generatedReport.data.map(item => ({
          name: item.name || item.date,
          value: item[metric]
        }));
        
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={true}
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return <div>{t('analytics.unsupportedChartType')}</div>;
    }
  };
  
  return (
    <div className="custom-report-generator">
      <h3>{t('analytics.customReportGenerator')}</h3>
      
      <div className="report-config" style={{ 
        backgroundColor: '#f8f9fa',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <div className="config-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '15px' }}>
          <div className="config-group" style={{ flex: '1 1 300px' }}>
            <label htmlFor="report-title" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.reportTitle')}
            </label>
            <input
              id="report-title"
              type="text"
              value={reportConfig.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder={t('analytics.enterReportTitle')}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            />
          </div>
          
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="data-source" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.dataSource')}
            </label>
            <select
              id="data-source"
              value={reportConfig.dataSource}
              onChange={(e) => handleInputChange('dataSource', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            >
              {dataSources.map(source => (
                <option key={source.value} value={source.value}>{source.label}</option>
              ))}
            </select>
          </div>
          
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="chart-type" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.chartType')}
            </label>
            <select
              id="chart-type"
              value={reportConfig.chartType}
              onChange={(e) => handleInputChange('chartType', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            >
              {chartTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="config-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '15px' }}>
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="time-range" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.timeRange')}
            </label>
            <select
              id="time-range"
              value={reportConfig.timeRange}
              onChange={(e) => handleInputChange('timeRange', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            >
              {timeRanges.map(range => (
                <option key={range.value} value={range.value}>{range.label}</option>
              ))}
            </select>
          </div>
          
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="group-by" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.groupBy')}
            </label>
            <select
              id="group-by"
              value={reportConfig.groupBy}
              onChange={(e) => handleInputChange('groupBy', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
              disabled={reportConfig.dataSource === 'funnels' || reportConfig.dataSource === 'courses'}
            >
              {groupByOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          
          <div className="config-group" style={{ flex: '1 1 300px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.metrics')}
            </label>
            <div className="metrics-toggles" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {getAvailableMetrics(reportConfig.dataSource).map(metric => (
                <button
                  key={metric.value}
                  type="button"
                  onClick={() => handleMetricToggle(metric.value)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: reportConfig.metrics.includes(metric.value) ? '#007bff' : '#f8f9fa',
                    color: reportConfig.metrics.includes(metric.value) ? 'white' : '#333',
                    border: '1px solid #ced4da',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  {metric.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="config-actions" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button
            onClick={generateReport}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#007bff', 
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            {t('analytics.generateReport')}
          </button>
        </div>
      </div>
      
      {generatedReport && (
        <div className="generated-report" style={{ 
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          marginBottom: '20px'
        }}>
          <div className="report-header" style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <div>
              <h3 style={{ margin: '0 0 5px' }}>{generatedReport.config.title}</h3>
              <p style={{ margin: '0', color: '#666' }}>
                {t('analytics.generatedOn')}: {formatDate(generatedReport.timestamp, 'long')}
              </p>
            </div>
            
            <div className="report-actions" style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={exportAsCSV}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#28a745', 
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                {t('analytics.exportCSV')}
              </button>
              <button
                onClick={exportAsPDF}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#dc3545', 
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                {t('analytics.exportPDF')}
              </button>
            </div>
          </div>
          
          <div className="report-chart">
            {renderChart()}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomReportGenerator;

