import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './ScheduleManagement.css';

const ScheduleManagement = ({ studentId }) => {
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    startTime: '',
    endTime: '',
    type: 'assignment',
    courseId: '',
    notes: ''
  });
  const [courses, setCourses] = useState([]);
  
  
const fetchScheduleData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // In a real implementation, these would be API calls
      // For now, we'll use mock data
      
      // Mock events data
      const mockEvents = [
        {
          id: 1,
          title: 'JavaScript Assignment Due',
          date: '2025-05-25',
          startTime: '23:59',
          endTime: '23:59',
          type: 'assignment',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          notes: 'Complete the final project for Module 3'
        },
        {
          id: 2,
          title: 'Live Session: React Hooks',
          date: '2025-05-23',
          startTime: '14:00',
          endTime: '15:30',
          type: 'live-session',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          notes: 'Prepare questions about useEffect and custom hooks'
        },
        {
          id: 3,
          title: 'Quiz: HTML Fundamentals',
          date: '2025-05-24',
          startTime: '10:00',
          endTime: '11:00',
          type: 'quiz',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          notes: 'Review semantic HTML elements'
        },
        {
          id: 4,
          title: 'Group Project Meeting',
          date: '2025-05-26',
          startTime: '16:00',
          endTime: '17:00',
          type: 'meeting',
          courseId: 3,
          courseName: 'UI/UX Design Fundamentals',
          notes: 'Discuss wireframe designs with team'
        },
        {
          id: 5,
          title: 'CSS Layout Workshop',
          date: '2025-05-29',
          startTime: '13:00',
          endTime: '15:00',
          type: 'workshop',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          notes: 'Bring examples of layouts you want to recreate'
        },
        {
          id: 6,
          title: 'Study Session: JavaScript Closures',
          date: '2025-05-27',
          startTime: '18:00',
          endTime: '19:30',
          type: 'study',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          notes: 'Self-scheduled study time'
        }
      ];
      
      // Mock courses data
      const mockCourses = [
        { id: 1, title: 'Introduction to Web Development' },
        { id: 2, title: 'Advanced JavaScript Concepts' },
        { id: 3, title: 'UI/UX Design Fundamentals' },
        { id: 4, title: 'Digital Marketing Masterclass' },
        { id: 5, title: 'Data Science Essentials' }
      ];
      
      setEvents(mockEvents);
      setCourses(mockCourses);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching schedule data:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchScheduleData();
  }, [studentId, fetchScheduleData]);
  
  
  
  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };
  
  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };
  
  const handleDateClick = (date) => {
    setSelectedDate(date);
  };
  
  const handleAddEvent = () => {
    setShowAddEventModal(true);
    
    // Set default date to selected date
    const formattedDate = selectedDate.toISOString().split('T')[0];
    setNewEvent({
      ...newEvent,
      date: formattedDate
    });
  };
  
  const handleCloseModal = () => {
    setShowAddEventModal(false);
    setNewEvent({
      title: '',
      date: '',
      startTime: '',
      endTime: '',
      type: 'assignment',
      courseId: '',
      notes: ''
    });
  };
  
  const handleNewEventChange = (e) => {
    const { name, value } = e.target;
    setNewEvent({
      ...newEvent,
      [name]: value
    });
  };
  
  const handleSubmitEvent = (e) => {
    e.preventDefault();
    
    // In a real implementation, this would be an API call
    // For now, we'll just add to the local state
    const newEventWithId = {
      ...newEvent,
      id: events.length + 1,
      courseName: courses.find(course => course.id === parseInt(newEvent.courseId))?.title || ''
    };
    
    setEvents([...events, newEventWithId]);
    handleCloseModal();
  };
  
  const renderCalendar = () => {
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    const startDate = new Date(monthStart);
    const endDate = new Date(monthEnd);
    
    // Adjust start date to beginning of week
    startDate.setDate(startDate.getDate() - startDate.getDay());
    
    // Adjust end date to end of week
    endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
    
    const dateFormat = { weekday: 'short' };
    const monthYearFormat = { month: 'long', year: 'numeric' };
    
    const days = [];
    const rows = [];
    let day = startDate;
    
    // Create header with day names
    const daysHeader = [];
    for (let i = 0; i < 7; i++) {
      const dayName = new Date(2021, 0, i + 3).toLocaleDateString(undefined, dateFormat);
      daysHeader.push(
        <div key={`header-${i}`} className="calendar-day-header">
          {dayName}
        </div>
      );
    }
    
    // Create calendar grid
    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = new Date(day);
        const formattedDate = cloneDay.toISOString().split('T')[0];
        const dayEvents = events.filter(event => event.date === formattedDate);
        
        days.push(
          <div
            key={day.toISOString()}
            className={`calendar-day ${
              cloneDay.getMonth() !== currentMonth.getMonth() ? 'disabled' : ''
            } ${
              isSameDay(cloneDay, selectedDate) ? 'selected' : ''
            } ${
              isSameDay(cloneDay, new Date()) ? 'today' : ''
            }`}
            onClick={() => handleDateClick(cloneDay)}
          >
            <div className="calendar-day-number">{cloneDay.getDate()}</div>
            <div className="calendar-day-events">
              {dayEvents.length > 0 && (
                <div className="event-indicators">
                  {dayEvents.slice(0, 3).map(event => (
                    <div key={event.id} className={`event-indicator ${event.type}`}></div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="event-more">+{dayEvents.length - 3}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
        day.setDate(day.getDate() + 1);
      }
      rows.push(
        <div key={day.toISOString()} className="calendar-row">
          {days}
        </div>
      );
      days.length = 0;
    }
    
    return (
      <div className="calendar">
        <div className="calendar-header">
          <button className="calendar-nav-btn" onClick={handlePrevMonth}>
            <i className="fas fa-chevron-left"></i>
          </button>
          <h3>{currentMonth.toLocaleDateString(undefined, monthYearFormat)}</h3>
          <button className="calendar-nav-btn" onClick={handleNextMonth}>
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
        <div className="calendar-days-header">
          {daysHeader}
        </div>
        <div className="calendar-body">
          {rows}
        </div>
      </div>
    );
  };
  
  const renderDayEvents = () => {
    const formattedDate = selectedDate.toISOString().split('T')[0];
    const dayEvents = events.filter(event => event.date === formattedDate);
    
    if (dayEvents.length === 0) {
      return (
        <div className="no-events-message">
          <p>{t('student.schedule.noEvents')}</p>
          <button className="add-event-btn" onClick={handleAddEvent}>
            <i className="fas fa-plus"></i> {t('student.schedule.addEvent')}
          </button>
        </div>
      );
    }
    
    // Sort events by start time
    const sortedEvents = [...dayEvents].sort((a, b) => {
      return a.startTime.localeCompare(b.startTime);
    });
    
    return (
      <div className="day-events">
        <div className="day-events-header">
          <h3>
            {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </h3>
          <button className="add-event-btn" onClick={handleAddEvent}>
            <i className="fas fa-plus"></i> {t('student.schedule.addEvent')}
          </button>
        </div>
        <div className="events-list">
          {sortedEvents.map(event => (
            <div key={event.id} className={`event-item ${event.type}`}>
              <div className="event-time">
                {event.startTime} - {event.endTime}
              </div>
              <div className="event-content">
                <div className="event-title">{event.title}</div>
                <div className="event-course">{event.courseName}</div>
                {event.notes && <div className="event-notes">{event.notes}</div>}
              </div>
              <div className="event-actions">
                <button className="event-action-btn edit">
                  <i className="fas fa-edit"></i>
                </button>
                <button className="event-action-btn delete">
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  const renderUpcomingEvents = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter events that are upcoming (today or later)
    const upcomingEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= today;
    });
    
    // Sort by date
    const sortedEvents = [...upcomingEvents].sort((a, b) => {
      return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
    });
    
    // Take only the next 5 events
    const nextEvents = sortedEvents.slice(0, 5);
    
    return (
      <div className="upcoming-events">
        <h3>{t('student.schedule.upcomingEvents')}</h3>
        <div className="upcoming-events-list">
          {nextEvents.map(event => {
            const eventDate = new Date(event.date);
            const isToday = isSameDay(eventDate, new Date());
            
            return (
              <div key={event.id} className={`upcoming-event-item ${event.type}`}>
                <div className="upcoming-event-date">
                  <div className="event-day">{isToday ? t('student.schedule.today') : eventDate.getDate()}</div>
                  {!isToday && (
                    <div className="event-month">
                      {eventDate.toLocaleDateString(undefined, { month: 'short' })}
                    </div>
                  )}
                </div>
                <div className="upcoming-event-content">
                  <div className="upcoming-event-title">{event.title}</div>
                  <div className="upcoming-event-details">
                    <span className="upcoming-event-time">{event.startTime}</span>
                    <span className="upcoming-event-course">{event.courseName}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  
  const renderAddEventModal = () => {
    if (!showAddEventModal) return null;
    
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>{t('student.schedule.addNewEvent')}</h3>
            <button className="modal-close-btn" onClick={handleCloseModal}>
              <i className="fas fa-times"></i>
            </button>
          </div>
          <form className="event-form" onSubmit={handleSubmitEvent}>
            <div className="form-group">
              <label htmlFor="title">{t('student.schedule.eventTitle')}</label>
              <input
                type="text"
                id="title"
                name="title"
                value={newEvent.title}
                onChange={handleNewEventChange}
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">{t('student.schedule.date')}</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={newEvent.date}
                  onChange={handleNewEventChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="type">{t('student.schedule.eventType')}</label>
                <select
                  id="type"
                  name="type"
                  value={newEvent.type}
                  onChange={handleNewEventChange}
                  required
                >
                  <option value="assignment">{t('student.schedule.types.assignment')}</option>
                  <option value="quiz">{t('student.schedule.types.quiz')}</option>
                  <option value="live-session">{t('student.schedule.types.liveSession')}</option>
                  <option value="meeting">{t('student.schedule.types.meeting')}</option>
                  <option value="workshop">{t('student.schedule.types.workshop')}</option>
                  <option value="study">{t('student.schedule.types.study')}</option>
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startTime">{t('student.schedule.startTime')}</label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={newEvent.startTime}
                  onChange={handleNewEventChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="endTime">{t('student.schedule.endTime')}</label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={newEvent.endTime}
                  onChange={handleNewEventChange}
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="courseId">{t('student.schedule.course')}</label>
              <select
                id="courseId"
                name="courseId"
                value={newEvent.courseId}
                onChange={handleNewEventChange}
                required
              >
                <option value="">{t('student.schedule.selectCourse')}</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="notes">{t('student.schedule.notes')}</label>
              <textarea
                id="notes"
                name="notes"
                value={newEvent.notes}
                onChange={handleNewEventChange}
                rows="3"
              ></textarea>
            </div>
            
            <div className="form-actions">
              <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                {t('student.schedule.cancel')}
              </button>
              <button type="submit" className="save-btn">
                {t('student.schedule.saveEvent')}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };
  
  // Helper function to check if two dates are the same day
  const isSameDay = (date1, date2) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };
  
  if (loading) {
    return <div className="loading-state">Loading schedule data...</div>;
  }
  
  return (
    <div className="schedule-management">
      <div className="schedule-header">
        <h2>{t('student.schedule.title')}</h2>
      </div>
      
      <div className="schedule-content">
        <div className="schedule-main">
          {renderCalendar()}
          {renderDayEvents()}
        </div>
        
        <div className="schedule-sidebar">
          {renderUpcomingEvents()}
          
          <div className="reminder-settings">
            <h3>{t('student.schedule.reminderSettings')}</h3>
            <div className="reminder-options">
              <div className="reminder-option">
                <input type="checkbox" id="email-reminders" checked />
                <label htmlFor="email-reminders">{t('student.schedule.emailReminders')}</label>
              </div>
              <div className="reminder-option">
                <input type="checkbox" id="push-notifications" checked />
                <label htmlFor="push-notifications">{t('student.schedule.pushNotifications')}</label>
              </div>
              <div className="reminder-option">
                <input type="checkbox" id="calendar-sync" />
                <label htmlFor="calendar-sync">{t('student.schedule.calendarSync')}</label>
              </div>
            </div>
            
            <div className="reminder-timing">
              <h4>{t('student.schedule.reminderTiming')}</h4>
              <select className="reminder-timing-select">
                <option value="24h">{t('student.schedule.timing.24hours')}</option>
                <option value="12h">{t('student.schedule.timing.12hours')}</option>
                <option value="6h">{t('student.schedule.timing.6hours')}</option>
                <option value="1h">{t('student.schedule.timing.1hour')}</option>
                <option value="30m">{t('student.schedule.timing.30minutes')}</option>
              </select>
            </div>
            
            <button className="save-reminder-settings-btn">
              {t('student.schedule.saveSettings')}
            </button>
          </div>
        </div>
      </div>
      
      {renderAddEventModal()}
    </div>
  );
};

export default ScheduleManagement;
