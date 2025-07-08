/**
 * Optimized Dashboard Example
 * 
 * This component demonstrates how to use the new optimization utilities:
 * - optimizedDataFetching for efficient API calls with caching
 * - enhancedErrorHandling for consistent error management
 * - loadingStates for comprehensive loading indicators
 */

import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUsers, FaDollarSign, FaChartLine, FaRefresh } from 'react-icons/fa';

// Import optimization utilities
import { useOptimizedFetch, useBatchFetch } from '../../utils/optimizedDataFetching';
import { useEnhancedErrorHandling } from '../../utils/enhancedErrorHandling';
import {
  useLoadingState,
  LoadingOverlay,
  SkeletonCard,
  StatusIndicator,
  LoadingButton,
  LOADING_TYPES
} from '../../utils/loadingStates';

// Import services
import { getDashboardStats, getRecentActivity } from '../../services/adminService';
import analyticsService from '../../services/analyticsService';

const OptimizedDashboardExample = () => {
  const { t } = useTranslation('dashboard');
  
  // Enhanced error handling
  const errorHandling = useEnhancedErrorHandling({
    context: { component: 'OptimizedDashboardExample' },
    fallbackData: {
      stats: { totalUsers: 0, revenue: 0, growth: 0 },
      activity: [],
      analytics: {}
    }
  });
  
  // Loading state management
  const loadingState = useLoadingState({
    initialLoading: true
  });
  
  // Optimized single data fetch with caching
  const {
    data: dashboardStats,
    loading: statsLoading,
    error: statsError,
    refresh: refreshStats
  } = useOptimizedFetch(
    () => getDashboardStats({ timeRange: '30d' }),
    [], // dependencies
    {
      cacheKey: 'dashboard_stats_30d',
      cacheDuration: 5 * 60 * 1000, // 5 minutes
      retryAttempts: 3,
      fallbackData: { totalUsers: 0, revenue: 0, growth: 0 },
      onError: errorHandling.handleError,
      onSuccess: (data) => {
        console.log('Dashboard stats loaded successfully:', data);
      }
    }
  );
  
  // Batch fetch multiple data sources
  const {
    data: batchData,
    loading: batchLoading,
    errors: batchErrors,
    refresh: refreshBatch
  } = useBatchFetch([
    {
      key: 'activity',
      fetchFunction: () => getRecentActivity({ limit: 10 }),
      cacheKey: 'recent_activity_10',
      cacheDuration: 2 * 60 * 1000, // 2 minutes
      fallbackData: []
    },
    {
      key: 'analytics',
      fetchFunction: () => analyticsService.getPlatformAnalytics(),
      cacheKey: 'platform_analytics',
      cacheDuration: 10 * 60 * 1000, // 10 minutes
      fallbackData: {}
    }
  ]);
  
  // Handle manual refresh
  const handleRefresh = useCallback(async () => {
    try {
      loadingState.setLoading(LOADING_TYPES.REFRESHING, true, 'Refreshing dashboard data...');
      
      // Refresh all data sources
      await Promise.all([
        refreshStats(),
        refreshBatch()
      ]);
      
      loadingState.setSuccess('Dashboard refreshed successfully!');
    } catch (error) {
      errorHandling.handleError(error, { action: 'manual_refresh' });
      loadingState.setError('Failed to refresh dashboard');
    }
  }, [refreshStats, refreshBatch, loadingState, errorHandling]);
  
  // Handle data export (example of form submission with loading)
  const handleExportData = useCallback(async () => {
    try {
      loadingState.setLoading(LOADING_TYPES.SUBMITTING, true, 'Exporting data...');
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      loadingState.setSuccess('Data exported successfully!');
    } catch (error) {
      errorHandling.handleError(error, { action: 'export_data' });
      loadingState.setError('Failed to export data');
    }
  }, [loadingState, errorHandling]);
  
  // Render loading skeleton while initial data is loading
  if (statsLoading || batchLoading) {
    return (
      <div className="optimized-dashboard">
        <div className="dashboard-header">
          <h1>{t('dashboard.title', 'Dashboard')}</h1>
          <StatusIndicator 
            status={loadingState.status} 
            message={loadingState.message} 
          />
        </div>
        
        <div className="dashboard-grid">
          <SkeletonCard className="stats-card" />
          <SkeletonCard className="stats-card" />
          <SkeletonCard className="stats-card" />
          <SkeletonCard className="chart-card" height="300px" />
        </div>
      </div>
    );
  }
  
  // Handle errors with fallback UI
  if (statsError || Object.keys(batchErrors).length > 0) {
    return (
      <div className="optimized-dashboard">
        <div className="dashboard-header">
          <h1>{t('dashboard.title', 'Dashboard')}</h1>
          <LoadingButton
            onClick={handleRefresh}
            loading={loadingState.loadingStates[LOADING_TYPES.REFRESHING]}
            loadingText="Refreshing..."
          >
            <FaRefresh /> Retry
          </LoadingButton>
        </div>
        
        <div className="error-state">
          <h3>Unable to load dashboard data</h3>
          <p>Please check your connection and try again.</p>
          {errorHandling.error && (
            <details>
              <summary>Error Details</summary>
              <pre>{errorHandling.error.userMessage}</pre>
            </details>
          )}
        </div>
      </div>
    );
  }
  
  // Main dashboard render
  return (
    <LoadingOverlay
      isVisible={loadingState.loadingStates[LOADING_TYPES.REFRESHING]}
      message={loadingState.message}
      type={LOADING_TYPES.REFRESHING}
    >
      <div className="optimized-dashboard">
        <div className="dashboard-header">
          <h1>{t('dashboard.title', 'Dashboard')}</h1>
          
          <div className="dashboard-actions">
            <StatusIndicator 
              status={loadingState.status} 
              message={loadingState.message} 
            />
            
            <LoadingButton
              onClick={handleRefresh}
              loading={loadingState.loadingStates[LOADING_TYPES.REFRESHING]}
              loadingText="Refreshing..."
              className="refresh-btn"
            >
              <FaRefresh /> Refresh
            </LoadingButton>
            
            <LoadingButton
              onClick={handleExportData}
              loading={loadingState.loadingStates[LOADING_TYPES.SUBMITTING]}
              loadingText="Exporting..."
              className="export-btn"
            >
              Export Data
            </LoadingButton>
          </div>
        </div>
        
        <div className="dashboard-grid">
          {/* Stats Cards */}
          <div className="stats-card">
            <div className="stats-icon">
              <FaUsers />
            </div>
            <div className="stats-content">
              <h3>{t('dashboard.totalUsers', 'Total Users')}</h3>
              <p className="stats-value">
                {(dashboardStats?.users?.total || 0).toLocaleString()}
              </p>
              <p className="stats-change positive">
                +{dashboardStats?.users?.growth || 0}% this month
              </p>
            </div>
          </div>
          
          <div className="stats-card">
            <div className="stats-icon">
              <FaDollarSign />
            </div>
            <div className="stats-content">
              <h3>{t('dashboard.revenue', 'Revenue')}</h3>
              <p className="stats-value">
                ${(dashboardStats?.revenue?.total || 0).toLocaleString()}
              </p>
              <p className="stats-change positive">
                +{dashboardStats?.revenue?.growth || 0}% this month
              </p>
            </div>
          </div>
          
          <div className="stats-card">
            <div className="stats-icon">
              <FaChartLine />
            </div>
            <div className="stats-content">
              <h3>{t('dashboard.analytics', 'Analytics')}</h3>
              <p className="stats-value">
                {(batchData.analytics?.pageViews || 0).toLocaleString()}
              </p>
              <p className="stats-change">
                Page views this month
              </p>
            </div>
          </div>
          
          {/* Recent Activity */}
          <div className="activity-card">
            <h3>{t('dashboard.recentActivity', 'Recent Activity')}</h3>
            <div className="activity-list">
              {(batchData.activity || []).slice(0, 5).map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-content">
                    <p className="activity-title">{activity.title || 'Activity'}</p>
                    <p className="activity-time">
                      {activity.createdAt ? new Date(activity.createdAt).toLocaleDateString() : 'Recently'}
                    </p>
                  </div>
                </div>
              ))}
              
              {(!batchData.activity || batchData.activity.length === 0) && (
                <p className="no-activity">{t('dashboard.noActivity', 'No recent activity')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </LoadingOverlay>
  );
};

export default OptimizedDashboardExample;

// CSS styles (would typically be in a separate .css file)
const styles = `
.optimized-dashboard {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.dashboard-header h1 {
  margin: 0;
  color: #1f2937;
  font-size: 2rem;
  font-weight: 700;
}

.dashboard-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.stats-card {
  background: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stats-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.5rem;
  background: #3b82f6;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.stats-content h3 {
  margin: 0 0 0.5rem 0;
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stats-value {
  margin: 0 0 0.25rem 0;
  color: #1f2937;
  font-size: 1.875rem;
  font-weight: 700;
}

.stats-change {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.stats-change.positive {
  color: #10b981;
}

.activity-card {
  background: white;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  grid-column: 1 / -1;
}

.activity-card h3 {
  margin: 0 0 1rem 0;
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 600;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.activity-item {
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
}

.activity-title {
  margin: 0 0 0.25rem 0;
  color: #1f2937;
  font-weight: 500;
}

.activity-time {
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
}

.no-activity {
  text-align: center;
  color: #6b7280;
  font-style: italic;
  margin: 2rem 0;
}

.error-state {
  text-align: center;
  padding: 3rem 1rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.error-state h3 {
  color: #ef4444;
  margin-bottom: 0.5rem;
}

.error-state p {
  color: #6b7280;
  margin-bottom: 1.5rem;
}

.refresh-btn {
  background-color: #6b7280;
}

.refresh-btn:hover:not(:disabled) {
  background-color: #4b5563;
}

.export-btn {
  background-color: #10b981;
}

.export-btn:hover:not(:disabled) {
  background-color: #059669;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .dashboard-actions {
    justify-content: center;
  }
  
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-card {
    flex-direction: column;
    text-align: center;
  }
}
`;