import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AnnouncementManager.css';

const AnnouncementManager = ({ instructorId }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    targetCourses: [],
    publishDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    priority: 'normal',
    status: 'draft'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [courses, setCourses] = useState([]);
  
  
const fetchData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data
      const mockCourses = [
        { id: 'course-1', name: 'React Fundamentals' },
        { id: 'course-2', name: 'Advanced JavaScript' },
        { id: 'course-3', name: 'Node.js Microservices' },
        { id: 'course-4', name: 'Full Stack Development' },
        { id: 'course-5', name: 'Web Design Principles' }
      ];
      
      const mockAnnouncements = [
        {
          id: 'ann-1',
          title: 'New Course Module Released',
          content: 'We have just released a new module on React Hooks. Check it out in the course materials section!',
          targetCourses: ['course-1'],
          publishDate: '2025-05-15',
          expiryDate: '2025-06-15',
          priority: 'high',
          status: 'published',
          createdAt: '2025-05-14',
          updatedAt: '2025-05-14',
          views: 156,
          responses: 12
        },
        {
          id: 'ann-2',
          title: 'Upcoming Live Session',
          content: 'Join us for a live Q&A session on Advanced JavaScript concepts this Friday at 3 PM EST.',
          targetCourses: ['course-2'],
          publishDate: '2025-05-20',
          expiryDate: '2025-05-25',
          priority: 'normal',
          status: 'scheduled',
          createdAt: '2025-05-18',
          updatedAt: '2025-05-18',
          views: 0,
          responses: 0
        },
        {
          id: 'ann-3',
          title: 'Course Survey',
          content: 'Please take a moment to fill out our course feedback survey. Your input helps us improve the learning experience!',
          targetCourses: ['course-1', 'course-2', 'course-3', 'course-4', 'course-5'],
          publishDate: '2025-05-10',
          expiryDate: '2025-05-30',
          priority: 'normal',
          status: 'published',
          createdAt: '2025-05-09',
          updatedAt: '2025-05-09',
          views: 320,
          responses: 78
        },
        {
          id: 'ann-4',
          title: 'Platform Maintenance',
          content: 'The platform will be undergoing maintenance on Sunday, May 26th from 2 AM to 5 AM EST. During this time, the course materials will be temporarily unavailable.',
          targetCourses: ['course-1', 'course-2', 'course-3', 'course-4', 'course-5'],
          publishDate: '2025-05-23',
          expiryDate: '2025-05-27',
          priority: 'high',
          status: 'draft',
          createdAt: '2025-05-22',
          updatedAt: '2025-05-22',
          views: 0,
          responses: 0
        }
      ];
      
      setCourses(mockCourses);
      setAnnouncements(mockAnnouncements);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching announcement data:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchData();
  }, [instructorId, fetchData]);
  
  
  
  const handleCreateNew = () => {
    setSelectedAnnouncement(null);
    setFormData({
      title: '',
      content: '',
      targetCourses: [],
      publishDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      priority: 'normal',
      status: 'draft'
    });
    setIsEditing(true);
  };
  
  const handleEdit = (announcement) => {
    setSelectedAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      targetCourses: announcement.targetCourses,
      publishDate: announcement.publishDate,
      expiryDate: announcement.expiryDate || '',
      priority: announcement.priority,
      status: announcement.status
    });
    setIsEditing(true);
  };
  
  const handleSelect = (announcement) => {
    setSelectedAnnouncement(announcement);
    setIsEditing(false);
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCourseSelection = (courseId) => {
    setFormData(prev => {
      const updatedCourses = prev.targetCourses.includes(courseId)
        ? prev.targetCourses.filter(id => id !== courseId)
        : [...prev.targetCourses, courseId];
      
      return { ...prev, targetCourses: updatedCourses };
    });
  };
  
  const handleSelectAllCourses = () => {
    setFormData(prev => ({
      ...prev,
      targetCourses: courses.map(course => course.id)
    }));
  };
  
  const handleClearCourses = () => {
    setFormData(prev => ({
      ...prev,
      targetCourses: []
    }));
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    if (selectedAnnouncement) {
      setFormData({
        title: selectedAnnouncement.title,
        content: selectedAnnouncement.content,
        targetCourses: selectedAnnouncement.targetCourses,
        publishDate: selectedAnnouncement.publishDate,
        expiryDate: selectedAnnouncement.expiryDate || '',
        priority: selectedAnnouncement.priority,
        status: selectedAnnouncement.status
      });
    }
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim() || !formData.content.trim() || formData.targetCourses.length === 0) {
      alert(t('instructor.announcements.validationError'));
      return;
    }
    
    if (selectedAnnouncement) {
      // Update existing announcement
      const updatedAnnouncements = announcements.map(ann => 
        ann.id === selectedAnnouncement.id 
          ? { 
              ...ann, 
              ...formData,
              updatedAt: new Date().toISOString().split('T')[0]
            } 
          : ann
      );
      
      setAnnouncements(updatedAnnouncements);
      setSelectedAnnouncement({
        ...selectedAnnouncement,
        ...formData,
        updatedAt: new Date().toISOString().split('T')[0]
      });
    } else {
      // Create new announcement
      const newAnnouncement = {
        id: `ann-${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        views: 0,
        responses: 0
      };
      
      setAnnouncements([newAnnouncement, ...announcements]);
      setSelectedAnnouncement(newAnnouncement);
    }
    
    setIsEditing(false);
  };
  
  const handleDelete = (announcementId) => {
    if (window.confirm(t('instructor.announcements.confirmDelete'))) {
      const updatedAnnouncements = announcements.filter(ann => ann.id !== announcementId);
      setAnnouncements(updatedAnnouncements);
      
      if (selectedAnnouncement && selectedAnnouncement.id === announcementId) {
        setSelectedAnnouncement(null);
        setIsEditing(false);
      }
    }
  };
  
  const handlePublish = (announcement) => {
    const updatedAnnouncements = announcements.map(ann => 
      ann.id === announcement.id 
        ? { 
            ...ann, 
            status: 'published',
            updatedAt: new Date().toISOString().split('T')[0]
          } 
        : ann
    );
    
    setAnnouncements(updatedAnnouncements);
    
    if (selectedAnnouncement && selectedAnnouncement.id === announcement.id) {
      setSelectedAnnouncement({
        ...selectedAnnouncement,
        status: 'published',
        updatedAt: new Date().toISOString().split('T')[0]
      });
    }
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'published':
        return 'status-published';
      case 'scheduled':
        return 'status-scheduled';
      case 'draft':
        return 'status-draft';
      case 'expired':
        return 'status-expired';
      default:
        return '';
    }
  };
  
  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'high':
        return 'priority-high';
      case 'normal':
        return 'priority-normal';
      case 'low':
        return 'priority-low';
      default:
        return '';
    }
  };
  
  const renderAnnouncementsList = () => {
    return (
      <div className="announcements-list">
        {announcements.length === 0 ? (
          <div className="empty-list-message">
            {t('instructor.announcements.noAnnouncements')}
          </div>
        ) : (
          announcements.map(announcement => (
            <div 
              key={announcement.id} 
              className={`announcement-item ${selectedAnnouncement?.id === announcement.id ? 'selected' : ''}`}
              onClick={() => handleSelect(announcement)}
            >
              <div className="announcement-header">
                <div className="announcement-title">{announcement.title}</div>
                <div className={`status-badge ${getStatusBadgeClass(announcement.status)}`}>
                  {t(`instructor.announcements.status.${announcement.status}`)}
                </div>
              </div>
              
              <div className="announcement-meta">
                <div className="announcement-date">
                  {formatDate(announcement.publishDate)}
                </div>
                <div className={`priority-badge ${getPriorityBadgeClass(announcement.priority)}`}>
                  {t(`instructor.announcements.priority.${announcement.priority}`)}
                </div>
              </div>
              
              <div className="announcement-preview">
                {announcement.content.substring(0, 100)}
                {announcement.content.length > 100 ? '...' : ''}
              </div>
              
              <div className="announcement-footer">
                <div className="target-courses">
                  {announcement.targetCourses.length === courses.length 
                    ? t('instructor.announcements.allCourses')
                    : `${announcement.targetCourses.length} ${t('instructor.announcements.courses')}`}
                </div>
                
                <div className="announcement-stats">
                  <div className="stat-item">
                    <i className="fas fa-eye"></i> {announcement.views}
                  </div>
                  <div className="stat-item">
                    <i className="fas fa-reply"></i> {announcement.responses}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderAnnouncementDetail = () => {
    if (!selectedAnnouncement) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📣</div>
          <h3>{t('instructor.announcements.selectAnnouncement')}</h3>
          <p>{t('instructor.announcements.selectAnnouncementDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="announcement-detail">
        <div className="detail-header">
          <h3>{selectedAnnouncement.title}</h3>
          <div className="header-badges">
            <div className={`status-badge ${getStatusBadgeClass(selectedAnnouncement.status)}`}>
              {t(`instructor.announcements.status.${selectedAnnouncement.status}`)}
            </div>
            <div className={`priority-badge ${getPriorityBadgeClass(selectedAnnouncement.priority)}`}>
              {t(`instructor.announcements.priority.${selectedAnnouncement.priority}`)}
            </div>
          </div>
        </div>
        
        <div className="detail-meta">
          <div className="meta-item">
            <i className="fas fa-calendar"></i>
            <span>{t('instructor.announcements.published')}: {formatDate(selectedAnnouncement.publishDate)}</span>
          </div>
          {selectedAnnouncement.expiryDate && (
            <div className="meta-item">
              <i className="fas fa-calendar-times"></i>
              <span>{t('instructor.announcements.expires')}: {formatDate(selectedAnnouncement.expiryDate)}</span>
            </div>
          )}
          <div className="meta-item">
            <i className="fas fa-clock"></i>
            <span>{t('instructor.announcements.lastUpdated')}: {formatDate(selectedAnnouncement.updatedAt)}</span>
          </div>
        </div>
        
        <div className="detail-content">
          {selectedAnnouncement.content}
        </div>
        
        <div className="detail-section">
          <div className="section-label">{t('instructor.announcements.targetCourses')}</div>
          <div className="target-courses-list">
            {selectedAnnouncement.targetCourses.length === courses.length ? (
              <div className="all-courses-badge">
                {t('instructor.announcements.allCourses')}
              </div>
            ) : (
              selectedAnnouncement.targetCourses.map(courseId => {
                const course = courses.find(c => c.id === courseId);
                return course ? (
                  <div key={courseId} className="course-badge">
                    {course.name}
                  </div>
                ) : null;
              })
            )}
          </div>
        </div>
        
        <div className="detail-stats">
          <div className="stat-card">
            <div className="stat-value">{selectedAnnouncement.views}</div>
            <div className="stat-label">{t('instructor.announcements.views')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{selectedAnnouncement.responses}</div>
            <div className="stat-label">{t('instructor.announcements.responses')}</div>
          </div>
        </div>
        
        <div className="detail-actions">
          <button 
            className="edit-btn"
            onClick={() => handleEdit(selectedAnnouncement)}
          >
            <i className="fas fa-edit"></i> {t('instructor.announcements.edit')}
          </button>
          
          {selectedAnnouncement.status === 'draft' && (
            <button 
              className="publish-btn"
              onClick={() => handlePublish(selectedAnnouncement)}
            >
              <i className="fas fa-check-circle"></i> {t('instructor.announcements.publish')}
            </button>
          )}
          
          <button 
            className="delete-btn"
            onClick={() => handleDelete(selectedAnnouncement.id)}
          >
            <i className="fas fa-trash"></i> {t('instructor.announcements.delete')}
          </button>
        </div>
      </div>
    );
  };
  
  const renderAnnouncementForm = () => {
    return (
      <div className="announcement-form">
        <div className="form-header">
          <h3>
            {selectedAnnouncement 
              ? t('instructor.announcements.editAnnouncement') 
              : t('instructor.announcements.createAnnouncement')}
          </h3>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">{t('instructor.announcements.title')}</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              value={formData.title} 
              onChange={handleInputChange}
              placeholder={t('instructor.announcements.titlePlaceholder')}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="content">{t('instructor.announcements.content')}</label>
            <textarea 
              id="content" 
              name="content" 
              value={formData.content} 
              onChange={handleInputChange}
              placeholder={t('instructor.announcements.contentPlaceholder')}
              rows="6"
              required
            ></textarea>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publishDate">{t('instructor.announcements.publishDate')}</label>
              <input 
                type="date" 
                id="publishDate" 
                name="publishDate" 
                value={formData.publishDate} 
                onChange={handleInputChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="expiryDate">{t('instructor.announcements.expiryDate')}</label>
              <input 
                type="date" 
                id="expiryDate" 
                name="expiryDate" 
                value={formData.expiryDate} 
                onChange={handleInputChange}
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="priority">{t('instructor.announcements.priority')}</label>
              <select 
                id="priority" 
                name="priority" 
                value={formData.priority} 
                onChange={handleInputChange}
              >
                <option value="high">{t('instructor.announcements.priority.high')}</option>
                <option value="normal">{t('instructor.announcements.priority.normal')}</option>
                <option value="low">{t('instructor.announcements.priority.low')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="status">{t('instructor.announcements.status')}</label>
              <select 
                id="status" 
                name="status" 
                value={formData.status} 
                onChange={handleInputChange}
              >
                <option value="draft">{t('instructor.announcements.status.draft')}</option>
                <option value="scheduled">{t('instructor.announcements.status.scheduled')}</option>
                <option value="published">{t('instructor.announcements.status.published')}</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label>{t('instructor.announcements.targetCourses')}</label>
            <div className="course-selection-actions">
              <button 
                type="button" 
                className="select-all-btn"
                onClick={handleSelectAllCourses}
              >
                {t('instructor.announcements.selectAll')}
              </button>
              <button 
                type="button" 
                className="clear-btn"
                onClick={handleClearCourses}
              >
                {t('instructor.announcements.clear')}
              </button>
            </div>
            <div className="course-selection">
              {courses.map(course => (
                <div key={course.id} className="course-checkbox">
                  <input 
                    type="checkbox" 
                    id={`course-${course.id}`} 
                    checked={formData.targetCourses.includes(course.id)} 
                    onChange={() => handleCourseSelection(course.id)}
                  />
                  <label htmlFor={`course-${course.id}`}>{course.name}</label>
                </div>
              ))}
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn"
              onClick={handleCancel}
            >
              {t('instructor.announcements.cancel')}
            </button>
            <button 
              type="submit" 
              className="save-btn"
            >
              {t('instructor.announcements.save')}
            </button>
          </div>
        </form>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="announcements-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.announcements.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="announcement-manager">
      <div className="announcements-header">
        <h3>{t('instructor.announcements.title')}</h3>
        <button 
          className="new-announcement-btn"
          onClick={handleCreateNew}
        >
          <i className="fas fa-plus"></i> {t('instructor.announcements.createNew')}
        </button>
      </div>
      
      <div className="announcements-grid">
        <div className="announcements-sidebar">
          {renderAnnouncementsList()}
        </div>
        <div className="announcements-detail">
          {isEditing ? renderAnnouncementForm() : renderAnnouncementDetail()}
        </div>
      </div>
    </div>
  );
};

export default AnnouncementManager;
