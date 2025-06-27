/**
 * RealTimeStats.js
 * Component for displaying real-time analytics statistics in the funnel editor
 */

import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUsers, faEye, faExchangeAlt, faClock, 
  faChartLine, faArrowUp, faArrowDown 
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './RealTimeStats.css';

const RealTimeStats = ({ data, selectedNodeId }) => {
  const { t } = useTranslation();
  
  if (!data) {
    return (
      <div className="real-time-stats-empty">
        <p>{t('No analytics data available')}</p>
      </div>
    );
  }

  // Format change indicator with arrow
  const formatChange = (value) => {
    if (!value && value !== 0) return null;
    
    const icon = value >= 0 ? faArrowUp : faArrowDown;
    const colorClass = value >= 0 ? 'positive' : 'negative';
    
    return (
      <span className={`change-indicator ${colorClass}`}>
        <FontAwesomeIcon icon={icon} />
        {Math.abs(value)}%
      </span>
    );
  };

  return (
    <div className="real-time-stats">
      <div className="stats-header">
        <h3>
          {selectedNodeId 
            ? t('Node Statistics') 
            : t('Funnel Overview')}
        </h3>
        <span className="last-updated">
          {t('Last updated')}: {new Date(data.timestamp).toLocaleTimeString()}
        </span>
      </div>
      
      <div className="stats-grid">
        {/* Current Visitors */}
        <div className="stat-card">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faUsers} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.currentVisitors || 0}</div>
            <div className="stat-label">{t('Current Visitors')}</div>
            {data.visitorChange !== undefined && formatChange(data.visitorChange)}
          </div>
        </div>
        
        {/* Page Views */}
        <div className="stat-card">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faEye} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.pageViews?.today || 0}</div>
            <div className="stat-label">{t('Today\'s Views')}</div>
            {data.pageViews?.change !== undefined && formatChange(data.pageViews.change)}
          </div>
        </div>
        
        {/* Conversion Rate */}
        <div className="stat-card">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faExchangeAlt} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.conversionRates?.today || 0}%</div>
            <div className="stat-label">{t('Conversion Rate')}</div>
            {data.conversionRates?.todayChange !== undefined && 
              formatChange(data.conversionRates.todayChange)}
          </div>
        </div>
        
        {/* Avg. Time on Page */}
        <div className="stat-card">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faClock} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.interactions?.avgTimeOnPage || '0:00'}</div>
            <div className="stat-label">{t('Avg. Time on Page')}</div>
          </div>
        </div>
      </div>
      
      {/* Performance Trend */}
      <div className="performance-trend">
        <div className="trend-header">
          <h4>
            <FontAwesomeIcon icon={faChartLine} />
            {t('Performance Trend')}
          </h4>
          <span className="trend-period">{t('Last 24 hours')}</span>
        </div>
        
        <div className="trend-chart">
          {data.performanceTrend ? (
            <div className="chart-container">
              {/* Simplified chart visualization */}
              <div className="chart-bars">
                {data.performanceTrend.map((point, index) => (
                  <div 
                    key={index} 
                    className="chart-bar"
                    style={{ height: `${Math.max(5, point.value)}%` }}
                    title={`${point.label}: ${point.value}%`}
                  ></div>
                ))}
              </div>
              <div className="chart-labels">
                {data.performanceTrend.filter((_, i) => i % 4 === 0).map((point, index) => (
                  <div key={index} className="chart-label">
                    {point.label}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="no-trend-data">
              {t('No trend data available')}
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Stats */}
      <div className="quick-stats">
        <div className="quick-stat">
          <div className="quick-stat-label">{t('Bounce Rate')}</div>
          <div className="quick-stat-value">{data.interactions?.bounceRate || 0}%</div>
        </div>
        
        <div className="quick-stat">
          <div className="quick-stat-label">{t('Avg. Scroll Depth')}</div>
          <div className="quick-stat-value">{data.interactions?.avgScrollDepth || 0}%</div>
        </div>
        
        <div className="quick-stat">
          <div className="quick-stat-label">{t('Mobile Users')}</div>
          <div className="quick-stat-value">{data.deviceStats?.mobile || 0}%</div>
        </div>
        
        <div className="quick-stat">
          <div className="quick-stat-label">{t('New Visitors')}</div>
          <div className="quick-stat-value">{data.visitorStats?.new || 0}%</div>
        </div>
      </div>
      
      {/* Node-specific stats if a node is selected */}
      {selectedNodeId && data.nodeStats && (
        <div className="node-specific-stats">
          <h4>{t('Node Performance')}</h4>
          
          <div className="node-stats-grid">
            <div className="node-stat">
              <div className="node-stat-label">{t('Entry Rate')}</div>
              <div className="node-stat-value">{data.nodeStats.entryRate || 0}%</div>
            </div>
            
            <div className="node-stat">
              <div className="node-stat-label">{t('Exit Rate')}</div>
              <div className="node-stat-value">{data.nodeStats.exitRate || 0}%</div>
            </div>
            
            <div className="node-stat">
              <div className="node-stat-label">{t('Conversion Rate')}</div>
              <div className="node-stat-value">{data.nodeStats.conversionRate || 0}%</div>
            </div>
            
            <div className="node-stat">
              <div className="node-stat-label">{t('Avg. Time')}</div>
              <div className="node-stat-value">{data.nodeStats.avgTime || '0:00'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RealTimeStats;
