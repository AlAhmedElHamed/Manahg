import React, { useState, useEffect, useRef } from 'react';
import './LessonManagerTool.css';

const LessonManagerTool = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('order');
  const [viewMode, setViewMode] = useState('list'); // list, grid, timeline
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [selectedLessons, setSelectedLessons] = useState([]);
  const [draggedLesson, setDraggedLesson] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const fileInputRef = useRef(null);

  // Mock data for lessons
  const mockLessons = [
    {
      id: 1,
      title: 'Introduction to React',
      description: 'Learn the basics of React components and JSX',
      type: 'video',
      duration: '15:30',
      status: 'published',
      order: 1,
      videoUrl: 'https://example.com/video1.mp4',
      thumbnailUrl: 'https://via.placeholder.com/300x200',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-20',
      views: 1250,
      completion: 85,
      resources: [
        { name: 'React Cheatsheet.pdf', type: 'pdf', size: '2.5 MB' },
        { name: 'Code Examples.zip', type: 'zip', size: '1.2 MB' }
      ],
      quiz: {
        questions: 5,
        passingScore: 80,
        attempts: 3
      }
    },
    {
      id: 2,
      title: 'State Management with Hooks',
      description: 'Understanding useState and useEffect hooks',
      type: 'video',
      duration: '22:45',
      status: 'draft',
      order: 2,
      videoUrl: '',
      thumbnailUrl: 'https://via.placeholder.com/300x200',
      createdAt: '2024-01-16',
      updatedAt: '2024-01-21',
      views: 0,
      completion: 0,
      resources: [],
      quiz: null
    },
    {
      id: 3,
      title: 'Building Your First Component',
      description: 'Hands-on exercise to create a functional component',
      type: 'exercise',
      duration: '30:00',
      status: 'published',
      order: 3,
      videoUrl: '',
      thumbnailUrl: 'https://via.placeholder.com/300x200',
      createdAt: '2024-01-17',
      updatedAt: '2024-01-22',
      views: 890,
      completion: 72,
      resources: [
        { name: 'Exercise Instructions.pdf', type: 'pdf', size: '1.8 MB' }
      ],
      quiz: {
        questions: 3,
        passingScore: 70,
        attempts: 5
      }
    },
    {
      id: 4,
      title: 'Props and Component Communication',
      description: 'Learn how to pass data between components',
      type: 'video',
      duration: '18:20',
      status: 'scheduled',
      order: 4,
      videoUrl: 'https://example.com/video4.mp4',
      thumbnailUrl: 'https://via.placeholder.com/300x200',
      createdAt: '2024-01-18',
      updatedAt: '2024-01-23',
      views: 0,
      completion: 0,
      resources: [],
      quiz: null,
      scheduledDate: '2024-02-01'
    },
    {
      id: 5,
      title: 'React Router Basics',
      description: 'Navigation and routing in React applications',
      type: 'text',
      duration: '12:00',
      status: 'published',
      order: 5,
      videoUrl: '',
      thumbnailUrl: 'https://via.placeholder.com/300x200',
      createdAt: '2024-01-19',
      updatedAt: '2024-01-24',
      views: 650,
      completion: 68,
      resources: [
        { name: 'Router Documentation.pdf', type: 'pdf', size: '3.2 MB' },
        { name: 'Navigation Examples.zip', type: 'zip', size: '2.1 MB' }
      ],
      quiz: {
        questions: 4,
        passingScore: 75,
        attempts: 3
      }
    }
  ];

  useEffect(() => {
    loadLessons();
  }, []);

  const loadLessons = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLessons(mockLessons);
    } catch (err) {
      setError('Failed to load lessons');
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedLessons = lessons
    .filter(lesson => {
      const matchesSearch = lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lesson.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || lesson.status === filterStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'created':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'updated':
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        case 'views':
          return b.views - a.views;
        case 'order':
        default:
          return a.order - b.order;
      }
    });

  const handleCreateLesson = () => {
    setSelectedLesson(null);
    setShowCreateModal(true);
  };

  const handleEditLesson = (lesson) => {
    setSelectedLesson(lesson);
    setShowEditModal(true);
  };

  const handleDeleteLesson = (lesson) => {
    setSelectedLesson(lesson);
    setShowDeleteModal(true);
  };

  const handleDuplicateLesson = (lesson) => {
    const duplicatedLesson = {
      ...lesson,
      id: Date.now(),
      title: `${lesson.title} (Copy)`,
      status: 'draft',
      order: lessons.length + 1,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      views: 0,
      completion: 0
    };
    setLessons([...lessons, duplicatedLesson]);
  };

  const handleBulkAction = (action) => {
    switch (action) {
      case 'publish':
        setLessons(lessons.map(lesson => 
          selectedLessons.includes(lesson.id) 
            ? { ...lesson, status: 'published' }
            : lesson
        ));
        break;
      case 'draft':
        setLessons(lessons.map(lesson => 
          selectedLessons.includes(lesson.id) 
            ? { ...lesson, status: 'draft' }
            : lesson
        ));
        break;
      case 'delete':
        setLessons(lessons.filter(lesson => !selectedLessons.includes(lesson.id)));
        break;
      default:
        break;
    }
    setSelectedLessons([]);
    setShowBulkActions(false);
  };

  const handleDragStart = (e, lesson) => {
    setDraggedLesson(lesson);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e, lesson) => {
    e.preventDefault();
    setDropTarget(lesson);
  };

  const handleDrop = (e, targetLesson) => {
    e.preventDefault();
    if (draggedLesson && targetLesson && draggedLesson.id !== targetLesson.id) {
      const newLessons = [...lessons];
      const draggedIndex = newLessons.findIndex(l => l.id === draggedLesson.id);
      const targetIndex = newLessons.findIndex(l => l.id === targetLesson.id);
      
      // Remove dragged lesson and insert at target position
      const [removed] = newLessons.splice(draggedIndex, 1);
      newLessons.splice(targetIndex, 0, removed);
      
      // Update order numbers
      const updatedLessons = newLessons.map((lesson, index) => ({
        ...lesson,
        order: index + 1
      }));
      
      setLessons(updatedLessons);
    }
    setDraggedLesson(null);
    setDropTarget(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return '#28a745';
      case 'draft': return '#ffc107';
      case 'scheduled': return '#007bff';
      case 'archived': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return '🎥';
      case 'text': return '📄';
      case 'exercise': return '💻';
      case 'quiz': return '❓';
      default: return '📋';
    }
  };

  const formatDuration = (duration) => {
    return duration || '0:00';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="lesson-manager-tool loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading lessons...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="lesson-manager-tool error">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={loadLessons}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="lesson-manager-tool">
      {/* Header */}
      <div className="tool-header">
        <div className="header-left">
          <h1>Lesson Manager</h1>
          <p>Manage your course lessons and content</p>
        </div>
        <div className="header-actions">
          <button className="btn-create" onClick={handleCreateLesson}>
            <span>➕</span>
            Create Lesson
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search lessons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
          
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="order">Order</option>
            <option value="title">Title</option>
            <option value="created">Created Date</option>
            <option value="updated">Updated Date</option>
            <option value="views">Views</option>
          </select>
        </div>
        
        <div className="toolbar-right">
          <div className="view-mode-toggle">
            <button 
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              📋
            </button>
            <button 
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              ⊞
            </button>
            <button 
              className={viewMode === 'timeline' ? 'active' : ''}
              onClick={() => setViewMode('timeline')}
              title="Timeline View"
            >
              📅
            </button>
          </div>
          
          {selectedLessons.length > 0 && (
            <button 
              className="bulk-actions-btn"
              onClick={() => setShowBulkActions(!showBulkActions)}
            >
              Bulk Actions ({selectedLessons.length})
            </button>
          )}
        </div>
      </div>

      {/* Bulk Actions */}
      {showBulkActions && (
        <div className="bulk-actions">
          <button onClick={() => handleBulkAction('publish')}>Publish Selected</button>
          <button onClick={() => handleBulkAction('draft')}>Move to Draft</button>
          <button onClick={() => handleBulkAction('delete')} className="danger">Delete Selected</button>
          <button onClick={() => setShowBulkActions(false)}>Cancel</button>
        </div>
      )}

      {/* Lessons Content */}
      <div className="lessons-content">
        {filteredAndSortedLessons.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No lessons found</h3>
            <p>Create your first lesson to get started</p>
            <button className="btn-create" onClick={handleCreateLesson}>
              Create Lesson
            </button>
          </div>
        ) : (
          <div className={`lessons-${viewMode}`}>
            {viewMode === 'list' && (
              <div className="lessons-list">
                <div className="list-header">
                  <div className="col-select">
                    <input
                      type="checkbox"
                      checked={selectedLessons.length === filteredAndSortedLessons.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLessons(filteredAndSortedLessons.map(l => l.id));
                        } else {
                          setSelectedLessons([]);
                        }
                      }}
                    />
                  </div>
                  <div className="col-order">Order</div>
                  <div className="col-lesson">Lesson</div>
                  <div className="col-type">Type</div>
                  <div className="col-status">Status</div>
                  <div className="col-stats">Stats</div>
                  <div className="col-actions">Actions</div>
                </div>
                
                {filteredAndSortedLessons.map((lesson) => (
                  <div 
                    key={lesson.id}
                    className={`lesson-row ${dropTarget?.id === lesson.id ? 'drop-target' : ''}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lesson)}
                    onDragOver={handleDragOver}
                    onDragEnter={(e) => handleDragEnter(e, lesson)}
                    onDrop={(e) => handleDrop(e, lesson)}
                  >
                    <div className="col-select">
                      <input
                        type="checkbox"
                        checked={selectedLessons.includes(lesson.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedLessons([...selectedLessons, lesson.id]);
                          } else {
                            setSelectedLessons(selectedLessons.filter(id => id !== lesson.id));
                          }
                        }}
                      />
                    </div>
                    <div className="col-order">
                      <span className="drag-handle">⋮⋮</span>
                      {lesson.order}
                    </div>
                    <div className="col-lesson">
                      <div className="lesson-info">
                        <img src={lesson.thumbnailUrl} alt={lesson.title} className="lesson-thumbnail" />
                        <div className="lesson-details">
                          <h4>{lesson.title}</h4>
                          <p>{lesson.description}</p>
                          <div className="lesson-meta">
                            <span>⏱️ {formatDuration(lesson.duration)}</span>
                            <span>📅 {formatDate(lesson.updatedAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-type">
                      <span className="type-badge">
                        {getTypeIcon(lesson.type)} {lesson.type}
                      </span>
                    </div>
                    <div className="col-status">
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(lesson.status) }}
                      >
                        {lesson.status}
                      </span>
                    </div>
                    <div className="col-stats">
                      <div className="stats">
                        <span>👁️ {lesson.views}</span>
                        <span>✅ {lesson.completion}%</span>
                      </div>
                    </div>
                    <div className="col-actions">
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleEditLesson(lesson)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button 
                          onClick={() => handleDuplicateLesson(lesson)}
                          title="Duplicate"
                        >
                          📋
                        </button>
                        <button 
                          onClick={() => handleDeleteLesson(lesson)}
                          title="Delete"
                          className="danger"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {viewMode === 'grid' && (
              <div className="lessons-grid">
                {filteredAndSortedLessons.map((lesson) => (
                  <div key={lesson.id} className="lesson-card">
                    <div className="card-header">
                      <img src={lesson.thumbnailUrl} alt={lesson.title} className="card-thumbnail" />
                      <div className="card-overlay">
                        <span className="type-icon">{getTypeIcon(lesson.type)}</span>
                        <span className="duration">{formatDuration(lesson.duration)}</span>
                      </div>
                    </div>
                    <div className="card-content">
                      <div className="card-meta">
                        <span className="order-badge">#{lesson.order}</span>
                        <span 
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(lesson.status) }}
                        >
                          {lesson.status}
                        </span>
                      </div>
                      <h4>{lesson.title}</h4>
                      <p>{lesson.description}</p>
                      <div className="card-stats">
                        <span>👁️ {lesson.views}</span>
                        <span>✅ {lesson.completion}%</span>
                      </div>
                    </div>
                    <div className="card-actions">
                      <button onClick={() => handleEditLesson(lesson)}>Edit</button>
                      <button onClick={() => handleDuplicateLesson(lesson)}>Duplicate</button>
                      <button 
                        onClick={() => handleDeleteLesson(lesson)}
                        className="danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {viewMode === 'timeline' && (
              <div className="lessons-timeline">
                {filteredAndSortedLessons.map((lesson, index) => (
                  <div key={lesson.id} className="timeline-item">
                    <div className="timeline-marker">
                      <span className="marker-number">{lesson.order}</span>
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <h4>{lesson.title}</h4>
                        <div className="timeline-meta">
                          <span 
                            className="status-badge"
                            style={{ backgroundColor: getStatusColor(lesson.status) }}
                          >
                            {lesson.status}
                          </span>
                          <span className="type-badge">
                            {getTypeIcon(lesson.type)} {lesson.type}
                          </span>
                        </div>
                      </div>
                      <p>{lesson.description}</p>
                      <div className="timeline-details">
                        <span>⏱️ {formatDuration(lesson.duration)}</span>
                        <span>👁️ {lesson.views} views</span>
                        <span>✅ {lesson.completion}% completion</span>
                        <span>📅 Updated {formatDate(lesson.updatedAt)}</span>
                      </div>
                      <div className="timeline-actions">
                        <button onClick={() => handleEditLesson(lesson)}>Edit</button>
                        <button onClick={() => handleDuplicateLesson(lesson)}>Duplicate</button>
                        <button 
                          onClick={() => handleDeleteLesson(lesson)}
                          className="danger"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="modal-overlay">
          <div className="lesson-modal">
            <div className="modal-header">
              <h3>{showCreateModal ? 'Create New Lesson' : 'Edit Lesson'}</h3>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                  setSelectedLesson(null);
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-content">
              <form className="lesson-form">
                <div className="form-group">
                  <label>Lesson Title</label>
                  <input 
                    type="text" 
                    defaultValue={selectedLesson?.title || ''}
                    placeholder="Enter lesson title"
                  />
                </div>
                
                <div className="form-group">
                  <label>Description</label>
                  <textarea 
                    defaultValue={selectedLesson?.description || ''}
                    placeholder="Enter lesson description"
                    rows="3"
                  ></textarea>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Type</label>
                    <select defaultValue={selectedLesson?.type || 'video'}>
                      <option value="video">Video</option>
                      <option value="text">Text</option>
                      <option value="exercise">Exercise</option>
                      <option value="quiz">Quiz</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Status</label>
                    <select defaultValue={selectedLesson?.status || 'draft'}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Duration</label>
                    <input 
                      type="text" 
                      defaultValue={selectedLesson?.duration || ''}
                      placeholder="e.g., 15:30"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Video/Content URL</label>
                  <input 
                    type="url" 
                    defaultValue={selectedLesson?.videoUrl || ''}
                    placeholder="Enter video or content URL"
                  />
                </div>
                
                <div className="form-group">
                  <label>Thumbnail</label>
                  <div className="file-upload">
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      accept="image/*"
                      style={{ display: 'none' }}
                    />
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Choose File
                    </button>
                    <span>Upload lesson thumbnail</span>
                  </div>
                </div>
                
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    setSelectedLesson(null);
                  }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    {showCreateModal ? 'Create Lesson' : 'Update Lesson'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="delete-modal">
            <div className="modal-header">
              <h3>Delete Lesson</h3>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedLesson(null);
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-content">
              <p>Are you sure you want to delete "{selectedLesson?.title}"?</p>
              <p className="warning">This action cannot be undone.</p>
              <div className="form-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedLesson(null);
                  }}
                >
                  Cancel
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => {
                    setLessons(lessons.filter(l => l.id !== selectedLesson.id));
                    setShowDeleteModal(false);
                    setSelectedLesson(null);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonManagerTool;