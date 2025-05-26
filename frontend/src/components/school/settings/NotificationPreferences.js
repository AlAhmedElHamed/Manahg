import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEdit, FaSave, FaTimes, FaBell, FaEnvelope, FaMobile, FaSms } from 'react-icons/fa';

const NotificationPreferences = ({ data }) => {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    emailNotifications: data.emailNotifications,
    pushNotifications: data.pushNotifications,
    smsNotifications: data.smsNotifications,
    notifyOnNewEnrollment: data.notifyOnNewEnrollment,
    notifyOnCourseCompletion: data.notifyOnCourseCompletion,
    notifyOnTeacherActivity: data.notifyOnTeacherActivity,
    notifyOnPayments: data.notifyOnPayments,
    digestFrequency: data.digestFrequency
  });
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real application, this would be an API call to update the notification preferences
    console.log('Updated notification preferences:', formData);
    
    // Show success message
    setSuccessMessage(t('school.notificationsUpdateSuccess', 'Notification preferences updated successfully!'));
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
    
    setIsEditing(false);
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      emailNotifications: data.emailNotifications,
      pushNotifications: data.pushNotifications,
      smsNotifications: data.smsNotifications,
      notifyOnNewEnrollment: data.notifyOnNewEnrollment,
      notifyOnCourseCompletion: data.notifyOnCourseCompletion,
      notifyOnTeacherActivity: data.notifyOnTeacherActivity,
      notifyOnPayments: data.notifyOnPayments,
      digestFrequency: data.digestFrequency
    });
    setIsEditing(false);
  };

  return (
    <div className="notification-preferences">
      <div className="settings-header">
        <h2>{t('school.notificationPreferences', 'Notification Preferences')}</h2>
        {!isEditing ? (
          <button 
            className="edit-button"
            onClick={() => setIsEditing(true)}
          >
            <FaEdit /> {t('common.edit', 'Edit')}
          </button>
        ) : (
          <div className="button-group">
            <button 
              className="cancel-button"
              onClick={handleCancel}
            >
              <FaTimes /> {t('common.cancel', 'Cancel')}
            </button>
            <button 
              className="save-button"
              onClick={handleSubmit}
            >
              <FaSave /> {t('common.save', 'Save')}
            </button>
          </div>
        )}
      </div>

      {successMessage && (
        <div className="success-message">
          {successMessage}
        </div>
      )}

      <form className="notification-form">
        <div className="notification-section">
          <h3>{t('school.notificationChannels', 'Notification Channels')}</h3>
          <p className="section-description">
            {t('school.notificationChannelsDesc', 'Choose how you want to receive notifications from the platform.')}
          </p>
          
          <div className="notification-channels">
            <div className="channel-option">
              <div className="channel-icon email-icon">
                <FaEnvelope />
              </div>
              <div className="channel-content">
                <h4>{t('school.emailNotifications', 'Email Notifications')}</h4>
                <p>{t('school.emailNotificationsDesc', 'Receive notifications via email.')}</p>
              </div>
              <div className="channel-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="emailNotifications"
                    checked={formData.emailNotifications}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
            
            <div className="channel-option">
              <div className="channel-icon push-icon">
                <FaBell />
              </div>
              <div className="channel-content">
                <h4>{t('school.pushNotifications', 'Push Notifications')}</h4>
                <p>{t('school.pushNotificationsDesc', 'Receive notifications in your browser or mobile app.')}</p>
              </div>
              <div className="channel-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="pushNotifications"
                    checked={formData.pushNotifications}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
            
            <div className="channel-option">
              <div className="channel-icon sms-icon">
                <FaSms />
              </div>
              <div className="channel-content">
                <h4>{t('school.smsNotifications', 'SMS Notifications')}</h4>
                <p>{t('school.smsNotificationsDesc', 'Receive notifications via text message.')}</p>
              </div>
              <div className="channel-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="smsNotifications"
                    checked={formData.smsNotifications}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="notification-section">
          <h3>{t('school.notificationEvents', 'Notification Events')}</h3>
          <p className="section-description">
            {t('school.notificationEventsDesc', 'Select which events you want to be notified about.')}
          </p>
          
          <div className="notification-events">
            <div className="event-option">
              <div className="event-content">
                <h4>{t('school.newEnrollment', 'New Student Enrollment')}</h4>
                <p>{t('school.newEnrollmentDesc', 'Notify when a new student enrolls in a course.')}</p>
              </div>
              <div className="event-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="notifyOnNewEnrollment"
                    checked={formData.notifyOnNewEnrollment}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
            
            <div className="event-option">
              <div className="event-content">
                <h4>{t('school.courseCompletion', 'Course Completion')}</h4>
                <p>{t('school.courseCompletionDesc', 'Notify when a student completes a course.')}</p>
              </div>
              <div className="event-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="notifyOnCourseCompletion"
                    checked={formData.notifyOnCourseCompletion}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
            
            <div className="event-option">
              <div className="event-content">
                <h4>{t('school.teacherActivity', 'Teacher Activity')}</h4>
                <p>{t('school.teacherActivityDesc', 'Notify when teachers create or update courses.')}</p>
              </div>
              <div className="event-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="notifyOnTeacherActivity"
                    checked={formData.notifyOnTeacherActivity}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
            
            <div className="event-option">
              <div className="event-content">
                <h4>{t('school.payments', 'Payments')}</h4>
                <p>{t('school.paymentsDesc', 'Notify about payment receipts and issues.')}</p>
              </div>
              <div className="event-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    name="notifyOnPayments"
                    checked={formData.notifyOnPayments}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="notification-section">
          <h3>{t('school.digestSettings', 'Digest Settings')}</h3>
          <p className="section-description">
            {t('school.digestSettingsDesc', 'Configure how often you want to receive notification digests.')}
          </p>
          
          <div className="digest-settings">
            <div className="form-group">
              <label htmlFor="digestFrequency">{t('school.digestFrequency', 'Digest Frequency')}</label>
              <select
                id="digestFrequency"
                name="digestFrequency"
                value={formData.digestFrequency}
                onChange={handleChange}
                disabled={!isEditing}
                className={isEditing ? 'editable' : ''}
              >
                <option value="realtime">{t('school.realtime', 'Real-time (Immediate)')}</option>
                <option value="daily">{t('school.daily', 'Daily Summary')}</option>
                <option value="weekly">{t('school.weekly', 'Weekly Summary')}</option>
                <option value="never">{t('school.never', 'Never (Disable Digests)')}</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default NotificationPreferences;
