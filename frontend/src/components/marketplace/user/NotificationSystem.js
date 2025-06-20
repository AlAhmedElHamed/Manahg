import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Dropdown, Toast, ToastContainer } from 'react-bootstrap';
import { FaBell, FaCheck, FaTrash, FaEye, FaEyeSlash, FaFilter, FaCog, FaShoppingCart, FaHeart, FaStar, FaUser, FaExclamationTriangle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './NotificationSystem.css';

/**
 * Notification System Component
 * 
 * Manages user notifications for marketplace activities:
 * - Real-time notifications
 * - Notification history
 * - Mark as read/unread
 * - Filter by type and status
 * - Notification preferences
 * - Toast notifications
 * - Bulk actions
 */
const NotificationSystem = ({ isDropdown = false, onClose = null }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showToasts, setShowToasts] = useState([]);
  const [markingAsRead, setMarkingAsRead] = useState(new Set());
  const [deleting, setDeleting] = useState(new Set());
  const toastRef = useRef(null);

  // Notification types
  const notificationTypes = {
    purchase: { icon: FaShoppingCart, color: 'success', label: 'Purchase' },
    favorite: { icon: FaHeart, color: 'danger', label: 'Favorite' },
    review: { icon: FaStar, color: 'warning', label: 'Review' },
    vendor: { icon: FaUser, color: 'info', label: 'Vendor' },
    system: { icon: FaExclamationTriangle, color: 'secondary', label: 'System' }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Set up real-time notifications (WebSocket or polling)
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
    
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    filterNotifications();
  }, [notifications, filterType, filterStatus]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Mock data for development - replace with actual API call
      const mockNotifications = [
        {
          id: 1,
          type: 'purchase',
          title: 'Purchase Confirmed',
          message: 'Your purchase of "Advanced React Development Course" has been confirmed.',
          data: {
            itemId: 101,
            itemTitle: 'Advanced React Development Course',
            orderId: 'ORD-2024-001'
          },
          read: false,
          createdAt: '2024-01-15T10:30:00Z',
          actionUrl: '/marketplace/orders/ORD-2024-001'
        },
        {
          id: 2,
          type: 'favorite',
          title: 'Item Added to Favorites',
          message: 'You added "Digital Marketing Masterclass" to your favorites.',
          data: {
            itemId: 102,
            itemTitle: 'Digital Marketing Masterclass'
          },
          read: true,
          createdAt: '2024-01-14T15:45:00Z',
          actionUrl: '/marketplace/items/102'
        },
        {
          id: 3,
          type: 'review',
          title: 'New Review on Your Item',
          message: 'Someone left a 5-star review on "UI/UX Design Fundamentals".',
          data: {
            itemId: 103,
            itemTitle: 'UI/UX Design Fundamentals',
            rating: 5,
            reviewId: 'rev-001'
          },
          read: false,
          createdAt: '2024-01-13T09:20:00Z',
          actionUrl: '/marketplace/items/103#reviews'
        },
        {
          id: 4,
          type: 'vendor',
          title: 'Vendor Application Approved',
          message: 'Congratulations! Your vendor application has been approved.',
          data: {
            vendorId: 'vendor-001'
          },
          read: false,
          createdAt: '2024-01-12T14:00:00Z',
          actionUrl: '/marketplace/vendor/dashboard'
        },
        {
          id: 5,
          type: 'system',
          title: 'Maintenance Scheduled',
          message: 'System maintenance is scheduled for tonight from 2 AM to 4 AM EST.',
          data: {
            maintenanceStart: '2024-01-16T07:00:00Z',
            maintenanceEnd: '2024-01-16T09:00:00Z'
          },
          read: true,
          createdAt: '2024-01-11T12:00:00Z',
          actionUrl: null
        },
        {
          id: 6,
          type: 'purchase',
          title: 'Download Available',
          message: 'Your purchased item "Python Programming Bootcamp" is ready for download.',
          data: {
            itemId: 104,
            itemTitle: 'Python Programming Bootcamp',
            downloadUrl: '/downloads/python-bootcamp.zip'
          },
          read: false,
          createdAt: '2024-01-10T16:30:00Z',
          actionUrl: '/marketplace/purchases'
        }
      ];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setNotifications(mockNotifications);
      
      // Show toast for new unread notifications (only if not dropdown)
      if (!isDropdown) {
        const newUnreadNotifications = mockNotifications.filter(n => !n.read);
        if (newUnreadNotifications.length > 0) {
          setShowToasts(newUnreadNotifications.slice(0, 3)); // Show max 3 toasts
        }
      }
      
    } catch (err) {
      setError('Failed to load notifications. Please try again.');
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterNotifications = () => {
    let filtered = [...notifications];
    
    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(notification => notification.type === filterType);
    }
    
    // Filter by status
    if (filterStatus === 'unread') {
      filtered = filtered.filter(notification => !notification.read);
    } else if (filterStatus === 'read') {
      filtered = filtered.filter(notification => notification.read);
    }
    
    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    setFilteredNotifications(filtered);
  };

  const markAsRead = async (notificationId) => {
    try {
      setMarkingAsRead(prev => new Set([...prev, notificationId]));
      
      // TODO: Replace with actual API call
      // await api.patch(`/notifications/${notificationId}/read`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update notification in state
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
      
    } catch (err) {
      setError('Failed to mark notification as read. Please try again.');
      console.error('Error marking notification as read:', err);
    } finally {
      setMarkingAsRead(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  const markAsUnread = async (notificationId) => {
    try {
      setMarkingAsRead(prev => new Set([...prev, notificationId]));
      
      // TODO: Replace with actual API call
      // await api.patch(`/notifications/${notificationId}/unread`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update notification in state
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: false }
            : notification
        )
      );
      
    } catch (err) {
      setError('Failed to mark notification as unread. Please try again.');
      console.error('Error marking notification as unread:', err);
    } finally {
      setMarkingAsRead(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  const deleteNotification = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) return;
    
    try {
      setDeleting(prev => new Set([...prev, notificationId]));
      
      // TODO: Replace with actual API call
      // await api.delete(`/notifications/${notificationId}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Remove notification from state
      setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
      
    } catch (err) {
      setError('Failed to delete notification. Please try again.');
      console.error('Error deleting notification:', err);
    } finally {
      setDeleting(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  const markAllAsRead = async () => {
    try {
      // TODO: Replace with actual API call
      // await api.patch('/notifications/mark-all-read');
      
      // Update all notifications as read
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
      
    } catch (err) {
      setError('Failed to mark all notifications as read. Please try again.');
      console.error('Error marking all notifications as read:', err);
    }
  };

  const handleNotificationClick = (notification) => {
    // Mark as read if unread
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Navigate to action URL if available
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
    
    // Close dropdown if in dropdown mode
    if (isDropdown && onClose) {
      onClose();
    }
  };

  const getNotificationIcon = (type) => {
    const config = notificationTypes[type] || notificationTypes.system;
    const IconComponent = config.icon;
    return <IconComponent className={`text-${config.color}`} />;
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Dropdown version for header
  if (isDropdown) {
    return (
      <div className="notification-dropdown">
        <div className="notification-dropdown-header">
          <h6 className="mb-0">Notifications</h6>
          {unreadCount > 0 && (
            <Badge bg="primary">{unreadCount}</Badge>
          )}
        </div>
        
        <div className="notification-dropdown-body">
          {loading ? (
            <div className="text-center py-3">
              <Spinner size="sm" animation="border" />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-3 text-muted">
              <FaBell className="mb-2" size={24} />
              <div>No notifications</div>
            </div>
          ) : (
            filteredNotifications.slice(0, 5).map(notification => (
              <div 
                key={notification.id}
                className={`notification-dropdown-item ${!notification.read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-title">{notification.title}</div>
                  <div className="notification-message">{notification.message}</div>
                  <div className="notification-time">{getTimeAgo(notification.createdAt)}</div>
                </div>
                {!notification.read && (
                  <div className="notification-unread-indicator"></div>
                )}
              </div>
            ))
          )}
        </div>
        
        <div className="notification-dropdown-footer">
          <Button 
            variant="link" 
            size="sm"
            onClick={() => {
              navigate('/notifications');
              if (onClose) onClose();
            }}
          >
            View All Notifications
          </Button>
          {unreadCount > 0 && (
            <Button 
              variant="link" 
              size="sm"
              onClick={markAllAsRead}
            >
              Mark All Read
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Full page version
  if (loading) {
    return (
      <Container className="notification-container py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading notifications...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="notification-container py-4">
      <Row>
        <Col>
          <div className="notification-header mb-4">
            <h2 className="notification-title">
              <FaBell className="me-2" />
              Notifications
              {unreadCount > 0 && (
                <Badge bg="primary" className="ms-2">{unreadCount}</Badge>
              )}
            </h2>
            <div className="notification-actions">
              {unreadCount > 0 && (
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={markAllAsRead}
                  className="me-2"
                >
                  <FaCheck className="me-1" />
                  Mark All Read
                </Button>
              )}
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => navigate('/settings/notifications')}
              >
                <FaCog className="me-1" />
                Settings
              </Button>
            </div>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Filters */}
          <Card className="filters-card mb-4">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={6}>
                  <div className="d-flex align-items-center gap-3">
                    <div className="filter-group">
                      <FaFilter className="me-2" />
                      <select 
                        className="form-select form-select-sm"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        style={{ width: 'auto', display: 'inline-block' }}
                      >
                        <option value="all">All Types</option>
                        {Object.entries(notificationTypes).map(([key, config]) => (
                          <option key={key} value={key}>{config.label}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="status-group">
                      <select 
                        className="form-select form-select-sm"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{ width: 'auto', display: 'inline-block' }}
                      >
                        <option value="all">All Status</option>
                        <option value="unread">Unread</option>
                        <option value="read">Read</option>
                      </select>
                    </div>
                  </div>
                </Col>
                <Col md={6} className="text-end">
                  <span className="text-muted">
                    Showing {filteredNotifications.length} of {notifications.length} notifications
                  </span>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Notifications List */}
          <div className="notifications-list">
            {filteredNotifications.length === 0 ? (
              <Card className="empty-notifications-card text-center py-5">
                <Card.Body>
                  <FaBell size={64} className="text-muted mb-3" />
                  <h4>No notifications found</h4>
                  <p className="text-muted mb-4">
                    {notifications.length === 0 
                      ? "You don't have any notifications yet."
                      : "No notifications match your current filters."
                    }
                  </p>
                </Card.Body>
              </Card>
            ) : (
              filteredNotifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`notification-card mb-3 ${!notification.read ? 'unread' : ''}`}
                >
                  <Card.Body>
                    <Row className="align-items-center">
                      <Col md={1} className="text-center">
                        <div className="notification-icon-large">
                          {getNotificationIcon(notification.type)}
                        </div>
                      </Col>
                      
                      <Col md={8}>
                        <div className="notification-content-full">
                          <h6 className="notification-title-full">
                            {notification.title}
                            {!notification.read && (
                              <span className="unread-dot ms-2"></span>
                            )}
                          </h6>
                          <p className="notification-message-full">
                            {notification.message}
                          </p>
                          <div className="notification-meta">
                            <Badge 
                              bg={notificationTypes[notification.type]?.color || 'secondary'}
                              className="me-2"
                            >
                              {notificationTypes[notification.type]?.label || 'System'}
                            </Badge>
                            <span className="notification-time-full text-muted">
                              {getTimeAgo(notification.createdAt)}
                            </span>
                          </div>
                        </div>
                      </Col>
                      
                      <Col md={3}>
                        <div className="notification-actions-full">
                          {notification.actionUrl && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleNotificationClick(notification)}
                              className="me-1 mb-1"
                            >
                              View
                            </Button>
                          )}
                          
                          <Button
                            variant={notification.read ? 'outline-secondary' : 'outline-primary'}
                            size="sm"
                            onClick={() => notification.read ? markAsUnread(notification.id) : markAsRead(notification.id)}
                            disabled={markingAsRead.has(notification.id)}
                            className="me-1 mb-1"
                          >
                            {markingAsRead.has(notification.id) ? (
                              <Spinner size="sm" animation="border" />
                            ) : notification.read ? (
                              <FaEyeSlash />
                            ) : (
                              <FaEye />
                            )}
                          </Button>
                          
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => deleteNotification(notification.id)}
                            disabled={deleting.has(notification.id)}
                            className="mb-1"
                          >
                            {deleting.has(notification.id) ? (
                              <Spinner size="sm" animation="border" />
                            ) : (
                              <FaTrash />
                            )}
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))
            )}
          </div>
        </Col>
      </Row>

      {/* Toast Notifications */}
      <ToastContainer position="top-end" className="p-3">
        {showToasts.map((notification) => (
          <Toast 
            key={notification.id}
            onClose={() => setShowToasts(prev => prev.filter(t => t.id !== notification.id))}
            show={true}
            delay={5000}
            autohide
          >
            <Toast.Header>
              <div className="me-2">
                {getNotificationIcon(notification.type)}
              </div>
              <strong className="me-auto">{notification.title}</strong>
              <small>{getTimeAgo(notification.createdAt)}</small>
            </Toast.Header>
            <Toast.Body>
              {notification.message}
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </Container>
  );
};

export default NotificationSystem;