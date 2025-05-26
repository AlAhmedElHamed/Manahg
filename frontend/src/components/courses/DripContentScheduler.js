import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './DripContentScheduler.css';

const DripContentScheduler = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [expandedModules, setExpandedModules] = useState({});
  const [schedulingType, setSchedulingType] = useState('time-based');
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleSettings, setScheduleSettings] = useState({
    visibility: 'scheduled',
    visibleFrom: new Date(),
    visibleUntil: null,
    prerequisiteModules: [],
    prerequisiteLessons: []
  });

  
const fetchData = useCallback(async () => {
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);
      
      // Fetch modules with lessons
      const modulesResponse = await axios.get(`/api/courses/${courseId}/modules?includeLessons=true`);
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
  }, [courseId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleModuleExpanded = (moduleId) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const openScheduleModal = (type, item) => {
    if (type === 'module') {
      setSelectedModule(item);
      setSelectedLesson(null);
      setScheduleSettings({
        visibility: item.visibility || 'enrolled',
        visibleFrom: item.visibleFrom ? new Date(item.visibleFrom) : new Date(),
        visibleUntil: item.visibleUntil ? new Date(item.visibleUntil) : null,
        prerequisiteModules: item.prerequisiteModules || []
      });
    } else {
      setSelectedModule(null);
      setSelectedLesson(item);
      setScheduleSettings({
        visibility: item.visibility || 'inherit',
        visibleFrom: item.visibleFrom ? new Date(item.visibleFrom) : new Date(),
        visibleUntil: item.visibleUntil ? new Date(item.visibleUntil) : null,
        prerequisiteLessons: item.prerequisiteLessons || []
      });
    }
    setShowScheduleModal(true);
  };

  const closeScheduleModal = () => {
    setShowScheduleModal(false);
    setSelectedModule(null);
    setSelectedLesson(null);
  };

  const handleScheduleSettingsChange = (e) => {
    const { name, value } = e.target;
    setScheduleSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date, field) => {
    setScheduleSettings(prev => ({
      ...prev,
      [field]: date
    }));
  };

  const handlePrerequisiteChange = (e) => {
    const { value, checked } = e.target;
    
    if (selectedModule) {
      // Handle module prerequisites
      if (checked) {
        setScheduleSettings(prev => ({
          ...prev,
          prerequisiteModules: [...prev.prerequisiteModules, value]
        }));
      } else {
        setScheduleSettings(prev => ({
          ...prev,
          prerequisiteModules: prev.prerequisiteModules.filter(id => id !== value)
        }));
      }
    } else if (selectedLesson) {
      // Handle lesson prerequisites
      if (checked) {
        setScheduleSettings(prev => ({
          ...prev,
          prerequisiteLessons: [...prev.prerequisiteLessons, value]
        }));
      } else {
        setScheduleSettings(prev => ({
          ...prev,
          prerequisiteLessons: prev.prerequisiteLessons.filter(id => id !== value)
        }));
      }
    }
  };

  const saveScheduleSettings = async () => {
    try {
      setLoading(true);
      
      if (selectedModule) {
        // Update module schedule settings
        await axios.put(`/api/courses/${courseId}/modules/${selectedModule._id}/schedule`, scheduleSettings);
        
        // Update the module in state
        setModules(prevModules => 
          prevModules.map(module => 
            module._id === selectedModule._id 
              ? { 
                  ...module, 
                  visibility: scheduleSettings.visibility,
                  visibleFrom: scheduleSettings.visibleFrom,
                  visibleUntil: scheduleSettings.visibleUntil,
                  prerequisiteModules: scheduleSettings.prerequisiteModules
                }
              : module
          )
        );
        
        setSuccessMessage('Module schedule settings updated successfully');
      } else if (selectedLesson) {
        // Find the module containing this lesson
        const moduleWithLesson = modules.find(module => 
          module.lessons.some(lesson => lesson._id === selectedLesson._id)
        );
        
        if (moduleWithLesson) {
          // Update lesson schedule settings
          await axios.put(
            `/api/courses/${courseId}/modules/${moduleWithLesson._id}/lessons/${selectedLesson._id}/schedule`, 
            scheduleSettings
          );
          
          // Update the lesson in state
          setModules(prevModules => 
            prevModules.map(module => 
              module._id === moduleWithLesson._id 
                ? { 
                    ...module, 
                    lessons: module.lessons.map(lesson => 
                      lesson._id === selectedLesson._id
                        ? {
                            ...lesson,
                            visibility: scheduleSettings.visibility,
                            visibleFrom: scheduleSettings.visibleFrom,
                            visibleUntil: scheduleSettings.visibleUntil,
                            prerequisiteLessons: scheduleSettings.prerequisiteLessons
                          }
                        : lesson
                    )
                  }
                : module
            )
          );
          
          setSuccessMessage('Lesson schedule settings updated successfully');
        }
      }
      
      closeScheduleModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update schedule settings');
    } finally {
      setLoading(false);
      
      // Clear success message after 3 seconds
      if (successMessage) {
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      }
    }
  };

  const getVisibilityLabel = (visibility) => {
    switch (visibility) {
      case 'public': return 'Public';
      case 'enrolled': return 'Enrolled Students Only';
      case 'scheduled': return 'Scheduled Release';
      case 'restricted': return 'Restricted Access';
      case 'inherit': return 'Inherit from Module';
      default: return 'Unknown';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScheduleStatusText = (item) => {
    if (item.visibility === 'public') {
      return 'Available to everyone';
    } else if (item.visibility === 'enrolled') {
      return 'Available to enrolled students';
    } else if (item.visibility === 'scheduled') {
      if (item.visibleFrom && !item.visibleUntil) {
        return `Available from ${formatDate(item.visibleFrom)}`;
      } else if (!item.visibleFrom && item.visibleUntil) {
        return `Available until ${formatDate(item.visibleUntil)}`;
      } else if (item.visibleFrom && item.visibleUntil) {
        return `Available from ${formatDate(item.visibleFrom)} until ${formatDate(item.visibleUntil)}`;
      }
      return 'Scheduled (no dates set)';
    } else if (item.visibility === 'restricted') {
      return 'Restricted access';
    } else if (item.visibility === 'inherit') {
      return 'Inherits visibility from module';
    }
    return 'Unknown status';
  };

  const getPrerequisiteText = (item) => {
    if (item.prerequisiteModules && item.prerequisiteModules.length > 0) {
      return `${item.prerequisiteModules.length} prerequisite module(s)`;
    } else if (item.prerequisiteLessons && item.prerequisiteLessons.length > 0) {
      return `${item.prerequisiteLessons.length} prerequisite lesson(s)`;
    }
    return 'No prerequisites';
  };

  if (loading && !modules.length) {
    return (
      <div className="drip-content-scheduler loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="drip-content-scheduler">
      <div className="scheduler-header">
        <h1>Drip Content Scheduler</h1>
        <p>Configure when your content becomes available to students</p>
        
        <div className="scheduler-tabs">
          <button 
            className={`tab-btn ${schedulingType === 'time-based' ? 'active' : ''}`}
            onClick={() => setSchedulingType('time-based')}
          >
            <i className="fas fa-clock"></i> Time-Based Release
          </button>
          <button 
            className={`tab-btn ${schedulingType === 'completion-based' ? 'active' : ''}`}
            onClick={() => setSchedulingType('completion-based')}
          >
            <i className="fas fa-tasks"></i> Completion-Based Unlocking
          </button>
        </div>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="scheduler-content">
        {schedulingType === 'time-based' && (
          <div className="time-based-scheduler">
            <div className="scheduler-info">
              <h3>Time-Based Content Release</h3>
              <p>Set specific dates when modules and lessons become available to students</p>
            </div>
            
            <div className="course-content-tree">
              {modules.map(module => (
                <div key={module._id} className="module-item">
                  <div className="module-header">
                    <div className="module-info">
                      <button 
                        className="expand-btn"
                        onClick={() => toggleModuleExpanded(module._id)}
                      >
                        <i className={`fas fa-chevron-${expandedModules[module._id] ? 'down' : 'right'}`}></i>
                      </button>
                      <h4>{module.title}</h4>
                      <span className="status-badge">
                        <i className="fas fa-clock"></i> {getScheduleStatusText(module)}
                      </span>
                      {module.prerequisiteModules && module.prerequisiteModules.length > 0 && (
                        <span className="prerequisite-badge">
                          <i className="fas fa-link"></i> {getPrerequisiteText(module)}
                        </span>
                      )}
                    </div>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => openScheduleModal('module', module)}
                    >
                      <i className="fas fa-calendar-alt"></i> Schedule
                    </button>
                  </div>
                  
                  {expandedModules[module._id] && module.lessons && (
                    <div className="lesson-list">
                      {module.lessons.map(lesson => (
                        <div key={lesson._id} className="lesson-item">
                          <div className="lesson-info">
                            <h5>{lesson.title}</h5>
                            <span className="status-badge">
                              <i className="fas fa-clock"></i> {getScheduleStatusText(lesson)}
                            </span>
                            {lesson.prerequisiteLessons && lesson.prerequisiteLessons.length > 0 && (
                              <span className="prerequisite-badge">
                                <i className="fas fa-link"></i> {getPrerequisiteText(lesson)}
                              </span>
                            )}
                          </div>
                          <button 
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => openScheduleModal('lesson', lesson)}
                          >
                            <i className="fas fa-calendar-alt"></i> Schedule
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {schedulingType === 'completion-based' && (
          <div className="completion-based-scheduler">
            <div className="scheduler-info">
              <h3>Completion-Based Content Unlocking</h3>
              <p>Set prerequisites that students must complete before accessing content</p>
            </div>
            
            <div className="course-content-tree">
              {modules.map(module => (
                <div key={module._id} className="module-item">
                  <div className="module-header">
                    <div className="module-info">
                      <button 
                        className="expand-btn"
                        onClick={() => toggleModuleExpanded(module._id)}
                      >
                        <i className={`fas fa-chevron-${expandedModules[module._id] ? 'down' : 'right'}`}></i>
                      </button>
                      <h4>{module.title}</h4>
                      {module.prerequisiteModules && module.prerequisiteModules.length > 0 && (
                        <span className="prerequisite-badge">
                          <i className="fas fa-link"></i> {getPrerequisiteText(module)}
                        </span>
                      )}
                    </div>
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => openScheduleModal('module', module)}
                    >
                      <i className="fas fa-link"></i> Set Prerequisites
                    </button>
                  </div>
                  
                  {expandedModules[module._id] && module.lessons && (
                    <div className="lesson-list">
                      {module.lessons.map(lesson => (
                        <div key={lesson._id} className="lesson-item">
                          <div className="lesson-info">
                            <h5>{lesson.title}</h5>
                            {lesson.prerequisiteLessons && lesson.prerequisiteLessons.length > 0 && (
                              <span className="prerequisite-badge">
                                <i className="fas fa-link"></i> {getPrerequisiteText(lesson)}
                              </span>
                            )}
                          </div>
                          <button 
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => openScheduleModal('lesson', lesson)}
                          >
                            <i className="fas fa-link"></i> Set Prerequisites
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h4>
                {schedulingType === 'time-based' 
                  ? `Schedule ${selectedModule ? 'Module' : 'Lesson'}`
                  : `Set Prerequisites for ${selectedModule ? 'Module' : 'Lesson'}`
                }
              </h4>
              <button 
                className="close-btn"
                onClick={closeScheduleModal}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="modal-body">
              {schedulingType === 'time-based' && (
                <>
                  <div className="form-group">
                    <label htmlFor="visibility">Visibility</label>
                    <select
                      id="visibility"
                      name="visibility"
                      className="form-control"
                      value={scheduleSettings.visibility}
                      onChange={handleScheduleSettingsChange}
                    >
                      {selectedModule ? (
                        <>
                          <option value="public">Public (Available to everyone)</option>
                          <option value="enrolled">Enrolled Students Only</option>
                          <option value="scheduled">Scheduled Release</option>
                          <option value="restricted">Restricted Access</option>
                        </>
                      ) : (
                        <>
                          <option value="inherit">Inherit from Module</option>
                          <option value="public">Public (Available to everyone)</option>
                          <option value="enrolled">Enrolled Students Only</option>
                          <option value="scheduled">Scheduled Release</option>
                          <option value="restricted">Restricted Access</option>
                        </>
                      )}
                    </select>
                  </div>
                  
                  {scheduleSettings.visibility === 'scheduled' && (
                    <>
                      <div className="form-group">
                        <label>Available From</label>
                        <DatePicker
                          selected={scheduleSettings.visibleFrom}
                          onChange={(date) => handleDateChange(date, 'visibleFrom')}
                          showTimeSelect
                          dateFormat="MMMM d, yyyy h:mm aa"
                          className="form-control"
                          placeholderText="Select start date and time"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Available Until</label>
                        <DatePicker
                          selected={scheduleSettings.visibleUntil}
                          onChange={(date) => handleDateChange(date, 'visibleUntil')}
                          showTimeSelect
                          dateFormat="MMMM d, yyyy h:mm aa"
                          className="form-control"
                          placeholderText="Select end date and time (optional)"
                          isClearable
                        />
                      </div>
                    </>
                  )}
                </>
              )}
              
              {/* Prerequisites section (shown in both time-based and completion-based modes) */}
              <div className="form-group">
                <label>
                  {selectedModule 
                    ? 'Prerequisite Modules (must be completed before accessing this module)'
                    : 'Prerequisite Lessons (must be completed before accessing this lesson)'
                  }
                </label>
                
                <div className="prerequisites-list">
                  {selectedModule ? (
                    // Show other modules as potential prerequisites
                    modules
                      .filter(m => m._id !== selectedModule._id)
                      .map(module => (
                        <div key={module._id} className="prerequisite-item">
                          <input
                            type="checkbox"
                            id={`prereq-${module._id}`}
                            value={module._id}
                            checked={scheduleSettings.prerequisiteModules.includes(module._id)}
                            onChange={handlePrerequisiteChange}
                          />
                          <label htmlFor={`prereq-${module._id}`}>{module.title}</label>
                        </div>
                      ))
                  ) : (
                    // Show lessons from the same module as potential prerequisites
                    modules.flatMap(module => 
                      module.lessons
                        .filter(l => l._id !== selectedLesson._id)
                        .map(lesson => (
                          <div key={lesson._id} className="prerequisite-item">
                            <input
                              type="checkbox"
                              id={`prereq-${lesson._id}`}
                              value={lesson._id}
                              checked={scheduleSettings.prerequisiteLessons.includes(lesson._id)}
                              onChange={handlePrerequisiteChange}
                            />
                            <label htmlFor={`prereq-${lesson._id}`}>
                              {module.title} - {lesson.title}
                            </label>
                          </div>
                        ))
                    )
                  )}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeScheduleModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={saveScheduleSettings}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DripContentScheduler;
