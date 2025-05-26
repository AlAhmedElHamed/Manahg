import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import './ModuleManager.css';

const ModuleManager = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDescription, setNewModuleDescription] = useState('');
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showVisibilityModal, setShowVisibilityModal] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [availableModules, setAvailableModules] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});
  const [migratingLessons, setMigratingLessons] = useState(false);

  

const StatusBadge = useCallback((status) => {
    let badgeClass = '';
    
    switch (status) {
      case 'draft':
        badgeClass = 'badge-secondary';
        break;
      case 'ready':
        badgeClass = 'badge-info';
        break;
      case 'published':
        badgeClass = 'badge-success';
        break;
      case 'archived':
        badgeClass = 'badge-dark';
        break;
      default:
        badgeClass = 'badge-light';
    }
    
    return (
      <span className={`badge ${badgeClass} ml-2`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  }, []);
  
  const fetchData = useCallback(async () => {
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);
      
      // Fetch modules
      const modulesResponse = await axios.get(`/api/courses/${courseId}/modules`);
      setModules(modulesResponse.data);
      
      // Initialize expanded state
      const expanded = {};
      modulesResponse.data.forEach(module => {
        expanded[module._id] = false;
      });
      setExpandedModules(expanded);
    } catch (err) {
      setError('Failed to load course data');
    } finally {
      setLoading(false);
    }
  }, [courseId]);// Fetch course and modules data
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Status badge component
  

  // Update module status
  const updateModuleStatus = async (moduleId, newStatus) => {
    try {
      setLoading(true);
      
      const response = await axios.put(`/api/courses/${courseId}/modules/${moduleId}/status`, {
        status: newStatus
      });
      
      // Update the module in state
      setModules(prevModules => 
        prevModules.map(module => 
          module._id === moduleId 
            ? { ...module, status: newStatus, isPublished: newStatus === 'published' }
            : module
        )
      );
      
      setSuccessMessage(`Module status updated to ${newStatus}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update module status');
    } finally {
      setLoading(false);
    }
  };

  // Handle module status change
  const handleStatusChange = (moduleId, newStatus) => {
    updateModuleStatus(moduleId, newStatus);
  };

  // Open status modal
  const openStatusModal = (module) => {
    setSelectedModule(module);
    setShowStatusModal(true);
  };

  // Close status modal
  const closeStatusModal = () => {
    setSelectedModule(null);
    setShowStatusModal(false);
  };

  // Open visibility modal
  const openVisibilityModal = (module) => {
    setSelectedModule(module);
    
    // Get all modules except the current one for prerequisites selection
    const otherModules = modules.filter(m => m._id !== module._id);
    setAvailableModules(otherModules);
    
    setShowVisibilityModal(true);
  };

  // Close visibility modal
  const closeVisibilityModal = () => {
    setSelectedModule(null);
    setShowVisibilityModal(false);
  };

  // Update module visibility
  const updateModuleVisibility = async (moduleId, visibilityData) => {
    try {
      setLoading(true);
      
      const response = await axios.put(`/api/courses/${courseId}/modules/${moduleId}/visibility`, visibilityData);
      
      // Update the module in state
      setModules(prevModules => 
        prevModules.map(module => 
          module._id === moduleId 
            ? { 
                ...module, 
                ...visibilityData
              }
            : module
        )
      );
      
      setSuccessMessage(`Module visibility updated successfully`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update module visibility');
    } finally {
      setLoading(false);
    }
  };

  // Format date for input fields
  const formatDateForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  // Filter modules by status
  const filteredModules = statusFilter === 'all' 
    ? modules 
    : modules.filter(module => module.status === statusFilter);

  // Handle adding a new module
  const handleAddModule = async (e) => {
    e.preventDefault();
    
    if (!newModuleTitle.trim()) {
      setError('Module title is required');
      return;
    }
    
    try {
      const response = await axios.post(`/api/courses/${courseId}/modules`, {
        title: newModuleTitle,
        description: newModuleDescription
      });
      
      setModules([...modules, response.data]);
      setExpandedModules({
        ...expandedModules,
        [response.data._id]: true
      });
      
      setNewModuleTitle('');
      setNewModuleDescription('');
      setSuccessMessage('Module added successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add module');
    }
  };

  // Handle deleting a module
  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm('Are you sure you want to delete this module? This will delete all lessons within it and cannot be undone.')) {
      return;
    }
    
    try {
      await axios.delete(`/api/courses/${courseId}/modules/${moduleId}`);
      
      setModules(modules.filter(module => module._id !== moduleId));
      setSuccessMessage('Module deleted successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete module');
    }
  };

  // Handle editing a module
  const startEditingModule = (module) => {
    setEditingModuleId(module._id);
    setEditTitle(module.title);
    setEditDescription(module.description || '');
  };

  const cancelEditingModule = () => {
    setEditingModuleId(null);
    setEditTitle('');
    setEditDescription('');
  };

  const saveModuleEdit = async (moduleId) => {
    if (!editTitle.trim()) {
      setError('Module title is required');
      return;
    }
    
    try {
      const response = await axios.put(`/api/courses/${courseId}/modules/${moduleId}`, {
        title: editTitle,
        description: editDescription
      });
      
      setModules(modules.map(module => 
        module._id === moduleId ? { ...module, title: editTitle, description: editDescription } : module
      ));
      
      setEditingModuleId(null);
      setSuccessMessage('Module updated successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update module');
    }
  };

  // Handle toggling module expansion
  const toggleModuleExpansion = (moduleId) => {
    setExpandedModules({
      ...expandedModules,
      [moduleId]: !expandedModules[moduleId]
    });
  };

  // Handle drag and drop reordering
  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    
    const { source, destination, type } = result;
    
    // If dropped in the same position
    if (source.index === destination.index) return;
    
    if (type === 'module') {
      // Reorder modules
      const reorderedModules = Array.from(modules);
      const [removed] = reorderedModules.splice(source.index, 1);
      reorderedModules.splice(destination.index, 0, removed);
      
      // Update order property
      const updatedModules = reorderedModules.map((module, index) => ({
        ...module,
        order: index
      }));
      
      // Optimistically update UI
      setModules(updatedModules);
      
      // Show success message
      setSuccessMessage('Module order updated');
      
      // Send updated order to server
      try {
        await axios.put(`/api/courses/${courseId}/modules/reorder`, {
          moduleOrders: updatedModules.map(module => ({
            id: module._id,
            order: module.order
          }))
        });
      } catch (err) {
        setError('Failed to save module order');
        // Revert to original order on error
        fetchModules();
      }
    } else if (type === 'lesson') {
      // Extract moduleId from droppableId
      const sourceModuleId = source.droppableId.split('-')[1];
      const destModuleId = destination.droppableId.split('-')[1];
      
      // Get the source and destination modules
      const sourceModule = modules.find(m => m._id === sourceModuleId);
      const destModule = modules.find(m => m._id === destModuleId);
      
      if (sourceModuleId === destModuleId) {
        // Reordering within the same module
        const reorderedLessons = Array.from(sourceModule.lessons);
        const [removed] = reorderedLessons.splice(source.index, 1);
        reorderedLessons.splice(destination.index, 0, removed);
        
        // Update order property
        const updatedLessons = reorderedLessons.map((lesson, index) => ({
          ...lesson,
          order: index
        }));
        
        // Update modules state
        const updatedModules = modules.map(module => 
          module._id === sourceModuleId 
            ? { ...module, lessons: updatedLessons } 
            : module
        );
        
        // Optimistically update UI
        setModules(updatedModules);
        
        // Show success message
        setSuccessMessage('Lesson order updated');
        
        // Send updated order to server
        try {
          await axios.put(`/api/courses/${courseId}/modules/${sourceModuleId}/lessons/reorder`, {
            lessonOrders: updatedLessons.map(lesson => ({
              id: lesson._id,
              order: lesson.order
            }))
          });
        } catch (err) {
          setError('Failed to save lesson order');
          // Revert to original order on error
          fetchModules();
        }
      } else {
        // Moving between modules
        // First, remove the lesson from the source module
        const sourceLessons = Array.from(sourceModule.lessons);
        const [movedLesson] = sourceLessons.splice(source.index, 1);
        
        // Then, add it to the destination module
        const destLessons = Array.from(destModule.lessons);
        destLessons.splice(destination.index, 0, movedLesson);
        
        // Update order properties for both modules
        const updatedSourceLessons = sourceLessons.map((lesson, index) => ({
          ...lesson,
          order: index
        }));
        
        const updatedDestLessons = destLessons.map((lesson, index) => ({
          ...lesson,
          order: index
        }));
        
        // Update modules state
        const updatedModules = modules.map(module => {
          if (module._id === sourceModuleId) {
            return { ...module, lessons: updatedSourceLessons };
          }
          if (module._id === destModuleId) {
            return { ...module, lessons: updatedDestLessons };
          }
          return module;
        });
        
        // Optimistically update UI
        setModules(updatedModules);
        
        // Show success message
        setSuccessMessage('Lesson moved to different module');
        
        // Send updated order to server (this would require a different API endpoint)
        try {
          await axios.post(`/api/courses/${courseId}/modules/${sourceModuleId}/lessons/${movedLesson._id}/move`, {
            targetModuleId: destModuleId,
            newOrder: destination.index
          });
        } catch (err) {
          setError('Failed to move lesson between modules');
          // Revert to original order on error
          fetchModules();
        }
      }
    }
  };

  // Fetch modules (used after reordering errors)
  const fetchModules = async () => {
    try {
      const response = await axios.get(`/api/courses/${courseId}/modules`);
      setModules(response.data);
    } catch (err) {
      setError('Failed to refresh modules');
    }
  };

  // Handle migrating legacy lessons to module structure
  const handleMigrateLessons = async () => {
    if (!window.confirm('This will move all existing lessons into a new module. Continue?')) {
      return;
    }
    
    try {
      setMigratingLessons(true);
      
      const response = await axios.post(`/api/courses/${courseId}/migrate-lessons`);
      
      // Refresh modules after migration
      await fetchModules();
      
      setSuccessMessage('Lessons successfully migrated to module structure');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to migrate lessons');
    } finally {
      setMigratingLessons(false);
    }
  };

  // Clear messages
  const clearMessages = () => {
    setSuccessMessage('');
    setError('');
  };

  if (loading) {
    return (
      <div className="module-manager">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="module-manager">
      <div className="module-manager-header">
        <h1>Manage Course Content</h1>
        <p>{course?.title}</p>
      </div>

      {(error || successMessage) && (
        <div className="alert-container">
          {error && (
            <div className="alert alert-danger">
              <span>{error}</span>
              <button className="close-btn" onClick={clearMessages}>×</button>
            </div>
          )}
          
          {successMessage && (
            <div className="alert alert-success">
              <span>{successMessage}</span>
              <button className="close-btn" onClick={clearMessages}>×</button>
            </div>
          )}
        </div>
      )}

      <div className="module-manager-content">
        <div className="module-actions">
          <form className="add-module-form" onSubmit={handleAddModule}>
            <h3>Add New Module</h3>
            <div className="form-group">
              <label htmlFor="moduleTitle">Module Title*</label>
              <input
                type="text"
                id="moduleTitle"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="Enter module title"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="moduleDescription">Description (Optional)</label>
              <textarea
                id="moduleDescription"
                value={newModuleDescription}
                onChange={(e) => setNewModuleDescription(e.target.value)}
                placeholder="Enter module description"
                rows="3"
              ></textarea>
            </div>
            
            <button type="submit" className="btn btn-primary">
              Add Module
            </button>
          </form>
          
          {course?.lessons && course.lessons.length > 0 && (
            <div className="migrate-lessons">
              <h3>Legacy Lessons</h3>
              <p>You have {course.lessons.length} lesson(s) in the old format.</p>
              <button 
                className="btn btn-secondary"
                onClick={handleMigrateLessons}
                disabled={migratingLessons}
              >
                {migratingLessons ? 'Migrating...' : 'Migrate to Modules'}
              </button>
            </div>
          )}
        </div>

        <div className="modules-list">
          <h2>Course Modules</h2>
          
          {modules.length === 0 ? (
            <div className="empty-state">
              <p>No modules yet. Add your first module to get started.</p>
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="modules" type="module">
                {(provided, snapshot) => (
                  <div
                    className={`modules-container ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                  >
                    {filteredModules.map((module, index) => (
                      <Draggable
                        key={module._id}
                        draggableId={module._id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            className={`module-item ${snapshot.isDragging ? 'dragging' : ''}`}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                          >
                            <div className="module-header">
                              {editingModuleId === module._id ? (
                                <div className="module-edit-form">
                                  <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    placeholder="Module title"
                                    className="edit-title-input"
                                  />
                                  <textarea
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    placeholder="Module description (optional)"
                                    className="edit-description-input"
                                    rows="2"
                                  ></textarea>
                                  <div className="edit-actions">
                                    <button 
                                      className="btn btn-sm btn-primary"
                                      onClick={() => saveModuleEdit(module._id)}
                                    >
                                      Save
                                    </button>
                                    <button 
                                      className="btn btn-sm btn-secondary"
                                      onClick={cancelEditingModule}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div 
                                    className="module-title"
                                    onClick={() => toggleModuleExpansion(module._id)}
                                  >
                                    <h3>{module.title} <StatusBadge status={module.status || 'draft'} /></h3>
                                    <span className="lesson-count">
                                      {module.lessons?.length || 0} lesson{module.lessons?.length !== 1 ? 's' : ''}
                                    </span>
                                  </div>
                                  
                                  <div className="module-actions">
                                    <div className="dropdown">
                                      <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" id={`statusDropdown-${module._id}`} data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                                        Status
                                      </button>
                                      <div className="dropdown-menu" aria-labelledby={`statusDropdown-${module._id}`}>
                                        <button 
                                          className="dropdown-item" 
                                          onClick={() => handleStatusChange(module._id, 'draft')}
                                        >
                                          Draft
                                        </button>
                                        <button 
                                          className="dropdown-item" 
                                          onClick={() => handleStatusChange(module._id, 'ready')}
                                        >
                                          Ready
                                        </button>
                                        <button 
                                          className="dropdown-item" 
                                          onClick={() => handleStatusChange(module._id, 'published')}
                                        >
                                          Published
                                        </button>
                                        <button 
                                          className="dropdown-item" 
                                          onClick={() => handleStatusChange(module._id, 'archived')}
                                        >
                                          Archived
                                        </button>
                                      </div>
                                    </div>
                                    <button 
                                      className="btn btn-sm btn-outline-primary ml-2"
                                      onClick={() => openStatusModal(module)}
                                    >
                                      Advanced
                                    </button>
                                    <button 
                                      className="btn btn-sm btn-outline-primary ml-2"
                                      onClick={() => openVisibilityModal(module)}
                                    >
                                      Visibility
                                    </button>
                                    <button 
                                      className="btn btn-sm btn-outline-primary ml-2"
                                      onClick={() => startEditingModule(module)}
                                    >
                                      Edit
                                    </button>
                                    <button 
                                      className="btn btn-sm btn-outline-danger ml-2"
                                      onClick={() => handleDeleteModule(module._id)}
                                    >
                                      Delete
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-primary ml-2"
                                      onClick={() => navigate(`/courses/${courseId}/modules/${module._id}/lessons`)}
                                    >
                                      Manage Lessons
                                    </button>
                                    <button 
                                      className={`expand-btn ${expandedModules[module._id] ? 'expanded' : ''}`}
                                      onClick={() => toggleModuleExpansion(module._id)}
                                    >
                                      {expandedModules[module._id] ? '▼' : '▶'}
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                            
                            {expandedModules[module._id] && (
                              <div className="module-details">
                                {module.description && (
                                  <div className="module-description">
                                    <p>{module.description}</p>
                                  </div>
                                )}
                                
                                {module.lessons && module.lessons.length > 0 ? (
                                  <Droppable droppableId={`lessons-${module._id}`} type="lesson">
                                    {(provided, snapshot) => (
                                      <div
                                        className={`lessons-preview ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                      >
                                        <h4>Lessons</h4>
                                        {module.lessons
                                          .sort((a, b) => a.order - b.order)
                                          .map((lesson, lessonIndex) => (
                                            <Draggable
                                              key={lesson._id}
                                              draggableId={lesson._id}
                                              index={lessonIndex}
                                            >
                                              {(provided, snapshot) => (
                                                <div
                                                  className={`lesson-preview-item ${snapshot.isDragging ? 'dragging' : ''}`}
                                                  ref={provided.innerRef}
                                                  {...provided.draggableProps}
                                                  {...provided.dragHandleProps}
                                                >
                                                  <div className="lesson-number">{lessonIndex + 1}</div>
                                                  <div className="lesson-preview-title">{lesson.title}</div>
                                                </div>
                                              )}
                                            </Draggable>
                                          ))}
                                        {provided.placeholder}
                                      </div>
                                    )}
                                  </Droppable>
                                ) : (
                                  <div className="no-lessons">
                                    <p>No lessons in this module yet.</p>
                                    <button 
                                      className="btn btn-sm btn-outline-primary"
                                      onClick={() => navigate(`/courses/${courseId}/modules/${module._id}/lessons`)}
                                    >
                                      Add Lessons
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>
        
        <div className="module-controls mb-4">
          <div className="row">
            <div className="col-md-8">
              <div className="form-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="New module title"
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <textarea
                  className="form-control"
                  placeholder="Module description (optional)"
                  value={newModuleDescription}
                  onChange={(e) => setNewModuleDescription(e.target.value)}
                ></textarea>
              </div>
              <button 
                className="btn btn-primary"
                onClick={handleAddModule}
                disabled={!newModuleTitle.trim()}
              >
                Add Module
              </button>
            </div>
            <div className="col-md-4">
              <div className="form-group">
                <label>Filter by Status:</label>
                <select 
                  className="form-control"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="draft">Draft</option>
                  <option value="ready">Ready</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="status-summary">
                <p>Total: {modules.length} modules</p>
                <p>Published: {modules.filter(m => m.status === 'published').length}</p>
                <p>Draft: {modules.filter(m => m.status === 'draft').length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Status Modal */}
      {showStatusModal && selectedModule && (
        <div className="modal show-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Module Status Settings</h4>
              <button className="close-btn" onClick={closeStatusModal}>&times;</button>
            </div>
            <div className="modal-body">
              <h5>{selectedModule.title}</h5>
              
              <div className="form-group">
                <label>Status:</label>
                <select 
                  className="form-control"
                  value={selectedModule.status || 'draft'}
                  onChange={(e) => {
                    setSelectedModule({...selectedModule, status: e.target.value});
                  }}
                >
                  <option value="draft">Draft</option>
                  <option value="ready">Ready</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              
              <div className="form-group">
                <div className="custom-control custom-checkbox">
                  <input 
                    type="checkbox" 
                    className="custom-control-input" 
                    id="completionRequired"
                    checked={selectedModule.completionRequired !== false}
                    onChange={(e) => {
                      setSelectedModule({...selectedModule, completionRequired: e.target.checked});
                    }}
                  />
                  <label className="custom-control-label" htmlFor="completionRequired">
                    Require completion of all lessons in this module
                  </label>
                </div>
              </div>
              
              <div className="status-info">
                <p>
                  <strong>Last Updated:</strong> {selectedModule.lastUpdatedAt ? new Date(selectedModule.lastUpdatedAt).toLocaleString() : 'Never'}
                </p>
                {selectedModule.publishedAt && (
                  <p>
                    <strong>Published At:</strong> {new Date(selectedModule.publishedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeStatusModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  updateModuleStatus(selectedModule._id, selectedModule.status);
                  closeStatusModal();
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Visibility Modal */}
      {showVisibilityModal && selectedModule && (
        <div className="modal show-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Module Visibility Settings</h4>
              <button className="close-btn" onClick={closeVisibilityModal}>&times;</button>
            </div>
            <div className="modal-body">
              <h5>{selectedModule.title}</h5>
              
              <div className="form-group">
                <label>Visibility:</label>
                <select 
                  className="form-control"
                  value={selectedModule.visibility || 'enrolled'}
                  onChange={(e) => {
                    setSelectedModule({...selectedModule, visibility: e.target.value});
                  }}
                >
                  <option value="public">Public (Visible to everyone)</option>
                  <option value="enrolled">Enrolled Students Only</option>
                  <option value="scheduled">Scheduled (Based on dates)</option>
                  <option value="restricted">Restricted (Requires prerequisites)</option>
                </select>
              </div>
              
              {selectedModule.visibility === 'scheduled' && (
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Visible From:</label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={formatDateForInput(selectedModule.visibleFrom)}
                        onChange={(e) => {
                          setSelectedModule({...selectedModule, visibleFrom: e.target.value});
                        }}
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Visible Until:</label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={formatDateForInput(selectedModule.visibleUntil)}
                        onChange={(e) => {
                          setSelectedModule({...selectedModule, visibleUntil: e.target.value});
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
              
              {selectedModule.visibility === 'restricted' && (
                <div className="form-group">
                  <label>Prerequisite Modules:</label>
                  <div className="prerequisite-list">
                    {availableModules.length === 0 ? (
                      <p className="text-muted">No other modules available to set as prerequisites.</p>
                    ) : (
                      availableModules.map(module => (
                        <div className="custom-control custom-checkbox" key={module._id}>
                          <input 
                            type="checkbox" 
                            className="custom-control-input" 
                            id={`prereq-${module._id}`}
                            checked={selectedModule.prerequisiteModules?.includes(module._id)}
                            onChange={(e) => {
                              let prereqs = selectedModule.prerequisiteModules || [];
                              
                              if (e.target.checked) {
                                prereqs = [...prereqs, module._id];
                              } else {
                                prereqs = prereqs.filter(id => id !== module._id);
                              }
                              
                              setSelectedModule({...selectedModule, prerequisiteModules: prereqs});
                            }}
                          />
                          <label className="custom-control-label" htmlFor={`prereq-${module._id}`}>
                            {module.title}
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
              
              <div className="visibility-info">
                <h6>Visibility Explanation:</h6>
                <ul>
                  <li><strong>Public:</strong> Visible to everyone, even non-enrolled users</li>
                  <li><strong>Enrolled:</strong> Only visible to students enrolled in this course</li>
                  <li><strong>Scheduled:</strong> Visible to enrolled students only during the specified date range</li>
                  <li><strong>Restricted:</strong> Only visible after completing prerequisite modules</li>
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeVisibilityModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  updateModuleVisibility(selectedModule._id, {
                    visibility: selectedModule.visibility,
                    visibleFrom: selectedModule.visibleFrom,
                    visibleUntil: selectedModule.visibleUntil,
                    prerequisiteModules: selectedModule.prerequisiteModules
                  });
                  closeVisibilityModal();
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="module-manager-footer">
        <button 
          className="btn btn-outline"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
      </div>
    </div>
  );
};

export default ModuleManager;
