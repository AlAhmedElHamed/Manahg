import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { 
  FaEdit, FaTrash, FaChartLine, FaChartBar, FaChartPie, 
  FaUsers, FaEye, FaMousePointer, FaDollarSign, FaClock,
  FaArrowUp, FaArrowDown, FaMinus, FaExternalLinkAlt,
  FaCalendarAlt, FaFilter, FaDownload
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const AnalyticsNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  const [activeMetric, setActiveMetric] = useState('overview');
  
  const getMetricIcon = (metric) => {
    switch (metric) {
      case 'traffic':
        return <FaUsers />;
      case 'conversion':
        return <FaChartLine />;
      case 'revenue':
        return <FaDollarSign />;
      case 'engagement':
        return <FaMousePointer />;
      case 'time':
        return <FaClock />;
      default:
        return <FaChartBar />;
    }
  };
  
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount || 0);
  };
  
  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`;
  };
  
  const formatNumber = (value) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value?.toString() || '0';
  };
  
  const getTrendIcon = (trend) => {
    if (trend > 0) return <FaArrowUp className="trend-up" />;
    if (trend < 0) return <FaArrowDown className="trend-down" />;
    return <FaMinus className="trend-neutral" />;
  };
  
  const getTrendClass = (trend) => {
    if (trend > 0) return 'positive';
    if (trend < 0) return 'negative';
    return 'neutral';
  };

  const metrics = [
    {
      id: 'visitors',
      label: t('analytics.visitors', 'Visitors'),
      value: data.metrics?.visitors || 0,
      trend: data.metrics?.visitorsTrend || 0,
      icon: <FaUsers />
    },
    {
      id: 'conversions',
      label: t('analytics.conversions', 'Conversions'),
      value: data.metrics?.conversions || 0,
      trend: data.metrics?.conversionsTrend || 0,
      icon: <FaChartLine />
    },
    {
      id: 'revenue',
      label: t('analytics.revenue', 'Revenue'),
      value: formatCurrency(data.metrics?.revenue || 0),
      trend: data.metrics?.revenueTrend || 0,
      icon: <FaDollarSign />
    },
    {
      id: 'conversionRate',
      label: t('analytics.conversionRate', 'Conv. Rate'),
      value: formatPercentage(data.metrics?.conversionRate || 0),
      trend: data.metrics?.conversionRateTrend || 0,
      icon: <FaChartPie />
    }
  ];

  return (
    <div className={`analytics-node ${selected ? 'selected' : ''}`}>
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="analytics-handle"
      />
      
      <div className="node-header">
        <div className="node-icon analytics">
          <FaChartBar />
        </div>
        <div className="analytics-header-content">
          <h4>{data.label || t('analytics.funnelAnalytics', 'Funnel Analytics')}</h4>
          <div className="analytics-period">
            <FaCalendarAlt /> {data.period || t('analytics.last30Days', 'Last 30 days')}
          </div>
        </div>
        <div className="analytics-status">
          <div className="status-indicator active" title={t('analytics.realTime', 'Real-time')} />
        </div>
      </div>
      
      <div className="node-content">
        <div className="metrics-grid">
          {metrics.map((metric) => (
            <div key={metric.id} className="metric-card">
              <div className="metric-header">
                <div className="metric-icon">{metric.icon}</div>
                <span className="metric-label">{metric.label}</span>
              </div>
              <div className="metric-value">
                <span className="value">{metric.value}</span>
                <div className={`trend ${getTrendClass(metric.trend)}`}>
                  {getTrendIcon(metric.trend)}
                  <span>{Math.abs(metric.trend).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {data.chartData && (
          <div className="analytics-chart-preview">
            <div className="chart-header">
              <span className="chart-title">{t('analytics.conversionFunnel', 'Conversion Funnel')}</span>
              <button 
                className="chart-expand"
                onClick={() => setShowDetails(!showDetails)}
                title={t('analytics.expandChart', 'Expand Chart')}
              >
                <FaExternalLinkAlt />
              </button>
            </div>
            <div className="mini-funnel-chart">
              {data.chartData.steps?.map((step, index) => (
                <div key={index} className="funnel-step">
                  <div 
                    className="step-bar"
                    style={{ width: `${(step.value / data.chartData.steps[0].value) * 100}%` }}
                  >
                    <span className="step-label">{step.name}</span>
                    <span className="step-value">{formatNumber(step.value)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="analytics-summary">
          <div className="summary-item">
            <span className="summary-label">{t('analytics.topSource', 'Top Source')}:</span>
            <span className="summary-value">{data.topSource || t('analytics.direct', 'Direct')}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">{t('analytics.avgSessionTime', 'Avg. Session')}:</span>
            <span className="summary-value">{data.avgSessionTime || '2m 34s'}</span>
          </div>
        </div>
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn details"
          onClick={() => setShowDetails(!showDetails)}
          title={t('analytics.viewDetails', 'View Details')}
        >
          <FaEye />
        </button>
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('analytics.configureTracking', 'Configure Tracking')}
        >
          <FaEdit />
        </button>
        <button 
          className="node-action-btn export"
          onClick={data.onExport}
          title={t('analytics.exportData', 'Export Data')}
        >
          <FaDownload />
        </button>
        <button 
          className="node-action-btn delete"
          onClick={data.onDelete}
          title={t('common.delete')}
        >
          <FaTrash />
        </button>
      </div>
      
      {showDetails && (
        <div className="analytics-details-panel">
          <div className="details-tabs">
            <button 
              className={`tab-button ${activeMetric === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveMetric('overview')}
            >
              {t('analytics.overview', 'Overview')}
            </button>
            <button 
              className={`tab-button ${activeMetric === 'traffic' ? 'active' : ''}`}
              onClick={() => setActiveMetric('traffic')}
            >
              {t('analytics.traffic', 'Traffic')}
            </button>
            <button 
              className={`tab-button ${activeMetric === 'conversion' ? 'active' : ''}`}
              onClick={() => setActiveMetric('conversion')}
            >
              {t('analytics.conversion', 'Conversion')}
            </button>
          </div>
          
          <div className="details-content">
            {activeMetric === 'overview' && (
              <div className="overview-details">
                <div className="detail-section">
                  <h5>{t('analytics.keyMetrics', 'Key Metrics')}</h5>
                  <div className="key-metrics-list">
                    <div className="key-metric">
                      <span className="metric-name">{t('analytics.bounceRate', 'Bounce Rate')}:</span>
                      <span className="metric-value">{formatPercentage(data.bounceRate || 0)}</span>
                    </div>
                    <div className="key-metric">
                      <span className="metric-name">{t('analytics.exitRate', 'Exit Rate')}:</span>
                      <span className="metric-value">{formatPercentage(data.exitRate || 0)}</span>
                    </div>
                    <div className="key-metric">
                      <span className="metric-name">{t('analytics.returnVisitors', 'Return Visitors')}:</span>
                      <span className="metric-value">{formatPercentage(data.returnVisitors || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeMetric === 'traffic' && (
              <div className="traffic-details">
                <div className="detail-section">
                  <h5>{t('analytics.trafficSources', 'Traffic Sources')}</h5>
                  <div className="traffic-sources">
                    {data.trafficSources?.map((source, index) => (
                      <div key={index} className="traffic-source">
                        <span className="source-name">{source.name}</span>
                        <span className="source-percentage">{formatPercentage(source.percentage)}</span>
                      </div>
                    )) || (
                      <div className="no-data">{t('analytics.noTrafficData', 'No traffic data available')}</div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {activeMetric === 'conversion' && (
              <div className="conversion-details">
                <div className="detail-section">
                  <h5>{t('analytics.conversionBreakdown', 'Conversion Breakdown')}</h5>
                  <div className="conversion-breakdown">
                    {data.conversionSteps?.map((step, index) => (
                      <div key={index} className="conversion-step">
                        <span className="step-name">{step.name}</span>
                        <span className="step-rate">{formatPercentage(step.rate)}</span>
                        <span className="step-dropoff">
                          {index > 0 && `(-${formatPercentage(step.dropoff || 0)})`}
                        </span>
                      </div>
                    )) || (
                      <div className="no-data">{t('analytics.noConversionData', 'No conversion data available')}</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Source handle (output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        className="analytics-handle"
      />
    </div>
  );
};

export default AnalyticsNode;