/**
 * DropoffAnalyzer.js
 * Component for analyzing funnel drop-off points and providing alerts and recommendations
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaExclamationTriangle, 
  FaInfoCircle, 
  FaArrowDown, 
  FaChartLine, 
  FaLightbulb,
  FaBell,
  FaBellSlash
} from 'react-icons/fa';
import './DropoffAnalyzer.css';

const DropoffAnalyzer = ({ funnelId, nodes, edges, analyticsData }) => {
  const { t } = useTranslation();
  const [dropoffPoints, setDropoffPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alertThreshold, setAlertThreshold] = useState(30); // Default threshold for alerts (%)
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  
  // Process analytics data to identify drop-off points
  useEffect(() => {
    if (!analyticsData || !nodes || nodes.length === 0) {
      setLoading(true);
      return;
    }
    
    try {
      // Process nodes to create ordered steps
      const orderedNodes = [...nodes].sort((a, b) => {
        // Sort by position Y to approximate funnel flow order
        return a.position.y - b.position.y;
      });
      
      // Filter to only include landing page nodes (where drop-offs occur)
      const landingPageNodes = orderedNodes.filter(node => node.type === 'landingPage');
      
      // Analyze drop-off points
      const analyzedDropoffs = landingPageNodes.map((node, index) => {
        // Find analytics for this node
        const nodeAnalytics = analyticsData?.steps?.find(step => step.nodeId === node.id) || {
          views: 0,
          completions: 0,
          dropOffs: 0,
          timeSpent: 0,
          conversionRate: 0
        };
        
        // Calculate drop-off rate
        const dropOffRate = nodeAnalytics.views > 0 
          ? ((nodeAnalytics.dropOffs / nodeAnalytics.views) * 100).toFixed(1) 
          : 0;
        
        // Calculate conversion from previous step
        let conversionFromPrevious = 100;
        if (index > 0 && landingPageNodes[index - 1]) {
          const prevNodeAnalytics = analyticsData?.steps?.find(
            step => step.nodeId === landingPageNodes[index - 1].id
          );
          
          if (prevNodeAnalytics && prevNodeAnalytics.completions > 0) {
            conversionFromPrevious = ((nodeAnalytics.views / prevNodeAnalytics.completions) * 100).toFixed(1);
          }
        }
        
        // Determine severity level based on drop-off rate
        let severity = 'low';
        if (dropOffRate > 60) severity = 'critical';
        else if (dropOffRate > 40) severity = 'high';
        else if (dropOffRate > 20) severity = 'medium';
        
        // Generate recommendations based on drop-off patterns
        const recommendations = generateRecommendations(nodeAnalytics, node, dropOffRate);
        
        // Determine if this is an alert-worthy drop-off point
        const isAlertWorthy = parseFloat(dropOffRate) >= alertThreshold;
        
        return {
          id: node.id,
          stepNumber: index + 1,
          name: node.data?.label || `Step ${index + 1}`,
          dropOffRate: parseFloat(dropOffRate),
          conversionRate: nodeAnalytics.conversionRate || 0,
          conversionFromPrevious: parseFloat(conversionFromPrevious),
          views: nodeAnalytics.views || 0,
          dropOffs: nodeAnalytics.dropOffs || 0,
          severity,
          isAlertWorthy,
          recommendations,
          timeMetrics: {
            avgTimeOnPage: nodeAnalytics.avgTimeOnPage || 0,
            bounceRate: nodeAnalytics.bounceRate || 0
          }
        };
      });
      
      // Filter to only include significant drop-off points (above 10%)
      const significantDropoffs = analyzedDropoffs.filter(point => point.dropOffRate > 10);
      
      // Sort by severity and drop-off rate
      const sortedDropoffs = significantDropoffs.sort((a, b) => {
        const severityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
        if (severityOrder[a.severity] !== severityOrder[b.severity]) {
          return severityOrder[b.severity] - severityOrder[a.severity];
        }
        return b.dropOffRate - a.dropOffRate;
      });
      
      setDropoffPoints(sortedDropoffs);
      setLoading(false);
    } catch (err) {
      console.error('Error analyzing drop-off points:', err);
      setError('Failed to analyze drop-off points');
      setLoading(false);
    }
  }, [analyticsData, nodes, alertThreshold]);
  
  // Generate recommendations based on drop-off patterns
  const generateRecommendations = (analytics, node, dropOffRate) => {
    const recommendations = [];
    
    // Basic recommendations based on drop-off rate
    if (dropOffRate > 60) {
      recommendations.push(t('analytics.criticalDropoffRecommendation'));
      recommendations.push(t('analytics.redesignPageRecommendation'));
    } else if (dropOffRate > 40) {
      recommendations.push(t('analytics.highDropoffRecommendation'));
      recommendations.push(t('analytics.improveCTARecommendation'));
    } else if (dropOffRate > 20) {
      recommendations.push(t('analytics.mediumDropoffRecommendation'));
    }
    
    // Specific recommendations based on analytics patterns
    if (analytics.avgTimeOnPage && analytics.avgTimeOnPage < 10) {
      recommendations.push(t('analytics.lowEngagementRecommendation'));
    }
    
    if (analytics.bounceRate && analytics.bounceRate > 70) {
      recommendations.push(t('analytics.highBounceRecommendation'));
    }
    
    // Add page-specific recommendations based on node type/content
    if (node.data?.pageType === 'sales') {
      recommendations.push(t('analytics.salesPageRecommendation'));
    } else if (node.data?.pageType === 'opt-in') {
      recommendations.push(t('analytics.optinPageRecommendation'));
    }
    
    return recommendations;
  };
  
  // Toggle alerts enabled/disabled
  const toggleAlerts = () => {
    setAlertsEnabled(!alertsEnabled);
  };
  
  // Handle alert threshold change
  const handleThresholdChange = (e) => {
    setAlertThreshold(parseInt(e.target.value, 10));
  };
  
  if (loading) {
    return (
      <div className="dropoff-analyzer loading">
        <div className="loading-spinner"></div>
        <p>{t('Loading drop-off analysis...')}</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dropoff-analyzer error">
        <FaExclamationTriangle />
        <p>{error}</p>
      </div>
    );
  }
  
  if (!dropoffPoints || dropoffPoints.length === 0) {
    return (
      <div className="dropoff-analyzer empty">
        <FaInfoCircle />
        <p>{t('No significant drop-off points detected')}</p>
        <small>{t('Your funnel is performing well or has insufficient data')}</small>
      </div>
    );
  }
  
  return (
    <div className="dropoff-analyzer">
      <div className="analyzer-header">
        <h3>
          <FaArrowDown className="icon-dropoff" />
          {t('Drop-off Analysis')}
        </h3>
        
        <div className="analyzer-controls">
          <div className="threshold-control">
            <label htmlFor="alert-threshold">{t('Alert Threshold')}:</label>
            <select 
              id="alert-threshold" 
              value={alertThreshold} 
              onChange={handleThresholdChange}
            >
              <option value="10">10%</option>
              <option value="20">20%</option>
              <option value="30">30%</option>
              <option value="40">40%</option>
              <option value="50">50%</option>
            </select>
          </div>
          
          <button 
            className={`toggle-alerts-btn ${alertsEnabled ? 'enabled' : 'disabled'}`}
            onClick={toggleAlerts}
            title={alertsEnabled ? t('Disable Alerts') : t('Enable Alerts')}
          >
            {alertsEnabled ? <FaBell /> : <FaBellSlash />}
          </button>
        </div>
      </div>
      
      <div className="dropoff-points">
        {dropoffPoints.map((point) => (
          <div 
            key={point.id} 
            className={`dropoff-point ${point.severity} ${point.isAlertWorthy && alertsEnabled ? 'alert' : ''}`}
          >
            <div className="point-header">
              <div className="point-info">
                <span className="step-number">{point.stepNumber}</span>
                <h4>{point.name}</h4>
                {point.isAlertWorthy && alertsEnabled && (
                  <span className="alert-badge" title={t('Alert: High Drop-off')}>
                    <FaExclamationTriangle />
                  </span>
                )}
              </div>
              
              <div className="dropoff-metrics">
                <div className="metric dropoff-rate">
                  <span className="metric-label">{t('Drop-off Rate')}</span>
                  <span className="metric-value">{point.dropOffRate}%</span>
                </div>
                
                <div className="metric conversion-rate">
                  <span className="metric-label">{t('Conversion')}</span>
                  <span className="metric-value">{point.conversionRate}%</span>
                </div>
              </div>
            </div>
            
            <div className="point-details">
              <div className="stats-row">
                <div className="stat">
                  <span className="stat-label">{t('Views')}</span>
                  <span className="stat-value">{point.views.toLocaleString()}</span>
                </div>
                
                <div className="stat">
                  <span className="stat-label">{t('Drop-offs')}</span>
                  <span className="stat-value">{point.dropOffs.toLocaleString()}</span>
                </div>
                
                {point.stepNumber > 1 && (
                  <div className="stat">
                    <span className="stat-label">{t('From Previous')}</span>
                    <span className="stat-value">{point.conversionFromPrevious}%</span>
                  </div>
                )}
              </div>
              
              {point.recommendations && point.recommendations.length > 0 && (
                <div className="recommendations">
                  <h5>
                    <FaLightbulb />
                    {t('Recommendations')}
                  </h5>
                  <ul>
                    {point.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="action-buttons">
                <button className="btn-optimize">
                  <FaChartLine />
                  {t('Optimize')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DropoffAnalyzer;
