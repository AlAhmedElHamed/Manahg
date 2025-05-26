import React, { useState, useEffect, useCallback } from 'react';
import { useDashboardState, dashboardActions } from '../../../contexts/DashboardStateContext';
import { FaBell, FaCheck, FaTrash, FaEllipsisH, FaCog, FaClock, FaExclamationTriangle, FaInfoCircle, FaCheckCircle } from 'react-icons/fa';
import NotificationPreferences from './NotificationPreferences';
import './NotificationSystem.css';

const NotificationSystem = () => {
  const { state, dispatch } = useDashboardState();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [groupBy, setGroupBy] = useState('time'); // 'time', 'type', 'priority', 'category'
  const [showPreferences, setShowPreferences] = useState(false);
  
  
const mockWebSocketSetup = useCallback(() => { {
      // Simulate receiving a new notification after 5 seconds
      setTimeout(() => {
        const newNotification = {
          id: Date.now(),
          type: 'success',
          title: 'Real-time Notification',
          message: 'This is a real-time notification delivered via WebSocket.',
          timestamp: new Date().toISOString(),
          read: false,
          actionable: false,
          category: 'system',
          priority: 'medium'
        }, []);// Fetch notifications on mount
  const fetchNotifications = useCallback(() => {
    // In a real app, this would be an API call
    const mockNotifications = [
      {
        id: 1,
        type: 'info',
        title: 'System Update',
        message: 'The system will be updated tonight at 2 AM. Expect 10 minutes of downtime.',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
        read: false,
        actionable: false,
        category: 'system',
        priority: 'medium'
      },
      {
        id: 2,
        type: 'success',
        title: 'Export Completed',
        message: 'Your user data export has been completed successfully.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        read: false,
        actionable: true,
        action: {
          label: 'Download',
          url: '#'
        },
        category: 'activity',
        priority: 'low'
      },
      {
        id: 3,
        type: 'warning',
        title: 'Storage Limit',
        message: 'You are approaching your storage limit (85% used).',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
        read: true,
        actionable: true,
        action: {
          label: 'Upgrade',
          url: '#'
        },
        category: 'account',
        priority: 'medium'
      },
      {
        id: 4,
        type: 'error',
        title: 'Failed Login Attempts',
        message: 'Multiple failed login attempts detected from IP 192.168.1.1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
        read: true,
        actionable: true,
        action: {
          label: 'Review',
          url: '#'
        },
        category: 'security',
        priority: 'high'
      },
      {
        id: 5,
        type: 'info',
        title: 'New Feature Available',
        message: 'Check out our new analytics dashboard with improved visualizations.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
        read: true,
        actionable: false,
        category: 'system',
        priority: 'low'
      }
    ];
    
    setNotifications(mockNotifications);
    
    // Update unread count in state
    const unreadCount = mockNotifications.filter(notification => !notification.read).length;
    dispatch(dashboardActions.setUnreadCount(unreadCount));
  }, [dispatch]);
  
  useEffect(() => {
    fetchNotifications();
    
    // Set up polling for new notifications
    const intervalId = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
    
    // Set up WebSocket for real-time notifications
    // This is a mock implementation
    
        
        // Add the new notification to the list
        setNotifications(prev => [newNotification, ...prev]);
        
        // Update unread count
        dispatch(dashboardActions.setUnreadCount(prev => prev + 1));
        
        // Show a browser notification if supported
        if (Notification.permission === 'granted') {
          new Notification('New Notification', {
            body: newNotification.message,
            icon: '/favicon.ico'
          });
        }
      }, 5000);
    };
    
    // Request notification permission
    if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
    
    mockWebSocketSetup();
    
    return () => clearInterval(intervalId);
  }, [fetchNotifications, dispatch, mockWebSocketSetup]);
  

  
  // Toggle notification panel
  const toggleNotificationPanel = () => {
    setIsOpen(!isOpen);
    
    if (!isOpen) {
      // Mark all as read when opening
      markAllAsRead();
    }
  };
  
  // Mark all notifications as read
  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(notification => ({
      ...notification,
      read: true
    }));
    
    setNotifications(updatedNotifications);
    dispatch(dashboardActions.markNotificationsRead());
  };
  
  // Mark a single notification as read
  const markAsRead = (id) => {
    const updatedNotifications = notifications.map(notification => 
      notification.id === id ? { ...notification, read: true } : notification
    );
    
    setNotifications(updatedNotifications);
    
    // Update unread count
    const unreadCount = updatedNotifications.filter(notification => !notification.read).length;
    dispatch(dashboardActions.setUnreadCount(unreadCount));
  };
  
  // Delete a notification
  const deleteNotification = (id) => {
    const updatedNotifications = notifications.filter(notification => notification.id !== id);
    setNotifications(updatedNotifications);
    
    // Update unread count
    const unreadCount = updatedNotifications.filter(notification => !notification.read).length;
    dispatch(dashboardActions.setUnreadCount(unreadCount));
  };
  
  // Filter notifications
  const getFilteredNotifications = () => {
    let filtered;
    
    // Apply type/status filter
    switch (filter) {
      case 'unread':
        filtered = notifications.filter(notification => !notification.read);
        break;
      case 'read':
        filtered = notifications.filter(notification => notification.read);
        break;
      case 'info':
        filtered = notifications.filter(notification => notification.type === 'info');
        break;
      case 'success':
        filtered = notifications.filter(notification => notification.type === 'success');
        break;
      case 'warning':
        filtered = notifications.filter(notification => notification.type === 'warning');
        break;
      case 'error':
        filtered = notifications.filter(notification => notification.type === 'error');
        break;
      case 'high':
        filtered = notifications.filter(notification => notification.priority === 'high');
        break;
      case 'medium':
        filtered = notifications.filter(notification => notification.priority === 'medium');
        break;
      case 'low':
        filtered = notifications.filter(notification => notification.priority === 'low');
        break;
      case 'system':
        filtered = notifications.filter(notification => notification.category === 'system');
        break;
      case 'security':
        filtered = notifications.filter(notification => notification.category === 'security');
        break;
      case 'account':
        filtered = notifications.filter(notification => notification.category === 'account');
        break;
      case 'activity':
        filtered = notifications.filter(notification => notification.category === 'activity');
        break;
      default:
        filtered = notifications;
    }
    
    return filtered;
  };
  
  // Group notifications
  const getGroupedNotifications = () => {
    const filtered = getFilteredNotifications();
    
    switch (groupBy) {
      case 'type':
        return groupNotificationsByType(filtered);
      case 'priority':
        return groupNotificationsByPriority(filtered);
      case 'category':
        return groupNotificationsByCategory(filtered);
      case 'time':
      default:
        return groupNotificationsByTime(filtered);
    }
  };
  
  // Group by type
  const groupNotificationsByType = (notifications) => {
    const groups = {
      info: { title: 'Information', items: [] },
      success: { title: 'Success', items: [] },
      warning: { title: 'Warnings', items: [] },
      error: { title: 'Errors', items: [] }
    };
    
    notifications.forEach(notification => {
      if (groups[notification.type]) {
        groups[notification.type].items.push(notification);
      }
    });
    
    return Object.values(groups).filter(group => group.items.length > 0);
  };
  
  // Group by priority
  const groupNotificationsByPriority = (notifications) => {
    const groups = {
      high: { title: 'High Priority', items: [] },
      medium: { title: 'Medium Priority', items: [] },
      low: { title: 'Low Priority', items: [] }
    };
    
    notifications.forEach(notification => {
      if (groups[notification.priority]) {
        groups[notification.priority].items.push(notification);
      }
    });
    
    return Object.values(groups).filter(group => group.items.length > 0);
  };
  
  // Group by category
  const groupNotificationsByCategory = (notifications) => {
    const groups = {
      system: { title: 'System', items: [] },
      security: { title: 'Security', items: [] },
      account: { title: 'Account', items: [] },
      activity: { title: 'Activity', items: [] }
    };
    
    notifications.forEach(notification => {
      if (groups[notification.category]) {
        groups[notification.category].items.push(notification);
      }
    });
    
    return Object.values(groups).filter(group => group.items.length > 0);
  };
  
  // Group by time
  const groupNotificationsByTime = (notifications) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterday = new Date(today - 86400000).getTime();
    const thisWeek = new Date(today - 6 * 86400000).getTime();
    
    const groups = {
      today: { title: 'Today', items: [] },
      yesterday: { title: 'Yesterday', items: [] },
      thisWeek: { title: 'This Week', items: [] },
      older: { title: 'Older', items: [] }
    };
    
    notifications.forEach(notification => {
      const date = new Date(notification.timestamp).getTime();
      
      if (date >= today) {
        groups.today.items.push(notification);
      } else if (date >= yesterday) {
        groups.yesterday.items.push(notification);
      } else if (date >= thisWeek) {
        groups.thisWeek.items.push(notification);
      } else {
        groups.older.items.push(notification);
      }
    });
    
    return Object.values(groups).filter(group => group.items.length > 0);
  };
  
  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffSec < 60) {
      return 'Just now';
    } else if (diffMin < 60) {
      return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
    } else if (diffHour < 24) {
      return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
    } else if (diffDay < 7) {
      return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };
  
  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'info':
        return <span className="notification-icon info"><FaInfoCircle /></span>;
      case 'success':
        return <span className="notification-icon success"><FaCheckCircle /></span>;
      case 'warning':
        return <span className="notification-icon warning"><FaExclamationTriangle /></span>;
      case 'error':
        return <span className="notification-icon error"><FaExclamationTriangle /></span>;
      default:
        return <span className="notification-icon">•</span>;
    }
  };
  
  // Get unread count
  const unreadCount = notifications.filter(notification => !notification.read).length;
  
  return (
    <div className="notification-system">
      <button 
        className={`notification-toggle ${unreadCount > 0 ? 'has-notifications' : ''}`}
        onClick={toggleNotificationPanel}
        title="Notifications"
      >
        <FaBell />
        {unreadCount > 0 && (
          <span className="notification-count">{unreadCount}</span>
        )}
      </button>
      
      {showPreferences && (
        <div className="modal-overlay" onClick={() => setShowPreferences(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <NotificationPreferences onClose={() => setShowPreferences(false)} />
          </div>
        </div>
      )}
      
      {isOpen && (
        <div className="notification-panel">
          <div className="notification-header">
            <h3>Notifications</h3>
            <div className="notification-actions">
              <button 
                className="mark-all-read"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
                title="Mark all as read"
              >
                <FaCheck />
              </button>
              <button onClick={() => setIsOpen(false)} className="close-button">×</button>
            </div>
          </div>
          
          <div className="notification-controls">
            <div className="notification-filters">
              <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Notifications</option>
                <optgroup label="Status">
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                </optgroup>
                <optgroup label="Type">
                  <option value="info">Information</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </optgroup>
                <optgroup label="Priority">
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </optgroup>
                <optgroup label="Category">
                  <option value="system">System</option>
                  <option value="security">Security</option>
                  <option value="account">Account</option>
                  <option value="activity">Activity</option>
                </optgroup>
              </select>
              
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="group-select"
              >
                <option value="time">Group by Time</option>
                <option value="type">Group by Type</option>
                <option value="priority">Group by Priority</option>
                <option value="category">Group by Category</option>
              </select>
              
              <button 
                className="preferences-button"
                onClick={() => setShowPreferences(true)}
                title="Notification Preferences"
              >
                <FaCog />
              </button>
            </div>
          </div>
          
          <div className="notification-list">
            {getGroupedNotifications().length === 0 ? (
              <div className="no-notifications">
                <p>No notifications to display</p>
              </div>
            ) : (
              getGroupedNotifications().map((group, groupIndex) => (
                <div key={groupIndex} className="notification-group">
                  <div className="group-header">
                    <h4>{group.title}</h4>
                    <span className="group-count">{group.items.length}</span>
                  </div>
                  
                  {group.items.map(notification => (
                    <div 
                      key={notification.id} 
                      className={`notification-item ${notification.read ? 'read' : 'unread'} ${notification.type} ${notification.priority}`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="notification-content">
                        {getNotificationIcon(notification.type)}
                        <div className="notification-details">
                          <div className="notification-title">{notification.title}</div>
                          <div className="notification-message">{notification.message}</div>
                          <div className="notification-meta">
                            <span className="notification-time">
                              <FaClock /> {formatTimestamp(notification.timestamp)}
                            </span>
                            {notification.category && (
                              <span className="notification-category">
                                {notification.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="notification-actions">
                        {notification.actionable && (
                          <a 
                            href={notification.action.url} 
                            className="notification-action-btn"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {notification.action.label}
                          </a>
                        )}
                        <button 
                          className="delete-notification"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                          title="Delete notification"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
          
          <div className="notification-footer">
            <button className="view-all-btn">View All Notifications</button>
            <button className="notification-settings-btn">
              <FaEllipsisH />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationSystem;
