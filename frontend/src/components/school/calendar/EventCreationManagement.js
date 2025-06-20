import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCalendarAlt, FaPlus, FaEdit, FaTrash, 
  FaCopy, FaRegClock, FaMapMarkerAlt, 
  FaUsers, FaRedo, FaSave, FaSpinner,
  FaExclamationTriangle, FaCheck, FaUndo
} from 'react-icons/fa';
import { 
  getEventTemplates, 
  createEventTemplate, 
  updateEventTemplate, 
  deleteEventTemplate, 
  duplicateEventTemplate 
} from '../../../services/schoolService';
import './calendar.css';

/**
 * EventCreationManagement component allows users to create and manage event templates
 * for quick scheduling of recurring or common events.
 */
const EventCreationManagement = () => {
  const { t } = useTranslation();
  
  // State variables
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState({
    id: '',
    title: '',
    description: '',
    duration: 60, // in minutes
    location: '',
    category: 'general',
    color: '#4a6cf7',
    isRecurring: false,
    recurrencePattern: {
      frequency: 'weekly', // daily, weekly, monthly
      interval: 1,
      weekdays: [], // 0 = Sunday, 6 = Saturday
      monthDay: 1,
      endAfter: 10,
      endDate: ''
    },
    notificationSettings: {
      enableNotifications: true,
      notifyBefore: 15, // minutes
      notifyAttendees: true
    }
  });

  // Fetch event templates from API
  const fetchTemplates = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getEventTemplates();
      setTemplates(data);
    } catch (err) {
      console.error('Error fetching event templates:', err);
      setError(t('calendar.errors.fetchTemplatesFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  // Load templates when component mounts
  useEffect(() => {
    fetchTemplates();
  }, []);
  
  // Fallback templates for development/testing
  const getFallbackTemplates = () => {
    return [
      {
        id: 'template-1',
        title: 'Weekly Class',
        description: 'Regular weekly class session',
        duration: 90, // in minutes
        location: 'Room 101',
        category: 'class',
        color: '#28a745',
        isRecurring: true,
        recurrencePattern: {
          frequency: 'weekly',
          interval: 1,
          weekdays: [1, 3], // Monday and Wednesday
          monthDay: null,
          endAfter: 15,
          endDate: ''
        },
        notificationSettings: {
          enableNotifications: true,
          notifyBefore: 30,
          notifyAttendees: true
        }
      },
      {
        id: 'template-2',
        title: 'Monthly Exam',
        description: 'Monthly assessment exam',
        duration: 120,
        location: 'Auditorium',
        category: 'exam',
        color: '#dc3545',
        isRecurring: true,
        recurrencePattern: {
          frequency: 'monthly',
          interval: 1,
          weekdays: [],
          monthDay: 15,
          endAfter: 6,
          endDate: ''
        },
        notificationSettings: {
          enableNotifications: true,
          notifyBefore: 1440, // 24 hours in minutes
          notifyAttendees: true
        }
      },
      {
        id: 'template-3',
        title: 'Staff Meeting',
        description: 'Regular staff meeting',
        duration: 60,
        location: 'Conference Room',
        category: 'meeting',
        color: '#ffc107',
        isRecurring: true,
        recurrencePattern: {
          frequency: 'weekly',
          interval: 1,
          weekdays: [5], // Friday
          monthDay: null,
          endAfter: 0,
          endDate: '2025-12-31'
        },
        notificationSettings: {
          enableNotifications: true,
          notifyBefore: 60,
          notifyAttendees: true
        }
      },
      {
        id: 'template-4',
        title: 'One-time Workshop',
        description: 'Special workshop event',
        duration: 180,
        location: 'Workshop Room',
        category: 'general',
        color: '#4a6cf7',
        isRecurring: false,
        recurrencePattern: {
          frequency: 'none',
          interval: 0,
          weekdays: [],
          monthDay: null,
          endAfter: 0,
          endDate: ''
        },
        notificationSettings: {
          enableNotifications: true,
          notifyBefore: 120,
          notifyAttendees: true
        }
      }
    ];
  };

  const handleAddTemplate = () => {
    setCurrentTemplate({
      id: '',
      title: '',
      description: '',
      duration: 60,
      location: '',
      category: 'general',
      color: '#4a6cf7',
      isRecurring: false,
      recurrencePattern: {
        frequency: 'weekly',
        interval: 1,
        weekdays: [],
        monthDay: 1,
        endAfter: 10,
        endDate: ''
      },
      notificationSettings: {
        enableNotifications: true,
        notifyBefore: 15,
        notifyAttendees: true
      }
    });
    setIsEditMode(false);
    setShowTemplateModal(true);
  };

  const handleEditTemplate = (template) => {
    setCurrentTemplate({
      ...template,
      recurrencePattern: {
        ...template.recurrencePattern,
        endDate: template.recurrencePattern.endDate || ''
      }
    });
    setIsEditMode(true);
    setShowTemplateModal(true);
  };

  const handleDeleteTemplate = async (templateId) => {
    if (window.confirm(t('calendar.confirmDeleteTemplate'))) {
      setIsSubmitting(true);
      setError(null);
      
      try {
        await deleteEventTemplate(templateId);
        setTemplates(templates.filter(template => template.id !== templateId));
        setSuccessMessage(t('calendar.success.templateDeleted'));
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        console.error('Error deleting template:', err);
        setError(t('calendar.errors.deleteTemplateFailed'));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleDuplicateTemplate = async (template) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      const duplicatedTemplate = await duplicateEventTemplate(template.id);
      setTemplates([...templates, duplicatedTemplate]);
      setSuccessMessage(t('calendar.success.templateDuplicated'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error duplicating template:', err);
      setError(t('calendar.errors.duplicateTemplateFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentTemplate(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleRecurrenceChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentTemplate(prev => ({
      ...prev,
      recurrencePattern: {
        ...prev.recurrencePattern,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handleNotificationChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentTemplate(prev => ({
      ...prev,
      notificationSettings: {
        ...prev.notificationSettings,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handleWeekdayToggle = (day) => {
    setCurrentTemplate(prev => {
      const weekdays = [...prev.recurrencePattern.weekdays];
      const index = weekdays.indexOf(day);
      
      if (index === -1) {
        weekdays.push(day);
      } else {
        weekdays.splice(index, 1);
      }
      
      return {
        ...prev,
        recurrencePattern: {
          ...prev.recurrencePattern,
          weekdays
        }
      };
    });
  };

  const handleSaveTemplate = async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      let savedTemplate;
      
      if (isEditMode) {
        savedTemplate = await updateEventTemplate(currentTemplate.id, currentTemplate);
        setTemplates(templates.map(template => 
          template.id === savedTemplate.id ? savedTemplate : template
        ));
        setSuccessMessage(t('calendar.success.templateUpdated'));
      } else {
        savedTemplate = await createEventTemplate(currentTemplate);
        setTemplates([...templates, savedTemplate]);
        setSuccessMessage(t('calendar.success.templateCreated'));
      }
      
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowTemplateModal(false);
    } catch (err) {
      console.error('Error saving template:', err);
      setError(isEditMode 
        ? t('calendar.errors.updateTemplateFailed') 
        : t('calendar.errors.createTemplateFailed')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateEvent = (template) => {
    // This would typically navigate to the calendar with pre-filled event details
    console.log('Creating event from template:', template);
    alert(t('calendar.eventCreationImplementationMessage'));
  };

  const getRecurrenceDescription = (pattern) => {
    if (!pattern || pattern.frequency === 'none') {
      return t('calendar.noRecurrence');
    }
    
    let description = '';
    
    switch (pattern.frequency) {
      case 'daily':
        description = pattern.interval === 1 
          ? t('calendar.everyDay') 
          : t('calendar.everyXDays', { interval: pattern.interval });
        break;
      case 'weekly':
        if (pattern.weekdays && pattern.weekdays.length > 0) {
          const weekdayNames = pattern.weekdays.map(day => {
            const days = [t('Sun'), t('Mon'), t('Tue'), t('Wed'), t('Thu'), t('Fri'), t('Sat')];
            return days[day];
          }).join(', ');
          
          description = pattern.interval === 1 
            ? t('calendar.everyWeekOn', { weekdays: weekdayNames }) 
            : t('calendar.everyXWeeksOn', { interval: pattern.interval, weekdays: weekdayNames });
        } else {
          description = pattern.interval === 1 
            ? t('calendar.everyWeek') 
            : t('calendar.everyXWeeks', { interval: pattern.interval });
        }
        break;
      case 'monthly':
        description = pattern.interval === 1 
          ? t('calendar.everyMonthOnDay', { day: pattern.monthDay }) 
          : t('calendar.everyXMonthsOnDay', { interval: pattern.interval, day: pattern.monthDay });
        break;
      default:
        description = t('calendar.customRecurrence');
    }
    
    if (pattern.endAfter > 0) {
      description += t('calendar.timesCount', { count: pattern.endAfter });
    } else if (pattern.endDate) {
      description += t('calendar.untilDate', { date: new Date(pattern.endDate).toLocaleDateString() });
    }
    
    return description;
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'general': return t('General');
      case 'class': return t('Class');
      case 'exam': return t('Exam');
      case 'meeting': return t('Meeting');
      case 'holiday': return t('Holiday');
      default: return category;
    }
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours === 0) {
      return t('calendar.minutesOnly', { minutes: mins });
    } else if (mins === 0) {
      return hours === 1 ? t('calendar.hourOnly') : t('calendar.hoursOnly', { hours });
    } else {
      return t('calendar.hoursAndMinutes', { hours, minutes: mins });
    }
  };

  return (
    <div className="event-creation-management">
      <div className="page-header">
        <h1 className="page-title">
          <FaCalendarAlt /> {t('calendar.eventManagementTitle')}
        </h1>
        <p className="page-description">
          {t('calendar.eventManagementDescription')}
        </p>
      </div>
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message">
          <FaCheck /> {successMessage}
        </div>
      )}
      
      {/* Error message */}
      {error && (
        <div className="error-container">
          <FaExclamationTriangle className="error-icon" />
          <p className="error-message">{error}</p>
          <button 
            className="retry-button"
            onClick={fetchTemplates}
          >
            <FaUndo /> {t('calendar.retry')}
          </button>
        </div>
      )}

      <div className="event-templates-container">
        <div className="templates-header">
          <h2 className="templates-title">{t('calendar.eventTemplates')}</h2>
          <button 
            className="btn btn-primary" 
            onClick={handleAddTemplate}
            disabled={isSubmitting}
          >
            <FaPlus className="icon" /> {t('calendar.createTemplate')}
          </button>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <FaSpinner className="spinner" />
              <span>{t('calendar.loadingTemplates')}</span>
            </div>
          </div>
        )}
        
        {/* No templates message */}
        {!isLoading && !error && templates.length === 0 && (
          <div className="no-templates-container">
            <p>{t('calendar.noTemplates')}</p>
            <button 
              className="add-first-template-button"
              onClick={handleAddTemplate}
            >
              <FaPlus /> {t('calendar.addFirstTemplate')}
            </button>
          </div>
        )}
        
        {/* Templates grid */}
        <div className="templates-grid">
          {!isLoading && templates.map(template => (
            <div key={template.id} className="template-card">
              <div className="template-header" style={{ backgroundColor: template.color }}>
                <h3 className="template-title" style={{ color: 'white' }}>{template.title}</h3>
              </div>
              <div className="template-body">
                <div className="template-details">
                  <div className="template-detail">
                    <FaRegClock className="icon" />
                    {formatDuration(template.duration)}
                  </div>
                  
                  {template.location && (
                    <div className="template-detail">
                      <FaMapMarkerAlt className="icon" />
                      {template.location}
                    </div>
                  )}
                  
                  {template.isRecurring && (
                    <div className="template-detail">
                      <FaRedo className="icon" />
                      {getRecurrenceDescription(template.recurrencePattern)}
                    </div>
                  )}
                  
                  <div className="template-detail">
                    <div className="category-badge" style={{ backgroundColor: template.color }}>
                      {getCategoryLabel(template.category)}
                    </div>
                  </div>
                </div>
                
                <div className="template-actions">
                  <button 
                    className="btn btn-outline" 
                    title={t('calendar.duplicate')}
                    onClick={() => handleDuplicateTemplate(template)}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? <FaSpinner className="spinner" /> : <FaCopy className="icon" />}
                  </button>
                  <button 
                    className="btn btn-outline" 
                    title={t('calendar.edit')}
                    onClick={() => handleEditTemplate(template)}
                    disabled={isSubmitting}
                  >
                    <FaEdit className="icon" />
                  </button>
                  <button 
                    className="btn btn-outline danger" 
                    title={t('calendar.delete')}
                    onClick={() => handleDeleteTemplate(template.id)}
                    disabled={isSubmitting}
                  >
                    <FaTrash className="icon" />
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleCreateEvent(template)}
                    disabled={isSubmitting}
                  >
                    <FaCalendarAlt className="icon" /> {t('calendar.useTemplate')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="modal-overlay">
          <div className="modal-container event-form-modal">
            <div className="modal-header">
              <h2>{isEditMode ? t('Edit Template') : t('Create Template')}</h2>
              <button className="close-button" onClick={() => setShowTemplateModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">{t('Template Title')}:</label>
                <input 
                  type="text" 
                  className="form-control"
                  name="title"
                  value={currentTemplate.title}
                  onChange={handleInputChange}
                  placeholder={t('Enter template title')}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Description')}:</label>
                <textarea 
                  className="form-control"
                  name="description"
                  value={currentTemplate.description}
                  onChange={handleInputChange}
                  placeholder={t('Enter description (optional)')}
                  rows="2"
                ></textarea>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t('Duration')}:</label>
                  <select 
                    className="form-control"
                    name="duration"
                    value={currentTemplate.duration}
                    onChange={handleInputChange}
                  >
                    <option value="15">15 {t('minutes')}</option>
                    <option value="30">30 {t('minutes')}</option>
                    <option value="45">45 {t('minutes')}</option>
                    <option value="60">1 {t('hour')}</option>
                    <option value="90">1.5 {t('hours')}</option>
                    <option value="120">2 {t('hours')}</option>
                    <option value="180">3 {t('hours')}</option>
                    <option value="240">4 {t('hours')}</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">{t('Location')}:</label>
                  <input 
                    type="text" 
                    className="form-control"
                    name="location"
                    value={currentTemplate.location}
                    onChange={handleInputChange}
                    placeholder={t('Enter location (optional)')}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t('Category')}:</label>
                  <select 
                    className="form-control"
                    name="category"
                    value={currentTemplate.category}
                    onChange={handleInputChange}
                  >
                    <option value="general">{t('General')}</option>
                    <option value="class">{t('Class')}</option>
                    <option value="exam">{t('Exam')}</option>
                    <option value="meeting">{t('Meeting')}</option>
                    <option value="holiday">{t('Holiday')}</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">{t('Color')}:</label>
                  <input 
                    type="color" 
                    className="form-control color-picker"
                    name="color"
                    value={currentTemplate.color}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="isRecurring"
                    checked={currentTemplate.isRecurring}
                    onChange={handleInputChange}
                  />
                  {t('Recurring Event')}
                </label>
              </div>
              
              {currentTemplate.isRecurring && (
                <div className="recurrence-options">
                  <h4 className="recurrence-title">{t('Recurrence Pattern')}</h4>
                  
                  <div className="recurrence-type">
                    <label className="form-label">{t('Frequency')}:</label>
                    <select 
                      className="form-control"
                      name="frequency"
                      value={currentTemplate.recurrencePattern.frequency}
                      onChange={handleRecurrenceChange}
                    >
                      <option value="daily">{t('Daily')}</option>
                      <option value="weekly">{t('Weekly')}</option>
                      <option value="monthly">{t('Monthly')}</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      {currentTemplate.recurrencePattern.frequency === 'daily' && t('Repeat every X days:')}
                      {currentTemplate.recurrencePattern.frequency === 'weekly' && t('Repeat every X weeks:')}
                      {currentTemplate.recurrencePattern.frequency === 'monthly' && t('Repeat every X months:')}
                    </label>
                    <select 
                      className="form-control"
                      name="interval"
                      value={currentTemplate.recurrencePattern.interval}
                      onChange={handleRecurrenceChange}
                    >
                      {[1, 2, 3, 4, 5, 6].map(num => (
                        <option key={num} value={num}>{num}</option>
                      ))}
                    </select>
                  </div>
                  
                  {currentTemplate.recurrencePattern.frequency === 'weekly' && (
                    <div className="recurrence-details">
                      <label className="form-label">{t('calendar.onTheseDays')}:</label>
                      <div className="weekday-selector">
                        {[0, 1, 2, 3, 4, 5, 6].map(day => {
                          const days = [t('S'), t('M'), t('T'), t('W'), t('T'), t('F'), t('S')];
                          return (
                            <div 
                              key={day}
                              className={`weekday-option ${currentTemplate.recurrencePattern.weekdays.includes(day) ? 'selected' : ''}`}
                              onClick={() => handleWeekdayToggle(day)}
                            >
                              {days[day]}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {currentTemplate.recurrencePattern.frequency === 'monthly' && (
                    <div className="recurrence-details">
                      <label className="form-label">{t('On day of month')}:</label>
                      <select 
                        className="form-control"
                        name="monthDay"
                        value={currentTemplate.recurrencePattern.monthDay}
                        onChange={handleRecurrenceChange}
                      >
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  <div className="recurrence-end">
                    <h4 className="recurrence-title">{t('End Recurrence')}</h4>
                    
                    <div className="form-group">
                      <label className="form-label">{t('End')}:</label>
                      <div>
                        <label className="radio-label">
                          <input 
                            type="radio" 
                            name="endType"
                            checked={currentTemplate.recurrencePattern.endAfter > 0}
                            onChange={() => {
                              setCurrentTemplate(prev => ({
                                ...prev,
                                recurrencePattern: {
                                  ...prev.recurrencePattern,
                                  endAfter: 10,
                                  endDate: ''
                                }
                              }));
                            }}
                          />
                          {t('After')}
                          <input 
                            type="number" 
                            className="form-control"
                            style={{ width: '60px', marginLeft: '10px', display: 'inline-block' }}
                            name="endAfter"
                            value={currentTemplate.recurrencePattern.endAfter}
                            onChange={handleRecurrenceChange}
                            min="1"
                            max="100"
                            disabled={!currentTemplate.recurrencePattern.endAfter > 0}
                          />
                          {t('occurrences')}
                        </label>
                      </div>
                      
                      <div>
                        <label className="radio-label">
                          <input 
                            type="radio" 
                            name="endType"
                            checked={!!currentTemplate.recurrencePattern.endDate}
                            onChange={() => {
                              const nextYear = new Date();
                              nextYear.setFullYear(nextYear.getFullYear() + 1);
                              
                              setCurrentTemplate(prev => ({
                                ...prev,
                                recurrencePattern: {
                                  ...prev.recurrencePattern,
                                  endAfter: 0,
                                  endDate: nextYear.toISOString().split('T')[0]
                                }
                              }));
                            }}
                          />
                          {t('On date')}
                          <input 
                            type="date" 
                            className="form-control"
                            style={{ width: '150px', marginLeft: '10px', display: 'inline-block' }}
                            name="endDate"
                            value={currentTemplate.recurrencePattern.endDate}
                            onChange={handleRecurrenceChange}
                            disabled={!currentTemplate.recurrencePattern.endDate}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="recurrence-summary">
                    <strong>{t('Summary')}:</strong> {getRecurrenceDescription(currentTemplate.recurrencePattern)}
                  </div>
                </div>
              )}
              
              <div className="form-group" style={{ marginTop: '20px' }}>
                <h4 className="recurrence-title">{t('Notification Settings')}</h4>
                
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="enableNotifications"
                    checked={currentTemplate.notificationSettings.enableNotifications}
                    onChange={handleNotificationChange}
                  />
                  {t('Enable notifications')}
                </label>
              </div>
              
              {currentTemplate.notificationSettings.enableNotifications && (
                <>
                  <div className="form-group">
                    <label className="form-label">{t('Notify before event')}:</label>
                    <select 
                      className="form-control"
                      name="notifyBefore"
                      value={currentTemplate.notificationSettings.notifyBefore}
                      onChange={handleNotificationChange}
                    >
                      <option value="5">5 {t('minutes')}</option>
                      <option value="15">15 {t('minutes')}</option>
                      <option value="30">30 {t('minutes')}</option>
                      <option value="60">1 {t('hour')}</option>
                      <option value="120">2 {t('hours')}</option>
                      <option value="1440">1 {t('day')}</option>
                      <option value="2880">2 {t('days')}</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input 
                        type="checkbox" 
                        name="notifyAttendees"
                        checked={currentTemplate.notificationSettings.notifyAttendees}
                        onChange={handleNotificationChange}
                      />
                      {t('Notify attendees')}
                    </label>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowTemplateModal(false)}
              >
                {t('Cancel')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSaveTemplate}
              >
                <FaSave className="icon" /> {isEditMode ? t('Update Template') : t('Save Template')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventCreationManagement;

