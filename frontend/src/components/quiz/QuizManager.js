import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './QuizManager.css';

const QuizManager = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    moduleId: '',
    lessonId: ''
  });
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [filterModule, setFilterModule] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');

  
const fetchData = useCallback(async () => {
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);
      
      // Fetch modules with lessons
      const modulesResponse = await axios.get(`/api/courses/${courseId}/modules?includeLessons=true`);
      setModules(modulesResponse.data);
      
      // Fetch quizzes
      const quizzesResponse = await axios.get(`/api/courses/${courseId}/quizzes`);
      setQuizzes(quizzesResponse.data);
    } catch (err) {
      setError('Failed to load course data');
    }
  }, [courseId]);// Fetch course, modules, and quizzes data
  useEffect(() => {
    
    
    fetchData();
  }, [courseId, fetchData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewQuiz(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (name === 'moduleId' && value) {
      setSelectedModule(modules.find(m => m._id === value));
      setNewQuiz(prev => ({
        ...prev,
        lessonId: ''
      }));
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/courses/${courseId}/quizzes`, {
        ...newQuiz,
        courseId
      });
      
      // Add new quiz to state
      setQuizzes(prev => [...prev, response.data.quiz]);
      
      setSuccessMessage('Quiz created successfully');
      setShowCreateModal(false);
      setNewQuiz({
        title: '',
        description: '',
        moduleId: '',
        lessonId: ''
      });
      
      // Navigate to quiz editor
      navigate(`/courses/${courseId}/quizzes/${response.data.quiz._id}/edit`);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      return;
    }
    
    try {
      setLoading(true);
      
      await axios.delete(`/api/quizzes/${quizId}`);
      
      // Remove quiz from state
      setQuizzes(prev => prev.filter(quiz => quiz._id !== quizId));
      
      setSuccessMessage('Quiz deleted successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete quiz');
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

  const handleUpdateQuizStatus = async (quizId, newStatus) => {
    try {
      setLoading(true);
      
      const response = await axios.put(`/api/quizzes/${quizId}/status`, {
        status: newStatus
      });
      
      // Update quiz in state
      setQuizzes(prev => 
        prev.map(quiz => 
          quiz._id === quizId 
            ? response.data.quiz 
            : quiz
        )
      );
      
      setSuccessMessage(`Quiz ${newStatus === 'published' ? 'published' : 'status updated'} successfully`);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update quiz status');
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

  // Filter and sort quizzes
  const filteredQuizzes = quizzes.filter(quiz => {
    // Filter by module
    if (filterModule !== 'all' && quiz.moduleId !== filterModule) {
      return false;
    }
    
    // Filter by search term
    if (searchTerm && !quiz.title.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  // Sort quizzes
  const sortedQuizzes = [...filteredQuizzes].sort((a, b) => {
    let valueA, valueB;
    
    if (sortBy === 'title') {
      valueA = a.title.toLowerCase();
      valueB = b.title.toLowerCase();
    } else if (sortBy === 'status') {
      valueA = a.status;
      valueB = b.status;
    } else if (sortBy === 'createdAt') {
      valueA = new Date(a.createdAt);
      valueB = new Date(b.createdAt);
    }
    
    if (sortOrder === 'asc') {
      return valueA > valueB ? 1 : -1;
    } else {
      return valueA < valueB ? 1 : -1;
    }
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'draft':
        return 'badge-secondary';
      case 'ready':
        return 'badge-info';
      case 'published':
        return 'badge-success';
      case 'archived':
        return 'badge-dark';
      default:
        return 'badge-light';
    }
  };

  const getModuleName = (moduleId) => {
    const module = modules.find(m => m._id === moduleId);
    return module ? module.title : 'Not assigned to a module';
  };

  const getLessonName = (moduleId, lessonId) => {
    const module = modules.find(m => m._id === moduleId);
    if (!module) return 'Not assigned to a lesson';
    
    const lesson = module.lessons.find(l => l._id === lessonId);
    return lesson ? lesson.title : 'Not assigned to a lesson';
  };

  if (loading && !quizzes.length) {
    return (
      <div className="quiz-manager loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-manager">
      <div className="quiz-manager-header">
        <div className="header-content">
          <h1>Quiz Manager</h1>
          <p>Create and manage quizzes for your course</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <i className="fas fa-plus"></i> Create New Quiz
        </button>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="quiz-filters">
        <div className="filter-group">
          <label htmlFor="filterModule">Filter by Module:</label>
          <select
            id="filterModule"
            className="form-control"
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
          >
            <option value="all">All Modules</option>
            {modules.map(module => (
              <option key={module._id} value={module._id}>
                {module.title}
              </option>
            ))}
          </select>
        </div>
        
        <div className="filter-group">
          <label htmlFor="searchTerm">Search:</label>
          <input
            id="searchTerm"
            type="text"
            className="form-control"
            placeholder="Search quizzes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <label htmlFor="sortBy">Sort by:</label>
          <select
            id="sortBy"
            className="form-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="title">Title</option>
            <option value="status">Status</option>
            <option value="createdAt">Created Date</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label htmlFor="sortOrder">Order:</label>
          <select
            id="sortOrder"
            className="form-control"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>
      
      {quizzes.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-clipboard-list"></i>
          <p>No quizzes created yet</p>
          <button 
            className="btn btn-outline-primary"
            onClick={() => setShowCreateModal(true)}
          >
            Create Your First Quiz
          </button>
        </div>
      ) : (
        <div className="quizzes-list">
          {sortedQuizzes.map(quiz => (
            <div key={quiz._id} className="quiz-card">
              <div className="quiz-card-header">
                <h3>{quiz.title}</h3>
                <span className={`badge ${getStatusBadgeClass(quiz.status)}`}>
                  {quiz.status.charAt(0).toUpperCase() + quiz.status.slice(1)}
                </span>
              </div>
              
              <div className="quiz-card-body">
                <p>{quiz.description || 'No description provided'}</p>
                
                <div className="quiz-details">
                  <div className="detail-item">
                    <span className="detail-label">Module:</span>
                    <span className="detail-value">{getModuleName(quiz.moduleId)}</span>
                  </div>
                  
                  {quiz.lessonId && (
                    <div className="detail-item">
                      <span className="detail-label">Lesson:</span>
                      <span className="detail-value">{getLessonName(quiz.moduleId, quiz.lessonId)}</span>
                    </div>
                  )}
                  
                  <div className="detail-item">
                    <span className="detail-label">Questions:</span>
                    <span className="detail-value">{quiz.questions ? quiz.questions.length : 0}</span>
                  </div>
                  
                  {quiz.passingScore && (
                    <div className="detail-item">
                      <span className="detail-label">Passing Score:</span>
                      <span className="detail-value">{quiz.passingScore}%</span>
                    </div>
                  )}
                  
                  {quiz.timeLimit && (
                    <div className="detail-item">
                      <span className="detail-label">Time Limit:</span>
                      <span className="detail-value">{quiz.timeLimit} minutes</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="quiz-card-footer">
                <div className="action-buttons">
                  <button 
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => navigate(`/courses/${courseId}/quizzes/${quiz._id}/edit`)}
                  >
                    <i className="fas fa-edit"></i> Edit
                  </button>
                  
                  <button 
                    className="btn btn-outline-info btn-sm"
                    onClick={() => navigate(`/courses/${courseId}/quizzes/${quiz._id}/preview`)}
                  >
                    <i className="fas fa-eye"></i> Preview
                  </button>
                  
                  <button 
                    className="btn btn-outline-success btn-sm"
                    onClick={() => navigate(`/courses/${courseId}/quizzes/${quiz._id}/results`)}
                  >
                    <i className="fas fa-chart-bar"></i> Results
                  </button>
                  
                  <div className="dropdown">
                    <button 
                      className="btn btn-outline-secondary btn-sm dropdown-toggle"
                      type="button"
                      id={`statusDropdown-${quiz._id}`}
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      <i className="fas fa-cog"></i> Status
                    </button>
                    <ul className="dropdown-menu" aria-labelledby={`statusDropdown-${quiz._id}`}>
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleUpdateQuizStatus(quiz._id, 'draft')}
                        >
                          Set as Draft
                        </button>
                      </li>
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleUpdateQuizStatus(quiz._id, 'ready')}
                        >
                          Set as Ready
                        </button>
                      </li>
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleUpdateQuizStatus(quiz._id, 'published')}
                        >
                          Publish
                        </button>
                      </li>
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleUpdateQuizStatus(quiz._id, 'archived')}
                        >
                          Archive
                        </button>
                      </li>
                    </ul>
                  </div>
                  
                  <button 
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDeleteQuiz(quiz._id)}
                  >
                    <i className="fas fa-trash"></i> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Create Quiz Modal */}
      {showCreateModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Create New Quiz</h4>
              <button 
                className="close-btn"
                onClick={() => setShowCreateModal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="modal-body">
              <form onSubmit={handleCreateQuiz}>
                <div className="form-group">
                  <label htmlFor="title">Quiz Title</label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    className="form-control"
                    value={newQuiz.title}
                    onChange={handleInputChange}
                    placeholder="Enter quiz title"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    className="form-control"
                    value={newQuiz.description}
                    onChange={handleInputChange}
                    placeholder="Enter quiz description"
                    rows={3}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="moduleId">Module (Optional)</label>
                  <select
                    id="moduleId"
                    name="moduleId"
                    className="form-control"
                    value={newQuiz.moduleId}
                    onChange={handleInputChange}
                  >
                    <option value="">Not assigned to a module</option>
                    {modules.map(module => (
                      <option key={module._id} value={module._id}>
                        {module.title}
                      </option>
                    ))}
                  </select>
                </div>
                
                {selectedModule && selectedModule.lessons && selectedModule.lessons.length > 0 && (
                  <div className="form-group">
                    <label htmlFor="lessonId">Lesson (Optional)</label>
                    <select
                      id="lessonId"
                      name="lessonId"
                      className="form-control"
                      value={newQuiz.lessonId}
                      onChange={handleInputChange}
                    >
                      <option value="">Not assigned to a lesson</option>
                      {selectedModule.lessons.map(lesson => (
                        <option key={lesson._id} value={lesson._id}>
                          {lesson.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="modal-footer">
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Creating...' : 'Create Quiz'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizManager;
