import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCalendarAlt, FaPlus, FaEdit, FaTrash, 
  FaChevronLeft, FaChevronRight, FaUsers, 
  FaClock, FaMapMarkerAlt, FaInfoCircle 
} from 'react-icons/fa';
import './calendar.css';

const SchoolCalendar = () => {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState('month'); // 'month', 'week', 'day', 'agenda'
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [newEvent, setNewEvent] = useState({
    id: '',
    title: '',
    description: '',
    start: '',
    end: '',
    location: '',
    attendees: [],
    isAllDay: false,
    category: 'general', // 'general', 'class', 'exam', 'meeting', 'holiday'
    color: '#4a6cf7'
  });

  useEffect(() => {
    // Load mock events
    const mockEvents = generateMockEvents(50);
    setEvents(mockEvents);
  }, []);

  const generateMockEvents = (count) => {
    const eventCategories = ['general', 'class', 'exam', 'meeting', 'holiday'];
    const eventColors = {
      general: '#4a6cf7',
      class: '#28a745',
      exam: '#dc3545',
      meeting: '#ffc107',
      holiday: '#6c757d'
    };
    const locations = ['Room 101', 'Room 202', 'Auditorium', 'Library', 'Online', 'Main Hall'];
    const mockEvents = [];
    
    // Current month start and end
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    // Previous month (for some events that might show in current month view)
    const startOfPrevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 15);
    
    // Next month (for some events that might show in current month view)
    const startOfNextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    
    for (let i = 0; i < count; i++) {
      // Distribute events across previous, current, and next month
      let eventStart;
      if (i < count * 0.1) {
        // 10% of events in previous month
        eventStart = new Date(startOfPrevMonth.getTime() + Math.random() * (startOfMonth.getTime() - startOfPrevMonth.getTime()));
      } else if (i < count * 0.9) {
        // 80% of events in current month
        eventStart = new Date(startOfMonth.getTime() + Math.random() * (endOfMonth.getTime() - startOfMonth.getTime()));
      } else {
        // 10% of events in next month
        eventStart = new Date(startOfNextMonth.getTime() + Math.random() * 15 * 24 * 60 * 60 * 1000);
      }
      
      const category = eventCategories[Math.floor(Math.random() * eventCategories.length)];
      const isAllDay = Math.random() > 0.7;
      
      // For non-all-day events, set a duration between 1-3 hours
      let eventEnd;
      if (isAllDay) {
        eventEnd = new Date(eventStart);
        eventEnd.setDate(eventEnd.getDate() + (Math.random() > 0.8 ? 1 : 0)); // Some all-day events span 2 days
      } else {
        eventEnd = new Date(eventStart.getTime() + (1 + Math.floor(Math.random() * 3)) * 60 * 60 * 1000);
      }
      
      // Set hour for non-all-day events (between 8 AM and 6 PM)
      if (!isAllDay) {
        eventStart.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), 0, 0);
        eventEnd.setHours(eventStart.getHours() + 1 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0, 0);
      }
      
      mockEvents.push({
        id: `event-${i + 1}`,
        title: `${category.charAt(0).toUpperCase() + category.slice(1)} Event ${i + 1}`,
        description: `This is a mock ${category} event description.`,
        start: eventStart,
        end: eventEnd,
        location: locations[Math.floor(Math.random() * locations.length)],
        attendees: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, index) => `attendee${index + 1}@example.com`),
        isAllDay,
        category,
        color: eventColors[category]
      });
    }
    
    return mockEvents.sort((a, b) => a.start - b.start);
  };

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else if (currentView === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else if (currentView === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  const handleAddEvent = () => {
    const now = new Date();
    const startTime = new Date(now);
    startTime.setHours(now.getHours() + 1, 0, 0, 0);
    
    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 1);
    
    setNewEvent({
      id: '',
      title: '',
      description: '',
      start: formatDateTimeForInput(startTime),
      end: formatDateTimeForInput(endTime),
      location: '',
      attendees: [],
      isAllDay: false,
      category: 'general',
      color: '#4a6cf7'
    });
    
    setIsEditMode(false);
    setShowEventModal(true);
  };

  const handleEditEvent = (event) => {
    setNewEvent({
      ...event,
      start: formatDateTimeForInput(event.start),
      end: formatDateTimeForInput(event.end),
      attendees: event.attendees.join(', ')
    });
    
    setIsEditMode(true);
    setShowEventModal(true);
  };

  const handleDeleteEvent = (eventId) => {
    if (window.confirm(t('Are you sure you want to delete this event?'))) {
      setEvents(events.filter(event => event.id !== eventId));
      setSelectedEvent(null);
    }
  };

  const handleEventClick = (event) => {
    setSelectedEvent(event);
  };

  const closeEventDetails = () => {
    setSelectedEvent(null);
  };

  const handleEventInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewEvent(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveEvent = () => {
    const attendeesArray = typeof newEvent.attendees === 'string' 
      ? newEvent.attendees.split(',').map(email => email.trim()).filter(email => email)
      : newEvent.attendees;
    
    const eventToSave = {
      ...newEvent,
      id: newEvent.id || `event-${Date.now()}`,
      start: new Date(newEvent.start),
      end: new Date(newEvent.end),
      attendees: attendeesArray
    };
    
    if (isEditMode) {
      setEvents(events.map(event => event.id === eventToSave.id ? eventToSave : event));
    } else {
      setEvents([...events, eventToSave]);
    }
    
    setShowEventModal(false);
  };

  const formatDateTimeForInput = (date) => {
    if (!date) return '';
    
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const formatDate = (date, includeTime = true) => {
    if (!date) return '';
    
    const d = new Date(date);
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    
    if (includeTime && !isAllDayEvent(date)) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }
    
    return d.toLocaleDateString(undefined, options);
  };

  const isAllDayEvent = (event) => {
    if (!event) return false;
    
    const start = new Date(event.start);
    const end = new Date(event.end);
    
    return event.isAllDay || (
      start.getHours() === 0 && 
      start.getMinutes() === 0 && 
      end.getHours() === 0 && 
      end.getMinutes() === 0
    );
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

  const renderMonthView = () => {
    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const startDate = new Date(monthStart);
    const endDate = new Date(monthEnd);
    
    // Adjust start date to begin with the first day of the week (Sunday)
    startDate.setDate(startDate.getDate() - startDate.getDay());
    
    // Adjust end date to end with the last day of the week (Saturday)
    endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
    
    const weeks = [];
    let days = [];
    let day = new Date(startDate);
    
    // Generate calendar days
    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = new Date(day);
        const isCurrentMonth = currentDay.getMonth() === currentDate.getMonth();
        const isToday = currentDay.toDateString() === new Date().toDateString();
        
        // Get events for this day
        const dayEvents = events.filter(event => {
          const eventStart = new Date(event.start);
          const eventEnd = new Date(event.end);
          
          return (
            currentDay.getFullYear() === eventStart.getFullYear() &&
            currentDay.getMonth() === eventStart.getMonth() &&
            currentDay.getDate() === eventStart.getDate()
          );
        });
        
        days.push(
          <div 
            key={currentDay.toISOString()} 
            className={`calendar-day ${isCurrentMonth ? 'current-month' : 'other-month'} ${isToday ? 'today' : ''}`}
          >
            <div className="day-header">
              <span className="day-number">{currentDay.getDate()}</span>
            </div>
            <div className="day-events">
              {dayEvents.slice(0, 3).map(event => (
                <div 
                  key={event.id} 
                  className="day-event"
                  style={{ backgroundColor: event.color }}
                  onClick={() => handleEventClick(event)}
                >
                  <span className="event-time">
                    {event.isAllDay ? t('All day') : new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="event-title">{event.title}</span>
                </div>
              ))}
              {dayEvents.length > 3 && (
                <div className="more-events">
                  {t('+ {{count}} more', { count: dayEvents.length - 3 })}
                </div>
              )}
            </div>
          </div>
        );
        
        day.setDate(day.getDate() + 1);
      }
      
      weeks.push(
        <div key={day.toISOString()} className="calendar-week">
          {days}
        </div>
      );
      
      days = [];
    }
    
    return (
      <div className="calendar-month-view">
        <div className="calendar-weekdays">
          <div className="weekday">{t('Sun')}</div>
          <div className="weekday">{t('Mon')}</div>
          <div className="weekday">{t('Tue')}</div>
          <div className="weekday">{t('Wed')}</div>
          <div className="weekday">{t('Thu')}</div>
          <div className="weekday">{t('Fri')}</div>
          <div className="weekday">{t('Sat')}</div>
        </div>
        <div className="calendar-weeks">
          {weeks}
        </div>
      </div>
    );
  };

  const renderAgendaView = () => {
    // Filter events for the current month
    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    const filteredEvents = events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate >= monthStart && eventDate <= monthEnd;
    });
    
    // Group events by date
    const eventsByDate = {};
    filteredEvents.forEach(event => {
      const dateKey = new Date(event.start).toDateString();
      if (!eventsByDate[dateKey]) {
        eventsByDate[dateKey] = [];
      }
      eventsByDate[dateKey].push(event);
    });
    
    // Sort dates
    const sortedDates = Object.keys(eventsByDate).sort(
      (a, b) => new Date(a) - new Date(b)
    );
    
    return (
      <div className="calendar-agenda-view">
        {sortedDates.length > 0 ? (
          sortedDates.map(dateKey => (
            <div key={dateKey} className="agenda-day">
              <div className="agenda-date">
                <div className="date-number">{new Date(dateKey).getDate()}</div>
                <div className="date-info">
                  <div className="date-day">{new Date(dateKey).toLocaleDateString(undefined, { weekday: 'long' })}</div>
                  <div className="date-month">{new Date(dateKey).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
                </div>
              </div>
              <div className="agenda-events">
                {eventsByDate[dateKey].map(event => (
                  <div 
                    key={event.id} 
                    className="agenda-event"
                    onClick={() => handleEventClick(event)}
                  >
                    <div className="event-time-container">
                      <div 
                        className="event-color-indicator" 
                        style={{ backgroundColor: event.color }}
                      ></div>
                      <div className="event-time">
                        {event.isAllDay ? 
                          t('All day') : 
                          `${new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        }
                      </div>
                    </div>
                    <div className="event-details">
                      <div className="event-title">{event.title}</div>
                      <div className="event-location">
                        {event.location && (
                          <><FaMapMarkerAlt className="icon" /> {event.location}</>
                        )}
                      </div>
                    </div>
                    <div className="event-actions">
                      <button 
                        className="btn-icon" 
                        title={t('Edit')}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditEvent(event);
                        }}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="btn-icon" 
                        title={t('Delete')}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEvent(event.id);
                        }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="no-events">
            <FaInfoCircle className="icon" />
            <p>{t('No events scheduled for this month')}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="school-calendar-container">
      <div className="page-header">
        <h1 className="page-title">{t('School Calendar')}</h1>
        <p className="page-description">
          {t('Manage and view school events, classes, and important dates.')}
        </p>
      </div>

      <div className="calendar-actions">
        <div className="calendar-navigation">
          <button className="btn btn-outline" onClick={handleToday}>
            {t('Today')}
          </button>
          <button className="btn btn-icon" onClick={handlePrevious}>
            <FaChevronLeft />
          </button>
          <button className="btn btn-icon" onClick={handleNext}>
            <FaChevronRight />
          </button>
          <h2 className="current-date">
            {currentDate.toLocaleDateString(undefined, { 
              month: 'long', 
              year: 'numeric',
              ...(currentView === 'day' && { day: 'numeric' })
            })}
          </h2>
        </div>
        
        <div className="view-actions">
          <div className="view-selector">
            <button 
              className={`view-button ${currentView === 'month' ? 'active' : ''}`}
              onClick={() => handleViewChange('month')}
            >
              {t('Month')}
            </button>
            <button 
              className={`view-button ${currentView === 'agenda' ? 'active' : ''}`}
              onClick={() => handleViewChange('agenda')}
            >
              {t('Agenda')}
            </button>
          </div>
          
          <button className="btn btn-primary" onClick={handleAddEvent}>
            <FaPlus className="icon" /> {t('Add Event')}
          </button>
        </div>
      </div>

      <div className="calendar-container">
        {currentView === 'month' && renderMonthView()}
        {currentView === 'agenda' && renderAgendaView()}
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={closeEventDetails}>
          <div className="modal-container event-details-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ backgroundColor: selectedEvent.color }}>
              <h2>{selectedEvent.title}</h2>
              <button className="close-button" onClick={closeEventDetails}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="event-detail">
                <FaCalendarAlt className="detail-icon" />
                <div className="detail-content">
                  <div className="detail-label">{t('Date & Time')}</div>
                  <div className="detail-value">
                    {selectedEvent.isAllDay ? (
                      <>
                        {formatDate(selectedEvent.start, false)}
                        {new Date(selectedEvent.start).toDateString() !== new Date(selectedEvent.end).toDateString() && 
                          ` - ${formatDate(selectedEvent.end, false)}`
                        }
                        <span className="all-day-badge">{t('All Day')}</span>
                      </>
                    ) : (
                      <>
                        {formatDate(selectedEvent.start)} - {new Date(selectedEvent.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              {selectedEvent.location && (
                <div className="event-detail">
                  <FaMapMarkerAlt className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">{t('Location')}</div>
                    <div className="detail-value">{selectedEvent.location}</div>
                  </div>
                </div>
              )}
              
              {selectedEvent.description && (
                <div className="event-detail">
                  <FaInfoCircle className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">{t('Description')}</div>
                    <div className="detail-value">{selectedEvent.description}</div>
                  </div>
                </div>
              )}
              
              {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                <div className="event-detail">
                  <FaUsers className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">{t('Attendees')}</div>
                    <div className="detail-value">
                      <ul className="attendees-list">
                        {selectedEvent.attendees.map((attendee, index) => (
                          <li key={index}>{attendee}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="event-detail">
                <div className="detail-content">
                  <div className="category-badge" style={{ backgroundColor: selectedEvent.color }}>
                    {getCategoryLabel(selectedEvent.category)}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-outline" 
                onClick={() => handleEditEvent(selectedEvent)}
              >
                <FaEdit className="icon" /> {t('Edit')}
              </button>
              <button 
                className="btn btn-danger" 
                onClick={() => {
                  handleDeleteEvent(selectedEvent.id);
                  closeEventDetails();
                }}
              >
                <FaTrash className="icon" /> {t('Delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Event Modal */}
      {showEventModal && (
        <div className="modal-overlay">
          <div className="modal-container event-form-modal">
            <div className="modal-header">
              <h2>{isEditMode ? t('Edit Event') : t('Add New Event')}</h2>
              <button className="close-button" onClick={() => setShowEventModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">{t('Event Title')}:</label>
                <input 
                  type="text" 
                  className="form-control"
                  name="title"
                  value={newEvent.title}
                  onChange={handleEventInputChange}
                  placeholder={t('Enter event title')}
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t('Start')}:</label>
                  <input 
                    type="datetime-local" 
                    className="form-control"
                    name="start"
                    value={newEvent.start}
                    onChange={handleEventInputChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">{t('End')}:</label>
                  <input 
                    type="datetime-local" 
                    className="form-control"
                    name="end"
                    value={newEvent.end}
                    onChange={handleEventInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="isAllDay"
                    checked={newEvent.isAllDay}
                    onChange={handleEventInputChange}
                  />
                  {t('All Day Event')}
                </label>
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Location')}:</label>
                <input 
                  type="text" 
                  className="form-control"
                  name="location"
                  value={newEvent.location}
                  onChange={handleEventInputChange}
                  placeholder={t('Enter location (optional)')}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Description')}:</label>
                <textarea 
                  className="form-control"
                  name="description"
                  value={newEvent.description}
                  onChange={handleEventInputChange}
                  placeholder={t('Enter description (optional)')}
                  rows="3"
                ></textarea>
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Attendees')}:</label>
                <input 
                  type="text" 
                  className="form-control"
                  name="attendees"
                  value={typeof newEvent.attendees === 'string' ? newEvent.attendees : newEvent.attendees.join(', ')}
                  onChange={handleEventInputChange}
                  placeholder={t('Enter email addresses separated by commas')}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Category')}:</label>
                <select 
                  className="form-control"
                  name="category"
                  value={newEvent.category}
                  onChange={handleEventInputChange}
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
                  value={newEvent.color}
                  onChange={handleEventInputChange}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowEventModal(false)}
              >
                {t('Cancel')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSaveEvent}
              >
                {isEditMode ? t('Update Event') : t('Save Event')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolCalendar;
