import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faTrash, faArrowUp, faArrowDown, faVideo, faFile, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';
import CourseService from '../../services/course.service';
import { Alert, Spinner } from 'react-bootstrap';

const LessonManager = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLesson, setNewLesson] = useState({
    title: '',
    description: '',
    type: 'video',
    content: '',
    duration: 0,
    order: 0
  });

  const fetchCourse = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch course data
      const courseData = await CourseService.getCourse(courseId);
      setCourse(courseData);
      
      // Fetch lessons data
      const lessonsData = await CourseService.getLessons(courseId);
      setLessons(lessonsData);
      setLoading(false);
    } catch (err) {
      setError('Failed to load course data');
      setLoading(false);
      console.error(err);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleAddLesson = async () => {
    try {
      // Create the lesson via API
      const addedLesson = await CourseService.createLesson(courseId, newLesson);
      
      setLessons([...lessons, addedLesson]);
      setShowAddModal(false);
      setNewLesson({
        title: '',
        description: '',
        type: 'video',
        content: '',
        duration: 0,
        order: 0
      });
    } catch (err) {
      console.error('Error adding lesson:', err);
      setError('Failed to add lesson. Please try again.');
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    try {
      // Delete the lesson via API
      await CourseService.deleteLesson(courseId, lessonId);
      
      // Update local state
      const updatedLessons = lessons.filter(lesson => lesson._id !== lessonId);
      setLessons(updatedLessons);
    } catch (err) {
      console.error('Error deleting lesson:', err);
      setError('Failed to delete lesson. Please try again.');
    }
  };

  const handleMoveLesson = async (lessonId, direction) => {
    const lessonIndex = lessons.findIndex(lesson => lesson._id === lessonId);
    if (
      (direction === 'up' && lessonIndex === 0) || 
      (direction === 'down' && lessonIndex === lessons.length - 1)
    ) {
      return; // Can't move further up/down
    }
    
    const newLessons = [...lessons];
    const swapIndex = direction === 'up' ? lessonIndex - 1 : lessonIndex + 1;
    
    // Swap the lessons
    [newLessons[lessonIndex], newLessons[swapIndex]] = [newLessons[swapIndex], newLessons[lessonIndex]];
    
    // Update order property
    newLessons.forEach((lesson, index) => {
      lesson.order = index + 1;
    });
    
    try {
      // Update the order via API
      const lessonOrder = newLessons.map(lesson => lesson._id);
      await CourseService.reorderLessons(courseId, lessonOrder);
      
      // Update local state
      setLessons(newLessons);
    } catch (err) {
      console.error('Error reordering lessons:', err);
      setError('Failed to reorder lessons. Please try again.');
      // Revert to original order
      fetchCourse();
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return faVideo;
      case 'document':
        return faFile;
      case 'quiz':
        return faQuestionCircle;
      default:
        return faVideo;
    }
  };

  if (loading) {
    return <div className="text-center p-5"><Spinner animation="border" /> Loading course data...</div>;
  }

  if (error) {
    return (
      <div className="alert alert-danger m-3" role="alert">
        {error}
        <button className="btn btn-outline-danger ms-3" onClick={fetchCourse}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container my-4">
      {course && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Lessons for: {course.title}</h2>
            <button 
              className="btn btn-primary" 
              onClick={() => setShowAddModal(true)}
            >
              <FontAwesomeIcon icon={faPlus} /> Add Lesson
            </button>
          </div>
          
          <div className="list-group">
            {lessons.map((lesson) => (
              <div key={lesson._id} className="list-group-item list-group-item-action">
                <div className="d-flex w-100 justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">
                      <FontAwesomeIcon icon={getTypeIcon(lesson.type)} className="me-2" />
                      {lesson.title}
                    </h5>
                    <p className="mb-1">{lesson.description}</p>
                    <small>Duration: {lesson.duration} minutes</small>
                  </div>
                  <div>
                    <button 
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => navigate(`/saas/courses/${courseId}/lessons/${lesson._id}`)}
                    >
                      <FontAwesomeIcon icon={faEdit} /> Edit
                    </button>
                    <button 
                      className="btn btn-sm btn-outline-danger me-2"
                      onClick={() => handleDeleteLesson(lesson._id)}
                    >
                      <FontAwesomeIcon icon={faTrash} /> Delete
                    </button>
                    <button 
                      className="btn btn-sm btn-outline-secondary me-1"
                      onClick={() => handleMoveLesson(lesson._id, 'up')}
                      disabled={lesson.order === 1}
                    >
                      <FontAwesomeIcon icon={faArrowUp} />
                    </button>
                    <button 
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleMoveLesson(lesson._id, 'down')}
                      disabled={lesson.order === lessons.length}
                    >
                      <FontAwesomeIcon icon={faArrowDown} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Add Lesson Modal */}
          {showAddModal && (
            <div className="modal d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Add New Lesson</h5>
                    <button 
                      type="button" 
                      className="btn-close" 
                      onClick={() => setShowAddModal(false)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <form>
                      <div className="mb-3">
                        <label htmlFor="lessonTitle" className="form-label">Title</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          id="lessonTitle"
                          value={newLesson.title}
                          onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="lessonDescription" className="form-label">Description</label>
                        <textarea 
                          className="form-control" 
                          id="lessonDescription"
                          value={newLesson.description}
                          onChange={(e) => setNewLesson({...newLesson, description: e.target.value})}
                        ></textarea>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="lessonType" className="form-label">Type</label>
                        <select 
                          className="form-select" 
                          id="lessonType"
                          value={newLesson.type}
                          onChange={(e) => setNewLesson({...newLesson, type: e.target.value})}
                        >
                          <option value="video">Video</option>
                          <option value="document">Document</option>
                          <option value="quiz">Quiz</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="lessonContent" className="form-label">Content URL</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          id="lessonContent"
                          value={newLesson.content}
                          onChange={(e) => setNewLesson({...newLesson, content: e.target.value})}
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="lessonDuration" className="form-label">Duration (minutes)</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          id="lessonDuration"
                          value={newLesson.duration}
                          onChange={(e) => setNewLesson({...newLesson, duration: parseInt(e.target.value) || 0})}
                        />
                      </div>
                    </form>
                  </div>
                  <div className="modal-footer">
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={() => setShowAddModal(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-primary"
                      onClick={handleAddLesson}
                      disabled={!newLesson.title || !newLesson.content}
                    >
                      Add Lesson
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default LessonManager;
