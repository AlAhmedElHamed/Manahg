import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FaBook, FaCalendarAlt, FaCheck, FaExclamationTriangle, FaSearch, FaSpinner, FaTimes, FaUserTie, FaMapMarkerAlt, FaClock, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { getCourses, getTeachers, getSchoolEvents, createSchoolEvent, updateSchoolEvent, deleteSchoolEvent } from '../../../services/schoolService';
import '../students/school-students.css';

/**
 * ClassScheduler component allows administrators to schedule classes for courses
 * with features like time slot selection, room assignment, and teacher assignment.
 */
const ClassScheduler = () => {
  const { t } = useTranslation(['courses', 'common']);
  
  // Data state
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // Form state for creating/editing events
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    location: '',
    courseId: '',
    teacherId: '',
    isRecurring: false,
    recurrencePattern: 'weekly',
    recurrenceEndDate: '',
    daysOfWeek: []
  });
  const [editingEventId, setEditingEventId] = useState(null);
  
  // UI state
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(true);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showEventForm, setShowEventForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Search and filter state
  const [courseSearchTerm, setCourseSearchTerm] = useState('');
  const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
  const [eventSearchTerm, setEventSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: ''
  });
  
  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Load data from API
  useEffect(() => {
    const fetchData = async () => {
      setError(null);
      
      try {
        // Fetch courses
        setIsLoadingCourses(true);
        const coursesData = await getCourses();
        setCourses(coursesData || []);
        setIsLoadingCourses(false);
        
        // Fetch teachers
        setIsLoadingTeachers(true);
        const teachersData = await getTeachers();
        setTeachers(teachersData || []);
        setIsLoadingTeachers(false);
        
        // Fetch events (default to current month)
        setIsLoadingEvents(true);
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        
        const formattedStartDate = startOfMonth.toISOString().split('T')[0];
        const formattedEndDate = endOfMonth.toISOString().split('T')[0];
        
        setDateFilter({
          startDate: formattedStartDate,
          endDate: formattedEndDate
        });
        
        const eventsData = await getSchoolEvents({
          startDate: formattedStartDate,
          endDate: formattedEndDate
        });
        
        setEvents(eventsData || []);
        setIsLoadingEvents(false);
      } catch (err) {
        console.error('Error fetching data for class scheduler:', err);
        setError(t('errors.loadFailed', 'Failed to load necessary data. Please try again.', { ns: 'common' }));
        setIsLoadingCourses(false);
        setIsLoadingTeachers(false);
        setIsLoadingEvents(false);
      }
    };
    
    fetchData();
  }, [t]);

  // Filter courses based on search term
  const filteredCourses = courses.filter(course => 
    course.title?.toLowerCase().includes(courseSearchTerm.toLowerCase()) || 
    course.code?.toLowerCase().includes(courseSearchTerm.toLowerCase())
  );

  // Filter teachers based on search term
  const filteredTeachers = teachers.filter(teacher => 
    teacher.name?.toLowerCase().includes(teacherSearchTerm.toLowerCase()) || 
    teacher.email?.toLowerCase().includes(teacherSearchTerm.toLowerCase())
  );

  // Filter events based on search term and date range
  const filteredEvents = events.filter(event => {
    const matchesSearch = 
      event.title?.toLowerCase().includes(eventSearchTerm.toLowerCase()) || 
      event.description?.toLowerCase().includes(eventSearchTerm.toLowerCase()) ||
      event.location?.toLowerCase().includes(eventSearchTerm.toLowerCase());
    
    // Check if event falls within the date range
    const eventStart = new Date(event.startDate);
    const filterStart = dateFilter.startDate ? new Date(dateFilter.startDate) : null;
    const filterEnd = dateFilter.endDate ? new Date(dateFilter.endDate) : null;
    
    const isWithinDateRange = 
      (!filterStart || eventStart >= filterStart) && 
      (!filterEnd || eventStart <= filterEnd);
    
    return matchesSearch && isWithinDateRange;
  });

  // Handle course selection
  const handleCourseSelection = useCallback((course) => {
    setSelectedCourse(course);
    setEventForm(prev => ({
      ...prev,
      courseId: course.id,
      title: course.title ? `${course.title} - Class Session` : 'Class Session'
    }));
  }, []);

  // Handle teacher selection
  const handleTeacherSelection = useCallback((teacher) => {
    setSelectedTeacher(teacher);
    setEventForm(prev => ({
      ...prev,
      teacherId: teacher.id
    }));
  }, []);
  
  // Reset form to default values
  const resetForm = useCallback(() => {
    setEventForm({
      title: selectedCourse ? `${selectedCourse.title} - Class Session` : 'Class Session',
      description: '',
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      location: '',
      courseId: selectedCourse?.id || '',
      teacherId: selectedTeacher?.id || '',
      isRecurring: false,
      recurrencePattern: 'weekly',
      recurrenceEndDate: '',
      daysOfWeek: []
    });
    setEditingEventId(null);
  }, [selectedCourse, selectedTeacher]);
  
  // Handle form input changes
  const handleFormChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setEventForm(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setEventForm(prev => ({
        ...prev,
        [name]: value
      }));
    }
  }, []);
  
  // Handle day of week selection for recurring events
  const handleDayOfWeekToggle = useCallback((day) => {
    setEventForm(prev => {
      const currentDays = [...prev.daysOfWeek];
      
      if (currentDays.includes(day)) {
        return {
          ...prev,
          daysOfWeek: currentDays.filter(d => d !== day)
        };
      } else {
        return {
          ...prev,
          daysOfWeek: [...currentDays, day]
        };
      }
    });
  }, []);
  
  // Open the event form for creating a new event
  const openNewEventForm = useCallback(() => {
    resetForm();
    setShowEventForm(true);
  }, [resetForm]);
  
  // Open the event form for editing an existing event
  const openEditEventForm = useCallback((event) => {
    // Convert ISO dates to form format (YYYY-MM-DD and HH:MM)
    const startDateTime = new Date(event.startDate);
    const endDateTime = new Date(event.endDate);
    
    const startDate = startDateTime.toISOString().split('T')[0];
    const startTime = startDateTime.toTimeString().slice(0, 5);
    const endDate = endDateTime.toISOString().split('T')[0];
    const endTime = endDateTime.toTimeString().slice(0, 5);
    
    setEventForm({
      title: event.title || '',
      description: event.description || '',
      startDate,
      startTime,
      endDate,
      endTime,
      location: event.location || '',
      courseId: event.courseId || '',
      teacherId: event.teacherId || '',
      isRecurring: event.isRecurring || false,
      recurrencePattern: event.recurrencePattern || 'weekly',
      recurrenceEndDate: event.recurrenceEndDate ? new Date(event.recurrenceEndDate).toISOString().split('T')[0] : '',
      daysOfWeek: event.daysOfWeek || []
    });
    
    // Set the course and teacher based on the event
    if (event.courseId) {
      const course = courses.find(c => c.id === event.courseId);
      if (course) setSelectedCourse(course);
    }
    
    if (event.teacherId) {
      const teacher = teachers.find(t => t.id === event.teacherId);
      if (teacher) setSelectedTeacher(teacher);
    }
    
    setEditingEventId(event.id);
    setShowEventForm(true);
  }, [courses, teachers, resetForm]);
  
  // Handle form submission for creating or updating an event
  const handleSubmitEvent = async (e) => {
    e.preventDefault();
    
    if (!eventForm.title || !eventForm.startDate || !eventForm.startTime || !eventForm.endDate || !eventForm.endTime) {
      setError(t('errors.requiredFields', 'Please fill in all required fields', { ns: 'common' }));
      return;
    }
    
    // Validate that end date/time is after start date/time
    const startDateTime = new Date(`${eventForm.startDate}T${eventForm.startTime}:00`);
    const endDateTime = new Date(`${eventForm.endDate}T${eventForm.endTime}:00`);
    
    if (endDateTime <= startDateTime) {
      setError(t('errors.invalidDateRange', 'End time must be after start time', { ns: 'common' }));
      return;
    }
    
    // For recurring events, validate that recurrence end date is provided and after start date
    if (eventForm.isRecurring && (!eventForm.recurrenceEndDate || new Date(eventForm.recurrenceEndDate) <= startDateTime)) {
      setError(t('errors.invalidRecurrenceEndDate', 'Recurrence end date must be after start date', { ns: 'common' }));
      return;
    }
    
    // For recurring events, validate that at least one day of week is selected
    if (eventForm.isRecurring && eventForm.daysOfWeek.length === 0) {
      setError(t('errors.noDaysSelected', 'Please select at least one day of the week for recurring events', { ns: 'common' }));
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Prepare event data
      const eventData = {
        title: eventForm.title,
        description: eventForm.description,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime.toISOString(),
        location: eventForm.location,
        courseId: eventForm.courseId,
        teacherId: eventForm.teacherId,
        isRecurring: eventForm.isRecurring,
        recurrencePattern: eventForm.isRecurring ? eventForm.recurrencePattern : null,
        recurrenceEndDate: eventForm.isRecurring ? new Date(eventForm.recurrenceEndDate).toISOString() : null,
        daysOfWeek: eventForm.isRecurring ? eventForm.daysOfWeek : []
      };
      
      let updatedEvents;
      
      if (editingEventId) {
        // Update existing event
        await updateSchoolEvent(editingEventId, eventData);
        setSuccessMessage(t('scheduler.eventUpdated', 'Event updated successfully', { ns: 'courses' }));
      } else {
        // Create new event
        await createSchoolEvent(eventData);
        setSuccessMessage(t('scheduler.eventCreated', 'Event created successfully', { ns: 'courses' }));
      }
      
      // Refresh events
      updatedEvents = await getSchoolEvents({
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate
      });
      
      setEvents(updatedEvents || []);
      setShowEventForm(false);
      resetForm();
    } catch (err) {
      console.error('Error saving event:', err);
      setError(t('errors.saveFailed', 'Failed to save event. Please try again.', { ns: 'common' }));
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle event deletion
  const handleDeleteEvent = async () => {
    if (!editingEventId) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      await deleteSchoolEvent(editingEventId);
      
      // Refresh events
      const updatedEvents = await getSchoolEvents({
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate
      });
      
      setEvents(updatedEvents || []);
      setSuccessMessage(t('scheduler.eventDeleted', 'Event deleted successfully', { ns: 'courses' }));
      setShowDeleteConfirm(false);
      setShowEventForm(false);
      resetForm();
    } catch (err) {
      console.error('Error deleting event:', err);
      setError(t('errors.deleteFailed', 'Failed to delete event. Please try again.', { ns: 'common' }));
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle date filter changes
  const handleDateFilterChange = async (e) => {
    const { name, value } = e.target;
    
    setDateFilter(prev => ({
      ...prev,
      [name]: value
    }));
    
    // If both dates are set, fetch events for the new date range
    if (
      (name === 'startDate' && value && dateFilter.endDate) ||
      (name === 'endDate' && value && dateFilter.startDate)
    ) {
      const newFilter = {
        ...dateFilter,
        [name]: value
      };
      
      setIsLoadingEvents(true);
      
      try {
        const eventsData = await getSchoolEvents({
          startDate: newFilter.startDate,
          endDate: newFilter.endDate
        });
        
        setEvents(eventsData || []);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError(t('errors.loadEventsFailed', 'Failed to load events. Please try again.', { ns: 'common' }));
      } finally {
        setIsLoadingEvents(false);
      }
    }
  };
  
  // Loading state
  if (isLoadingCourses || isLoadingTeachers) {
    return (
      <div className="loading-container" role="status" aria-live="polite">
        <FaSpinner className="spinner" aria-hidden="true" />
        <p>{t('status.loading', 'Loading data...', { ns: 'common' })}</p>
      </div>
    );
  }
  
  // Error state (when no data is available)
  if (error && !courses.length && !teachers.length) {
    return (
      <div className="error-container" role="alert">
        <FaExclamationTriangle className="error-icon" aria-hidden="true" />
        <h2>{t('status.error', 'Error', { ns: 'common' })}</h2>
        <p>{error}</p>
        <button 
          className="retry-button" 
          onClick={() => {
            window.location.reload();
          }}
          aria-label={t('actions.retry', 'Retry loading data', { ns: 'common' })}
        >
          {t('actions.retry', 'Retry', { ns: 'common' })}
        </button>
      </div>
    );
  }
  
  return (
    <div className="class-scheduler-container">
      <div className="page-header">
        <h1 className="page-title">{t('scheduler.title', 'Class Scheduler', { ns: 'courses' })}</h1>
        <p className="page-description">
          {t('scheduler.description', 'Schedule classes for courses with features like time slot selection, room assignment, and teacher assignment.', { ns: 'courses' })}
        </p>
      </div>
      
      {/* Success Message */}
      {successMessage && (
        <div className="success-message" role="status" aria-live="polite">
          <FaCheck className="success-icon" aria-hidden="true" />
          <span>{successMessage}</span>
          <button 
            className="close-button" 
            onClick={() => setSuccessMessage('')}
            aria-label={t('actions.dismiss', 'Dismiss message', { ns: 'common' })}
          >
            <FaTimes aria-hidden="true" />
            <span className="sr-only">{t('actions.dismiss', 'Dismiss', { ns: 'common' })}</span>
          </button>
        </div>
      )}
      
      {/* Error Message (inline) */}
      {error && (courses.length > 0 || teachers.length > 0) && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle className="error-icon" aria-hidden="true" />
          <span>{error}</span>
          <button 
            className="close-button" 
            onClick={() => setError(null)}
            aria-label={t('actions.dismiss', 'Dismiss error message', { ns: 'common' })}
          >
            <FaTimes aria-hidden="true" />
            <span className="sr-only">{t('actions.dismiss', 'Dismiss', { ns: 'common' })}</span>
          </button>
        </div>
      )}
      
      {/* Date Filter */}
      <div className="date-filter-container">
        <h2>{t('scheduler.dateRange', 'Date Range', { ns: 'courses' })}</h2>
        <div className="date-inputs">
          <div className="date-input-group">
            <label htmlFor="startDate">{t('scheduler.startDate', 'Start Date:', { ns: 'courses' })}</label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={dateFilter.startDate}
              onChange={handleDateFilterChange}
              aria-label={t('scheduler.selectStartDate', 'Select start date', { ns: 'courses' })}
            />
          </div>
          <div className="date-input-group">
            <label htmlFor="endDate">{t('scheduler.endDate', 'End Date:', { ns: 'courses' })}</label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={dateFilter.endDate}
              onChange={handleDateFilterChange}
              aria-label={t('scheduler.selectEndDate', 'Select end date', { ns: 'courses' })}
            />
          </div>
        </div>
      </div>
      
      <div className="scheduler-container">
        {/* Course Selection Panel */}
        <div className="course-selection-panel">
          <h2>{t('scheduler.selectCourse', 'Select a Course', { ns: 'courses' })}</h2>
          
          <div className="search-box">
            <FaSearch className="search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder={t('actions.searchCourses', 'Search courses...', { ns: 'common' })}
              value={courseSearchTerm}
              onChange={(e) => setCourseSearchTerm(e.target.value)}
              aria-label={t('actions.searchCourses', 'Search courses', { ns: 'common' })}
            />
          </div>
          
          <div className="courses-list">
            {isLoadingCourses ? (
              <div className="loading-indicator">
                <FaSpinner className="spinner" aria-hidden="true" />
                <p>{t('status.loading', 'Loading...', { ns: 'common' })}</p>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="no-results">{t('status.noCoursesFound', 'No courses found', { ns: 'common' })}</div>
            ) : (
              filteredCourses.map(course => (
                <div 
                  key={course.id}
                  className={`course-item ${selectedCourse?.id === course.id ? 'selected' : ''}`}
                  onClick={() => handleCourseSelection(course)}
                >
                  <div className="course-icon">
                    <FaBook aria-hidden="true" />
                  </div>
                  <div className="course-details">
                    <h3>{course.title}</h3>
                    <div className="course-meta">
                      <span className="course-code">{course.code}</span>
                      <span className={`course-status status-${course.status}`}>
                        {t(`status.${course.status}`, course.status, { ns: 'courses' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Teacher Selection Panel */}
        <div className="teacher-selection-panel">
          <h2>{t('scheduler.selectTeacher', 'Select a Teacher', { ns: 'courses' })}</h2>
          
          <div className="search-box">
            <FaSearch className="search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder={t('actions.searchTeachers', 'Search teachers...', { ns: 'common' })}
              value={teacherSearchTerm}
              onChange={(e) => setTeacherSearchTerm(e.target.value)}
              aria-label={t('actions.searchTeachers', 'Search teachers', { ns: 'common' })}
            />
          </div>
          
          <div className="teachers-list">
            {isLoadingTeachers ? (
              <div className="loading-indicator">
                <FaSpinner className="spinner" aria-hidden="true" />
                <p>{t('status.loading', 'Loading...', { ns: 'common' })}</p>
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div className="no-results">{t('status.noTeachersFound', 'No teachers found', { ns: 'common' })}</div>
            ) : (
              filteredTeachers.map(teacher => (
                <div 
                  key={teacher.id}
                  className={`teacher-item ${selectedTeacher?.id === teacher.id ? 'selected' : ''}`}
                  onClick={() => handleTeacherSelection(teacher)}
                >
                  <div className="teacher-icon">
                    <FaUserTie aria-hidden="true" />
                  </div>
                  <div className="teacher-details">
                    <h3>{teacher.name}</h3>
                    <div className="teacher-email">{teacher.email}</div>
                    {teacher.specialization && (
                      <div className="teacher-specialization">{teacher.specialization}</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Events List */}
        <div className="events-panel">
          <div className="events-header">
            <h2>{t('scheduler.events', 'Scheduled Events', { ns: 'courses' })}</h2>
            <button 
              className="btn btn-primary add-event-btn"
              onClick={openNewEventForm}
              aria-label={t('scheduler.addEvent', 'Add new event', { ns: 'courses' })}
            >
              <FaPlus aria-hidden="true" />
              {t('scheduler.addEvent', 'Add Event', { ns: 'courses' })}
            </button>
          </div>
          
          <div className="search-box">
            <FaSearch className="search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder={t('actions.searchEvents', 'Search events...', { ns: 'common' })}
              value={eventSearchTerm}
              onChange={(e) => setEventSearchTerm(e.target.value)}
              aria-label={t('actions.searchEvents', 'Search events', { ns: 'common' })}
            />
          </div>
          
          <div className="events-list">
            {isLoadingEvents ? (
              <div className="loading-indicator">
                <FaSpinner className="spinner" aria-hidden="true" />
                <p>{t('status.loading', 'Loading events...', { ns: 'common' })}</p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="no-results">
                <p>{t('scheduler.noEvents', 'No events found for the selected date range', { ns: 'courses' })}</p>
                <button 
                  className="btn btn-outline"
                  onClick={openNewEventForm}
                  aria-label={t('scheduler.scheduleFirst', 'Schedule your first event', { ns: 'courses' })}
                >
                  {t('scheduler.scheduleFirst', 'Schedule Your First Event', { ns: 'courses' })}
                </button>
              </div>
            ) : (
              filteredEvents.map(event => {
                const eventCourse = courses.find(c => c.id === event.courseId);
                const eventTeacher = teachers.find(t => t.id === event.teacherId);
                const startDate = new Date(event.startDate);
                const endDate = new Date(event.endDate);
                
                return (
                  <div 
                    key={event.id}
                    className="event-item"
                    onClick={() => openEditEventForm(event)}
                  >
                    <div className="event-header">
                      <h3>{event.title}</h3>
                      <div className="event-actions">
                        <button 
                          className="btn-icon edit-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditEventForm(event);
                          }}
                          aria-label={t('actions.edit', 'Edit', { ns: 'common' })}
                        >
                          <FaEdit aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="event-details">
                      {eventCourse && (
                        <div className="event-course">
                          <FaBook aria-hidden="true" />
                          <span>{eventCourse.title}</span>
                        </div>
                      )}
                      
                      {eventTeacher && (
                        <div className="event-teacher">
                          <FaUserTie aria-hidden="true" />
                          <span>{eventTeacher.name}</span>
                        </div>
                      )}
                      
                      <div className="event-time">
                        <FaClock aria-hidden="true" />
                        <span>
                          {startDate.toLocaleDateString()} {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {' - '}
                          {endDate.toLocaleDateString() !== startDate.toLocaleDateString() ? 
                            `${endDate.toLocaleDateString()} ` : ''}
                          {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      {event.location && (
                        <div className="event-location">
                          <FaMapMarkerAlt aria-hidden="true" />
                          <span>{event.location}</span>
                        </div>
                      )}
                      
                      {event.isRecurring && (
                        <div className="event-recurring">
                          <FaCalendarAlt aria-hidden="true" />
                          <span>
                            {t('scheduler.recurring', 'Recurring: {{pattern}}', { 
                              pattern: t(`scheduler.${event.recurrencePattern}`, event.recurrencePattern, { ns: 'courses' }),
                              ns: 'courses' 
                            })}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      
      {/* Event Form Modal */}
      {showEventForm && (
        <div className="modal-overlay">
          <div className="modal-content event-form-modal">
            <div className="modal-header">
              <h2>
                {editingEventId 
                  ? t('scheduler.editEvent', 'Edit Event', { ns: 'courses' })
                  : t('scheduler.createEvent', 'Create New Event', { ns: 'courses' })}
              </h2>
              <button 
                className="close-button" 
                onClick={() => setShowEventForm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <form onSubmit={handleSubmitEvent} className="event-form">
              <div className="form-group">
                <label htmlFor="title">{t('scheduler.eventTitle', 'Event Title', { ns: 'courses' })} *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={eventForm.title}
                  onChange={handleFormChange}
                  required
                  aria-required="true"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="description">{t('scheduler.eventDescription', 'Description', { ns: 'courses' })}</label>
                <textarea
                  id="description"
                  name="description"
                  value={eventForm.description}
                  onChange={handleFormChange}
                  rows="3"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startDate">{t('scheduler.startDate', 'Start Date', { ns: 'courses' })} *</label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={eventForm.startDate}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="startTime">{t('scheduler.startTime', 'Start Time', { ns: 'courses' })} *</label>
                  <input
                    type="time"
                    id="startTime"
                    name="startTime"
                    value={eventForm.startTime}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="endDate">{t('scheduler.endDate', 'End Date', { ns: 'courses' })} *</label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={eventForm.endDate}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="endTime">{t('scheduler.endTime', 'End Time', { ns: 'courses' })} *</label>
                  <input
                    type="time"
                    id="endTime"
                    name="endTime"
                    value={eventForm.endTime}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="location">{t('scheduler.location', 'Location', { ns: 'courses' })}</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={eventForm.location}
                  onChange={handleFormChange}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="courseId">{t('scheduler.course', 'Course', { ns: 'courses' })}</label>
                <select
                  id="courseId"
                  name="courseId"
                  value={eventForm.courseId}
                  onChange={handleFormChange}
                >
                  <option value="">{t('scheduler.selectCourse', 'Select a course', { ns: 'courses' })}</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="teacherId">{t('scheduler.teacher', 'Teacher', { ns: 'courses' })}</label>
                <select
                  id="teacherId"
                  name="teacherId"
                  value={eventForm.teacherId}
                  onChange={handleFormChange}
                >
                  <option value="">{t('scheduler.selectTeacher', 'Select a teacher', { ns: 'courses' })}</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="isRecurring"
                  name="isRecurring"
                  checked={eventForm.isRecurring}
                  onChange={handleFormChange}
                />
                <label htmlFor="isRecurring">{t('scheduler.recurring', 'Recurring Event', { ns: 'courses' })}</label>
              </div>
              
              {eventForm.isRecurring && (
                <>
                  <div className="form-group">
                    <label htmlFor="recurrencePattern">{t('scheduler.recurrencePattern', 'Recurrence Pattern', { ns: 'courses' })}</label>
                    <select
                      id="recurrencePattern"
                      name="recurrencePattern"
                      value={eventForm.recurrencePattern}
                      onChange={handleFormChange}
                    >
                      <option value="daily">{t('scheduler.daily', 'Daily', { ns: 'courses' })}</option>
                      <option value="weekly">{t('scheduler.weekly', 'Weekly', { ns: 'courses' })}</option>
                      <option value="biweekly">{t('scheduler.biweekly', 'Bi-weekly', { ns: 'courses' })}</option>
                      <option value="monthly">{t('scheduler.monthly', 'Monthly', { ns: 'courses' })}</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="recurrenceEndDate">{t('scheduler.recurrenceEndDate', 'Recurrence End Date', { ns: 'courses' })} *</label>
                    <input
                      type="date"
                      id="recurrenceEndDate"
                      name="recurrenceEndDate"
                      value={eventForm.recurrenceEndDate}
                      onChange={handleFormChange}
                      required={eventForm.isRecurring}
                      aria-required={eventForm.isRecurring ? "true" : "false"}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>{t('scheduler.daysOfWeek', 'Days of Week', { ns: 'courses' })}</label>
                    <div className="days-of-week">
                      {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                        <div key={day} className="day-checkbox">
                          <input
                            type="checkbox"
                            id={`day-${day}`}
                            checked={eventForm.daysOfWeek.includes(day)}
                            onChange={() => handleDayOfWeekToggle(day)}
                            aria-label={t(`scheduler.${day}`, day, { ns: 'courses' })}
                          />
                          <label htmlFor={`day-${day}`}>{t(`scheduler.${day}Short`, day.substring(0, 3), { ns: 'courses' })}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
              
              <div className="form-actions">
                {editingEventId && (
                  <button 
                    type="button" 
                    className="btn btn-danger"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isSubmitting}
                    aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
                  >
                    <FaTrash aria-hidden="true" />
                    {t('actions.delete', 'Delete', { ns: 'common' })}
                  </button>
                )}
                
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowEventForm(false)}
                  disabled={isSubmitting}
                  aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
                >
                  {t('actions.cancel', 'Cancel', { ns: 'common' })}
                </button>
                
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isSubmitting}
                  aria-label={editingEventId ? t('actions.update', 'Update', { ns: 'common' }) : t('actions.create', 'Create', { ns: 'common' })}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="icon spinner" aria-hidden="true" /> 
                      {t('status.processing', 'Processing...', { ns: 'common' })}
                    </>
                  ) : editingEventId ? (
                    t('actions.update', 'Update', { ns: 'common' })
                  ) : (
                    t('actions.create', 'Create', { ns: 'common' })
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content delete-confirm-modal">
            <div className="modal-header">
              <h2>{t('scheduler.confirmDelete', 'Confirm Deletion', { ns: 'courses' })}</h2>
              <button 
                className="close-button" 
                onClick={() => setShowDeleteConfirm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <div className="modal-body">
              <p>{t('scheduler.deleteWarning', 'Are you sure you want to delete this event? This action cannot be undone.', { ns: 'courses' })}</p>
            </div>
            
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isSubmitting}
                aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
              >
                {t('actions.cancel', 'Cancel', { ns: 'common' })}
              </button>
              
              <button 
                className="btn btn-danger"
                onClick={handleDeleteEvent}
                disabled={isSubmitting}
                aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="icon spinner" aria-hidden="true" /> 
                    {t('status.processing', 'Processing...', { ns: 'common' })}
                  </>
                ) : (
                  <>
                    <FaTrash aria-hidden="true" />
                    {t('actions.delete', 'Delete', { ns: 'common' })}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassScheduler;
