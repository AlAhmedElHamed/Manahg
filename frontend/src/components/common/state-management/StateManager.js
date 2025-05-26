import React, { useCallback } from 'react';
import { DashboardStateProvider } from '../../../contexts/DashboardStateContext';
import UserPreferences from './UserPreferences';
import FilterManager from './FilterManager';
import StateSync from './StateSync';
import NotificationSystem from './NotificationSystem';
import './StateManager.css';

const StateManager = ({ 
  children,
  showPreferences = true,
  showFilters = true,
  showSync = true,
  showNotifications = true,
  view = 'default',
  availableFilters = [],
  onFilterChange = null
}) => {
  return (
    <DashboardStateProvider>
      <div className="state-manager">
        <div className="state-manager-content">
          {children}
        </div>
        
        <div className="state-manager-controls">
          {showFilters && (
            <FilterManager 
              view={view}
              availableFilters={availableFilters}
              onFilterChange={onFilterChange}
            />
          )}
          
          {showPreferences && (
            <UserPreferences />
          )}
          
          {showSync && (
            <StateSync />
          )}
          
          {showNotifications && (
            <NotificationSystem />
          )}
        </div>
      </div>
    </DashboardStateProvider>
  );
};

export default StateManager;
