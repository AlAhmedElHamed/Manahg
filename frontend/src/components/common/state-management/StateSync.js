import React, {useEffect, useState, useCallback} from 'react';
import { useDashboardState, dashboardActions } from '../../../contexts/DashboardStateContext';
import useRealTimeSync from '../../../hooks/useRealTimeSync';
import { FaSync, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import './StateSync.css';

const StateSync = ({ 
  websocketEndpoint = 'wss://api.coursefunnels.com/ws/dashboard',
  showStatus = true,
  autoConnect = true
}) => {
  const { state, dispatch } = useDashboardState();
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle, syncing, success, error
  
  // Initialize WebSocket connection using the custom hook
  const { 
    isConnected, 
    error, 
    reconnectAttempts,
    sendMessage,
    connect,
    disconnect
  } = useRealTimeSync(websocketEndpoint, {
    autoReconnect: true,
    onConnect: () => {
      // Send initial state to server when connected
      sendInitialState();
      setSyncStatus('success');
    },
    onDisconnect: () => {
      setSyncStatus('error');
    }
  });
  
  // Send initial state to server
  const sendInitialState = () => {
    if (isConnected) {
      setSyncStatus('syncing');
      
      // Create a subset of state to sync
      const stateToSync = {
        filters: state.filters,
        viewPreferences: state.viewPreferences,
        layout: state.layout
      };
      
      // Send state to server
      sendMessage({
        type: 'INIT_SYNC',
        payload: stateToSync
      });
      
      // Update last sync time
      setLastSyncTime(new Date());
      
      // Set sync status to success after a short delay
      setTimeout(() => {
        setSyncStatus('success');
      }, 1000);
    }
  };
  
  // Handle manual sync
  const handleManualSync = () => {
    if (isConnected) {
      sendInitialState();
    } else {
      // Try to reconnect
      connect();
    }
  };
  
  // Subscribe to state changes and sync with server
  useEffect(() => {
    if (isConnected && syncStatus !== 'syncing') {
      // Debounce to avoid too many updates
      const debounceTimer = setTimeout(() => {
        setSyncStatus('syncing');
        
        // Send updated state to server
        sendMessage({
          type: 'STATE_UPDATE',
          payload: {
            filters: state.filters,
            viewPreferences: state.viewPreferences,
            layout: state.layout
          }
        });
        
        // Update last sync time
        setLastSyncTime(new Date());
        
        // Set sync status to success after a short delay
        setTimeout(() => {
          setSyncStatus('success');
        }, 500);
      }, 1000);
      
      return () => clearTimeout(debounceTimer);
    }
  }, [
    state.filters,
    state.viewPreferences,
    state.layout,
    isConnected
  ]);
  
  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect) {
      connect();
    }
    
    return () => {
      disconnect();
    };
  }, [autoConnect]);
  
  // Don't render anything if status is hidden
  if (!showStatus) {
    return null;
  }
  
  return (
    <div className="state-sync">
      <div className={`sync-status ${syncStatus}`}>
        {syncStatus === 'idle' && (
          <>
            <span className="status-icon idle">
              <FaSync />
            </span>
            <span className="status-text">Not synced</span>
          </>
        )}
        
        {syncStatus === 'syncing' && (
          <>
            <span className="status-icon syncing">
              <FaSync className="rotating" />
            </span>
            <span className="status-text">Syncing...</span>
          </>
        )}
        
        {syncStatus === 'success' && (
          <>
            <span className="status-icon success">
              <FaCheckCircle />
            </span>
            <span className="status-text">
              Synced {lastSyncTime ? `at ${lastSyncTime.toLocaleTimeString()}` : ''}
            </span>
          </>
        )}
        
        {syncStatus === 'error' && (
          <>
            <span className="status-icon error">
              <FaExclamationTriangle />
            </span>
            <span className="status-text">
              {reconnectAttempts > 0 
                ? `Reconnecting (${reconnectAttempts})...` 
                : 'Connection lost'}
            </span>
          </>
        )}
        
        <button 
          className="sync-button"
          onClick={handleManualSync}
          title={isConnected ? 'Sync now' : 'Reconnect'}
        >
          <FaSync className={reconnectAttempts > 0 ? 'rotating' : ''} />
        </button>
      </div>
    </div>
  );
};

export default StateSync;
