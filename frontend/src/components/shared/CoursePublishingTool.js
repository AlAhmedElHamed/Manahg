import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaPlay, FaPause, FaStop, FaUpload, FaDownload, FaEye, FaEdit,
  FaCheck, FaTimes, FaExclamationTriangle, FaSpinner, FaClock,
  FaGlobe, FaLock, FaUsers, FaCalendarAlt, FaTag, FaImage,
  FaVideo, FaFileAlt, FaChartLine, FaSync, FaSave, FaUndo,
  FaShare, FaCopy, FaEnvelope, FaFacebook, FaTwitter, FaLinkedin,
  FaWhatsapp, FaTelegram, FaDiscord, FaSlack, FaBell, FaHistory,
  FaSearch, FaCog, FaPlus
} from 'react-icons/fa';
import './CoursePublishingTool.css';

// Mock data for courses
const mockCourses = [
  {
    id: 1,
    title: 'Complete Web Development Bootcamp',
    description: 'Learn HTML, CSS, JavaScript, React, Node.js and more',
    status: 'draft',
    visibility: 'private',
    category: 'Web Development',
    level: 'Beginner',
    price: 99.99,
    currency: 'USD',
    thumbnail: '/api/placeholder/300/200',
    modules: 12,
    lessons: 156,
    duration: 2400, // minutes
    enrollments: 0,
    rating: 0,
    reviews: 0,
    lastModified: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-10T09:00:00Z',
    publishedAt: null,
    tags: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
    instructor: 'John Doe',
    language: 'English',
    subtitles: ['English', 'Spanish'],
    requirements: ['Basic computer skills', 'Internet connection'],
    learningOutcomes: [
      'Build responsive websites',
      'Create dynamic web applications',
      'Understand modern web technologies'
    ],
    publishingChecklist: {
      content: { completed: 8, total: 10, items: [
        { name: 'Course title and description', completed: true },
        { name: 'Course thumbnail', completed: true },
        { name: 'Course modules', completed: true },
        { name: 'Course lessons', completed: true },
        { name: 'Video content', completed: false },
        { name: 'Assignments and quizzes', completed: true },
        { name: 'Course materials', completed: true },
        { name: 'Learning outcomes', completed: true },
        { name: 'Course requirements', completed: true },
        { name: 'Course certificate', completed: false }
      ]},
      marketing: { completed: 6, total: 8, items: [
        { name: 'Course pricing', completed: true },
        { name: 'Course category', completed: true },
        { name: 'Course tags', completed: true },
        { name: 'Course preview video', completed: false },
        { name: 'Course landing page', completed: true },
        { name: 'Marketing materials', completed: true },
        { name: 'SEO optimization', completed: true },
        { name: 'Social media assets', completed: false }
      ]},
      technical: { completed: 7, total: 9, items: [
        { name: 'Video quality check', completed: true },
        { name: 'Audio quality check', completed: true },
        { name: 'Subtitle synchronization', completed: false },
        { name: 'Mobile compatibility', completed: true },
        { name: 'Loading performance', completed: true },
        { name: 'Security settings', completed: true },
        { name: 'Backup creation', completed: true },
        { name: 'CDN configuration', completed: true },
        { name: 'Analytics setup', completed: false }
      ]}
    }
  },
  {
    id: 2,
    title: 'Advanced React Development',
    description: 'Master advanced React concepts and patterns',
    status: 'published',
    visibility: 'public',
    category: 'Frontend Development',
    level: 'Advanced',
    price: 149.99,
    currency: 'USD',
    thumbnail: '/api/placeholder/300/200',
    modules: 8,
    lessons: 89,
    duration: 1800,
    enrollments: 234,
    rating: 4.8,
    reviews: 45,
    lastModified: '2024-01-12T14:20:00Z',
    createdAt: '2024-01-05T11:00:00Z',
    publishedAt: '2024-01-08T16:30:00Z',
    tags: ['React', 'Redux', 'TypeScript', 'Testing'],
    instructor: 'Jane Smith',
    language: 'English',
    subtitles: ['English'],
    requirements: ['Intermediate React knowledge', 'JavaScript ES6+'],
    learningOutcomes: [
      'Master advanced React patterns',
      'Implement complex state management',
      'Build scalable applications'
    ]
  }
];

const CoursePublishingTool = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [courses, setCourses] = useState(mockCourses);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [publishingStep, setPublishingStep] = useState('review');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('lastModified');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishSettings, setPublishSettings] = useState({
    visibility: 'public',
    publishDate: 'now',
    scheduledDate: '',
    notifyStudents: true,
    sendEmail: true,
    socialShare: false,
    marketplaceSubmission: false
  });

  // Filter and sort courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || course.status === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    if (sortBy === 'lastModified' || sortBy === 'createdAt' || sortBy === 'publishedAt') {
      aValue = new Date(aValue || 0);
      bValue = new Date(bValue || 0);
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setActiveTab('overview');
  };

  const handlePublishCourse = async (courseId) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setCourses(prev => prev.map(course => 
        course.id === courseId 
          ? { 
              ...course, 
              status: 'published',
              publishedAt: new Date().toISOString(),
              visibility: publishSettings.visibility
            }
          : course
      ));
      
      setShowPublishModal(false);
      setError(null);
    } catch (err) {
      setError('Failed to publish course');
    } finally {
      setLoading(false);
    }
  };

  const handleUnpublishCourse = async (courseId) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCourses(prev => prev.map(course => 
        course.id === courseId 
          ? { ...course, status: 'draft', publishedAt: null }
          : course
      ));
      
      setError(null);
    } catch (err) {
      setError('Failed to unpublish course');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'var(--success-color)';
      case 'draft': return 'var(--warning-color)';
      case 'archived': return 'var(--secondary-color)';
      default: return 'var(--text-color)';
    }
  };

  const getCompletionPercentage = (checklist) => {
    if (!checklist) return 0;
    const totalItems = checklist.content.total + checklist.marketing.total + checklist.technical.total;
    const completedItems = checklist.content.completed + checklist.marketing.completed + checklist.technical.completed;
    return Math.round((completedItems / totalItems) * 100);
  };

  const renderCourseList = () => (
    <div className="course-list">
      <div className="list-header">
        <div className="search-filter-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('Search courses...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('All Status')}</option>
            <option value="draft">{t('Draft')}</option>
            <option value="published">{t('Published')}</option>
            <option value="archived">{t('Archived')}</option>
          </select>
          
          <select 
            value={`${sortBy}-${sortOrder}`} 
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="sort-select"
          >
            <option value="lastModified-desc">{t('Last Modified (Newest)')}</option>
            <option value="lastModified-asc">{t('Last Modified (Oldest)')}</option>
            <option value="title-asc">{t('Title (A-Z)')}</option>
            <option value="title-desc">{t('Title (Z-A)')}</option>
            <option value="enrollments-desc">{t('Most Popular')}</option>
            <option value="rating-desc">{t('Highest Rated')}</option>
          </select>
        </div>
      </div>

      <div className="courses-grid">
        {filteredCourses.map(course => (
          <div 
            key={course.id} 
            className={`course-card ${selectedCourse?.id === course.id ? 'selected' : ''}`}
            onClick={() => handleCourseSelect(course)}
          >
            <div className="course-thumbnail">
              <img src={course.thumbnail} alt={course.title} />
              <div className="course-status" style={{ backgroundColor: getStatusColor(course.status) }}>
                {t(course.status)}
              </div>
            </div>
            
            <div className="course-info">
              <h3>{course.title}</h3>
              <p className="course-description">{course.description}</p>
              
              <div className="course-meta">
                <span className="course-instructor">
                  <FaUsers /> {course.instructor}
                </span>
                <span className="course-duration">
                  <FaClock /> {Math.round(course.duration / 60)}h
                </span>
                <span className="course-lessons">
                  <FaVideo /> {course.lessons} lessons
                </span>
              </div>
              
              {course.publishingChecklist && (
                <div className="completion-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${getCompletionPercentage(course.publishingChecklist)}%` }}
                    />
                  </div>
                  <span className="progress-text">
                    {getCompletionPercentage(course.publishingChecklist)}% {t('Complete')}
                  </span>
                </div>
              )}
              
              <div className="course-actions">
                {course.status === 'draft' ? (
                  <button 
                    className="btn btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCourse(course);
                      setShowPublishModal(true);
                    }}
                    disabled={loading}
                  >
                    <FaPlay /> {t('Publish')}
                  </button>
                ) : (
                  <button 
                    className="btn btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnpublishCourse(course.id);
                    }}
                    disabled={loading}
                  >
                    <FaPause /> {t('Unpublish')}
                  </button>
                )}
                
                <button className="btn btn-outline">
                  <FaEye /> {t('Preview')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCourseDetails = () => {
    if (!selectedCourse) return null;

    return (
      <div className="course-details">
        <div className="details-header">
          <div className="course-title-section">
            <h2>{selectedCourse.title}</h2>
            <div className="course-status-badge" style={{ backgroundColor: getStatusColor(selectedCourse.status) }}>
              {t(selectedCourse.status)}
            </div>
          </div>
          
          <div className="details-actions">
            <button className="btn btn-outline">
              <FaEdit /> {t('Edit Course')}
            </button>
            <button className="btn btn-outline">
              <FaEye /> {t('Preview')}
            </button>
            {selectedCourse.status === 'published' && (
              <button className="btn btn-outline">
                <FaShare /> {t('Share')}
              </button>
            )}
          </div>
        </div>

        <div className="details-tabs">
          <button 
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            {t('Overview')}
          </button>
          <button 
            className={`tab ${activeTab === 'checklist' ? 'active' : ''}`}
            onClick={() => setActiveTab('checklist')}
          >
            {t('Publishing Checklist')}
          </button>
          <button 
            className={`tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            {t('Analytics')}
          </button>
          <button 
            className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            {t('Settings')}
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'checklist' && renderChecklistTab()}
          {activeTab === 'analytics' && renderAnalyticsTab()}
          {activeTab === 'settings' && renderSettingsTab()}
        </div>
      </div>
    );
  };

  const renderOverviewTab = () => (
    <div className="overview-tab">
      <div className="overview-grid">
        <div className="overview-section">
          <h3>{t('Course Information')}</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>{t('Category')}</label>
              <span>{selectedCourse.category}</span>
            </div>
            <div className="info-item">
              <label>{t('Level')}</label>
              <span>{selectedCourse.level}</span>
            </div>
            <div className="info-item">
              <label>{t('Price')}</label>
              <span>{selectedCourse.currency} {selectedCourse.price}</span>
            </div>
            <div className="info-item">
              <label>{t('Language')}</label>
              <span>{selectedCourse.language}</span>
            </div>
            <div className="info-item">
              <label>{t('Duration')}</label>
              <span>{Math.round(selectedCourse.duration / 60)} hours</span>
            </div>
            <div className="info-item">
              <label>{t('Modules')}</label>
              <span>{selectedCourse.modules}</span>
            </div>
            <div className="info-item">
              <label>{t('Lessons')}</label>
              <span>{selectedCourse.lessons}</span>
            </div>
            <div className="info-item">
              <label>{t('Enrollments')}</label>
              <span>{selectedCourse.enrollments}</span>
            </div>
          </div>
        </div>

        <div className="overview-section">
          <h3>{t('Publishing Status')}</h3>
          <div className="status-timeline">
            <div className="timeline-item completed">
              <FaCheck className="timeline-icon" />
              <div className="timeline-content">
                <h4>{t('Course Created')}</h4>
                <p>{new Date(selectedCourse.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="timeline-item completed">
              <FaEdit className="timeline-icon" />
              <div className="timeline-content">
                <h4>{t('Last Modified')}</h4>
                <p>{new Date(selectedCourse.lastModified).toLocaleDateString()}</p>
              </div>
            </div>
            {selectedCourse.publishedAt && (
              <div className="timeline-item completed">
                <FaPlay className="timeline-icon" />
                <div className="timeline-content">
                  <h4>{t('Published')}</h4>
                  <p>{new Date(selectedCourse.publishedAt).toLocaleDateString()}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="overview-section">
        <h3>{t('Tags')}</h3>
        <div className="tags-list">
          {selectedCourse.tags.map((tag, index) => (
            <span key={index} className="tag">
              <FaTag /> {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="overview-section">
        <h3>{t('Learning Outcomes')}</h3>
        <ul className="outcomes-list">
          {selectedCourse.learningOutcomes.map((outcome, index) => (
            <li key={index}>
              <FaCheck className="outcome-icon" />
              {outcome}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const renderChecklistTab = () => {
    if (!selectedCourse.publishingChecklist) {
      return (
        <div className="no-checklist">
          <FaExclamationTriangle />
          <p>{t('No publishing checklist available for this course.')}</p>
        </div>
      );
    }

    const { content, marketing, technical } = selectedCourse.publishingChecklist;

    return (
      <div className="checklist-tab">
        <div className="checklist-overview">
          <h3>{t('Publishing Readiness')}</h3>
          <div className="readiness-score">
            <div className="score-circle">
              <span className="score-number">{getCompletionPercentage(selectedCourse.publishingChecklist)}%</span>
              <span className="score-label">{t('Complete')}</span>
            </div>
          </div>
        </div>

        <div className="checklist-sections">
          <div className="checklist-section">
            <div className="section-header">
              <h4>
                <FaFileAlt /> {t('Content Requirements')}
              </h4>
              <div className="section-progress">
                <span>{content.completed}/{content.total}</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(content.completed / content.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="checklist-items">
              {content.items.map((item, index) => (
                <div key={index} className={`checklist-item ${item.completed ? 'completed' : 'pending'}`}>
                  {item.completed ? <FaCheck className="item-icon" /> : <FaTimes className="item-icon" />}
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="checklist-section">
            <div className="section-header">
              <h4>
                <FaChartLine /> {t('Marketing Requirements')}
              </h4>
              <div className="section-progress">
                <span>{marketing.completed}/{marketing.total}</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(marketing.completed / marketing.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="checklist-items">
              {marketing.items.map((item, index) => (
                <div key={index} className={`checklist-item ${item.completed ? 'completed' : 'pending'}`}>
                  {item.completed ? <FaCheck className="item-icon" /> : <FaTimes className="item-icon" />}
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="checklist-section">
            <div className="section-header">
              <h4>
                <FaCog /> {t('Technical Requirements')}
              </h4>
              <div className="section-progress">
                <span>{technical.completed}/{technical.total}</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(technical.completed / technical.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="checklist-items">
              {technical.items.map((item, index) => (
                <div key={index} className={`checklist-item ${item.completed ? 'completed' : 'pending'}`}>
                  {item.completed ? <FaCheck className="item-icon" /> : <FaTimes className="item-icon" />}
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {selectedCourse.status === 'draft' && (
          <div className="publish-action">
            <button 
              className="btn btn-primary btn-large"
              onClick={() => setShowPublishModal(true)}
              disabled={getCompletionPercentage(selectedCourse.publishingChecklist) < 80}
            >
              <FaPlay /> {t('Publish Course')}
            </button>
            {getCompletionPercentage(selectedCourse.publishingChecklist) < 80 && (
              <p className="publish-warning">
                <FaExclamationTriangle /> {t('Complete at least 80% of requirements to publish')}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderAnalyticsTab = () => (
    <div className="analytics-tab">
      {selectedCourse.status === 'published' ? (
        <div className="analytics-grid">
          <div className="analytics-card">
            <h4>{t('Enrollments')}</h4>
            <div className="metric-value">{selectedCourse.enrollments}</div>
            <div className="metric-change positive">+12% {t('this month')}</div>
          </div>
          
          <div className="analytics-card">
            <h4>{t('Rating')}</h4>
            <div className="metric-value">{selectedCourse.rating}/5</div>
            <div className="metric-change positive">+0.2 {t('this month')}</div>
          </div>
          
          <div className="analytics-card">
            <h4>{t('Reviews')}</h4>
            <div className="metric-value">{selectedCourse.reviews}</div>
            <div className="metric-change positive">+8 {t('this month')}</div>
          </div>
          
          <div className="analytics-card">
            <h4>{t('Revenue')}</h4>
            <div className="metric-value">${(selectedCourse.enrollments * selectedCourse.price).toFixed(2)}</div>
            <div className="metric-change positive">+15% {t('this month')}</div>
          </div>
        </div>
      ) : (
        <div className="no-analytics">
          <FaChartLine />
          <p>{t('Analytics will be available after publishing the course.')}</p>
        </div>
      )}
    </div>
  );

  const renderSettingsTab = () => (
    <div className="settings-tab">
      <div className="settings-section">
        <h4>{t('Visibility Settings')}</h4>
        <div className="setting-item">
          <label>
            <input 
              type="radio" 
              name="visibility" 
              value="public"
              checked={selectedCourse.visibility === 'public'}
              onChange={() => {}}
            />
            <FaGlobe /> {t('Public - Visible to everyone')}
          </label>
        </div>
        <div className="setting-item">
          <label>
            <input 
              type="radio" 
              name="visibility" 
              value="private"
              checked={selectedCourse.visibility === 'private'}
              onChange={() => {}}
            />
            <FaLock /> {t('Private - Only accessible with enrollment')}
          </label>
        </div>
      </div>

      <div className="settings-section">
        <h4>{t('Notification Settings')}</h4>
        <div className="setting-item">
          <label>
            <input type="checkbox" defaultChecked />
            <FaBell /> {t('Notify students of updates')}
          </label>
        </div>
        <div className="setting-item">
          <label>
            <input type="checkbox" defaultChecked />
            <FaEnvelope /> {t('Send email notifications')}
          </label>
        </div>
      </div>

      <div className="settings-section">
        <h4>{t('Social Sharing')}</h4>
        <div className="social-buttons">
          <button className="social-btn facebook">
            <FaFacebook /> {t('Share on Facebook')}
          </button>
          <button className="social-btn twitter">
            <FaTwitter /> {t('Share on Twitter')}
          </button>
          <button className="social-btn linkedin">
            <FaLinkedin /> {t('Share on LinkedIn')}
          </button>
        </div>
      </div>
    </div>
  );

  const renderPublishModal = () => {
    if (!showPublishModal) return null;

    return (
      <div className="modal-overlay">
        <div className="modal publish-modal">
          <div className="modal-header">
            <h3>{t('Publish Course')}</h3>
            <button 
              className="modal-close"
              onClick={() => setShowPublishModal(false)}
            >
              <FaTimes />
            </button>
          </div>

          <div className="modal-content">
            <div className="publish-settings">
              <div className="setting-group">
                <label>{t('Visibility')}</label>
                <select 
                  value={publishSettings.visibility}
                  onChange={(e) => setPublishSettings(prev => ({ ...prev, visibility: e.target.value }))}
                >
                  <option value="public">{t('Public')}</option>
                  <option value="private">{t('Private')}</option>
                </select>
              </div>

              <div className="setting-group">
                <label>{t('Publish Date')}</label>
                <select 
                  value={publishSettings.publishDate}
                  onChange={(e) => setPublishSettings(prev => ({ ...prev, publishDate: e.target.value }))}
                >
                  <option value="now">{t('Publish Now')}</option>
                  <option value="scheduled">{t('Schedule for Later')}</option>
                </select>
              </div>

              {publishSettings.publishDate === 'scheduled' && (
                <div className="setting-group">
                  <label>{t('Scheduled Date')}</label>
                  <input 
                    type="datetime-local"
                    value={publishSettings.scheduledDate}
                    onChange={(e) => setPublishSettings(prev => ({ ...prev, scheduledDate: e.target.value }))}
                  />
                </div>
              )}

              <div className="setting-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox"
                    checked={publishSettings.notifyStudents}
                    onChange={(e) => setPublishSettings(prev => ({ ...prev, notifyStudents: e.target.checked }))}
                  />
                  {t('Notify enrolled students')}
                </label>
              </div>

              <div className="setting-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox"
                    checked={publishSettings.sendEmail}
                    onChange={(e) => setPublishSettings(prev => ({ ...prev, sendEmail: e.target.checked }))}
                  />
                  {t('Send email announcement')}
                </label>
              </div>

              <div className="setting-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox"
                    checked={publishSettings.socialShare}
                    onChange={(e) => setPublishSettings(prev => ({ ...prev, socialShare: e.target.checked }))}
                  />
                  {t('Share on social media')}
                </label>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button 
              className="btn btn-secondary"
              onClick={() => setShowPublishModal(false)}
            >
              {t('Cancel')}
            </button>
            <button 
              className="btn btn-primary"
              onClick={() => handlePublishCourse(selectedCourse.id)}
              disabled={loading}
            >
              {loading ? <FaSpinner className="spinning" /> : <FaPlay />}
              {loading ? t('Publishing...') : t('Publish Course')}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="course-publishing-tool">
      <div className="tool-header">
        <div className="header-content">
          <h1>{t('Course Publishing Tool')}</h1>
          <p>{t('Manage and publish your courses with comprehensive publishing workflows')}</p>
        </div>
        
        <div className="header-actions">
          <button className="btn btn-outline">
            <FaSync /> {t('Refresh')}
          </button>
          <button className="btn btn-primary">
            <FaPlus /> {t('Create Course')}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <FaExclamationTriangle />
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <FaTimes />
          </button>
        </div>
      )}

      <div className="tool-content">
        <div className="content-layout">
          <div className="courses-panel">
            {renderCourseList()}
          </div>
          
          {selectedCourse && (
            <div className="details-panel">
              {renderCourseDetails()}
            </div>
          )}
        </div>
      </div>

      {renderPublishModal()}
    </div>
  );
};

export default CoursePublishingTool;