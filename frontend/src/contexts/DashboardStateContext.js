import React, {createContext, useContext, useReducer, useEffect, useCallback} from 'react';

// Create the context
const DashboardStateContext = createContext();

// Initial state
const initialState = {
  // UI state
  sidebarCollapsed: false,
  activeTab: 'analytics',
  darkMode: false,
  
  // Filter states for different views
  filters: {
    users: {
      search: '',
      role: 'all',
      status: 'all',
      dateRange: { start: null, end: null }
    },
    courses: {
      search: '',
      category: 'all',
      status: 'all',
      instructor: 'all'
    },
    revenue: {
      period: 'month',
      product: 'all',
      channel: 'all'
    },
    analytics: {
      period: 'month',
      metric: 'users',
      segment: 'all'
    }
  },
  
  // View preferences
  viewPreferences: {
    cardsPerRow: 3,
    tableRowsPerPage: 10,
    chartType: 'bar',
    density: 'comfortable' // 'compact', 'comfortable', 'spacious'
  },
  
  // Dashboard layout state
  layout: {
    widgets: [],
    positions: {},
    gridSize: { columns: 4, rows: 4 },
    compactLayout: false
  },
  
  // Locale state
  locale: {
    language: 'en',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    firstDayOfWeek: 0 // Sunday
  },
  
  // Notification state
  notifications: {
    unreadCount: 0,
    showBadge: true,
    lastChecked: null,
    items: [],
    settings: {
      channels: {
        inApp: true,
        email: true,
        sms: false,
        push: true
      },
      categories: {
        system: true,
        security: true,
        account: true,
        content: true,
        marketing: false,
        activity: true
      },
      frequency: {
        realTime: true,
        daily: false,
        weekly: false,
        never: false
      },
      grouping: {
        byType: true,
        byPriority: false,
        byTime: false
      },
      doNotDisturb: {
        enabled: false,
        startTime: '22:00',
        endTime: '08:00'
      }
    }
  },
  
  // Real-time data state
  realTimeData: {
    activeUsers: 0,
    pendingTransactions: 0,
    systemStatus: 'healthy'
  }
};

// Action types
export const ACTION_TYPES = {
const useDashboardState = useCallback(() => { {
  const context = useContext(DashboardStateContext);
  
  if (!context) {
    throw new Error('useDashboardState must be used within a DashboardStateProvider');
  }
  
  return context;
}, []);
  // UI actions
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  SET_ACTIVE_TAB: 'SET_ACTIVE_TAB',
  TOGGLE_DARK_MODE: 'TOGGLE_DARK_MODE',
  
  // Filter actions
  SET_FILTER: 'SET_FILTER',
  RESET_FILTERS: 'RESET_FILTERS',
  
  // View preference actions
  SET_VIEW_PREFERENCE: 'SET_VIEW_PREFERENCE',
  
  // Layout actions
  UPDATE_LAYOUT: 'UPDATE_LAYOUT',
  ADD_WIDGET: 'ADD_WIDGET',
  REMOVE_WIDGET: 'REMOVE_WIDGET',
  
  // Locale actions
  UPDATE_LOCALE: 'UPDATE_LOCALE',
  
  // Notification actions
  SET_UNREAD_COUNT: 'SET_UNREAD_COUNT',
  TOGGLE_NOTIFICATION_BADGE: 'TOGGLE_NOTIFICATION_BADGE',
  MARK_NOTIFICATIONS_READ: 'MARK_NOTIFICATIONS_READ',
  UPDATE_NOTIFICATION_SETTINGS: 'UPDATE_NOTIFICATION_SETTINGS',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  
  // Real-time data actions
  UPDATE_REAL_TIME_DATA: 'UPDATE_REAL_TIME_DATA',
  
  // State persistence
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
      
    case ACTION_TYPES.ADD_NOTIFICATION:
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

// Custom hook for using the dashboard state
export 

// Action creators
export const dashboardActions = {
  // UI actions
  toggleSidebar: () => ({
    type: ACTION_TYPES.TOGGLE_SIDEBAR
  }),
  
  setActiveTab: (tab) => ({
    type: ACTION_TYPES.SET_ACTIVE_TAB,
    payload: tab
  }),
  
  toggleDarkMode: () => ({
    type: ACTION_TYPES.TOGGLE_DARK_MODE
  }),
  
  // Filter actions
  setFilter: (view, filter, value) => ({
    type: ACTION_TYPES.SET_FILTER,
    payload: { view, filter, value }
  }),
  
  resetFilters: (view) => ({
    type: ACTION_TYPES.RESET_FILTERS,
    payload: { view }
  }),
  
  // View preference actions
  setViewPreference: (preference, value) => ({
    type: ACTION_TYPES.SET_VIEW_PREFERENCE,
    payload: { preference, value }
  }),
  
  // Layout actions
  updateLayout: (layout) => ({
    type: ACTION_TYPES.UPDATE_LAYOUT,
    payload: layout
  }),
  
  addWidget: (widget) => ({
    type: ACTION_TYPES.ADD_WIDGET,
    payload: widget
  }),
  
  removeWidget: (widgetId) => ({
    type: ACTION_TYPES.REMOVE_WIDGET,
    payload: widgetId
  }),
  
  // Locale actions
  updateLocale: (locale) => ({
    type: ACTION_TYPES.UPDATE_LOCALE,
    payload: locale
  }),
  
  // Notification actions
  setUnreadCount: (count) => ({
    type: ACTION_TYPES.SET_UNREAD_COUNT,
    payload: count
  }),
  
  toggleNotificationBadge: () => ({
    type: ACTION_TYPES.TOGGLE_NOTIFICATION_BADGE
  }),
  
  markNotificationsRead: () => ({
    type: ACTION_TYPES.MARK_NOTIFICATIONS_READ
  }),
  
  updateNotificationSettings: (settings) => ({
    type: ACTION_TYPES.UPDATE_NOTIFICATION_SETTINGS,
    payload: settings
  }),
  
  addNotification: (notification) => ({
    type: ACTION_TYPES.ADD_NOTIFICATION,
    payload: notification
  }),
  
  removeNotification: (notificationId) => ({
    type: ACTION_TYPES.REMOVE_NOTIFICATION,
    payload: notificationId
  }),
  
  // Real-time data actions
  updateRealTimeData: (data) => ({
    type: ACTION_TYPES.UPDATE_REAL_TIME_DATA,
    payload: data
  })
};

export default DashboardStateContext;
