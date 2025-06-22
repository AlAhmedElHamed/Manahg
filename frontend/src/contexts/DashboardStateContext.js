import React, {createContext, useContext, useReducer, useEffect, useCallback} from 'react';
 


// Create the context
const DashboardStateContext = createContext();

const initialState = {
  sidebarCollapsed: false,
  activeTab: 'overview',
  darkMode: false,
  notifications: 0,
  systemStatus: 'online',
  filters: {}
};

const ACTION_TYPES = {
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  SET_ACTIVE_TAB: 'SET_ACTIVE_TAB',
  TOGGLE_DARK_MODE: 'TOGGLE_DARK_MODE',
  SET_FILTER: 'SET_FILTER',
  RESET_FILTERS: 'RESET_FILTERS',
  LOAD_SAVED_STATE: 'LOAD_SAVED_STATE'
};

// Reducer function
const dashboardReducer = (state, action) => {
  switch (action.type) {
    // UI actions
    case ACTION_TYPES.TOGGLE_SIDEBAR:
      return {
        ...state,
        sidebarCollapsed: !state.sidebarCollapsed
      };
      
    case ACTION_TYPES.SET_ACTIVE_TAB:
      return {
        ...state,
        activeTab: action.payload
      };
      
    case ACTION_TYPES.TOGGLE_DARK_MODE:
      return {
        ...state,
        darkMode: !state.darkMode
      };
    
    // Filter actions
    case ACTION_TYPES.SET_FILTER:
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.view]: {
            ...state.filters[action.payload.view],
            [action.payload.filter]: action.payload.value
          }
        }
      };
      
    case ACTION_TYPES.RESET_FILTERS:
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.view]: initialState.filters[action.payload.view]
        }
      };
    
    // View preference actions
    case ACTION_TYPES.SET_VIEW_PREFERENCE:
      return {
        ...state,
        viewPreferences: {
          ...state.viewPreferences,
          [action.payload.preference]: action.payload.value
        }
      };
    
    // Layout actions
    case ACTION_TYPES.UPDATE_LAYOUT:
      return {
        ...state,
        layout: {
          ...state.layout,
          ...action.payload
        }
      };
      
    case ACTION_TYPES.ADD_WIDGET:
      return {
        ...state,
        layout: {
          ...state.layout,
          widgets: [...state.layout.widgets, action.payload]
        }
      };
      
    case ACTION_TYPES.REMOVE_WIDGET:
      return {
        ...state,
        layout: {
          ...state.layout,
          widgets: state.layout.widgets.filter(widget => widget.id !== action.payload)
        }
      };
    
    // Locale actions
    case ACTION_TYPES.UPDATE_LOCALE:
      return {
        ...state,
        locale: {
          ...state.locale,
          ...action.payload
        }
      };
    
    // Notification actions
    case ACTION_TYPES.SET_UNREAD_COUNT:
      return {
        ...state,
        notifications: {
          ...state.notifications,
          unreadCount: action.payload
        }
      };
      
    case ACTION_TYPES.TOGGLE_NOTIFICATION_BADGE:
      return {
        ...state,
        notifications: {
          ...state.notifications,
          showBadge: !state.notifications.showBadge
        }
      };
      
    case ACTION_TYPES.MARK_NOTIFICATIONS_READ:
      return {
        ...state,
        notifications: {
          ...state.notifications,
          unreadCount: 0,
          lastChecked: new Date().toISOString(),
          items: state.notifications.items.map(item => ({
            ...item,
            read: true
          }))
        }
      };
      
    case ACTION_TYPES.UPDATE_NOTIFICATION_SETTINGS:
      return {
        ...state,
        notifications: {
          ...state.notifications,
          settings: action.payload
        }
      };
      
const newItems = [action.payload, ...state.notifications.items];
      return {
        ...state,
        notifications: {
          ...state.notifications,
          items: newItems,
          unreadCount: newItems.filter(item => !item.read).length
        }
      };
      
    case ACTION_TYPES.REMOVE_NOTIFICATION:
      const updatedItems = state.notifications.items.filter(
        item => item.id !== action.payload
      );
      return {
        ...state,
        notifications: {
          ...state.notifications,
          items: updatedItems,
          unreadCount: updatedItems.filter(item => !item.read).length
        }
      };
    
    // Real-time data actions
    case ACTION_TYPES.UPDATE_REAL_TIME_DATA:
      return {
        ...state,
        realTimeData: {
          ...state.realTimeData,
          ...action.payload
        }
      };
    
    // State persistence
    case ACTION_TYPES.LOAD_SAVED_STATE:
      return {
        ...state,
        ...action.payload
      };
      
    default:
      return state;
  }
};

// Provider component
export const DashboardStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  
  // Load saved state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('dashboardState');
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        dispatch({
          type: ACTION_TYPES.LOAD_SAVED_STATE,
          payload: parsedState
        });
      } catch (error) {
        console.error('Error loading saved state:', error);
      }
    }
  }, [dispatch]);
  
  // Save state to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('dashboardState', JSON.stringify({
      darkMode: state.darkMode,
      viewPreferences: state.viewPreferences,
      layout: state.layout,
      notifications: state.notifications,
      locale: state.locale
    }));
  }, [state.darkMode, state.viewPreferences, state.layout, state.notifications, state.locale]);
  
  return (
    <DashboardStateContext.Provider value={{ state, dispatch }}>
      {children}
    </DashboardStateContext.Provider>
  );
};

// Custom hook for using the dashboard context
export const useDashboardState = () => {
  const context = useContext(DashboardStateContext);
  if (!context) {
    throw new Error('useDashboardState must be used within a DashboardStateProvider');
  }
  return context;
};

// Dashboard actions
export const dashboardActions = {
  updateRealTimeData: (data) => ({
    type: 'UPDATE_REAL_TIME_DATA',
    payload: data
  })
};

export default DashboardStateContext;
