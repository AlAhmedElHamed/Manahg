import { useEffect, useRef, useState } from 'react';
import { useDashboardState, dashboardActions } from '../contexts/DashboardStateContext';

/**
 * Custom hook for real-time state synchronization using WebSockets
 * 
 * @param {string} endpoint - WebSocket endpoint URL
 * @param {Object} options - Additional options
 * @param {boolean} options.autoReconnect - Whether to automatically reconnect on disconnection
 * @param {number} options.reconnectInterval - Interval in ms between reconnection attempts
 * @param {number} options.maxReconnectAttempts - Maximum number of reconnection attempts
 * @param {Function} options.onMessage - Optional callback for handling messages
 * @param {Function} options.onConnect - Optional callback for connection established
 * @param {Function} options.onDisconnect - Optional callback for disconnection
 */
const useRealTimeSync = (
  endpoint, 
  {
    autoReconnect = true,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5,
    onMessage = null,
    onConnect = null,
    onDisconnect = null
  } = {}
) => {
  const { dispatch } = useDashboardState();
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  
  // Use refs to maintain WebSocket instance and avoid recreating on re-renders
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  
  // Function to establish WebSocket connection
  const connect = () => {
    // Clear any existing connection
    if (socketRef.current) {
      socketRef.current.close();
    }
    
    try {
      // Create new WebSocket connection
      socketRef.current = new WebSocket(endpoint);
      
      // Setup event handlers
      socketRef.current.onopen = () => {
        setIsConnected(true);
        setError(null);
        setReconnectAttempts(0);
        
        if (onConnect) {
          onConnect();
        }
      };
      
      socketRef.current.onclose = (event) => {
        setIsConnected(false);
        
        if (onDisconnect) {
          onDisconnect(event);
        }
        
        // Handle reconnection
        if (autoReconnect && reconnectAttempts < maxReconnectAttempts) {
          reconnectTimeoutRef.current = setTimeout(() => {
            setReconnectAttempts((prev) => prev + 1);
            connect();
          }, reconnectInterval);
        }
      };
      
      socketRef.current.onerror = (error) => {
        setError(error);
      };
      
      socketRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle different message types
          switch (data.type) {
            case 'REAL_TIME_UPDATE':
              dispatch(dashboardActions.updateRealTimeData(data.payload));
              break;
              
            case 'NOTIFICATION':
              // Update unread notification count
              dispatch(dashboardActions.setUnreadCount(data.payload.unreadCount));
              break;
              
            case 'STATE_SYNC':
              // Handle synchronized state from server
              if (data.payload.filters) {
                Object.entries(data.payload.filters).forEach(([view, filters]) => {
                  Object.entries(filters).forEach(([filter, value]) => {
                    dispatch(dashboardActions.setFilter(view, filter, value));
                  });
                });
              }
              
              if (data.payload.layout) {
                dispatch(dashboardActions.updateLayout(data.payload.layout));
              }
              break;
              
            default:
              // Pass to custom handler if provided
              if (onMessage) {
                onMessage(data);
              }
          }
        } catch (error) {
          console.error('Error processing WebSocket message:', error);
        }
      };
    } catch (error) {
      setError(error);
    }
  };
  
  // Function to send data through WebSocket
  const sendMessage = (data) => {
    if (socketRef.current && isConnected) {
      socketRef.current.send(JSON.stringify(data));
      return true;
    }
    return false;
  };
  
  // Function to manually disconnect
  const disconnect = () => {
    if (socketRef.current) {
      socketRef.current.close();
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
  };
  
  // Connect on mount, disconnect on unmount
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [endpoint]); // Reconnect if endpoint changes
  
  return {
    isConnected,
    error,
    reconnectAttempts,
    sendMessage,
    connect,
    disconnect
  };
};

export default useRealTimeSync;
