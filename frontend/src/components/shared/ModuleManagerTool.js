import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaPlus, FaEdit, FaTrash, FaCopy, FaEye, FaEyeSlash, FaGripVertical,
  FaSearch, FaFilter, FaSort, FaList, FaTh, FaCalendarAlt, FaPlay,
  FaPause, FaStop, FaClock, FaUsers, FaBook, FaVideo, FaFileAlt,
  FaChartLine, FaDownload, FaUpload, FaSync, FaExpand, FaCompress,
  FaCheck, FaTimes, FaExclamationTriangle, FaSpinner, FaArrowUp,
  FaArrowDown, FaBars, FaThLarge, FaProjectDiagram, FaSave, FaUndo
} from 'react-icons/fa';
import './ModuleManagerTool.css';

// Mock data for modules
const mockModules = [
  {
    id: 1,
    title: 'Introduction to Web Development',
    description: 'Learn the basics of HTML, CSS, and JavaScript',
    order: 1,
    status: 'published',
    visibility: 'public',
    estimatedDuration: 120, // minutes
    lessonsCount: 8,
    studentsEnrolled: 245,
    completionRate: 87,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
    publishedAt: '2024-01-16T09:00:00Z',
    prerequisites: [],
    learningObjectives: [
      'Understand HTML structure and semantics',
      'Style web pages with CSS',
      'Add interactivity with JavaScript'
    ],
    resources: [
      { type: 'video', count: 5 },
      { type: 'document', count: 3 },
      { type: 'quiz', count: 2 }
    ],
    tags: ['beginner', 'web-development', 'frontend']
  },
  {
    id: 2,
    title: 'Advanced JavaScript Concepts',
    description: 'Deep dive into closures, promises, and async programming',
    order: 2,
    status: 'draft',
    visibility: 'private',
    estimatedDuration: 180,
    lessonsCount: 12,
    studentsEnrolled: 0,
    completionRate: 0,
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-22T16:45:00Z',
    publishedAt: null,
    prerequisites: [1],
    learningObjectives: [
      'Master JavaScript closures',
      'Work with Promises and async/await',
      'Understand event loop and concurrency'
    ],
    resources: [
      { type: 'video', count: 8 },
      { type: 'document', count: 4 },
      { type: 'quiz', count: 3 },
      { type: 'assignment', count: 2 }
    ],
    tags: ['advanced', 'javascript', 'programming']
  },
  {
    id: 3,
    title: 'React Fundamentals',
    description: 'Build modern web applications with React',
    order: 3,
    status: 'published',
    visibility: 'public',
    estimatedDuration: 200,
    lessonsCount: 15,
    studentsEnrolled: 189,
    completionRate: 72,
    createdAt: '2024-01-20T09:30:00Z',
    updatedAt: '2024-01-25T13:20:00Z',
    publishedAt: '2024-01-22T10:00:00Z',
    prerequisites: [1, 2],
    learningObjectives: [
      'Understand React components and JSX',
      'Manage state with hooks',
      'Handle events and forms'
    ],
    resources: [
      { type: 'video', count: 10 },
      { type: 'document', count: 5 },
      { type: 'quiz', count: 4 },
      { type: 'project', count: 3 }
    ],
    tags: ['intermediate', 'react', 'frontend', 'components']
  },
  {
    id: 4,
    title: 'Database Design and SQL',
    description: 'Learn relational database concepts and SQL queries',
    order: 4,
    status: 'review',
    visibility: 'private',
    estimatedDuration: 150,
    lessonsCount: 10,
    studentsEnrolled: 0,
    completionRate: 0,
    createdAt: '2024-01-22T14:00:00Z',
    updatedAt: '2024-01-26T11:15:00Z',
    publishedAt: null,
    prerequisites: [],
    learningObjectives: [
      'Design normalized database schemas',
      'Write complex SQL queries',
      'Understand database relationships'
    ],
    resources: [
      { type: 'video', count: 6 },
      { type: 'document', count: 4 },
      { type: 'quiz', count: 3 },
      { type: 'exercise', count: 5 }
    ],
    tags: ['database', 'sql', 'backend', 'data']
  },
  {
    id: 5,
    title: 'API Development with Node.js',
    description: 'Build RESTful APIs using Node.js and Express',
    order: 5,
    status: 'archived',
    visibility: 'private',
    estimatedDuration: 240,
    lessonsCount: 18,
    studentsEnrolled: 156,
    completionRate: 65,
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-28T17:30:00Z',
    publishedAt: '2024-01-12T09:00:00Z',
    prerequisites: [4],
    learningObjectives: [
      'Create RESTful API endpoints',
      'Implement authentication and authorization',
      'Handle database operations'
    ],
    resources: [
      { type: 'video', count: 12 },
      { type: 'document', count: 6 },
      { type: 'quiz', count: 4 },
      { type: 'project', count: 2 }
    ],
    tags: ['nodejs', 'api', 'backend', 'express']
  }
];

const ModuleManagerTool = () => {
  const { t } = useTranslation('modules');
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVisibility, setFilterVisibility] = useState('all');
  const [sortBy, setSortBy] = useState('order');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('list'); // list, grid, timeline
  const [selectedModules, setSelectedModules] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [draggedModule, setDraggedModule] = useState(null);
  const [expandedModule, setExpandedModule] = useState(null);

  // Form state for creating/editing modules
  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    status: 'draft',
    visibility: 'private',
    estimatedDuration: 60,
    learningObjectives: [''],
    prerequisites: [],
    tags: []
  });

  // Load modules on component mount
  useEffect(() => {
    loadModules();
  }, []);

  // Update bulk actions visibility when selection changes
  useEffect(() => {
    setShowBulkActions(selectedModules.length > 0);
  }, [selectedModules]);

  const loadModules = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setModules(mockModules);
    } catch (err) {
      setError(t('errors.loadFailed', 'Failed to load modules'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  // Filter and sort modules
  const filteredAndSortedModules = useCallback(() => {
    let filtered = modules.filter(module => {
      const matchesSearch = module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           module.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           module.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesStatus = filterStatus === 'all' || module.status === filterStatus;
      const matchesVisibility = filterVisibility === 'all' || module.visibility === filterVisibility;
      
      return matchesSearch && matchesStatus && matchesVisibility;
    });

    // Sort modules
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'created':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'updated':
          aValue = new Date(a.updatedAt);
          bValue = new Date(b.updatedAt);
          break;
        case 'students':
          aValue = a.studentsEnrolled;
          bValue = b.studentsEnrolled;
          break;
        case 'completion':
          aValue = a.completionRate;
          bValue = b.completionRate;
          break;
        case 'duration':
          aValue = a.estimatedDuration;
          bValue = b.estimatedDuration;
          break;
        default: // order
          aValue = a.order;
          bValue = b.order;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [modules, searchQuery, filterStatus, filterVisibility, sortBy, sortOrder]);

  const handleCreateModule = () => {
    setIsCreating(true);
    setModuleForm({
      title: '',
      description: '',
      status: 'draft',
      visibility: 'private',
      estimatedDuration: 60,
      learningObjectives: [''],
      prerequisites: [],
      tags: []
    });
  };

  const handleEditModule = (module) => {
    setEditingModule(module);
    setModuleForm({
      title: module.title,
      description: module.description,
      status: module.status,
      visibility: module.visibility,
      estimatedDuration: module.estimatedDuration,
      learningObjectives: module.learningObjectives,
      prerequisites: module.prerequisites,
      tags: module.tags
    });
  };

  const handleSaveModule = async () => {
    try {
      if (editingModule) {
        // Update existing module
        const updatedModules = modules.map(module => 
          module.id === editingModule.id 
            ? { ...module, ...moduleForm, updatedAt: new Date().toISOString() }
            : module
        );
        setModules(updatedModules);
      } else {
        // Create new module
        const newModule = {
          id: Math.max(...modules.map(m => m.id)) + 1,
          ...moduleForm,
          order: modules.length + 1,
          lessonsCount: 0,
          studentsEnrolled: 0,
          completionRate: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          publishedAt: null,
          resources: []
        };
        setModules([...modules, newModule]);
      }
      
      setIsCreating(false);
      setEditingModule(null);
    } catch (err) {
      setError(t('errors.saveFailed', 'Failed to save module'));
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (window.confirm(t('confirmDelete', 'Are you sure you want to delete this module?'))) {
      try {
        setModules(modules.filter(module => module.id !== moduleId));
      } catch (err) {
        setError(t('errors.deleteFailed', 'Failed to delete module'));
      }
    }
  };

  const handleDuplicateModule = async (module) => {
    try {
      const duplicatedModule = {
        ...module,
        id: Math.max(...modules.map(m => m.id)) + 1,
        title: `${module.title} (Copy)`,
        order: modules.length + 1,
        status: 'draft',
        studentsEnrolled: 0,
        completionRate: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        publishedAt: null
      };
      setModules([...modules, duplicatedModule]);
    } catch (err) {
      setError(t('errors.duplicateFailed', 'Failed to duplicate module'));
    }
  };

  const handleToggleVisibility = async (moduleId) => {
    try {
      const updatedModules = modules.map(module => 
        module.id === moduleId 
          ? { 
              ...module, 
              visibility: module.visibility === 'public' ? 'private' : 'public',
              updatedAt: new Date().toISOString()
            }
          : module
      );
      setModules(updatedModules);
    } catch (err) {
      setError(t('errors.updateFailed', 'Failed to update module'));
    }
  };

  const handleBulkAction = async (action) => {
    try {
      const selectedIds = selectedModules;
      
      switch (action) {
        case 'publish':
          setModules(modules.map(module => 
            selectedIds.includes(module.id) 
              ? { ...module, status: 'published', publishedAt: new Date().toISOString() }
              : module
          ));
          break;
        case 'unpublish':
          setModules(modules.map(module => 
            selectedIds.includes(module.id) 
              ? { ...module, status: 'draft', publishedAt: null }
              : module
          ));
          break;
        case 'archive':
          setModules(modules.map(module => 
            selectedIds.includes(module.id) 
              ? { ...module, status: 'archived' }
              : module
          ));
          break;
        case 'delete':
          if (window.confirm(t('confirmBulkDelete', 'Are you sure you want to delete selected modules?'))) {
            setModules(modules.filter(module => !selectedIds.includes(module.id)));
          }
          break;
        case 'makePublic':
          setModules(modules.map(module => 
            selectedIds.includes(module.id) 
              ? { ...module, visibility: 'public' }
              : module
          ));
          break;
        case 'makePrivate':
          setModules(modules.map(module => 
            selectedIds.includes(module.id) 
              ? { ...module, visibility: 'private' }
              : module
          ));
          break;
      }
      
      setSelectedModules([]);
    } catch (err) {
      setError(t('errors.bulkActionFailed', 'Failed to perform bulk action'));
    }
  };

  const handleDragStart = (e, module) => {
    setDraggedModule(module);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetModule) => {
    e.preventDefault();
    
    if (!draggedModule || draggedModule.id === targetModule.id) {
      setDraggedModule(null);
      return;
    }

    const draggedIndex = modules.findIndex(m => m.id === draggedModule.id);
    const targetIndex = modules.findIndex(m => m.id === targetModule.id);
    
    const newModules = [...modules];
    const [removed] = newModules.splice(draggedIndex, 1);
    newModules.splice(targetIndex, 0, removed);
    
    // Update order values
    const updatedModules = newModules.map((module, index) => ({
      ...module,
      order: index + 1,
      updatedAt: new Date().toISOString()
    }));
    
    setModules(updatedModules);
    setDraggedModule(null);
  };

  const handleSelectModule = (moduleId) => {
    setSelectedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleSelectAll = () => {
    const visibleModuleIds = filteredAndSortedModules().map(m => m.id);
    setSelectedModules(
      selectedModules.length === visibleModuleIds.length ? [] : visibleModuleIds
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return '#28a745';
      case 'draft': return '#6c757d';
      case 'review': return '#ffc107';
      case 'archived': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="module-manager loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('loading', 'Loading modules...')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="module-manager error">
        <div className="error-message">
          <FaExclamationTriangle className="error-icon" />
          <h2>{t('error', 'Error')}</h2>
          <p>{error}</p>
          <button onClick={loadModules} className="retry-btn">
            <FaSync /> {t('retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="module-manager">
      {/* Header */}
      <div className="manager-header">
        <div className="header-left">
          <h1>{t('title', 'Module Manager')}</h1>
          <p>{t('subtitle', 'Manage your course modules and content structure')}</p>
        </div>
        <div className="header-actions">
          <button onClick={handleCreateModule} className="btn-create">
            <FaPlus /> {t('createModule', 'Create Module')}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('searchPlaceholder', 'Search modules...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('allStatuses', 'All Statuses')}</option>
            <option value="published">{t('published', 'Published')}</option>
            <option value="draft">{t('draft', 'Draft')}</option>
            <option value="review">{t('review', 'Under Review')}</option>
            <option value="archived">{t('archived', 'Archived')}</option>
          </select>
          
          <select 
            value={filterVisibility} 
            onChange={(e) => setFilterVisibility(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('allVisibility', 'All Visibility')}</option>
            <option value="public">{t('public', 'Public')}</option>
            <option value="private">{t('private', 'Private')}</option>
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
            <option value="order-asc">{t('sortByOrder', 'Order (A-Z)')}</option>
            <option value="title-asc">{t('sortByTitleAsc', 'Title (A-Z)')}</option>
            <option value="title-desc">{t('sortByTitleDesc', 'Title (Z-A)')}</option>
            <option value="created-desc">{t('sortByNewest', 'Newest First')}</option>
            <option value="created-asc">{t('sortByOldest', 'Oldest First')}</option>
            <option value="students-desc">{t('sortByStudents', 'Most Students')}</option>
            <option value="completion-desc">{t('sortByCompletion', 'Highest Completion')}</option>
          </select>
        </div>
        
        <div className="toolbar-right">
          <div className="view-modes">
            <button 
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
              title={t('listView', 'List View')}
            >
              <FaList />
            </button>
            <button 
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              title={t('gridView', 'Grid View')}
            >
              <FaTh />
            </button>
            <button 
              className={viewMode === 'timeline' ? 'active' : ''}
              onClick={() => setViewMode('timeline')}
              title={t('timelineView', 'Timeline View')}
            >
              <FaProjectDiagram />
            </button>
          </div>
          
          <button onClick={loadModules} className="refresh-btn">
            <FaSync /> {t('refresh', 'Refresh')}
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {showBulkActions && (
        <div className="bulk-actions">
          <div className="bulk-info">
            <span>{t('selectedCount', { count: selectedModules.length }, `${selectedModules.length} selected`)}</span>
          </div>
          <div className="bulk-buttons">
            <button onClick={() => handleBulkAction('publish')}>
              <FaPlay /> {t('publish', 'Publish')}
            </button>
            <button onClick={() => handleBulkAction('unpublish')}>
              <FaPause /> {t('unpublish', 'Unpublish')}
            </button>
            <button onClick={() => handleBulkAction('archive')}>
              <FaStop /> {t('archive', 'Archive')}
            </button>
            <button onClick={() => handleBulkAction('makePublic')}>
              <FaEye /> {t('makePublic', 'Make Public')}
            </button>
            <button onClick={() => handleBulkAction('makePrivate')}>
              <FaEyeSlash /> {t('makePrivate', 'Make Private')}
            </button>
            <button onClick={() => handleBulkAction('delete')} className="danger">
              <FaTrash /> {t('delete', 'Delete')}
            </button>
          </div>
        </div>
      )}

      {/* Module List/Grid/Timeline */}
      <div className={`modules-container ${viewMode}`}>
        {viewMode === 'list' && (
          <div className="modules-list">
            <div className="list-header">
              <div className="select-column">
                <input 
                  type="checkbox" 
                  checked={selectedModules.length === filteredAndSortedModules().length && filteredAndSortedModules().length > 0}
                  onChange={handleSelectAll}
                />
              </div>
              <div className="title-column">{t('title', 'Title')}</div>
              <div className="status-column">{t('status', 'Status')}</div>
              <div className="visibility-column">{t('visibility', 'Visibility')}</div>
              <div className="students-column">{t('students', 'Students')}</div>
              <div className="completion-column">{t('completion', 'Completion')}</div>
              <div className="updated-column">{t('lastUpdated', 'Last Updated')}</div>
              <div className="actions-column">{t('actions', 'Actions')}</div>
            </div>
            
            {filteredAndSortedModules().length === 0 ? (
              <div className="empty-state">
                <FaBook className="empty-icon" />
                <h3>{t('noModules', 'No modules found')}</h3>
                <p>{t('noModulesDesc', 'Create your first module to get started')}</p>
                <button onClick={handleCreateModule} className="btn-create">
                  <FaPlus /> {t('createFirstModule', 'Create First Module')}
                </button>
              </div>
            ) : (
              filteredAndSortedModules().map((module) => (
                <div 
                  key={module.id}
                  className={`module-row ${selectedModules.includes(module.id) ? 'selected' : ''}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, module)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, module)}
                >
                  <div className="select-column">
                    <input 
                      type="checkbox" 
                      checked={selectedModules.includes(module.id)}
                      onChange={() => handleSelectModule(module.id)}
                    />
                  </div>
                  
                  <div className="title-column">
                    <div className="module-title">
                      <FaGripVertical className="drag-handle" />
                      <div>
                        <h4>{module.title}</h4>
                        <p>{module.description}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="status-column">
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: getStatusColor(module.status) }}
                    >
                      {t(module.status, module.status)}
                    </span>
                  </div>
                  
                  <div className="visibility-column">
                    <button 
                      onClick={() => handleToggleVisibility(module.id)}
                      className="visibility-toggle"
                    >
                      {module.visibility === 'public' ? <FaEye /> : <FaEyeSlash />}
                      {t(module.visibility, module.visibility)}
                    </button>
                  </div>
                  
                  <div className="students-column">
                    <span className="student-count">
                      <FaUsers /> {module.studentsEnrolled}
                    </span>
                  </div>
                  
                  <div className="completion-column">
                    <div className="completion-bar">
                      <div 
                        className="completion-fill" 
                        style={{ width: `${module.completionRate}%` }}
                      ></div>
                      <span>{module.completionRate}%</span>
                    </div>
                  </div>
                  
                  <div className="updated-column">
                    <span>{formatDate(module.updatedAt)}</span>
                  </div>
                  
                  <div className="actions-column">
                    <div className="action-buttons">
                      <button 
                        onClick={() => handleEditModule(module)}
                        title={t('edit', 'Edit')}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDuplicateModule(module)}
                        title={t('duplicate', 'Duplicate')}
                      >
                        <FaCopy />
                      </button>
                      <button 
                        onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
                        title={t('details', 'Details')}
                      >
                        {expandedModule === module.id ? <FaCompress /> : <FaExpand />}
                      </button>
                      <button 
                        onClick={() => handleDeleteModule(module.id)}
                        className="danger"
                        title={t('delete', 'Delete')}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                  
                  {/* Expanded Details */}
                  {expandedModule === module.id && (
                    <div className="module-details">
                      <div className="details-grid">
                        <div className="detail-section">
                          <h5>{t('learningObjectives', 'Learning Objectives')}</h5>
                          <ul>
                            {module.learningObjectives.map((objective, index) => (
                              <li key={index}>{objective}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="detail-section">
                          <h5>{t('resources', 'Resources')}</h5>
                          <div className="resource-counts">
                            {module.resources.map((resource, index) => (
                              <span key={index} className="resource-count">
                                {resource.count} {t(resource.type, resource.type)}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div className="detail-section">
                          <h5>{t('metadata', 'Metadata')}</h5>
                          <div className="metadata">
                            <p><strong>{t('duration', 'Duration')}:</strong> {formatDuration(module.estimatedDuration)}</p>
                            <p><strong>{t('lessons', 'Lessons')}:</strong> {module.lessonsCount}</p>
                            <p><strong>{t('created', 'Created')}:</strong> {formatDate(module.createdAt)}</p>
                            {module.publishedAt && (
                              <p><strong>{t('published', 'Published')}:</strong> {formatDate(module.publishedAt)}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="detail-section">
                          <h5>{t('tags', 'Tags')}</h5>
                          <div className="tags">
                            {module.tags.map((tag, index) => (
                              <span key={index} className="tag">{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
        
        {viewMode === 'grid' && (
          <div className="modules-grid">
            {filteredAndSortedModules().length === 0 ? (
              <div className="empty-state">
                <FaBook className="empty-icon" />
                <h3>{t('noModules', 'No modules found')}</h3>
                <p>{t('noModulesDesc', 'Create your first module to get started')}</p>
                <button onClick={handleCreateModule} className="btn-create">
                  <FaPlus /> {t('createFirstModule', 'Create First Module')}
                </button>
              </div>
            ) : (
              filteredAndSortedModules().map((module) => (
                <div 
                  key={module.id}
                  className={`module-card ${selectedModules.includes(module.id) ? 'selected' : ''}`}
                >
                  <div className="card-header">
                    <div className="card-select">
                      <input 
                        type="checkbox" 
                        checked={selectedModules.includes(module.id)}
                        onChange={() => handleSelectModule(module.id)}
                      />
                    </div>
                    <div className="card-status">
                      <span 
                        className="status-badge" 
                        style={{ backgroundColor: getStatusColor(module.status) }}
                      >
                        {t(module.status, module.status)}
                      </span>
                      <button 
                        onClick={() => handleToggleVisibility(module.id)}
                        className="visibility-toggle"
                      >
                        {module.visibility === 'public' ? <FaEye /> : <FaEyeSlash />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="card-content">
                    <h3>{module.title}</h3>
                    <p>{module.description}</p>
                    
                    <div className="card-stats">
                      <div className="stat">
                        <FaUsers />
                        <span>{module.studentsEnrolled}</span>
                        <small>{t('students', 'Students')}</small>
                      </div>
                      <div className="stat">
                        <FaBook />
                        <span>{module.lessonsCount}</span>
                        <small>{t('lessons', 'Lessons')}</small>
                      </div>
                      <div className="stat">
                        <FaClock />
                        <span>{formatDuration(module.estimatedDuration)}</span>
                        <small>{t('duration', 'Duration')}</small>
                      </div>
                    </div>
                    
                    <div className="completion-section">
                      <div className="completion-bar">
                        <div 
                          className="completion-fill" 
                          style={{ width: `${module.completionRate}%` }}
                        ></div>
                      </div>
                      <span className="completion-text">{module.completionRate}% {t('complete', 'Complete')}</span>
                    </div>
                    
                    <div className="card-tags">
                      {module.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="tag">{tag}</span>
                      ))}
                      {module.tags.length > 3 && (
                        <span className="tag-more">+{module.tags.length - 3}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="card-footer">
                    <div className="card-meta">
                      <small>{t('updated', 'Updated')} {formatDate(module.updatedAt)}</small>
                    </div>
                    <div className="card-actions">
                      <button 
                        onClick={() => handleEditModule(module)}
                        title={t('edit', 'Edit')}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDuplicateModule(module)}
                        title={t('duplicate', 'Duplicate')}
                      >
                        <FaCopy />
                      </button>
                      <button 
                        onClick={() => handleDeleteModule(module.id)}
                        className="danger"
                        title={t('delete', 'Delete')}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        
        {viewMode === 'timeline' && (
          <div className="modules-timeline">
            {filteredAndSortedModules().length === 0 ? (
              <div className="empty-state">
                <FaBook className="empty-icon" />
                <h3>{t('noModules', 'No modules found')}</h3>
                <p>{t('noModulesDesc', 'Create your first module to get started')}</p>
                <button onClick={handleCreateModule} className="btn-create">
                  <FaPlus /> {t('createFirstModule', 'Create First Module')}
                </button>
              </div>
            ) : (
              filteredAndSortedModules().map((module, index) => (
                <div key={module.id} className="timeline-item">
                  <div className="timeline-marker">
                    <span className="timeline-number">{module.order}</span>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <h3>{module.title}</h3>
                      <div className="timeline-meta">
                        <span 
                          className="status-badge" 
                          style={{ backgroundColor: getStatusColor(module.status) }}
                        >
                          {t(module.status, module.status)}
                        </span>
                        <span className="timeline-date">{formatDate(module.updatedAt)}</span>
                      </div>
                    </div>
                    <p>{module.description}</p>
                    <div className="timeline-stats">
                      <span><FaUsers /> {module.studentsEnrolled} {t('students', 'students')}</span>
                      <span><FaBook /> {module.lessonsCount} {t('lessons', 'lessons')}</span>
                      <span><FaClock /> {formatDuration(module.estimatedDuration)}</span>
                      <span><FaChartLine /> {module.completionRate}% {t('completion', 'completion')}</span>
                    </div>
                    <div className="timeline-actions">
                      <button onClick={() => handleEditModule(module)}>
                        <FaEdit /> {t('edit', 'Edit')}
                      </button>
                      <button onClick={() => handleDuplicateModule(module)}>
                        <FaCopy /> {t('duplicate', 'Duplicate')}
                      </button>
                      <button 
                        onClick={() => handleToggleVisibility(module.id)}
                        className={module.visibility === 'public' ? 'public' : 'private'}
                      >
                        {module.visibility === 'public' ? <FaEye /> : <FaEyeSlash />}
                        {t(module.visibility, module.visibility)}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Module Modal */}
      {(isCreating || editingModule) && (
        <div className="modal-overlay">
          <div className="module-modal">
            <div className="modal-header">
              <h3>{editingModule ? t('editModule', 'Edit Module') : t('createModule', 'Create Module')}</h3>
              <button 
                onClick={() => {
                  setIsCreating(false);
                  setEditingModule(null);
                }}
                className="close-btn"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-content">
              <form className="module-form">
                <div className="form-group">
                  <label>{t('title', 'Title')}</label>
                  <input 
                    type="text" 
                    value={moduleForm.title}
                    onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                    placeholder={t('titlePlaceholder', 'Enter module title...')}
                  />
                </div>
                
                <div className="form-group">
                  <label>{t('description', 'Description')}</label>
                  <textarea 
                    value={moduleForm.description}
                    onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                    placeholder={t('descriptionPlaceholder', 'Enter module description...')}
                    rows={3}
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('status', 'Status')}</label>
                    <select 
                      value={moduleForm.status}
                      onChange={(e) => setModuleForm({...moduleForm, status: e.target.value})}
                    >
                      <option value="draft">{t('draft', 'Draft')}</option>
                      <option value="review">{t('review', 'Under Review')}</option>
                      <option value="published">{t('published', 'Published')}</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>{t('visibility', 'Visibility')}</label>
                    <select 
                      value={moduleForm.visibility}
                      onChange={(e) => setModuleForm({...moduleForm, visibility: e.target.value})}
                    >
                      <option value="private">{t('private', 'Private')}</option>
                      <option value="public">{t('public', 'Public')}</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>{t('estimatedDuration', 'Estimated Duration (minutes)')}</label>
                    <input 
                      type="number" 
                      value={moduleForm.estimatedDuration}
                      onChange={(e) => setModuleForm({...moduleForm, estimatedDuration: parseInt(e.target.value) || 0})}
                      min="1"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>{t('learningObjectives', 'Learning Objectives')}</label>
                  {moduleForm.learningObjectives.map((objective, index) => (
                    <div key={index} className="objective-input">
                      <input 
                        type="text" 
                        value={objective}
                        onChange={(e) => {
                          const newObjectives = [...moduleForm.learningObjectives];
                          newObjectives[index] = e.target.value;
                          setModuleForm({...moduleForm, learningObjectives: newObjectives});
                        }}
                        placeholder={t('objectivePlaceholder', 'Enter learning objective...')}
                      />
                      {moduleForm.learningObjectives.length > 1 && (
                        <button 
                          type="button"
                          onClick={() => {
                            const newObjectives = moduleForm.learningObjectives.filter((_, i) => i !== index);
                            setModuleForm({...moduleForm, learningObjectives: newObjectives});
                          }}
                          className="remove-objective"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  ))}
                  <button 
                    type="button"
                    onClick={() => setModuleForm({...moduleForm, learningObjectives: [...moduleForm.learningObjectives, '']})}
                    className="add-objective"
                  >
                    <FaPlus /> {t('addObjective', 'Add Objective')}
                  </button>
                </div>
                
                <div className="form-group">
                  <label>{t('tags', 'Tags')}</label>
                  <input 
                    type="text" 
                    value={moduleForm.tags.join(', ')}
                    onChange={(e) => setModuleForm({...moduleForm, tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)})}
                    placeholder={t('tagsPlaceholder', 'Enter tags separated by commas...')}
                  />
                </div>
              </form>
            </div>
            
            <div className="modal-footer">
              <button 
                onClick={() => {
                  setIsCreating(false);
                  setEditingModule(null);
                }}
                className="btn-secondary"
              >
                <FaTimes /> {t('cancel', 'Cancel')}
              </button>
              <button onClick={handleSaveModule} className="btn-primary">
                <FaSave /> {editingModule ? t('updateModule', 'Update Module') : t('createModule', 'Create Module')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuleManagerTool;