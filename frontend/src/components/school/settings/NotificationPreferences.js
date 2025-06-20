import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaEdit, FaSave, FaTimes, FaBell, FaEnvelope, FaMobile, FaSms, 
  FaSpinner, FaExclamationTriangle, FaCheck, FaUndo 
} from 'react-icons/fa';
import { getSchoolSettings, updateNotificationPreferences } from '../../../services/schoolService';

const NotificationPreferences = () => {
  // Use the 'settings' namespace for translations
  const { t } = useTranslation(['settings', 'common']);
  
  // State variables
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [originalData, setOriginalData] = useState(null); // Store original data for cancel operation
  
  // Default notification preferences
  const defaultPreferences = {
    emailNotifications: true,
    pushNotifications: false,
    smsNotifications: false,
    notifyOnNewEnrollment: true,
    notifyOnCourseCompletion: true,
    notifyOnTeacherActivity: false,
    notifyOnPayments: true,
    digestFrequency: 'daily'
  };
  
  const [formData, setFormData] = useState(defaultPreferences);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Fetch notification preferences when component mounts
  useEffect(() => {
    fetchNotificationPreferences();
  }, []);
  
  // Memoized fetch function to avoid recreating it on each render
  const fetchNotificationPreferences = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      const settingsData = await getSchoolSettings();
      
      if (settingsData && settingsData.notifications) {
        // Create a new preferences object with fallbacks to defaults
        const preferences = {
          emailNotifications: settingsData.notifications.emailNotifications ?? defaultPreferences.emailNotifications,
          pushNotifications: settingsData.notifications.pushNotifications ?? defaultPreferences.pushNotifications,
          smsNotifications: settingsData.notifications.smsNotifications ?? defaultPreferences.smsNotifications,
          notifyOnNewEnrollment: settingsData.notifications.notifyOnNewEnrollment ?? defaultPreferences.notifyOnNewEnrollment,
          notifyOnCourseCompletion: settingsData.notifications.notifyOnCourseCompletion ?? defaultPreferences.notifyOnCourseCompletion,
          notifyOnTeacherActivity: settingsData.notifications.notifyOnTeacherActivity ?? defaultPreferences.notifyOnTeacherActivity,
          notifyOnPayments: settingsData.notifications.notifyOnPayments ?? defaultPreferences.notifyOnPayments,
          digestFrequency: settingsData.notifications.digestFrequency ?? defaultPreferences.digestFrequency
        };
        
        // Store both the form data and original data
        setFormData(preferences);
        setOriginalData(preferences);
      } else {
        // If no notification settings found, use defaults
        setFormData(defaultPreferences);
        setOriginalData(defaultPreferences);
        console.warn('No notification preferences found in settings data');
      }
    } catch (err) {
      console.error('Error fetching notification preferences:', err);
      setError(t('notifications.errors.fetchFailed', 'Failed to load notification preferences. Please try again.', { ns: 'settings' }));
    } finally {
      setIsLoading(false);
    }
  }, [defaultPreferences, t]);
  
  // Handle retry for failed API calls
  const handleRetry = () => {
    setError(null);
    fetchNotificationPreferences();
  };

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Call the API to update notification preferences
      await updateNotificationPreferences(formData);
      
      // Update the original data reference
      setOriginalData({...formData});
      
      // Show success message
      setSuccessMessage(t('notifications.success.updated', 'Notification preferences updated successfully!', { ns: 'settings' }));
      setTimeout(() => setSuccessMessage(''), 3000);
      
      // Exit edit mode
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      setError(error.message || t('notifications.errors.updateFailed', 'Failed to update notification preferences.', { ns: 'settings' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle cancel button click
  const handleCancel = () => {
    // Reset form data to the original data without making an API call
    if (originalData) {
      setFormData({...originalData});
    } else {
      // Fallback to re-fetching if original data is somehow missing
      fetchNotificationPreferences();
    }
    
    // Clear any error messages
    setError(null);
    setSuccessMessage('');
    
    // Exit edit mode
    setIsEditing(false);
  };

  return (
    <div className="notification-preferences" aria-live="polite">
      <div className="settings-header">
        <h2>{t('notifications.title', 'Notification Preferences', { ns: 'settings' })}</h2>
        {!isLoading && !isEditing && (
          <button 
            className="edit-button"
            onClick={() => setIsEditing(true)}
            aria-label={t('edit', 'Edit notification preferences', { ns: 'common' })}
          >
            <FaEdit aria-hidden="true" /> {t('edit', 'Edit', { ns: 'common' })}
          </button>
        )}
        {!isLoading && isEditing && (
          <div className="button-group">
            <button 
              className="cancel-button"
              onClick={handleCancel}
              disabled={isSubmitting}
              aria-label={t('cancel', 'Cancel editing notification preferences', { ns: 'common' })}
            >
              <FaTimes aria-hidden="true" /> {t('cancel', 'Cancel', { ns: 'common' })}
            </button>
            <button 
              className="save-button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              aria-label={t('save', 'Save notification preferences', { ns: 'common' })}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="icon-spin" aria-hidden="true" /> 
                  {t('saving', 'Saving...', { ns: 'common' })}
                </>
              ) : (
                <>
                  <FaSave aria-hidden="true" /> 
                  {t('save', 'Save', { ns: 'common' })}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="loading-state" role="status">
          <FaSpinner className="spinner" aria-hidden="true" />
          <p>{t('loading', 'Loading notification preferences...', { ns: 'common' })}</p>
        </div>
      )}
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message" role="status">
          <FaCheck className="icon" aria-hidden="true" />
          <p>{successMessage}</p>
        </div>
      )}
      
      {/* Error state */}
      {error && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle className="icon" aria-hidden="true" />
          <p>{error}</p>
          <button 
            onClick={handleRetry} 
            className="retry-button"
            aria-label={t('retry', 'Retry loading notification preferences', { ns: 'common' })}
          >
            <FaUndo className="icon" aria-hidden="true" /> 
            {t('retry', 'Retry', { ns: 'common' })}
          </button>
        </div>
      )}

      <form className="notification-form" onSubmit={handleSubmit}>
        <div className="notification-section">
          <h3>{t('notifications.channels.title', 'Notification Channels', { ns: 'settings' })}</h3>
          <p className="section-description">
            {t('notifications.channels.description', 'Choose how you want to receive notifications from the platform.', { ns: 'settings' })}
          </p>
          
          <div className="notification-channels">
            <div className="channel-option">
              <div className="channel-icon email-icon">
                <FaEnvelope aria-hidden="true" />
              </div>
              <div className="channel-content">
                <h4>{t('notifications.channels.email.title', 'Email Notifications', { ns: 'settings' })}</h4>
                <p>{t('notifications.channels.email.description', 'Receive notifications via email.', { ns: 'settings' })}</p>
              </div>
              <div className="channel-toggle">
                <label className="switch" htmlFor="emailNotifications">
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    name="emailNotifications"
                    checked={formData.emailNotifications}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="email-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="email-notifications-desc" className="sr-only">
                    {formData.emailNotifications 
                      ? t('notifications.channels.email.enabled', 'Email notifications are enabled', { ns: 'settings' })
                      : t('notifications.channels.email.disabled', 'Email notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
            
            <div className="channel-option">
              <div className="channel-icon push-icon">
                <FaBell aria-hidden="true" />
              </div>
              <div className="channel-content">
                <h4>{t('notifications.channels.push.title', 'Push Notifications', { ns: 'settings' })}</h4>
                <p>{t('notifications.channels.push.description', 'Receive notifications in your browser or mobile app.', { ns: 'settings' })}</p>
              </div>
              <div className="channel-toggle">
                <label className="switch" htmlFor="pushNotifications">
                  <input
                    type="checkbox"
                    id="pushNotifications"
                    name="pushNotifications"
                    checked={formData.pushNotifications}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="push-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="push-notifications-desc" className="sr-only">
                    {formData.pushNotifications 
                      ? t('notifications.channels.push.enabled', 'Push notifications are enabled', { ns: 'settings' })
                      : t('notifications.channels.push.disabled', 'Push notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
            
            <div className="channel-option">
              <div className="channel-icon sms-icon">
                <FaSms aria-hidden="true" />
              </div>
              <div className="channel-content">
                <h4>{t('notifications.channels.sms.title', 'SMS Notifications', { ns: 'settings' })}</h4>
                <p>{t('notifications.channels.sms.description', 'Receive notifications via text message.', { ns: 'settings' })}</p>
              </div>
              <div className="channel-toggle">
                <label className="switch" htmlFor="smsNotifications">
                  <input
                    type="checkbox"
                    id="smsNotifications"
                    name="smsNotifications"
                    checked={formData.smsNotifications}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="sms-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="sms-notifications-desc" className="sr-only">
                    {formData.smsNotifications 
                      ? t('notifications.channels.sms.enabled', 'SMS notifications are enabled', { ns: 'settings' })
                      : t('notifications.channels.sms.disabled', 'SMS notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="notification-section">
          <h3>{t('notifications.events.title', 'Notification Events', { ns: 'settings' })}</h3>
          <p className="section-description">
            {t('notifications.events.description', 'Select which events you want to be notified about.', { ns: 'settings' })}
          </p>
          
          <div className="notification-events">
            <div className="event-option">
              <div className="event-content">
                <h4>{t('notifications.events.enrollment.title', 'New Student Enrollment', { ns: 'settings' })}</h4>
                <p>{t('notifications.events.enrollment.description', 'Notify when a new student enrolls in a course.', { ns: 'settings' })}</p>
              </div>
              <div className="event-toggle">
                <label className="switch" htmlFor="notifyOnNewEnrollment">
                  <input
                    type="checkbox"
                    id="notifyOnNewEnrollment"
                    name="notifyOnNewEnrollment"
                    checked={formData.notifyOnNewEnrollment}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="enrollment-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="enrollment-notifications-desc" className="sr-only">
                    {formData.notifyOnNewEnrollment 
                      ? t('notifications.events.enrollment.enabled', 'New enrollment notifications are enabled', { ns: 'settings' })
                      : t('notifications.events.enrollment.disabled', 'New enrollment notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
            
            <div className="event-option">
              <div className="event-content">
                <h4>{t('notifications.events.completion.title', 'Course Completion', { ns: 'settings' })}</h4>
                <p>{t('notifications.events.completion.description', 'Notify when a student completes a course.', { ns: 'settings' })}</p>
              </div>
              <div className="event-toggle">
                <label className="switch" htmlFor="notifyOnCourseCompletion">
                  <input
                    type="checkbox"
                    id="notifyOnCourseCompletion"
                    name="notifyOnCourseCompletion"
                    checked={formData.notifyOnCourseCompletion}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="completion-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="completion-notifications-desc" className="sr-only">
                    {formData.notifyOnCourseCompletion 
                      ? t('notifications.events.completion.enabled', 'Course completion notifications are enabled', { ns: 'settings' })
                      : t('notifications.events.completion.disabled', 'Course completion notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
            
            <div className="event-option">
              <div className="event-content">
                <h4>{t('notifications.events.teacher.title', 'Teacher Activity', { ns: 'settings' })}</h4>
                <p>{t('notifications.events.teacher.description', 'Notify when teachers create or update courses.', { ns: 'settings' })}</p>
              </div>
              <div className="event-toggle">
                <label className="switch" htmlFor="notifyOnTeacherActivity">
                  <input
                    type="checkbox"
                    id="notifyOnTeacherActivity"
                    name="notifyOnTeacherActivity"
                    checked={formData.notifyOnTeacherActivity}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="teacher-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="teacher-notifications-desc" className="sr-only">
                    {formData.notifyOnTeacherActivity 
                      ? t('notifications.events.teacher.enabled', 'Teacher activity notifications are enabled', { ns: 'settings' })
                      : t('notifications.events.teacher.disabled', 'Teacher activity notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
            
            <div className="event-option">
              <div className="event-content">
                <h4>{t('notifications.events.payments.title', 'Payments', { ns: 'settings' })}</h4>
                <p>{t('notifications.events.payments.description', 'Notify about payment receipts and issues.', { ns: 'settings' })}</p>
              </div>
              <div className="event-toggle">
                <label className="switch" htmlFor="notifyOnPayments">
                  <input
                    type="checkbox"
                    id="notifyOnPayments"
                    name="notifyOnPayments"
                    checked={formData.notifyOnPayments}
                    onChange={handleChange}
                    disabled={!isEditing || isSubmitting}
                    aria-describedby="payment-notifications-desc"
                  />
                  <span className={`slider round ${isEditing ? 'editable' : ''}`}></span>
                  <span id="payment-notifications-desc" className="sr-only">
                    {formData.notifyOnPayments 
                      ? t('notifications.events.payments.enabled', 'Payment notifications are enabled', { ns: 'settings' })
                      : t('notifications.events.payments.disabled', 'Payment notifications are disabled', { ns: 'settings' })}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="notification-section">
          <h3>{t('notifications.digest.title', 'Digest Settings', { ns: 'settings' })}</h3>
          <p className="section-description">
            {t('notifications.digest.description', 'Configure how often you want to receive notification digests.', { ns: 'settings' })}
          </p>
          
          <div className="digest-settings">
            <div className="form-group">
              <label htmlFor="digestFrequency">
                {t('notifications.digest.frequency.label', 'Digest Frequency', { ns: 'settings' })}
              </label>
              <select
                id="digestFrequency"
                name="digestFrequency"
                value={formData.digestFrequency}
                onChange={handleChange}
                disabled={!isEditing || isSubmitting}
                className={isEditing ? 'editable' : ''}
                aria-describedby="digest-frequency-desc"
              >
                <option value="realtime">
                  {t('notifications.digest.frequency.realtime', 'Real-time (Immediate)', { ns: 'settings' })}
                </option>
                <option value="daily">
                  {t('notifications.digest.frequency.daily', 'Daily Summary', { ns: 'settings' })}
                </option>
                <option value="weekly">
                  {t('notifications.digest.frequency.weekly', 'Weekly Summary', { ns: 'settings' })}
                </option>
                <option value="never">
                  {t('notifications.digest.frequency.never', 'Never (Disable Digests)', { ns: 'settings' })}
                </option>
              </select>
              <span id="digest-frequency-desc" className="sr-only">
                {t('notifications.digest.frequency.help', 'Select how frequently you want to receive notification digests', { ns: 'settings' })}
              </span>
            </div>
          </div>
        </div>
        
        {/* Hidden submit button for form accessibility */}
        {isEditing && (
          <button type="submit" style={{ display: 'none' }}>
            {t('save', 'Save', { ns: 'common' })}
          </button>
        )}
      </form>
    </div>
  );
};

export default NotificationPreferences;

