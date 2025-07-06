import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import communicationService from '../../../services/communicationService';
import './AnnouncementManager.css';

// Default empty form structure to ensure consistent initialization
const DEFAULT_FORM_DATA = {
  title: '',
  content: '',
  targetCourses: [],
  publishDate: new Date().toISOString().split('T')[0],
  expiryDate: '',
  priority: 'normal',
  status: 'draft'
};

// Ensure all array properties are arrays to prevent iteration errors
const ensureSafeArrays = (announcement) => {
  if (!announcement) return null;
  return {
    ...announcement,
    targetCourses: Array.isArray(announcement.targetCourses) ? announcement.targetCourses : [],
    // Add any other array properties that need to be safeguarded
  };
};

const AnnouncementManager = ({ instructorId }) => {
  // Initialize all state with safe defaults
  const [announcements, setAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({...DEFAULT_FORM_DATA});
  const [isEditing, setIsEditing] = useState(false);
  const [courses, setCourses] = useState([]);
  const { t } = useTranslation('courses');

  
const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Initialize with empty arrays to prevent iteration errors
      let fetchedAnnouncements = [];
      let fetchedCourses = [];
      
      try {
        // Fetch announcements and courses from backend
        const announcementsData = await communicationService.getAnnouncements(instructorId);
        if (announcementsData?.data?.announcements) {
          // Ensure each announcement has safe arrays
          fetchedAnnouncements = (announcementsData.data.announcements || []).map(announcement => 
            ensureSafeArrays(announcement)
          );
        }
      } catch (announcementError) {
        console.error('Error fetching announcements:', announcementError);
      }
      
      try {
        const coursesData = await communicationService.getInstructorCourses(instructorId);
        if (Array.isArray(coursesData)) {
          fetchedCourses = coursesData;
        } else if (Array.isArray(coursesData?.data)) {
          fetchedCourses = coursesData.data;
        }
      } catch (coursesError) {
        console.error('Error fetching courses:', coursesError);
      }
      
      // Set state with the fetched data
      setAnnouncements(Array.isArray(fetchedAnnouncements) ? fetchedAnnouncements : []);
      setCourses(Array.isArray(fetchedCourses) ? fetchedCourses : []);
      setLoading(false);
    } catch (error) {
      console.error('Error in fetchData:', error);
      // Ensure we always set empty arrays to prevent iteration errors
      setAnnouncements([]);
      setCourses([]);
      setLoading(false);
    }
  }, [instructorId]);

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
    const safeAnnouncement = ensureSafeArrays(announcement);
    setSelectedAnnouncement(safeAnnouncement);
    setFormData({
      title: safeAnnouncement.title || '',
      content: safeAnnouncement.content || '',
      targetCourses: safeAnnouncement.targetCourses || [], // Already ensured to be an array by ensureSafeArrays
      publishDate: safeAnnouncement.publishDate || new Date().toISOString().split('T')[0],
      expiryDate: safeAnnouncement.expiryDate || '',
      priority: safeAnnouncement.priority || 'normal',
      status: safeAnnouncement.status || 'draft'
    });
    setIsEditing(true);
  };
  
  const handleSelect = (announcement) => {
    setSelectedAnnouncement(ensureSafeArrays(announcement));
    setIsEditing(false);
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCourseSelection = (courseId) => {
    setFormData(prev => {
      // Ensure targetCourses is an array
      const currentTargetCourses = Array.isArray(prev.targetCourses) ? prev.targetCourses : [];
      
      const updatedCourses = currentTargetCourses.includes(courseId)
        ? currentTargetCourses.filter(id => id !== courseId)
        : [...currentTargetCourses, courseId];
      
      return { ...prev, targetCourses: updatedCourses };
    });
  };
  
  const handleSelectAllCourses = () => {
    // Ensure courses is an array and extract IDs safely
    const courseIds = Array.isArray(courses) 
      ? courses.map(course => course._id || course.id || '') 
      : [];
    
    setFormData(prev => ({
      ...prev,
      targetCourses: courseIds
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
      // Ensure selectedAnnouncement has safe arrays
      const safeAnnouncement = ensureSafeArrays(selectedAnnouncement);
      
      setFormData({
        title: safeAnnouncement.title || '',
        content: safeAnnouncement.content || '',
        targetCourses: safeAnnouncement.targetCourses || [], // Already ensured to be an array
        publishDate: safeAnnouncement.publishDate || new Date().toISOString().split('T')[0],
        expiryDate: safeAnnouncement.expiryDate || '',
        priority: safeAnnouncement.priority || 'normal',
        status: safeAnnouncement.status || 'draft'
      });
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation with safe checks
    const title = formData.title || '';
    const content = formData.content || '';
    const targetCourses = Array.isArray(formData.targetCourses) ? formData.targetCourses : [];
    
    if (!title.trim() || !content.trim() || targetCourses.length === 0) {
      alert(t('instructor.announcements.validationError'));
      return;
    }
    
    try {
      if (selectedAnnouncement) {
        // Update existing announcement
        const updatedAnnouncement = await communicationService.updateAnnouncement(
          instructorId,
          selectedAnnouncement._id || selectedAnnouncement.id,
          formData
        );
        
        const updatedAnnouncements = announcements.map(ann => 
          (ann._id || ann.id) === (selectedAnnouncement._id || selectedAnnouncement.id) ? updatedAnnouncement : ann
        );
        
        setAnnouncements(updatedAnnouncements);
        setSelectedAnnouncement(updatedAnnouncement);
      } else {
        // Create new announcement
        const newAnnouncement = await communicationService.createAnnouncement(
          instructorId,
          formData
        );
        
        setAnnouncements([newAnnouncement, ...announcements]);
        setSelectedAnnouncement(newAnnouncement);
      }
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving announcement:', error);
      alert(t('instructor.announcements.saveError'));
    }
  };
  
  const handleDelete = async (announcementId) => {
    if (window.confirm(t('instructor.announcements.confirmDelete'))) {
      try {
        await communicationService.deleteAnnouncement(instructorId, announcementId);
        
        const updatedAnnouncements = announcements.filter(ann => (ann._id || ann.id) !== announcementId);
        setAnnouncements(updatedAnnouncements);
        
        if (selectedAnnouncement && (selectedAnnouncement._id || selectedAnnouncement.id) === announcementId) {
          setSelectedAnnouncement(null);
          setIsEditing(false);
        }
      } catch (error) {
        console.error('Error deleting announcement:', error);
        alert(t('instructor.announcements.deleteError'));
      }
    }
  };
  
  const handlePublish = async (announcement) => {
    try {
      const publishedAnnouncement = await communicationService.publishAnnouncement(
        instructorId,
        announcement._id || announcement.id
      );
      
      const updatedAnnouncements = announcements.map(ann => 
        (ann._id || ann.id) === (announcement._id || announcement.id) ? publishedAnnouncement : ann
      );
      
      setAnnouncements(updatedAnnouncements);
      
      if (selectedAnnouncement && (selectedAnnouncement._id || selectedAnnouncement.id) === (announcement._id || announcement.id)) {
        setSelectedAnnouncement(publishedAnnouncement);
      }
    } catch (error) {
      console.error('Error publishing announcement:', error);
      alert(t('instructor.announcements.publishError'));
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
    // Ensure announcements is an array
    const safeAnnouncements = Array.isArray(announcements) ? announcements : [];
    
    return (
      <div className="announcements-list">
        {safeAnnouncements.length === 0 ? (
          <div className="empty-list-message">
            {t('instructor.announcements.noAnnouncements')}
          </div>
        ) : (
          safeAnnouncements.map(announcement => {
            // Apply safe checks for announcement properties
            const id = announcement?._id || announcement?.id || `temp-${Math.random()}`;
            const title = announcement?.title || '';
            const status = announcement?.status || 'draft';
            const publishDate = announcement?.publishDate || new Date().toISOString();
            const priority = announcement?.priority || 'normal';
            const content = announcement?.content || '';
            const targetCourses = Array.isArray(announcement?.targetCourses) 
              ? announcement.targetCourses 
              : [];
            const views = announcement?.views || 0;
            const responses = announcement?.responses || 0;
            
            // Check if this announcement is selected
            const isSelected = selectedAnnouncement && 
              ((selectedAnnouncement._id || selectedAnnouncement.id) === id);
            
            return (
              <div 
                key={id} 
                className={`announcement-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(announcement)}
              >
                <div className="announcement-header">
                  <div className="announcement-title">{title}</div>
                  <div className={`status-badge ${getStatusBadgeClass(status)}`}>
                    {t(`instructor.announcements.status.${status}`)}
                  </div>
                </div>
                
                <div className="announcement-meta">
                  <div className="announcement-date">
                    {formatDate(publishDate)}
                  </div>
                  <div className={`priority-badge ${getPriorityBadgeClass(priority)}`}>
                    {t(`instructor.announcements.priority.${priority}`)}
                  </div>
                </div>
                
                <div className="announcement-preview">
                  {content.substring(0, 100)}
                  {content.length > 100 ? '...' : ''}
                </div>
                
                <div className="announcement-footer">
                  <div className="target-courses">
                    {targetCourses.length === (Array.isArray(courses) ? courses.length : 0)
                      ? t('instructor.announcements.allCourses')
                      : `${targetCourses.length} ${t('instructor.announcements.courses')}`}
                  </div>
                  
                  <div className="announcement-stats">
                    <div className="stat-item">
                      <i className="fas fa-eye"></i> {views}
                    </div>
                    <div className="stat-item">
                      <i className="fas fa-reply"></i> {responses}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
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
    
    // Apply safe checks for all announcement properties
    const title = selectedAnnouncement?.title || '';
    const status = selectedAnnouncement?.status || 'draft';
    const priority = selectedAnnouncement?.priority || 'normal';
    const publishDate = selectedAnnouncement?.publishDate || new Date().toISOString();
    const expiryDate = selectedAnnouncement?.expiryDate || null;
    const updatedAt = selectedAnnouncement?.updatedAt || publishDate;
    const content = selectedAnnouncement?.content || '';
    
    return (
      <div className="announcement-detail">
        <div className="detail-header">
          <h3>{title}</h3>
          <div className="header-badges">
            <div className={`status-badge ${getStatusBadgeClass(status)}`}>
              {t(`instructor.announcements.status.${status}`)}
            </div>
            <div className={`priority-badge ${getPriorityBadgeClass(priority)}`}>
              {t(`instructor.announcements.priority.${priority}`)}
            </div>
          </div>
        </div>
        
        <div className="detail-meta">
          <div className="meta-item">
            <i className="fas fa-calendar"></i>
            <span>{t('instructor.announcements.published')}: {formatDate(publishDate)}</span>
          </div>
          {expiryDate && (
            <div className="meta-item">
              <i className="fas fa-calendar-times"></i>
              <span>{t('instructor.announcements.expires')}: {formatDate(expiryDate)}</span>
            </div>
          )}
          <div className="meta-item">
            <i className="fas fa-clock"></i>
            <span>{t('instructor.announcements.lastUpdated')}: {formatDate(updatedAt)}</span>
          </div>
        </div>
        
        <div className="detail-content">
          {content}
        </div>
        
        <div className="detail-section">
          <div className="section-label">{t('instructor.announcements.targetCourses')}</div>
          <div className="target-courses-list">
            {(selectedAnnouncement.targetCourses || []).length === courses.length ? (
              <div className="all-courses-badge">
                {t('instructor.announcements.allCourses')}
              </div>
            ) : (
              (selectedAnnouncement.targetCourses || []).map(courseId => {
                const course = courses.find(c => (c._id || c.id) === courseId);
                return course ? (
                  <div key={courseId} className="course-badge">
                    {course.name || course.title}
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
              {Array.isArray(courses) && courses.map(course => {
                if (!course) return null;
                const courseId = course._id || course.id || '';
                const courseName = course.name || course.title || 'Unnamed Course';
                const targetCourses = Array.isArray(formData.targetCourses) ? formData.targetCourses : [];
                
                return (
                  <div key={courseId} className="course-checkbox">
                    <input 
                      type="checkbox" 
                      id={`course-${courseId}`} 
                      checked={targetCourses.includes(courseId)} 
                      onChange={() => handleCourseSelection(courseId)}
                    />
                    <label htmlFor={`course-${courseId}`}>{courseName}</label>
                  </div>
                );
              })}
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

