import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaBell,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaEyeSlash,
  FaSpinner,
  FaExclamationTriangle,
  FaCheckCircle,
  FaInfoCircle,
  FaExclamationCircle,
  FaTimesCircle,
  FaUsers,
  FaChalkboardTeacher,
  FaUserGraduate,
  FaCalendarAlt,
  FaClock,
  FaFilter,
  FaSearch,
  FaPaperPlane,
  FaSave,
  FaUndo,
  FaBullhorn,
  FaEnvelope,
  FaMobile,
  FaDesktop,
  FaGlobe
} from 'react-icons/fa';
import { getNotifications, createNotification, updateNotification, deleteNotification, sendNotification } from '../../services/schoolService';

const SchoolNotificationCenter = () => {
  const { t } = useTranslation('notifications');
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedAudience, setSelectedAudience] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingNotification, setEditingNotification] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'info',
    audience: 'all',
    priority: 'normal',
    scheduledAt: '',
    expiresAt: '',
    channels: {
      email: true,
      push: true,
      sms: false,
      inApp: true
    },
    targetGroups: {
      students: false,
      instructors: false,
      staff: false,
      parents: false
    }
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const notificationsData = await getNotifications();
      
      setNotifications(notificationsData.data || [
        {
          id: 1,
          title: 'System Maintenance Scheduled',
          message: 'The learning platform will undergo scheduled maintenance on Sunday, January 28th from 2:00 AM to 6:00 AM EST. During this time, the platform may be temporarily unavailable.',
          type: 'warning',
          audience: 'all',
          priority: 'high',
          status: 'active',
          createdAt: '2024-01-20T10:30:00Z',
          scheduledAt: '2024-01-28T02:00:00Z',
          expiresAt: '2024-01-28T06:00:00Z',
          sentAt: '2024-01-20T10:30:00Z',
          createdBy: 'System Admin',
          channels: { email: true, push: true, sms: false, inApp: true },
          targetGroups: { students: true, instructors: true, staff: true, parents: false },
          stats: { sent: 1250, delivered: 1200, opened: 850, clicked: 120 }
        },
        {
          id: 2,
          title: 'New Course Available: Advanced JavaScript',
          message: 'We are excited to announce the launch of our new Advanced JavaScript course. This comprehensive program covers modern ES6+ features, async programming, and advanced frameworks.',
          type: 'success',
          audience: 'students',
          priority: 'normal',
          status: 'active',
          createdAt: '2024-01-19T14:20:00Z',
          scheduledAt: '2024-01-19T14:20:00Z',
          expiresAt: '2024-02-19T14:20:00Z',
          sentAt: '2024-01-19T14:20:00Z',
          createdBy: 'Course Manager',
          channels: { email: true, push: true, sms: false, inApp: true },
          targetGroups: { students: true, instructors: false, staff: false, parents: false },
          stats: { sent: 850, delivered: 820, opened: 650, clicked: 180 }
        },
        {
          id: 3,
          title: 'Instructor Training Workshop',
          message: 'Join us for a comprehensive training workshop on the latest teaching methodologies and platform features. This session will cover best practices for online instruction and student engagement.',
          type: 'info',
          audience: 'instructors',
          priority: 'normal',
          status: 'draft',
          createdAt: '2024-01-21T09:15:00Z',
          scheduledAt: '2024-01-25T15:00:00Z',
          expiresAt: '2024-01-25T17:00:00Z',
          sentAt: null,
          createdBy: 'HR Manager',
          channels: { email: true, push: false, sms: false, inApp: true },
          targetGroups: { students: false, instructors: true, staff: false, parents: false },
          stats: { sent: 0, delivered: 0, opened: 0, clicked: 0 }
        },
        {
          id: 4,
          title: 'Payment System Update',
          message: 'We have updated our payment processing system to provide better security and faster transactions. All stored payment methods remain secure and valid.',
          type: 'info',
          audience: 'students',
          priority: 'low',
          status: 'active',
          createdAt: '2024-01-18T16:45:00Z',
          scheduledAt: '2024-01-18T16:45:00Z',
          expiresAt: '2024-02-18T16:45:00Z',
          sentAt: '2024-01-18T16:45:00Z',
          createdBy: 'Finance Team',
          channels: { email: true, push: true, sms: false, inApp: true },
          targetGroups: { students: true, instructors: false, staff: false, parents: true },
          stats: { sent: 920, delivered: 900, opened: 720, clicked: 95 }
        },
        {
          id: 5,
          title: 'Emergency: Platform Access Issues',
          message: 'We are currently experiencing technical difficulties that may affect platform access. Our technical team is working to resolve this issue as quickly as possible.',
          type: 'error',
          audience: 'all',
          priority: 'urgent',
          status: 'active',
          createdAt: '2024-01-17T11:30:00Z',
          scheduledAt: '2024-01-17T11:30:00Z',
          expiresAt: '2024-01-17T18:00:00Z',
          sentAt: '2024-01-17T11:30:00Z',
          createdBy: 'Technical Support',
          channels: { email: true, push: true, sms: true, inApp: true },
          targetGroups: { students: true, instructors: true, staff: true, parents: false },
          stats: { sent: 1500, delivered: 1480, opened: 1200, clicked: 200 }
        },
        {
          id: 6,
          title: 'Holiday Schedule Announcement',
          message: 'Please note our holiday schedule for the upcoming winter break. Classes will resume on January 8th, 2024. We wish everyone a happy and safe holiday season.',
          type: 'info',
          audience: 'all',
          priority: 'normal',
          status: 'scheduled',
          createdAt: '2024-01-16T13:20:00Z',
          scheduledAt: '2024-01-22T09:00:00Z',
          expiresAt: '2024-01-08T09:00:00Z',
          sentAt: null,
          createdBy: 'Administration',
          channels: { email: true, push: true, sms: false, inApp: true },
          targetGroups: { students: true, instructors: true, staff: true, parents: true },
          stats: { sent: 0, delivered: 0, opened: 0, clicked: 0 }
        }
      ]);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNotification = async () => {
    setIsSaving(true);
    try {
      const notificationData = await createNotification(newNotification);
      setNotifications(prev => [notificationData.data, ...prev]);
      setShowCreateModal(false);
      resetNewNotification();
      alert(t('create.success', 'Notification created successfully'));
    } catch (err) {
      console.error('Error creating notification:', err);
      alert(t('create.error', 'Error creating notification'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateNotification = async () => {
    setIsSaving(true);
    try {
      const notificationData = await updateNotification(editingNotification.id, editingNotification);
      setNotifications(prev => prev.map(notification => 
        notification.id === editingNotification.id ? notificationData.data : notification
      ));
      setShowEditModal(false);
      setEditingNotification(null);
      alert(t('update.success', 'Notification updated successfully'));
    } catch (err) {
      console.error('Error updating notification:', err);
      alert(t('update.error', 'Error updating notification'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    if (!window.confirm(t('delete.confirm', 'Are you sure you want to delete this notification?'))) {
      return;
    }

    try {
      await deleteNotification(notificationId);
      setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
      alert(t('delete.success', 'Notification deleted successfully'));
    } catch (err) {
      console.error('Error deleting notification:', err);
      alert(t('delete.error', 'Error deleting notification'));
    }
  };

  const handleSendNotification = async (notificationId) => {
    if (!window.confirm(t('send.confirm', 'Are you sure you want to send this notification now?'))) {
      return;
    }

    try {
      await sendNotification(notificationId);
      setNotifications(prev => prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, status: 'active', sentAt: new Date().toISOString() }
          : notification
      ));
      alert(t('send.success', 'Notification sent successfully'));
    } catch (err) {
      console.error('Error sending notification:', err);
      alert(t('send.error', 'Error sending notification'));
    }
  };

  const resetNewNotification = () => {
    setNewNotification({
      title: '',
      message: '',
      type: 'info',
      audience: 'all',
      priority: 'normal',
      scheduledAt: '',
      expiresAt: '',
      channels: { email: true, push: true, sms: false, inApp: true },
      targetGroups: { students: false, instructors: false, staff: false, parents: false }
    });
  };

  const getTypeIcon = (type) => {
    const icons = {
      info: FaInfoCircle,
      success: FaCheckCircle,
      warning: FaExclamationCircle,
      error: FaTimesCircle
    };
    return icons[type] || FaInfoCircle;
  };

  const getTypeColor = (type) => {
    const colors = {
      info: 'blue',
      success: 'green',
      warning: 'yellow',
      error: 'red'
    };
    return colors[type] || 'blue';
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      low: { color: 'gray', text: t('priority.low', 'Low') },
      normal: { color: 'blue', text: t('priority.normal', 'Normal') },
      high: { color: 'orange', text: t('priority.high', 'High') },
      urgent: { color: 'red', text: t('priority.urgent', 'Urgent') }
    };

    const config = priorityConfig[priority] || priorityConfig.normal;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${config.color}-100 text-${config.color}-800`}>
        {config.text}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: 'gray', text: t('status.draft', 'Draft'), icon: FaEdit },
      scheduled: { color: 'yellow', text: t('status.scheduled', 'Scheduled'), icon: FaClock },
      active: { color: 'green', text: t('status.active', 'Active'), icon: FaCheckCircle },
      expired: { color: 'red', text: t('status.expired', 'Expired'), icon: FaTimesCircle }
    };

    const config = statusConfig[status] || statusConfig.draft;
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${config.color}-100 text-${config.color}-800`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.text}
      </span>
    );
  };

  const getAudienceIcon = (audience) => {
    const icons = {
      all: FaUsers,
      students: FaUserGraduate,
      instructors: FaChalkboardTeacher,
      staff: FaUsers
    };
    return icons[audience] || FaUsers;
  };

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || notification.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || notification.status === selectedStatus;
    const matchesAudience = selectedAudience === 'all' || notification.audience === selectedAudience;
    
    return matchesSearch && matchesType && matchesStatus && matchesAudience;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
        <span className="ml-2">{t('loading', 'Loading notifications...')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaExclamationTriangle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('error.title', 'Error')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchNotifications}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="school-notification-center p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('title', 'Notification Center')}</h1>
            <p className="text-gray-600 mt-1">{t('subtitle', 'Manage and send notifications to your school community')}</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <FaPlus className="mr-2" />
            {t('actions.createNotification', 'Create Notification')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('filters.search', 'Search notifications...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('filters.allTypes', 'All Types')}</option>
            <option value="info">{t('types.info', 'Info')}</option>
            <option value="success">{t('types.success', 'Success')}</option>
            <option value="warning">{t('types.warning', 'Warning')}</option>
            <option value="error">{t('types.error', 'Error')}</option>
          </select>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('filters.allStatuses', 'All Statuses')}</option>
            <option value="draft">{t('status.draft', 'Draft')}</option>
            <option value="scheduled">{t('status.scheduled', 'Scheduled')}</option>
            <option value="active">{t('status.active', 'Active')}</option>
            <option value="expired">{t('status.expired', 'Expired')}</option>
          </select>
          <select
            value={selectedAudience}
            onChange={(e) => setSelectedAudience(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('filters.allAudiences', 'All Audiences')}</option>
            <option value="students">{t('audience.students', 'Students')}</option>
            <option value="instructors">{t('audience.instructors', 'Instructors')}</option>
            <option value="staff">{t('audience.staff', 'Staff')}</option>
            <option value="all">{t('audience.all', 'Everyone')}</option>
          </select>
          <div className="flex items-center text-sm text-gray-600">
            {t('results.showing', 'Showing')} {filteredNotifications.length} {t('results.of', 'of')} {notifications.length}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-lg shadow-md">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-12">
            <FaBell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('empty.title', 'No notifications found')}</h3>
            <p className="text-gray-600 mb-4">{t('empty.description', 'No notifications match your current filters.')}</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedStatus('all');
                setSelectedAudience('all');
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              {t('actions.clearFilters', 'Clear filters')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredNotifications.map((notification) => {
              const TypeIcon = getTypeIcon(notification.type);
              const AudienceIcon = getAudienceIcon(notification.audience);
              const typeColor = getTypeColor(notification.type);
              
              return (
                <div key={notification.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="flex-shrink-0">
                        <div className={`w-10 h-10 bg-${typeColor}-100 rounded-lg flex items-center justify-center text-${typeColor}-600`}>
                          <TypeIcon className="h-5 w-5" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-medium text-gray-900 truncate">{notification.title}</h3>
                          {getStatusBadge(notification.status)}
                          {getPriorityBadge(notification.priority)}
                        </div>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{notification.message}</p>
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <div className="flex items-center">
                            <AudienceIcon className="h-4 w-4 mr-1" />
                            <span>{t(`audience.${notification.audience}`, notification.audience)}</span>
                          </div>
                          <div className="flex items-center">
                            <FaCalendarAlt className="h-4 w-4 mr-1" />
                            <span>{t('notification.created', 'Created')}: {new Date(notification.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center">
                            <FaUsers className="h-4 w-4 mr-1" />
                            <span>{t('notification.createdBy', 'By')}: {notification.createdBy}</span>
                          </div>
                          {notification.sentAt && (
                            <div className="flex items-center">
                              <FaPaperPlane className="h-4 w-4 mr-1" />
                              <span>{t('notification.sent', 'Sent')}: {new Date(notification.sentAt).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                        {notification.stats && notification.stats.sent > 0 && (
                          <div className="mt-3 flex items-center space-x-4 text-sm text-gray-600">
                            <span>{t('stats.sent', 'Sent')}: {notification.stats.sent}</span>
                            <span>{t('stats.delivered', 'Delivered')}: {notification.stats.delivered}</span>
                            <span>{t('stats.opened', 'Opened')}: {notification.stats.opened}</span>
                            <span>{t('stats.clicked', 'Clicked')}: {notification.stats.clicked}</span>
                          </div>
                        )}
                        <div className="mt-2 flex items-center space-x-2">
                          {notification.channels.email && <FaEnvelope className="h-4 w-4 text-blue-600" title="Email" />}
                          {notification.channels.push && <FaMobile className="h-4 w-4 text-green-600" title="Push" />}
                          {notification.channels.sms && <FaMobile className="h-4 w-4 text-orange-600" title="SMS" />}
                          {notification.channels.inApp && <FaDesktop className="h-4 w-4 text-purple-600" title="In-App" />}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {notification.status === 'draft' && (
                        <button
                          onClick={() => handleSendNotification(notification.id)}
                          className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg"
                          title={t('actions.send', 'Send')}
                        >
                          <FaPaperPlane className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditingNotification(notification);
                          setShowEditModal(true);
                        }}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg"
                        title={t('actions.edit', 'Edit')}
                      >
                        <FaEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteNotification(notification.id)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg"
                        title={t('actions.delete', 'Delete')}
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Notification Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">{t('create.title', 'Create New Notification')}</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetNewNotification();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimesCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('create.title', 'Title')}
                  </label>
                  <input
                    type="text"
                    value={newNotification.title}
                    onChange={(e) => setNewNotification(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={t('create.titlePlaceholder', 'Enter notification title...')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('create.message', 'Message')}
                  </label>
                  <textarea
                    value={newNotification.message}
                    onChange={(e) => setNewNotification(prev => ({ ...prev, message: e.target.value }))}
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={t('create.messagePlaceholder', 'Enter notification message...')}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('create.type', 'Type')}
                    </label>
                    <select
                      value={newNotification.type}
                      onChange={(e) => setNewNotification(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="info">{t('types.info', 'Info')}</option>
                      <option value="success">{t('types.success', 'Success')}</option>
                      <option value="warning">{t('types.warning', 'Warning')}</option>
                      <option value="error">{t('types.error', 'Error')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('create.priority', 'Priority')}
                    </label>
                    <select
                      value={newNotification.priority}
                      onChange={(e) => setNewNotification(prev => ({ ...prev, priority: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="low">{t('priority.low', 'Low')}</option>
                      <option value="normal">{t('priority.normal', 'Normal')}</option>
                      <option value="high">{t('priority.high', 'High')}</option>
                      <option value="urgent">{t('priority.urgent', 'Urgent')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('create.audience', 'Audience')}
                  </label>
                  <select
                    value={newNotification.audience}
                    onChange={(e) => setNewNotification(prev => ({ ...prev, audience: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">{t('audience.all', 'Everyone')}</option>
                    <option value="students">{t('audience.students', 'Students')}</option>
                    <option value="instructors">{t('audience.instructors', 'Instructors')}</option>
                    <option value="staff">{t('audience.staff', 'Staff')}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('create.channels', 'Delivery Channels')}
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newNotification.channels.email}
                        onChange={(e) => setNewNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, email: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaEnvelope className="mr-2 text-blue-600" />
                      {t('channels.email', 'Email')}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newNotification.channels.push}
                        onChange={(e) => setNewNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, push: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaMobile className="mr-2 text-green-600" />
                      {t('channels.push', 'Push Notifications')}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newNotification.channels.sms}
                        onChange={(e) => setNewNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, sms: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaMobile className="mr-2 text-orange-600" />
                      {t('channels.sms', 'SMS')}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newNotification.channels.inApp}
                        onChange={(e) => setNewNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, inApp: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaDesktop className="mr-2 text-purple-600" />
                      {t('channels.inApp', 'In-App')}
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('create.scheduledAt', 'Schedule For (Optional)')}
                    </label>
                    <input
                      type="datetime-local"
                      value={newNotification.scheduledAt}
                      onChange={(e) => setNewNotification(prev => ({ ...prev, scheduledAt: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('create.expiresAt', 'Expires At (Optional)')}
                    </label>
                    <input
                      type="datetime-local"
                      value={newNotification.expiresAt}
                      onChange={(e) => setNewNotification(prev => ({ ...prev, expiresAt: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetNewNotification();
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                {t('actions.cancel', 'Cancel')}
              </button>
              <button
                onClick={handleCreateNotification}
                disabled={isSaving || !newNotification.title || !newNotification.message}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                {isSaving ? <FaSpinner className="animate-spin mr-2" /> : <FaSave className="mr-2" />}
                {t('actions.create', 'Create Notification')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Notification Modal */}
      {showEditModal && editingNotification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">{t('edit.title', 'Edit Notification')}</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingNotification(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimesCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('edit.title', 'Title')}
                  </label>
                  <input
                    type="text"
                    value={editingNotification.title}
                    onChange={(e) => setEditingNotification(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('edit.message', 'Message')}
                  </label>
                  <textarea
                    value={editingNotification.message}
                    onChange={(e) => setEditingNotification(prev => ({ ...prev, message: e.target.value }))}
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('edit.type', 'Type')}
                    </label>
                    <select
                      value={editingNotification.type}
                      onChange={(e) => setEditingNotification(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="info">{t('types.info', 'Info')}</option>
                      <option value="success">{t('types.success', 'Success')}</option>
                      <option value="warning">{t('types.warning', 'Warning')}</option>
                      <option value="error">{t('types.error', 'Error')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('edit.priority', 'Priority')}
                    </label>
                    <select
                      value={editingNotification.priority}
                      onChange={(e) => setEditingNotification(prev => ({ ...prev, priority: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="low">{t('priority.low', 'Low')}</option>
                      <option value="normal">{t('priority.normal', 'Normal')}</option>
                      <option value="high">{t('priority.high', 'High')}</option>
                      <option value="urgent">{t('priority.urgent', 'Urgent')}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('edit.channels', 'Delivery Channels')}
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editingNotification.channels?.email || false}
                        onChange={(e) => setEditingNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, email: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaEnvelope className="mr-2 text-blue-600" />
                      {t('channels.email', 'Email')}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editingNotification.channels?.push || false}
                        onChange={(e) => setEditingNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, push: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaMobile className="mr-2 text-green-600" />
                      {t('channels.push', 'Push Notifications')}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editingNotification.channels?.sms || false}
                        onChange={(e) => setEditingNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, sms: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaMobile className="mr-2 text-orange-600" />
                      {t('channels.sms', 'SMS')}
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editingNotification.channels?.inApp || false}
                        onChange={(e) => setEditingNotification(prev => ({
                          ...prev,
                          channels: { ...prev.channels, inApp: e.target.checked }
                        }))}
                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <FaDesktop className="mr-2 text-purple-600" />
                      {t('channels.inApp', 'In-App')}
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingNotification(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                {t('actions.cancel', 'Cancel')}
              </button>
              <button
                onClick={handleUpdateNotification}
                disabled={isSaving || !editingNotification.title || !editingNotification.message}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                {isSaving ? <FaSpinner className="animate-spin mr-2" /> : <FaSave className="mr-2" />}
                {t('actions.update', 'Update Notification')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolNotificationCenter;