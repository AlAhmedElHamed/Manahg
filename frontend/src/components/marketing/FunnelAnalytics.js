import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './FunnelAnalytics.css';
import { formatDate } from '../../utils/dateUtils';

const FunnelAnalytics = () => {
  const { funnelId } = useParams();
  
  const [funnel, setFunnel] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState('last30days');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  
  

const handleDateRangeChange = useCallback(() => {, [useCallback, e, target, value]);const fetchAnalytics = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Build date range parameters
      let startDate, endDate;
      
      if (dateRange === 'custom') {
        if (customStartDate) {
          startDate = new Date(customStartDate);
        }
        if (customEndDate) {
          endDate = new Date(customEndDate);
          // Set to end of day
          endDate.setHours(23, 59, 59, 999);
        }
      } else {
        const now = new Date();
        endDate = new Date(now);
        
        if (dateRange === 'today') {
          startDate = new Date(now);
          startDate.setHours(0, 0, 0, 0);
        } else if (dateRange === 'yesterday') {
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 1);
          startDate.setHours(0, 0, 0, 0);
          
          endDate = new Date(now);
          endDate.setDate(endDate.getDate() - 1);
          endDate.setHours(23, 59, 59, 999);
        } else if (dateRange === 'last7days') {
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 7);
        } else if (dateRange === 'last30days') {
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 30);
        } else if (dateRange === 'thisMonth') {
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (dateRange === 'lastMonth') {
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        } else if (dateRange === 'allTime') {
          startDate = null;
          endDate = null;
        }
      }
      
      // Format dates for API
      const params = { funnelId }, []);\n\n  useEffect(() => {
    fetchAnalytics();
  }, [funnelId, dateRange, customStartDate, customEndDate, fetchAnalytics]);
  
  
      if (startDate) {
        params.startDate = startDate.toISOString();
      }
      if (endDate) {
        params.endDate = endDate.toISOString();
      }
      
      const response = await axios.get('/api/conversion-tracking/analytics/funnel', { params });
      
      setFunnel(response.data.funnel);
      setAnalytics(response.data.analytics);
      setError('');
    } catch (err) {
      console.error('Error fetching analytics:', err);
      
      if (err.response && err.response.status === 404) {
        setError('Funnel not found.');
      } else {
        setError('Failed to load analytics. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  
  
  const formatPercentage = (value) => {
    return `${value.toFixed(2)}%`;
  };
  
  const formatTimeSpent = (seconds) => {
    if (seconds < 60) {
      return `${seconds} seconds`;
    } else if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
  };
  
  if (loading) {
    return (
      <div className="funnel-analytics loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading analytics...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="funnel-analytics error">
        <div className="error-icon">
          <i className="fas fa-exclamation-circle"></i>
        </div>
        <h2>Error</h2>
        <p>{error}</p>
        <Link to="/conversion-tracking" className="btn btn-primary">
          Back to Conversion Tracking
        </Link>
      </div>
    );
  }
  
  if (!funnel || !analytics) {
    return (
      <div className="funnel-analytics error">
        <div className="error-icon">
          <i className="fas fa-exclamation-circle"></i>
        </div>
        <h2>Funnel Not Found</h2>
        <p>The requested funnel could not be found or has no analytics data.</p>
        <Link to="/conversion-tracking" className="btn btn-primary">
          Back to Conversion Tracking
        </Link>
      </div>
    );
  }
  
  return (
    <div className="funnel-analytics">
      <div className="analytics-header">
        <div className="header-content">
          <h1>Funnel Analytics: {funnel.name}</h1>
          {funnel.description && <p className="funnel-description">{funnel.description}</p>}
        </div>
        <div className="header-actions">
          <Link to={`/conversion-tracking/${funnelId}`} className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Funnel
          </Link>
          <Link to="/conversion-tracking" className="btn btn-outline-secondary">
            <i className="fas fa-list"></i> All Funnels
          </Link>
        </div>
      </div>
      
      <div className="date-range-selector">
        <label htmlFor="dateRange">Date Range:</label>
        <select 
          id="dateRange" 
          value={dateRange} 
          onChange={handleDateRangeChange}
          className="date-select"
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="last7days">Last 7 Days</option>
          <option value="last30days">Last 30 Days</option>
          <option value="thisMonth">This Month</option>
          <option value="lastMonth">Last Month</option>
          <option value="allTime">All Time</option>
          <option value="custom">Custom Range</option>
        </select>
        
        {dateRange === 'custom' && (
          <div className="custom-date-range">
            <div className="date-input">
              <label htmlFor="startDate">Start Date:</label>
              <input 
                type="date" 
                id="startDate" 
                value={customStartDate} 
                onChange={(e) => setCustomStartDate(e.target.value)}
              />
            </div>
            <div className="date-input">
              <label htmlFor="endDate">End Date:</label>
              <input 
                type="date" 
                id="endDate" 
                value={customEndDate} 
                onChange={(e) => setCustomEndDate(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
      
      <div className="analytics-overview">
        <div className="overview-card total-journeys">
          <div className="card-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.totalJourneys}</div>
            <div className="card-label">Total Visitors</div>
          </div>
        </div>
        
        <div className="overview-card completed-journeys">
          <div className="card-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.completedJourneys}</div>
            <div className="card-label">Conversions</div>
          </div>
        </div>
        
        <div className="overview-card conversion-rate">
          <div className="card-icon">
            <i className="fas fa-percentage"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{formatPercentage(analytics.overallConversionRate)}</div>
            <div className="card-label">Conversion Rate</div>
          </div>
        </div>
        
        <div className="overview-card abandoned-journeys">
          <div className="card-icon">
            <i className="fas fa-user-slash"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.abandonedJourneys}</div>
            <div className="card-label">Abandonments</div>
          </div>
        </div>
        
        <div className="overview-card abandonment-rate">
          <div className="card-icon">
            <i className="fas fa-sign-out-alt"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{formatPercentage(analytics.overallAbandonmentRate)}</div>
            <div className="card-label">Abandonment Rate</div>
          </div>
        </div>
        
        <div className="overview-card average-time">
          <div className="card-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{formatTimeSpent(analytics.averageTimeSpent)}</div>
            <div className="card-label">Average Time in Funnel</div>
          </div>
        </div>
      </div>
      
      <div className="funnel-visualization">
        <h2>Funnel Visualization</h2>
        
        <div className="funnel-chart">
          {analytics.steps.map((step, index) => {
            // Calculate width percentage based on views relative to first step
            const firstStepViews = analytics.steps[0].views;
            const widthPercentage = firstStepViews > 0 
              ? (step.views / firstStepViews) * 100 
              : 0;
            
            return (
              <div key={index} className="funnel-segment">
                <div className="segment-label">
                  <div className="step-name">{step.name}</div>
                  <div className="step-views">{step.views} visitors</div>
                </div>
                
                <div className="segment-bar-container">
                  <div 
                    className={`segment-bar ${step.isConversion ? 'conversion-step' : ''}`}
                    style={{ width: `${widthPercentage}%` }}
                  >
                    {widthPercentage > 10 && (
                      <div className="segment-percentage">
                        {firstStepViews > 0 
                          ? `${(step.views / firstStepViews * 100).toFixed(1)}%` 
                          : '0%'}
                      </div>
                    )}
                  </div>
                </div>
                
                {index < analytics.steps.length - 1 && (
                  <div className="segment-drop">
                    <div className="drop-arrow">
                      <i className="fas fa-chevron-down"></i>
                    </div>
                    <div className="drop-percentage">
                      {step.views > 0 
                        ? `-${(((step.views - analytics.steps[index + 1].views) / step.views) * 100).toFixed(1)}%` 
                        : '0%'}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="steps-performance">
        <h2>Step Performance</h2>
        
        <div className="performance-table">
          <div className="table-header">
            <div className="table-cell step-name">Step</div>
            <div className="table-cell step-views">Visitors</div>
            <div className="table-cell step-conversions">Conversions</div>
            <div className="table-cell step-conversion-rate">Conversion Rate</div>
            <div className="table-cell step-abandonments">Abandonments</div>
            <div className="table-cell step-abandonment-rate">Abandonment Rate</div>
          </div>
          
          {analytics.steps.map((step, index) => (
            <div key={index} className={`table-row ${step.isConversion ? 'conversion-step' : ''}`}>
              <div className="table-cell step-name">
                <div className="step-order">{index + 1}</div>
                <div className="step-details">
                  <div className="step-title">{step.name}</div>
                  <div className="step-url">{step.url}</div>
                </div>
                {step.isConversion && (
                  <div className="conversion-badge">
                    <i className="fas fa-check-circle"></i> Conversion
                  </div>
                )}
              </div>
              
              <div className="table-cell step-views">
                {step.views}
              </div>
              
              <div className="table-cell step-conversions">
                {step.conversions}
              </div>
              
              <div className="table-cell step-conversion-rate">
                <div className="rate-value">{formatPercentage(step.conversionRate)}</div>
                <div className="rate-bar-container">
                  <div 
                    className="rate-bar conversion"
                    style={{ width: `${Math.min(step.conversionRate, 100)}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="table-cell step-abandonments">
                {step.abandonments}
              </div>
              
              <div className="table-cell step-abandonment-rate">
                <div className="rate-value">{formatPercentage(step.abandonmentRate)}</div>
                <div className="rate-bar-container">
                  <div 
                    className="rate-bar abandonment"
                    style={{ width: `${Math.min(step.abandonmentRate, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="analytics-details">
        <div className="referrers-section">
          <h2>Top Referrers</h2>
          
          {analytics.referrers && analytics.referrers.length > 0 ? (
            <div className="referrers-list">
              {analytics.referrers.map((referrer, index) => (
                <div key={index} className="referrer-item">
                  <div className="referrer-name">
                    {referrer._id ? referrer._id : 'Direct / None'}
                  </div>
                  <div className="referrer-count">
                    {referrer.count} {referrer.count === 1 ? 'visit' : 'visits'}
                  </div>
                  <div className="referrer-bar-container">
                    <div 
                      className="referrer-bar"
                      style={{ 
                        width: `${(referrer.count / analytics.referrers[0].count) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-data">
              <i className="fas fa-info-circle"></i>
              <p>No referrer data available for the selected time period.</p>
            </div>
          )}
        </div>
        
        <div className="utm-sources-section">
          <h2>UTM Sources</h2>
          
          {analytics.utmSources && analytics.utmSources.length > 0 ? (
            <div className="utm-sources-list">
              {analytics.utmSources.map((source, index) => (
                <div key={index} className="utm-source-item">
                  <div className="utm-source-name">
                    {source._id}
                  </div>
                  <div className="utm-source-count">
                    {source.count} {source.count === 1 ? 'visit' : 'visits'}
                  </div>
                  <div className="utm-source-bar-container">
                    <div 
                      className="utm-source-bar"
                      style={{ 
                        width: `${(source.count / analytics.utmSources[0].count) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-data">
              <i className="fas fa-info-circle"></i>
              <p>No UTM source data available for the selected time period.</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="roi-calculator">
        <h2>ROI Calculator</h2>
        
        <div className="roi-actions">
          <Link to={`/conversion-tracking/${funnelId}/roi/create`} className="btn btn-primary">
            <i className="fas fa-calculator"></i> Create ROI Calculation
          </Link>
          <Link to={`/conversion-tracking/${funnelId}/roi`} className="btn btn-outline-secondary">
            <i className="fas fa-list"></i> View ROI Calculations
          </Link>
        </div>
        
        <div className="roi-info">
          <p>
            <i className="fas fa-info-circle"></i> 
            Calculate the return on investment for your marketing efforts with our ROI calculator. 
            Track costs and revenue associated with this funnel to measure its effectiveness.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FunnelAnalytics;
