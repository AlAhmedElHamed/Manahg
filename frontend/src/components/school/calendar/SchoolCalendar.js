import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCalendarAlt, 
  FaSpinner, 
  FaExclamationTriangle, 
  FaPlus, 
  FaEdit, 
  FaTrash,
  FaInfoCircle,
  FaUndo,
  FaCheck,
  FaList,
  FaCalendarDay
} from 'react-icons/fa';
import { 
  getSchoolEvents, 
  createSchoolEvent, 
  updateSchoolEvent, 
  deleteSchoolEvent 
} from '../../../services/schoolService';
import './calendar.css';

/**
 * SchoolCalendar component displays and manages school events in calendar format
 * with month and agenda views, and provides CRUD operations for events.
 */
const SchoolCalendar = () => {
  const { t } = useTranslation();
  
  // State variables
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [viewMode, setViewMode] = useState('month'); // 'month' or 'agenda'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state for creating/editing events
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    location: '',
    category: 'general', // Default category
    isAllDay: false,
    color: '#3788d8' // Default color
  });

  // Event categories with their colors
  const eventCategories = [
    { id: 'general', name: t('calendar.categories.general'), color: '#3788d8' },
    { id: 'class', name: t('calendar.categories.class'), color: '#2C3E50' },
    { id: 'exam', name: t('calendar.categories.exam'), color: '#E74C3C' },
    { id: 'holiday', name: t('calendar.categories.holiday'), color: '#27AE60' },
    { id: 'meeting', name: t('calendar.categories.meeting'), color: '#F39C12' },
    { id: 'deadline', name: t('calendar.categories.deadline'), color: '#9B59B6' }
  ];
  // Helper function to format date for API
  const formatDateForAPI = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Helper function to combine date and time strings
  const combineDateAndTime = (dateStr, timeStr) => {
    if (!dateStr) return null;
    
    const date = new Date(dateStr);
    
    if (timeStr) {
      const [hours, minutes] = timeStr.split(':');
      date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0);
    } else {
      // Default to start of day if no time provided
      date.setHours(0, 0, 0);
    }
    
    return date;
  };

  // Helper to extract time from date object
  const extractTimeFromDate = (date) => {
    if (!date) return '';
    const dateObj = new Date(date);
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Helper to extract date from date object
  const extractDateFromDate = (date) => {
    if (!date) return '';
    return new Date(date).toISOString().split('T')[0];
  };

  // Fetch events from API
  const fetchEvents = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Calculate start and end dates based on current view and date
      let startDate, endDate;
      
      if (viewMode === 'month') {
        // For month view, get the first and last day of the month
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        startDate = new Date(year, month, 1);
        endDate = new Date(year, month + 1, 0);
      } else {
        // For agenda view, get a range of dates (e.g., 30 days)
        startDate = new Date(currentDate);
        endDate = new Date(currentDate);
        endDate.setDate(endDate.getDate() + 30);
      }
      
      const params = {
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate),
        view: viewMode
      };
      
      const data = await getSchoolEvents(params);
      setEvents(data);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(t('calendar.errors.fetchFailed'));
    } finally {
      setIsLoading(false);
    }
  };
  // Handle event creation
  const handleCreateEvent = async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Combine date and time fields
      const startDateTime = combineDateAndTime(eventForm.startDate, eventForm.startTime);
      const endDateTime = combineDateAndTime(eventForm.endDate, eventForm.endTime);
      
      // Validate form data
      if (!eventForm.title || !startDateTime) {
        throw new Error(t('calendar.errors.requiredFields'));
      }
      
      if (endDateTime && startDateTime > endDateTime) {
        throw new Error(t('calendar.errors.invalidDateRange'));
      }
      
      // Prepare event data for API
      const eventData = {
        title: eventForm.title,
        description: eventForm.description,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime ? endDateTime.toISOString() : null,
        location: eventForm.location,
        category: eventForm.category,
        isAllDay: eventForm.isAllDay,
        color: eventForm.color
      };
      
      // Call API to create event
      const createdEvent = await createSchoolEvent(eventData);
      
      // Update local state with new event
      setEvents(prevEvents => [...prevEvents, createdEvent]);
      
      // Reset form and close modal
      resetEventForm();
      setShowEventModal(false);
      
      // Show success message
      setSuccessMessage(t('calendar.success.eventCreated'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error creating event:', err);
      setError(err.message || t('calendar.errors.createFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle event update
  const handleUpdateEvent = async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      if (!selectedEvent || !selectedEvent.id) {
        throw new Error(t('calendar.errors.noEventSelected'));
      }
      
      // Combine date and time fields
      const startDateTime = combineDateAndTime(eventForm.startDate, eventForm.startTime);
      const endDateTime = combineDateAndTime(eventForm.endDate, eventForm.endTime);
      
      // Validate form data
      if (!eventForm.title || !startDateTime) {
        throw new Error(t('calendar.errors.requiredFields'));
      }
      
      if (endDateTime && startDateTime > endDateTime) {
        throw new Error(t('calendar.errors.invalidDateRange'));
      }
      
      // Prepare event data for API
      const eventData = {
        title: eventForm.title,
        description: eventForm.description,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime ? endDateTime.toISOString() : null,
        location: eventForm.location,
        category: eventForm.category,
        isAllDay: eventForm.isAllDay,
        color: eventForm.color
      };
      // Call API to update event
      const updatedEvent = await updateSchoolEvent(selectedEvent.id, eventData);
      
      // Update local state with updated event
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event.id === selectedEvent.id ? updatedEvent : event
        )
      );
      
      // Reset form and close modal
      resetEventForm();
      setShowEventModal(false);
      setSelectedEvent(null);
      
      // Show success message
      setSuccessMessage(t('calendar.success.eventUpdated'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error updating event:', err);
      setError(err.message || t('calendar.errors.updateFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle event deletion
  const handleDeleteEvent = async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      if (!selectedEvent || !selectedEvent.id) {
        throw new Error(t('calendar.errors.noEventSelected'));
      }
      
      // Call API to delete event
      await deleteSchoolEvent(selectedEvent.id);
      
      // Update local state by removing the deleted event
      setEvents(prevEvents => 
        prevEvents.filter(event => event.id !== selectedEvent.id)
      );
      
      // Reset form and close modals
      resetEventForm();
      setShowEventModal(false);
      setShowDeleteConfirm(false);
      setSelectedEvent(null);
      
      // Show success message
      setSuccessMessage(t('calendar.success.eventDeleted'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error deleting event:', err);
      setError(err.message || t('calendar.errors.deleteFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset event form to default values
  const resetEventForm = () => {
    setEventForm({
      title: '',
      description: '',
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      location: '',
      category: 'general',
      isAllDay: false,
      color: '#3788d8'
    });
  };
  // Open event modal for creating a new event
  const handleAddEvent = () => {
    setSelectedEvent(null);
    resetEventForm();
    
    // Set default start and end dates to current date
    const today = new Date().toISOString().split('T')[0];
    setEventForm(prev => ({
      ...prev,
      startDate: today,
      endDate: today
    }));
    
    setShowEventModal(true);
  };

  // Open event modal for editing an existing event
  const handleEditEvent = (event) => {
    setSelectedEvent(event);
    
    // Populate form with event data
    setEventForm({
      title: event.title || '',
      description: event.description || '',
      startDate: extractDateFromDate(event.startDate),
      startTime: extractTimeFromDate(event.startDate),
      endDate: extractDateFromDate(event.endDate),
      endTime: extractTimeFromDate(event.endDate),
      location: event.location || '',
      category: event.category || 'general',
      isAllDay: event.isAllDay || false,
      color: event.color || '#3788d8'
    });
    
    setShowEventModal(true);
  };

  // Handle form input changes
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEventForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // If category changes, update color to match category
    if (name === 'category') {
      const selectedCategory = eventCategories.find(cat => cat.id === value);
      if (selectedCategory) {
        setEventForm(prev => ({
          ...prev,
          color: selectedCategory.color
        }));
      }
    }
  };

  // Handle month navigation
  const navigateMonth = (direction) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  // Get month name and year for display
  const getMonthYearDisplay = () => {
    const options = { month: 'long', year: 'numeric' };
    return currentDate.toLocaleDateString(undefined, options);
  };
  // Effect to fetch events when component mounts or dependencies change
  useEffect(() => {
    fetchEvents();
  }, [currentDate, viewMode]);

  // Render days of the month for month view
  const renderMonthView = () => {
    // Get days in current month
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Get first day of month to determine offset
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    
    // Create array of day cells
    const days = [];
    
    // Add empty cells for days before the first of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(
        <div key={`empty-${i}`} className="calendar-day empty"></div>
      );
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      
      // Find events for this day
      const dayEvents = events.filter(event => {
        const eventStart = new Date(event.startDate);
        const eventStartDate = eventStart.toISOString().split('T')[0];
        return eventStartDate === dateStr;
      });
      
      days.push(
        <div key={day} className={`calendar-day ${dateStr === new Date().toISOString().split('T')[0] ? 'today' : ''}`}>
          <div className="day-header">
            <span className="day-number">{day}</span>
          </div>
          <div className="day-events">
            {dayEvents.length > 0 ? (
              dayEvents.map(event => (
                <div 
                  key={event.id} 
                  className="calendar-event" 
                  style={{ backgroundColor: event.color || '#3788d8' }}
                  onClick={() => handleEditEvent(event)}
                >
                  <span className="event-time">
                    {event.isAllDay ? t('calendar.allDay') : extractTimeFromDate(event.startDate)}
                  </span>
                  <span className="event-title">{event.title}</span>
                </div>
              ))
            ) : (
              <div className="no-events-day"></div>
            )}
          </div>
        </div>
      );
    }
    
    return (
      <div className="calendar-month-view">
        <div className="calendar-weekdays">
          {[
            t('calendar.weekdays.sunday'),
            t('calendar.weekdays.monday'),
            t('calendar.weekdays.tuesday'),
            t('calendar.weekdays.wednesday'),
            t('calendar.weekdays.thursday'),
            t('calendar.weekdays.friday'),
            t('calendar.weekdays.saturday')
          ].map(day => (
            <div key={day} className="weekday">{day}</div>
          ))}
        </div>
        <div className="calendar-days">{days}</div>
      </div>
    );
  };
  // Render agenda view
  const renderAgendaView = () => {
    // Group events by date
    const eventsByDate = {};
    
    events.forEach(event => {
      const eventDate = new Date(event.startDate);
      const dateStr = eventDate.toISOString().split('T')[0];
      
      if (!eventsByDate[dateStr]) {
        eventsByDate[dateStr] = [];
      }
      
      eventsByDate[dateStr].push(event);
    });
    
    // Sort dates
    const sortedDates = Object.keys(eventsByDate).sort();
    
    return (
      <div className="calendar-agenda-view">
        {sortedDates.length > 0 ? (
          sortedDates.map(dateStr => {
            const date = new Date(dateStr);
            const formattedDate = date.toLocaleDateString(undefined, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            });
            
            return (
              <div key={dateStr} className="agenda-day">
                <h3 className="agenda-date">
                  {formattedDate}
                  {dateStr === new Date().toISOString().split('T')[0] && (
                    <span className="today-indicator">{t('calendar.today')}</span>
                  )}
                </h3>
                <div className="agenda-events">
                  {eventsByDate[dateStr].map(event => (
                    <div 
                      key={event.id} 
                      className="agenda-event"
                      onClick={() => handleEditEvent(event)}
                    >
                      <div 
                        className="event-color-indicator" 
                        style={{ backgroundColor: event.color || '#3788d8' }}
                      ></div>
                      <div className="event-details">
                        <h4 className="event-title">{event.title}</h4>
                        <div className="event-time">
                          {event.isAllDay ? (
                            <span>{t('calendar.allDay')}</span>
                          ) : (
                            <span>
                              {extractTimeFromDate(event.startDate)}
                              {event.endDate && ` - ${extractTimeFromDate(event.endDate)}`}
                            </span>
                          )}
                        </div>
                        {event.location && (
                          <div className="event-location">
                            <FaInfoCircle className="location-icon" />
                            <span>{event.location}</span>
                          </div>
                        )}
                        {event.description && (
                          <p className="event-description">{event.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="no-events">
            <p>{t('calendar.noEvents')}</p>
          </div>
        )}
      </div>
    );
  };
  // Render event modal
  const renderEventModal = () => {
    return (
      <div className={`modal ${showEventModal ? 'show' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h2>
              {selectedEvent ? t('calendar.editEvent') : t('calendar.addEvent')}
            </h2>
            <button 
              className="close-button"
              onClick={() => {
                setShowEventModal(false);
                resetEventForm();
                setSelectedEvent(null);
                setError(null);
              }}
            >
              &times;
            </button>
          </div>
          
          <div className="modal-body">
            {error && (
              <div className="error-message">
                <FaExclamationTriangle /> {error}
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="title">{t('calendar.form.title')} *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={eventForm.title}
                onChange={handleFormChange}
                disabled={isSubmitting}
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDate">{t('calendar.form.startDate')} *</label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  value={eventForm.startDate}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="startTime">{t('calendar.form.startTime')}</label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={eventForm.startTime}
                  onChange={handleFormChange}
                  disabled={isSubmitting || eventForm.isAllDay}
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="endDate">{t('calendar.form.endDate')}</label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  value={eventForm.endDate}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="endTime">{t('calendar.form.endTime')}</label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={eventForm.endTime}
                  onChange={handleFormChange}
                  disabled={isSubmitting || eventForm.isAllDay}
                />
              </div>
            </div>
            
            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="isAllDay"
                name="isAllDay"
                checked={eventForm.isAllDay}
                onChange={handleFormChange}
                disabled={isSubmitting}
              />
              <label htmlFor="isAllDay">{t('calendar.form.allDay')}</label>
            </div>
            
            <div className="form-group">
              <label htmlFor="location">{t('calendar.form.location')}</label>
              <input
                type="text"
                id="location"
                name="location"
                value={eventForm.location}
                onChange={handleFormChange}
                disabled={isSubmitting}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="category">{t('calendar.form.category')}</label>
              <select
                id="category"
                name="category"
                value={eventForm.category}
                onChange={handleFormChange}
                disabled={isSubmitting}
              >
                {eventCategories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="description">{t('calendar.form.description')}</label>
              <textarea
                id="description"
                name="description"
                value={eventForm.description}
                onChange={handleFormChange}
                disabled={isSubmitting}
                rows="3"
              ></textarea>
            </div>
          </div>
          
          <div className="modal-footer">
            {selectedEvent && (
              <button
                type="button"
                className="delete-button"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isSubmitting}
              >
                <FaTrash /> {t('calendar.delete')}
              </button>
            )}
            
            <button
              type="button"
              className="cancel-button"
              onClick={() => {
                setShowEventModal(false);
                resetEventForm();
                setSelectedEvent(null);
                setError(null);
              }}
              disabled={isSubmitting}
            >
              {t('calendar.cancel')}
            </button>
            
            <button
              type="button"
              className="save-button"
              onClick={selectedEvent ? handleUpdateEvent : handleCreateEvent}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="spinner" /> {t('calendar.saving')}
                </>
              ) : (
                <>
                  <FaCheck /> {t('calendar.save')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };
  // Render delete confirmation modal
  const renderDeleteConfirmModal = () => {
    return (
      <div className={`modal delete-confirm-modal ${showDeleteConfirm ? 'show' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h2>{t('calendar.confirmDelete')}</h2>
            <button 
              className="close-button"
              onClick={() => setShowDeleteConfirm(false)}
            >
              &times;
            </button>
          </div>
          
          <div className="modal-body">
            <p>{t('calendar.deleteWarning')}</p>
            <p><strong>{selectedEvent?.title}</strong></p>
          </div>
          
          <div className="modal-footer">
            <button
              type="button"
              className="cancel-button"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isSubmitting}
            >
              {t('calendar.cancel')}
            </button>
            
            <button
              type="button"
              className="delete-button confirm"
              onClick={handleDeleteEvent}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="spinner" /> {t('calendar.deleting')}
                </>
              ) : (
                <>
                  <FaTrash /> {t('calendar.confirmDeleteButton')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Main component render
  return (
    <div className="school-calendar-container">
      <div className="page-header">
        <h1 className="page-title">
          <FaCalendarAlt /> {t('calendar.title')}
        </h1>
        <p className="page-description">{t('calendar.description')}</p>
      </div>
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message">
          <FaCheck /> {successMessage}
        </div>
      )}
      
      {/* Calendar controls */}
      <div className="calendar-actions">
        <div className="view-controls">
          <button 
            className={`view-button ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => setViewMode('month')}
          >
            <FaCalendarDay /> {t('calendar.monthView')}
          </button>
          <button 
            className={`view-button ${viewMode === 'agenda' ? 'active' : ''}`}
            onClick={() => setViewMode('agenda')}
          >
            <FaList /> {t('calendar.agendaView')}
          </button>
        </div>
        
        <div className="month-navigation">
          <button 
            className="nav-button"
            onClick={() => navigateMonth(-1)}
          >
            &lt; {t('calendar.prev')}
          </button>
          <h2 className="current-month">{getMonthYearDisplay()}</h2>
          <button 
            className="nav-button"
            onClick={() => navigateMonth(1)}
          >
            {t('calendar.next')} &gt;
          </button>
        </div>
        
        <button 
          className="add-event-button"
          onClick={handleAddEvent}
        >
          <FaPlus /> {t('calendar.addEvent')}
        </button>
      </div>
      
      {/* Loading state */}
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <FaSpinner className="spinner" />
            <span>{t('calendar.loading')}</span>
          </div>
        </div>
      )}
      
      {/* Error state */}
      {error && !isLoading && (
        <div className="error-container">
          <FaExclamationTriangle className="error-icon" />
          <p className="error-message">{error}</p>
          <button 
            className="retry-button"
            onClick={fetchEvents}
          >
            <FaUndo /> {t('calendar.retry')}
          </button>
        </div>
      )}
      
      {/* Calendar content */}
      {!isLoading && !error && (
        <div className="calendar-content">
          {/* No events message */}
          {events.length === 0 && (
            <div className="no-events-container">
              <p>{t('calendar.noEvents')}</p>
              <button 
                className="add-first-event-button"
                onClick={handleAddEvent}
              >
                <FaPlus /> {t('calendar.addFirstEvent')}
              </button>
            </div>
          )}
          
          {/* Calendar views */}
          {events.length > 0 && (
            viewMode === 'month' ? renderMonthView() : renderAgendaView()
          )}
        </div>
      )}
      
      {/* Modals */}
      {renderEventModal()}
      {renderDeleteConfirmModal()}
    </div>
  );
};

export default SchoolCalendar;
