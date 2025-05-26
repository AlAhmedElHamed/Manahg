import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './ContentScheduling.css';

const ContentScheduling = ({ instructorId }) => {
  const [scheduledContent, setScheduledContent] = useState([]);
  const [draftContent, setDraftContent] = useState([]);
  const [selectedContent, setSelectedContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [calendarView, setCalendarView] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  
const fetchContentData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock scheduled content data
      const mockScheduledContent = [
        {
          id: 1,
          title: 'Introduction to React Hooks',
          type: 'lesson',
          course: 'Advanced React Patterns',
          scheduledDate: new Date(Date.now() + 3600000 * 24 * 2), // 2 days from now
          status: 'scheduled',
          visibility: 'all-students',
          duration: '45 minutes',
          description: 'An in-depth introduction to React Hooks and their use cases.',
          materials: [
            { name: 'Hooks Presentation.pdf', size: '2.4 MB' },
            { name: 'Hooks Demo Code.zip', size: '1.1 MB' }
          ],
          prerequisites: ['React Fundamentals Module 3']
        },
        {
          id: 2,
          title: 'Building Custom Hooks',
          type: 'workshop',
          course: 'Advanced React Patterns',
          scheduledDate: new Date(Date.now() + 3600000 * 24 * 5), // 5 days from now
          status: 'scheduled',
          visibility: 'all-students',
          duration: '90 minutes',
          description: 'Hands-on workshop for building and implementing custom React hooks.',
          materials: [
            { name: 'Workshop Instructions.pdf', size: '1.8 MB' },
            { name: 'Starter Code.zip', size: '0.9 MB' }
          ],
          prerequisites: ['Introduction to React Hooks']
        },
        {
          id: 3,
          title: 'Node.js Performance Optimization',
          type: 'lesson',
          course: 'Node.js Microservices',
          scheduledDate: new Date(Date.now() + 3600000 * 24 * 3), // 3 days from now
          status: 'scheduled',
          visibility: 'all-students',
          duration: '60 minutes',
          description: 'Learn techniques for optimizing Node.js application performance.',
          materials: [
            { name: 'Performance Guide.pdf', size: '3.2 MB' },
            { name: 'Benchmark Tools.zip', size: '1.5 MB' }
          ],
          prerequisites: ['Node.js Fundamentals']
        },
        {
          id: 4,
          title: 'Midterm Assessment',
          type: 'quiz',
          course: 'Advanced React Patterns',
          scheduledDate: new Date(Date.now() + 3600000 * 24 * 7), // 7 days from now
          status: 'scheduled',
          visibility: 'all-students',
          duration: '60 minutes',
          description: 'Midterm assessment covering React hooks, context API, and performance optimization.',
          materials: [],
          prerequisites: ['Introduction to React Hooks', 'Building Custom Hooks']
        },
        {
          id: 5,
          title: 'Live Q&A Session',
          type: 'webinar',
          course: 'Node.js Microservices',
          scheduledDate: new Date(Date.now() + 3600000 * 24 * 4), // 4 days from now
          status: 'scheduled',
          visibility: 'all-students',
          duration: '60 minutes',
          description: 'Live Q&A session to address questions about microservices architecture.',
          materials: [
            { name: 'Session Agenda.pdf', size: '0.5 MB' }
          ],
          prerequisites: []
        }
      ];
      
      // Mock draft content data
      const mockDraftContent = [
        {
          id: 101,
          title: 'Advanced State Management',
          type: 'lesson',
          course: 'Advanced React Patterns',
          lastUpdated: new Date(Date.now() - 3600000 * 24 * 2), // 2 days ago
          status: 'draft',
          completionStatus: 80,
          description: 'Deep dive into advanced state management techniques in React.',
          materials: [
            { name: 'State Management Draft.pdf', size: '1.9 MB' }
          ]
        },
        {
          id: 102,
          title: 'Error Handling Strategies',
          type: 'lesson',
          course: 'Node.js Microservices',
          lastUpdated: new Date(Date.now() - 3600000 * 24 * 1), // 1 day ago
          status: 'draft',
          completionStatus: 65,
          description: 'Comprehensive guide to error handling in Node.js applications.',
          materials: [
            { name: 'Error Handling Draft.pdf', size: '1.2 MB' }
          ]
        },
        {
          id: 103,
          title: 'Final Project Guidelines',
          type: 'assignment',
          course: 'Advanced React Patterns',
          lastUpdated: new Date(Date.now() - 3600000 * 24 * 5), // 5 days ago
          status: 'draft',
          completionStatus: 90,
          description: 'Guidelines and requirements for the final course project.',
          materials: [
            { name: 'Project Guidelines Draft.pdf', size: '2.1 MB' },
            { name: 'Rubric Draft.pdf', size: '0.8 MB' }
          ]
        }
      ];
      
      setScheduledContent(mockScheduledContent);
      setDraftContent(mockDraftContent);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching content data:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchContentData();
  }, [instructorId, fetchContentData]);
  
  
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedContent(null);
  };
  
  const handleContentSelect = (content) => {
    setSelectedContent(content);
  };
  
  const handleCalendarViewChange = (view) => {
    setCalendarView(view);
  };
  
  const handleDateChange = (direction) => {
    const newDate = new Date(currentDate);
    
    if (calendarView === 'month') {
      newDate.setMonth(newDate.getMonth() + direction);
    } else if (calendarView === 'week') {
      newDate.setDate(newDate.getDate() + (7 * direction));
    } else if (calendarView === 'day') {
      newDate.setDate(newDate.getDate() + direction);
    }
    
    setCurrentDate(newDate);
  };
  
  const formatDate = (date) => {
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const formatTime = (date) => {
    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'lesson':
        return 'fas fa-book';
      case 'workshop':
        return 'fas fa-laptop-code';
      case 'quiz':
        return 'fas fa-clipboard-check';
      case 'assignment':
        return 'fas fa-tasks';
      case 'webinar':
        return 'fas fa-video';
      default:
        return 'fas fa-file';
    }
  };
  
  const renderScheduledContentList = () => {
    let filteredContent = [...scheduledContent];
    
    if (activeTab === 'upcoming') {
      filteredContent = filteredContent.filter(content => 
        content.scheduledDate > new Date()
      ).sort((a, b) => a.scheduledDate - b.scheduledDate);
    } else if (activeTab === 'past') {
      filteredContent = filteredContent.filter(content => 
        content.scheduledDate <= new Date()
      ).sort((a, b) => b.scheduledDate - a.scheduledDate);
    }
    
    return (
      <div className="content-list">
        {filteredContent.length === 0 ? (
          <div className="empty-list-message">
            {activeTab === 'upcoming' 
              ? t('instructor.scheduling.noUpcoming') 
              : t('instructor.scheduling.noPast')}
          </div>
        ) : (
          filteredContent.map(content => (
            <div 
              key={content.id} 
              className={`content-item ${selectedContent?.id === content.id ? 'selected' : ''}`}
              onClick={() => handleContentSelect(content)}
            >
              <div className="content-type-icon">
                <i className={getContentTypeIcon(content.type)}></i>
              </div>
              <div className="content-info">
                <div className="content-title">{content.title}</div>
                <div className="content-meta">
                  <span className="content-course">{content.course}</span>
                  <span className="content-type">{content.type}</span>
                </div>
                <div className="content-schedule">
                  <i className="far fa-calendar"></i> {formatDate(content.scheduledDate)}
                  <i className="far fa-clock ml-2"></i> {formatTime(content.scheduledDate)}
                </div>
              </div>
              <div className="content-status">
                <span className={`status-badge status-${content.status}`}>
                  {content.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderDraftContentList = () => {
    const sortedDrafts = [...draftContent].sort((a, b) => b.lastUpdated - a.lastUpdated);
    
    return (
      <div className="content-list">
        {sortedDrafts.length === 0 ? (
          <div className="empty-list-message">
            {t('instructor.scheduling.noDrafts')}
          </div>
        ) : (
          sortedDrafts.map(content => (
            <div 
              key={content.id} 
              className={`content-item ${selectedContent?.id === content.id ? 'selected' : ''}`}
              onClick={() => handleContentSelect(content)}
            >
              <div className="content-type-icon">
                <i className={getContentTypeIcon(content.type)}></i>
              </div>
              <div className="content-info">
                <div className="content-title">{content.title}</div>
                <div className="content-meta">
                  <span className="content-course">{content.course}</span>
                  <span className="content-type">{content.type}</span>
                </div>
                <div className="content-last-updated">
                  <i className="far fa-edit"></i> {t('instructor.scheduling.lastUpdated')}: {formatDate(content.lastUpdated)}
                </div>
              </div>
              <div className="content-completion">
                <div className="completion-bar">
                  <div 
                    className="completion-progress" 
                    style={{ width: `${content.completionStatus}%` }}
                  ></div>
                </div>
                <div className="completion-text">{content.completionStatus}%</div>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderCalendarView = () => {
    // This is a simplified calendar view for demonstration
    // In a real implementation, this would be a more complex calendar component
    
    const getDaysInMonth = (year, month) => {
      return new Date(year, month + 1, 0).getDate();
    };
    
    const getFirstDayOfMonth = (year, month) => {
      return new Date(year, month, 1).getDay();
    };
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = getFirstDayOfMonth(year, month);
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    const getContentForDate = (date) => {
      return scheduledContent.filter(content => {
        const contentDate = new Date(content.scheduledDate);
        return contentDate.getDate() === date &&
               contentDate.getMonth() === month &&
               contentDate.getFullYear() === year;
      });
    };
    
    if (calendarView === 'month') {
      // Month view
      const days = [];
      
      // Add empty cells for days before the first day of the month
      for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
      }
      
      // Add cells for days in the month
      for (let day = 1; day <= daysInMonth; day++) {
        const contentForDay = getContentForDate(day);
        const isToday = new Date().getDate() === day && 
                        new Date().getMonth() === month && 
                        new Date().getFullYear() === year;
        
        days.push(
          <div key={day} className={`calendar-day ${isToday ? 'today' : ''}`}>
            <div className="day-number">{day}</div>
            <div className="day-content">
              {contentForDay.map(content => (
                <div 
                  key={content.id} 
                  className="calendar-event"
                  onClick={() => handleContentSelect(content)}
                >
                  <i className={getContentTypeIcon(content.type)}></i>
                  <span className="event-title">{content.title}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }
      
      return (
        <div className="calendar-container">
          <div className="calendar-header">
            <div className="calendar-navigation">
              <button 
                className="nav-btn"
                onClick={() => handleDateChange(-1)}
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <div className="current-period">
                {monthNames[month]} {year}
              </div>
              <button 
                className="nav-btn"
                onClick={() => handleDateChange(1)}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
            <div className="view-options">
              <button 
                className={`view-btn ${calendarView === 'month' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('month')}
              >
                {t('instructor.scheduling.month')}
              </button>
              <button 
                className={`view-btn ${calendarView === 'week' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('week')}
              >
                {t('instructor.scheduling.week')}
              </button>
              <button 
                className={`view-btn ${calendarView === 'day' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('day')}
              >
                {t('instructor.scheduling.day')}
              </button>
            </div>
          </div>
          
          <div className="calendar-days-header">
            {dayNames.map(day => (
              <div key={day} className="day-name">{day}</div>
            ))}
          </div>
          
          <div className="calendar-grid">
            {days}
          </div>
        </div>
      );
    } else if (calendarView === 'week') {
      // Simplified week view
      return (
        <div className="calendar-container">
          <div className="calendar-header">
            <div className="calendar-navigation">
              <button 
                className="nav-btn"
                onClick={() => handleDateChange(-1)}
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <div className="current-period">
                {t('instructor.scheduling.weekOf')} {formatDate(currentDate)}
              </div>
              <button 
                className="nav-btn"
                onClick={() => handleDateChange(1)}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
            <div className="view-options">
              <button 
                className={`view-btn ${calendarView === 'month' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('month')}
              >
                {t('instructor.scheduling.month')}
              </button>
              <button 
                className={`view-btn ${calendarView === 'week' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('week')}
              >
                {t('instructor.scheduling.week')}
              </button>
              <button 
                className={`view-btn ${calendarView === 'day' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('day')}
              >
                {t('instructor.scheduling.day')}
              </button>
            </div>
          </div>
          
          <div className="week-view">
            <div className="week-view-placeholder">
              {t('instructor.scheduling.weekViewPlaceholder')}
            </div>
          </div>
        </div>
      );
    } else {
      // Simplified day view
      return (
        <div className="calendar-container">
          <div className="calendar-header">
            <div className="calendar-navigation">
              <button 
                className="nav-btn"
                onClick={() => handleDateChange(-1)}
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <div className="current-period">
                {formatDate(currentDate)}
              </div>
              <button 
                className="nav-btn"
                onClick={() => handleDateChange(1)}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
            <div className="view-options">
              <button 
                className={`view-btn ${calendarView === 'month' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('month')}
              >
                {t('instructor.scheduling.month')}
              </button>
              <button 
                className={`view-btn ${calendarView === 'week' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('week')}
              >
                {t('instructor.scheduling.week')}
              </button>
              <button 
                className={`view-btn ${calendarView === 'day' ? 'active' : ''}`}
                onClick={() => handleCalendarViewChange('day')}
              >
                {t('instructor.scheduling.day')}
              </button>
            </div>
          </div>
          
          <div className="day-view">
            <div className="day-view-placeholder">
              {t('instructor.scheduling.dayViewPlaceholder')}
            </div>
          </div>
        </div>
      );
    }
  };
  
  const renderContentDetail = () => {
    if (!selectedContent) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h3>{t('instructor.scheduling.selectContent')}</h3>
          <p>{t('instructor.scheduling.selectContentDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="content-detail">
        <div className="detail-header">
          <h3>{selectedContent.title}</h3>
          <div className="detail-type">
            <i className={getContentTypeIcon(selectedContent.type)}></i> {selectedContent.type}
          </div>
        </div>
        
        <div className="detail-course">{selectedContent.course}</div>
        
        <div className="detail-section">
          <div className="section-label">{t('instructor.scheduling.schedule')}</div>
          {selectedContent.status === 'scheduled' ? (
            <div className="schedule-info">
              <div className="schedule-date">
                <i className="far fa-calendar"></i> {formatDate(selectedContent.scheduledDate)}
              </div>
              <div className="schedule-time">
                <i className="far fa-clock"></i> {formatTime(selectedContent.scheduledDate)}
              </div>
              <div className="schedule-duration">
                <i className="fas fa-hourglass-half"></i> {selectedContent.duration}
              </div>
            </div>
          ) : (
            <div className="draft-info">
              <div className="draft-last-updated">
                <i className="far fa-edit"></i> {t('instructor.scheduling.lastUpdated')}: {formatDate(selectedContent.lastUpdated)}
              </div>
              <div className="draft-completion">
                <div className="completion-label">{t('instructor.scheduling.completion')}</div>
                <div className="completion-bar">
                  <div 
                    className="completion-progress" 
                    style={{ width: `${selectedContent.completionStatus}%` }}
                  ></div>
                </div>
                <div className="completion-text">{selectedContent.completionStatus}%</div>
              </div>
            </div>
          )}
        </div>
        
        <div className="detail-section">
          <div className="section-label">{t('instructor.scheduling.description')}</div>
          <div className="description-content">
            {selectedContent.description}
          </div>
        </div>
        
        {selectedContent.status === 'scheduled' && selectedContent.prerequisites && selectedContent.prerequisites.length > 0 && (
          <div className="detail-section">
            <div className="section-label">{t('instructor.scheduling.prerequisites')}</div>
            <ul className="prerequisites-list">
              {selectedContent.prerequisites.map((prereq, index) => (
                <li key={index} className="prerequisite-item">{prereq}</li>
              ))}
            </ul>
          </div>
        )}
        
        {selectedContent.materials && selectedContent.materials.length > 0 && (
          <div className="detail-section">
            <div className="section-label">{t('instructor.scheduling.materials')}</div>
            <div className="materials-list">
              {selectedContent.materials.map((material, index) => (
                <div key={index} className="material-item">
                  <i className="fas fa-file"></i>
                  <span className="material-name">{material.name}</span>
                  <span className="material-size">{material.size}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {selectedContent.status === 'scheduled' && (
          <div className="detail-section">
            <div className="section-label">{t('instructor.scheduling.visibility')}</div>
            <div className="visibility-info">
              <i className="fas fa-eye"></i> {selectedContent.visibility}
            </div>
          </div>
        )}
        
        <div className="detail-actions">
          {selectedContent.status === 'scheduled' ? (
            <>
              <button className="action-btn primary">
                <i className="fas fa-edit"></i> {t('instructor.scheduling.edit')}
              </button>
              <button className="action-btn">
                <i className="fas fa-copy"></i> {t('instructor.scheduling.duplicate')}
              </button>
              <button className="action-btn danger">
                <i className="fas fa-trash"></i> {t('instructor.scheduling.cancel')}
              </button>
            </>
          ) : (
            <>
              <button className="action-btn primary">
                <i className="fas fa-edit"></i> {t('instructor.scheduling.editDraft')}
              </button>
              <button className="action-btn success">
                <i className="fas fa-calendar-plus"></i> {t('instructor.scheduling.schedule')}
              </button>
              <button className="action-btn danger">
                <i className="fas fa-trash"></i> {t('instructor.scheduling.delete')}
              </button>
            </>
          )}
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="content-scheduling-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.scheduling.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="content-scheduling">
      <div className="scheduling-header">
        <h2>{t('instructor.scheduling.title')}</h2>
        <button className="new-content-btn">
          <i className="fas fa-plus"></i> {t('instructor.scheduling.newContent')}
        </button>
      </div>
      
      <div className="scheduling-tabs">
        <button 
          className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => handleTabChange('upcoming')}
        >
          <i className="fas fa-calendar-alt"></i> {t('instructor.scheduling.upcoming')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => handleTabChange('past')}
        >
          <i className="fas fa-history"></i> {t('instructor.scheduling.past')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'drafts' ? 'active' : ''}`}
          onClick={() => handleTabChange('drafts')}
        >
          <i className="fas fa-edit"></i> {t('instructor.scheduling.drafts')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => handleTabChange('calendar')}
        >
          <i className="fas fa-calendar-week"></i> {t('instructor.scheduling.calendar')}
        </button>
      </div>
      
      <div className="scheduling-content">
        {activeTab === 'calendar' ? (
          renderCalendarView()
        ) : (
          <div className="content-grid">
            <div className="content-sidebar">
              {activeTab === 'drafts' ? renderDraftContentList() : renderScheduledContentList()}
            </div>
            <div className="content-detail-panel">
              {renderContentDetail()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentScheduling;
