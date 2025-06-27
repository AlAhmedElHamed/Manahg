/**
 * StepConversionTracker.js
 * Component for tracking and visualizing step-by-step conversion metrics in funnels
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaChevronDown, FaChevronUp, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import './StepConversionTracker.css';

const StepConversionTracker = ({ funnelId, nodes, analyticsData }) => {
  const { t } = useTranslation();
  const [expandedSteps, setExpandedSteps] = useState({});
  const [stepData, setStepData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Toggle expanded state for a step
  const toggleStep = (stepId) => {
    setExpandedSteps(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };
  
  // Process analytics data to create step conversion metrics
  useEffect(() => {
    if (!analyticsData || !nodes) {
      setLoading(true);
      return;
    }
    
    try {
      // Process nodes to create ordered steps
      const orderedNodes = [...nodes].sort((a, b) => {
        // Sort by position Y to approximate funnel flow order
        return a.position.y - b.position.y;
      });
      
      // Filter to only include landing page nodes
      const landingPageNodes = orderedNodes.filter(node => node.type === 'landingPage');
      
      // Map nodes to step data with analytics
      const processedSteps = landingPageNodes.map((node, index) => {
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
          
        // Determine if this is a problem step (high drop-off)
        const isProblemStep = dropOffRate > 40;
        
        // Calculate conversion from previous step
        let conversionFromPrevious = 0;
        if (index > 0 && landingPageNodes[index - 1]) {
          const prevNodeAnalytics = analyticsData?.steps?.find(
            step => step.nodeId === landingPageNodes[index - 1].id
          );
          
          if (prevNodeAnalytics && prevNodeAnalytics.completions > 0) {
            conversionFromPrevious = ((nodeAnalytics.views / prevNodeAnalytics.completions) * 100).toFixed(1);
          }
        }
        
        // Format time spent
        const formatTimeSpent = (seconds) => {
          if (!seconds) return '0s';
          if (seconds < 60) return `${seconds}s`;
          const minutes = Math.floor(seconds / 60);
          const remainingSeconds = seconds % 60;
          return `${minutes}m ${remainingSeconds}s`;
        };
        
        return {
          id: node.id,
          stepNumber: index + 1,
          name: node.data?.label || `Step ${index + 1}`,
          views: nodeAnalytics.views || 0,
          completions: nodeAnalytics.completions || 0,
          dropOffs: nodeAnalytics.dropOffs || 0,
          dropOffRate,
          conversionRate: nodeAnalytics.conversionRate || 0,
          conversionFromPrevious,
          timeSpent: formatTimeSpent(nodeAnalytics.timeSpent || 0),
          avgTimeSpent: nodeAnalytics.views > 0 
            ? formatTimeSpent(Math.round((nodeAnalytics.timeSpent || 0) / nodeAnalytics.views)) 
            : '0s',
          isProblemStep,
          issues: nodeAnalytics.issues || [],
          recommendations: nodeAnalytics.recommendations || [],
          events: nodeAnalytics.events || []
        };
      });
      
      setStepData(processedSteps);
      setLoading(false);
    } catch (err) {
      console.error('Error processing step conversion data:', err);
      setError('Failed to process conversion data');
      setLoading(false);
    }
  }, [analyticsData, nodes]);
  
  if (loading) {
    return (
      <div className="step-conversion-tracker loading">
        <div className="loading-spinner"></div>
        <p>{t('Loading step conversion data...')}</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="step-conversion-tracker error">
        <FaExclamationTriangle />
        <p>{error}</p>
      </div>
    );
  }
  
  if (!stepData || stepData.length === 0) {
    return (
      <div className="step-conversion-tracker empty">
        <p>{t('No step conversion data available')}</p>
        <small>{t('Add pages to your funnel to track step-by-step conversions')}</small>
      </div>
    );
  }
  
  return (
    <div className="step-conversion-tracker">
      <div className="tracker-header">
        <h3>{t('Step-by-Step Conversion Tracking')}</h3>
        <div className="tracker-legend">
          <span className="legend-item">
            <span className="legend-color good"></span> {t('Good')}
          </span>
          <span className="legend-item">
            <span className="legend-color average"></span> {t('Average')}
          </span>
          <span className="legend-item">
            <span className="legend-color poor"></span> {t('Poor')}
          </span>
        </div>
      </div>
      
      <div className="steps-container">
        {stepData.map((step, index) => {
          // Determine conversion rate class
          const getConversionClass = (rate) => {
            if (rate >= 70) return 'good';
            if (rate >= 40) return 'average';
            return 'poor';
          };
          
          const conversionClass = getConversionClass(step.conversionRate);
          const isExpanded = expandedSteps[step.id] || false;
          
          return (
            <div 
              key={step.id} 
              className={`step-item ${step.isProblemStep ? 'problem-step' : ''} ${isExpanded ? 'expanded' : ''}`}
            >
              <div 
                className="step-header" 
                onClick={() => toggleStep(step.id)}
              >
                <div className="step-info">
                  <span className="step-number">{step.stepNumber}</span>
                  <h4 className="step-name">{step.name}</h4>
                  {step.isProblemStep && (
                    <span className="problem-indicator" title={t('High drop-off rate')}>
                      <FaExclamationTriangle />
                    </span>
                  )}
                </div>
                
                <div className="step-metrics">
                  <div className="metric">
                    <span className="metric-label">{t('Views')}</span>
                    <span className="metric-value">{step.views.toLocaleString()}</span>
                  </div>
                  
                  <div className="metric">
                    <span className="metric-label">{t('Completions')}</span>
                    <span className="metric-value">{step.completions.toLocaleString()}</span>
                  </div>
                  
                  <div className="metric">
                    <span className="metric-label">{t('Drop-offs')}</span>
                    <span className="metric-value">{step.dropOffs.toLocaleString()}</span>
                  </div>
                  
                  <div className={`metric conversion-rate ${conversionClass}`}>
                    <span className="metric-label">{t('Conversion')}</span>
                    <span className="metric-value">{step.conversionRate}%</span>
                  </div>
                  
                  <div className="expand-indicator">
                    {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                  </div>
                </div>
              </div>
              
              {isExpanded && (
                <div className="step-details">
                  <div className="details-grid">
                    <div className="detail-card">
                      <h5>{t('Time Metrics')}</h5>
                      <div className="detail-item">
                        <span className="detail-label">{t('Total Time Spent')}</span>
                        <span className="detail-value">{step.timeSpent}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">{t('Avg. Time per Visit')}</span>
                        <span className="detail-value">{step.avgTimeSpent}</span>
                      </div>
                    </div>
                    
                    <div className="detail-card">
                      <h5>{t('Conversion Metrics')}</h5>
                      <div className="detail-item">
                        <span className="detail-label">{t('Drop-off Rate')}</span>
                        <span className={`detail-value ${step.dropOffRate > 40 ? 'poor' : step.dropOffRate > 20 ? 'average' : 'good'}`}>
                          {step.dropOffRate}%
                        </span>
                      </div>
                      {index > 0 && (
                        <div className="detail-item">
                          <span className="detail-label">{t('From Previous Step')}</span>
                          <span className={`detail-value ${step.conversionFromPrevious < 40 ? 'poor' : step.conversionFromPrevious < 70 ? 'average' : 'good'}`}>
                            {step.conversionFromPrevious}%
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {step.events && step.events.length > 0 && (
                      <div className="detail-card full-width">
                        <h5>{t('User Events')}</h5>
                        <div className="events-list">
                          {step.events.map((event, i) => (
                            <div key={i} className="event-item">
                              <span className="event-name">{event.name}</span>
                              <span className="event-count">{event.count.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {step.isProblemStep && step.recommendations && step.recommendations.length > 0 && (
                      <div className="detail-card full-width recommendations">
                        <h5>{t('Recommendations')}</h5>
                        <ul className="recommendations-list">
                          {step.recommendations.map((rec, i) => (
                            <li key={i} className="recommendation-item">
                              <FaInfoCircle />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {index < stepData.length - 1 && (
                <div className="step-connector">
                  <div className="connector-line"></div>
                  <div className="connector-label">
                    {stepData[index + 1].conversionFromPrevious}% {t('proceed to next step')}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepConversionTracker;
