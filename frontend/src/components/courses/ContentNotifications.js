import React, {useState, useEffect, useCallback} from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './ContentNotifications.css';

const ContentNotifications = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [newNotification, setNewNotification] = useState({
    notificationType: 'content_release',
    moduleId: '',
    lessonId: '',
    message: '',
    scheduledDate: new Date()
  });
  const [selectedModule, setSelectedModule] = useState(null);

  // Fetch course, modules, and notifications data
  const fetchData = useCallback(async () => {
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);
      
      // Fetch modules with lessons
      const modulesResponse = await axios.get(`/api/courses/${courseId}/modules?includeLessons=true`);
      setModules(modulesResponse.data);
      
      // Fetch notifications
      const notificationsResponse = await axios.get(`/api/courses/${courseId}/notifications`);
      setNotifications(notificationsResponse.data);
    } catch (err) {
      setError('Failed to load course data');
    }
  }, [courseId])
  useEffect(() => {
    fetchData();
  }, [courseId, fetchData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewNotification(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setNewNotification(prev => ({
      ...prev,
      scheduledDate: date
    }));
  };

  const handleModuleChange = (e) => {
    const moduleId = e.target.value;
    setNewNotification(prev => ({
      ...prev,
      moduleId,
      lessonId: '' // Reset lesson when module changes
    }));
    
    if (moduleId) {
      const selectedModule = modules.find(m => m._id === moduleId);
      setSelectedModule(selectedModule);
    } else {
      setSelectedModule(null);
    }
  };

  const openNotificationModal = () => {
    setShowNotificationModal(true);
  };

  const closeNotificationModal = () => {
    setShowNotificationModal(false);
    setNewNotification({
      notificationType: 'content_release',
      moduleId: '',
      lessonId: '',
      message: '',
      scheduledDate: new Date()
    });
    setSelectedModule(null);
  };

  const createNotification = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/courses/${courseId}/notifications/schedule`, newNotification);
      
      // Add new notification to state
      setNotifications(prev => [...prev, response.data.notification]);
      
      setSuccessMessage('Notification scheduled successfully');
      closeNotificationModal();
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule notification');
    } finally {
      setLoading(false);
      
      // Clear success message after 3 seconds
      if (successMessage) {
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      }
    }
  };

  const deleteNotification = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }
    
    try {
      setLoading(true);
      
      await axios.delete(`/api/courses/${courseId}/notifications/${notificationId}`);
      
      // Remove notification from state
      setNotifications(prev => prev.filter(notification => notification._id !== notificationId));
      
      setSuccessMessage('Notification deleted successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete notification');
    } finally {
      setLoading(false);
      
      // Clear success message after 3 seconds
      if (successMessage) {
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getNotificationTypeLabel = (type) => {
    switch (type) {
      case 'content_release':
        return 'Content Release';
      case 'module_available':
        return 'Module Available';
      case 'lesson_available':
        return 'Lesson Available';
      case 'custom':
        return 'Custom Message';
      default:
        return type;
    }
  };

  const getNotificationStatusBadge = (status) => {
    let badgeClass = '';
    
    switch (status) {
      case 'scheduled':
        badgeClass = 'badge-info';
        break;
      case 'sent':
        badgeClass = 'badge-success';
        break;
      case 'failed':
        badgeClass = 'badge-danger';
        break;
      case 'cancelled':
        badgeClass = 'badge-secondary';
        break;
      default:
        badgeClass = 'badge-light';
    }
    
    return (
      <span className={`badge ${badgeClass}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading && !modules.length) {
    return (
      <div className="content-notifications loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="content-notifications">
      <div className="notifications-header">
        <h1>Student Notifications</h1>
        <p>Schedule notifications to alert students about content availability</p>
        
        <button 
          className="btn btn-primary"
          onClick={openNotificationModal}
        >
          <i className="fas fa-plus"></i> Schedule New Notification
        </button>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="notifications-list">
        <h3>Scheduled Notifications</h3>
        
        {notifications.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-bell-slash"></i>
            <p>No notifications scheduled</p>
            <button 
              className="btn btn-outline-primary"
              onClick={openNotificationModal}
            >
              Schedule Your First Notification
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Message</th>
                  <th>Scheduled Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map(notification => (
                  <tr key={notification._id}>
                    <td>{getNotificationTypeLabel(notification.notificationType)}</td>
                    <td>{notification.message}</td>
                    <td>{formatDate(notification.scheduledDate)}</td>
                    <td>{getNotificationStatusBadge(notification.status)}</td>
                    <td>
                      {notification.status === 'scheduled' && (
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteNotification(notification._id)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Create Notification Modal */}
      {showNotificationModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Schedule New Notification</h4>
              <button 
                className="close-btn"
                onClick={closeNotificationModal}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="modal-body">
              <form onSubmit={createNotification}>
                <div className="form-group">
                  <label htmlFor="notificationType">Notification Type</label>
                  <select
                    id="notificationType"
                    name="notificationType"
                    className="form-control"
                    value={newNotification.notificationType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="content_release">Content Release</option>
                    <option value="module_available">Module Available</option>
                    <option value="lesson_available">Lesson Available</option>
                    <option value="custom">Custom Message</option>
                  </select>
                </div>
                
                {(newNotification.notificationType === 'module_available' || 
                  newNotification.notificationType === 'lesson_available') && (
                  <div className="form-group">
                    <label htmlFor="moduleId">Module</label>
                    <select
                      id="moduleId"
                      name="moduleId"
                      className="form-control"
                      value={newNotification.moduleId}
                      onChange={handleModuleChange}
                      required={newNotification.notificationType !== 'custom'}
                    >
                      <option value="">Select a module</option>
                      {modules.map(module => (
                        <option key={module._id} value={module._id}>
                          {module.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                {newNotification.notificationType === 'lesson_available' && 
                  selectedModule && selectedModule.lessons && (
                  <div className="form-group">
                    <label htmlFor="lessonId">Lesson</label>
                    <select
                      id="lessonId"
                      name="lessonId"
                      className="form-control"
                      value={newNotification.lessonId}
                      onChange={handleInputChange}
                      required={newNotification.notificationType === 'lesson_available'}
                    >
                      <option value="">Select a lesson</option>
                      {selectedModule.lessons.map(lesson => (
                        <option key={lesson._id} value={lesson._id}>
                          {lesson.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="form-group">
                  <label htmlFor="message">Notification Message</label>
                  <textarea
                    id="message"
                    name="message"
                    className="form-control"
                    value={newNotification.message}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Enter the notification message for students"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Scheduled Date</label>
                  <DatePicker
                    selected={newNotification.scheduledDate}
                    onChange={handleDateChange}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="form-control"
                    placeholderText="Select date and time"
                    minDate={new Date()}
                    required
                  />
                </div>
                
                <div className="modal-footer">
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeNotificationModal}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Scheduling...' : 'Schedule Notification'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentNotifications;
