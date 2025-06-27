/**
 * AnalyticsOverlay.js
 * Overlay panel for displaying real-time analytics in the funnel editor
 */

import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChartLine, faTimes, faUsers, faEye, 
  faMousePointer, faExchangeAlt, faClock, faChartBar,
  faStepForward, faPercentage, faExclamationTriangle,
  faHistory, faFileExport
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
// Import optimization utilities
import { ErrorBoundary, LoadingState, ErrorState, useToast } from '../../utils/UXOptimizer';
import { lazyLoad } from '../../utils/LazyLoader';

// Lazy load analytics components for better performance
const RealTimeStats = lazy(() => import('./RealTimeStats'));
const ConversionPathVisualizer = lazy(() => import('./ConversionPathVisualizer'));
const StepConversionTracker = lazy(() => import('./StepConversionTracker'));
const DropoffAnalyzer = lazy(() => import('./DropoffAnalyzer'));
const HistoricalComparison = lazy(() => import('./HistoricalComparison'));

import './AnalyticsOverlay.css';
import '../../utils/UXOptimizer.css';
import '../../utils/LazyLoader.css';

const AnalyticsOverlay = ({ 
  funnelId, 
  isVisible, 
  onClose, 
  selectedNodeId = null,
  nodes = [],
  edges = [],
  analyticsData: propAnalyticsData
}) => {
  const { t } = useTranslation();
  const tabs = [
    { id: 'overview', label: t('analytics.overview'), icon: faChartLine },
    { id: 'realtime', label: t('analytics.realTime'), icon: faUsers },
    { id: 'conversion', label: t('analytics.conversion'), icon: faPercentage },
    { id: 'steps', label: t('analytics.steps'), icon: faStepForward },
    { id: 'dropoffs', label: t('analytics.dropoffs'), icon: faExclamationTriangle },
    { id: 'history', label: t('analytics.history'), icon: faHistory }
  ];
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [analyticsData, setAnalyticsData] = useState(null);
  const { addToast, ToastContainer } = useToast();
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds
  const [refreshTimer, setRefreshTimer] = useState(refreshInterval);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch analytics data
  const fetchAnalyticsData = useCallback(async () => {
    if (!funnelId) return;
    
    // If analytics data is provided as a prop, use that instead of fetching
    if (propAnalyticsData) {
      setAnalyticsData(propAnalyticsData);
      setRefreshTimer(refreshInterval);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Fetch data for the entire funnel or a specific node
      const endpoint = selectedNodeId 
        ? `/api/analytics/funnels/${funnelId}/nodes/${selectedNodeId}/realtime` 
        : `/api/analytics/funnels/${funnelId}/realtime`;
      
      const response = await fetch(endpoint);
      const data = await response.json();
      
      setAnalyticsData(data);
      setRefreshTimer(refreshInterval);
    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [funnelId, selectedNodeId, refreshInterval, propAnalyticsData]);

  // Initialize data and set up refresh timer
  useEffect(() => {
    if (isVisible && funnelId) {
      fetchAnalyticsData();
    }
  }, [isVisible, funnelId, selectedNodeId, fetchAnalyticsData]);

  // Handle auto-refresh countdown
  useEffect(() => {
    let timer;
    
    if (isVisible && autoRefresh && !isLoading) {
      timer = setInterval(() => {
        setRefreshTimer(prev => {
          if (prev <= 1) {
            fetchAnalyticsData();
            return refreshInterval;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isVisible, autoRefresh, isLoading, refreshInterval, fetchAnalyticsData]);

  // Handle manual refresh
  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  // Toggle auto-refresh
  const toggleAutoRefresh = () => {
    setAutoRefresh(prev => !prev);
  };

  // Change refresh interval
  const handleRefreshIntervalChange = (e) => {
    const newInterval = parseInt(e.target.value, 10);
    setRefreshInterval(newInterval);
    setRefreshTimer(newInterval);
  };

  // Toggle collapsed state
  const toggleCollapse = () => {
    setIsCollapsed(prev => !prev);
  };

  if (!isVisible) return null;

  return (
    <div className={`analytics-overlay ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="analytics-overlay-header">
        <div className="analytics-overlay-title">
          <FontAwesomeIcon icon={faChartLine} />
          <h3>{t('Real-Time Analytics')}</h3>
        </div>
        
        <div className="analytics-overlay-actions">
          <button 
            className="btn-icon" 
            onClick={toggleCollapse} 
            title={isCollapsed ? t('Expand') : t('Collapse')}
          >
            <FontAwesomeIcon icon={isCollapsed ? faChartBar : faClock} />
          </button>
          
          <button 
            className="btn-icon" 
            onClick={onClose} 
            title={t('Close')}
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
      </div>
      
      {!isCollapsed && (
        <>
          <div className="analytics-tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <FontAwesomeIcon icon={tab.icon} />
                {tab.label}
              </button>
            ))}
          </div>
          
          <div className="analytics-overlay-refresh">
            <div className="refresh-controls">
              <button 
                className="btn-refresh" 
                onClick={handleRefresh} 
                disabled={isLoading}
              >
                {t('Refresh Now')}
              </button>
              
              <div className="auto-refresh-toggle">
                <input 
                  type="checkbox" 
                  id="auto-refresh" 
                  checked={autoRefresh} 
                  onChange={toggleAutoRefresh} 
                />
                <label htmlFor="auto-refresh">{t('Auto-refresh')}</label>
              </div>
              
              <div className="refresh-interval">
                <select 
                  value={refreshInterval} 
                  onChange={handleRefreshIntervalChange}
                  disabled={!autoRefresh}
                >
                  <option value="10">10s</option>
                  <option value="30">30s</option>
                  <option value="60">1m</option>
                  <option value="300">5m</option>
                </select>
              </div>
            </div>
            
            {autoRefresh && (
              <div className="refresh-timer">
                {t('Refreshing in')} {refreshTimer}s
              </div>
            )}
          </div>
          
          <div className="analytics-overlay-content">
            {isLoading ? (
              <div className="analytics-loading">
                <div className="spinner"></div>
                <p>{t('Loading analytics data...')}</p>
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div className="tab-content">
                    <RealTimeStats 
                      data={analyticsData} 
                      selectedNodeId={selectedNodeId} 
                    />
                  </div>
                )}
                
                {activeTab === 'conversion' && (
                  <div className="tab-content">
                    <ConversionPathVisualizer 
                      analyticsData={analyticsData} 
                      nodes={nodes}
                      selectedNodeId={selectedNodeId}
                    />
                  </div>
                )}
                
                {activeTab === 'steps' && (
                  <div className="tab-content">
                    <StepConversionTracker
                      funnelId={funnelId}
                      nodes={nodes}
                      analyticsData={analyticsData}
                    />
                  </div>
                )}
                
                {activeTab === 'dropoffs' && (
                  <div className="tab-content">
                    <DropoffAnalyzer
                      funnelId={funnelId}
                      nodes={nodes}
                      edges={edges}
                      analyticsData={analyticsData}
                    />
                  </div>
                )}
                
                {activeTab === 'history' && (
                  <div className="tab-content">
                    <HistoricalComparison
                      funnelId={funnelId}
                      analyticsData={analyticsData}
                    />
                  </div>
                )}
                
                {activeTab === 'realtime' && (
                  <div className="analytics-tab-content">
                    <h4>{t('Current Visitors')}</h4>
                    <div className="visitors-stats">
                      <div className="stat-card">
                        <div className="stat-icon">
                          <FontAwesomeIcon icon={faUsers} />
                        </div>
                        <div className="stat-content">
                          <div className="stat-value">{analyticsData?.currentVisitors || 0}</div>
                          <div className="stat-label">{t('Active Users')}</div>
                        </div>
                      </div>
                      
                      <div className="stat-card">
                        <div className="stat-icon">
                          <FontAwesomeIcon icon={faEye} />
                        </div>
                        <div className="stat-content">
                          <div className="stat-value">{analyticsData?.pageViews?.today || 0}</div>
                          <div className="stat-label">{t('Today\'s Views')}</div>
                        </div>
                      </div>
                    </div>
                    
                    <h4>{t('Traffic Sources')}</h4>
                    <div className="traffic-sources">
                      {analyticsData?.trafficSources?.map((source, index) => (
                        <div key={index} className="source-item">
                          <div className="source-name">{source.name}</div>
                          <div className="source-bar">
                            <div 
                              className="source-bar-fill" 
                              style={{ width: `${source.percentage}%` }}
                            ></div>
                          </div>
                          <div className="source-value">{source.percentage}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {activeTab === 'conversions' && (
                  <div className="analytics-tab-content">
                    <h4>{t('Conversion Path')}</h4>
                    <ConversionPathVisualizer 
                      data={analyticsData?.conversionPath} 
                      nodes={nodes}
                    />
                    
                    <h4>{t('Conversion Rates')}</h4>
                    <div className="conversion-rates">
                      <div className="rate-card">
                        <div className="rate-label">{t('Overall')}</div>
                        <div className="rate-value">
                          {analyticsData?.conversionRates?.overall || 0}%
                        </div>
                      </div>
                      
                      <div className="rate-card">
                        <div className="rate-label">{t('Today')}</div>
                        <div className="rate-value">
                          {analyticsData?.conversionRates?.today || 0}%
                        </div>
                        <div className="rate-change">
                          {analyticsData?.conversionRates?.todayChange > 0 ? '+' : ''}
                          {analyticsData?.conversionRates?.todayChange || 0}%
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {activeTab === 'interactions' && (
                  <div className="analytics-tab-content">
                    <h4>{t('User Interactions')}</h4>
                    <div className="interaction-stats">
                      <div className="stat-card">
                        <div className="stat-label">{t('Avg. Time on Page')}</div>
                        <div className="stat-value">
                          {analyticsData?.interactions?.avgTimeOnPage || '0:00'}
                        </div>
                      </div>
                      
                      <div className="stat-card">
                        <div className="stat-label">{t('Bounce Rate')}</div>
                        <div className="stat-value">
                          {analyticsData?.interactions?.bounceRate || 0}%
                        </div>
                      </div>
                      
                      <div className="stat-card">
                        <div className="stat-label">{t('Scroll Depth')}</div>
                        <div className="stat-value">
                          {analyticsData?.interactions?.avgScrollDepth || 0}%
                        </div>
                      </div>
                    </div>
                    
                    <h4>{t('Popular Elements')}</h4>
                    <div className="popular-elements">
                      {analyticsData?.interactions?.popularElements?.map((element, index) => (
                        <div key={index} className="element-item">
                          <div className="element-name">{element.name}</div>
                          <div className="element-clicks">{element.clicks} {t('clicks')}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
      
      {isCollapsed && (
        <div className="analytics-mini-stats">
          <div className="mini-stat">
            <FontAwesomeIcon icon={faUsers} />
            <span>{analyticsData?.currentVisitors || 0}</span>
          </div>
          <div className="mini-stat">
            <FontAwesomeIcon icon={faExchangeAlt} />
            <span>{analyticsData?.conversionRates?.today || 0}%</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsOverlay;
