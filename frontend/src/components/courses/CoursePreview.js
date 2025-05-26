import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './CoursePreview.css';

const CoursePreview = () => {
  const { courseId, token } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [remainingDays, setRemainingDays] = useState(0);

  const fetchCoursePreview = useCallback(async () => {
    try {
      // Fetch course preview data
      const response = await axios.get(`/api/courses/${courseId}/preview?token=${token}`);
      setCourse(response.data);
      
      // Calculate remaining days if there's an expiration date
      if (response.data.previewExpiration) {
        const expirationDate = new Date(response.data.previewExpiration);
        const today = new Date();
        const diffTime = expirationDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setRemainingDays(diffDays);
      }
    } catch (err) {
      setError('Failed to load course preview');
    }
  }, [courseId, token]);
  useEffect(() => {
    fetchCoursePreview();
  }, [courseId, token, fetchCoursePreview]);

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Handle comment submission
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    
    if (!commentText.trim()) return;
    
    // In a real implementation, this would send the comment to the server
    // For this demo, we'll just add it to the local state
    const newComment = {
      id: Date.now(),
      text: commentText,
      author: 'Preview User',
      date: new Date().toISOString()
    };
    
    setComments([newComment, ...comments]);
    setCommentText('');
  };

  if (loading) {
    return (
      <div className="course-preview">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading course preview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-preview">
        <div className="preview-error">
          <h2>Preview Error</h2>
          <p>{error}</p>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="course-preview">
      <div className="preview-banner">
        <div className="preview-badge">Preview Mode</div>
        <p>This is a preview of the course. It will expire in {remainingDays} days.</p>
      </div>
      
      <div className="course-header">
        {course.thumbnail && (
          <div className="course-thumbnail">
            <img src={course.thumbnail} alt={course.title} />
          </div>
        )}
        
        <div className="course-header-content">
          <h1>{course.title}</h1>
          
          <div className="instructor-info">
            <span>Created by </span>
            <span className="instructor-name">{course.instructor.name}</span>
          </div>
          
          <div className="course-meta">
            <div className="meta-item">
              <i className="meta-icon category-icon"></i>
              <span>{course.category}</span>
            </div>
            
            <div className="meta-item">
              <i className="meta-icon lessons-icon"></i>
              <span>{course.totalLessons} lessons</span>
            </div>
            
            {course.price !== undefined && (
              <div className="meta-item price">
                <i className="meta-icon price-icon"></i>
                <span>${course.price}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="preview-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => handleTabChange('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'lessons' ? 'active' : ''}`}
          onClick={() => handleTabChange('lessons')}
        >
          Lessons
        </button>
        {course.previewSettings.allowComments && (
          <button 
            className={`tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => handleTabChange('comments')}
          >
            Comments
          </button>
        )}
      </div>
      
      <div className="preview-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <h2>About This Course</h2>
            <div className="course-description">
              <p>{course.description}</p>
            </div>
            
            <div className="preview-cta">
              <p>This preview shows {course.lessons?.length || 0} out of {course.totalLessons} lessons.</p>
              <button className="btn btn-primary">Enroll in Course</button>
              <p className="preview-note">Note: This button is for demonstration purposes only in preview mode.</p>
            </div>
          </div>
        )}
        
        {activeTab === 'lessons' && (
          <div className="lessons-tab">
            <h2>Course Content</h2>
            
            {course.lessons && course.lessons.length > 0 ? (
              <div className="lessons-list">
                {course.lessons.map((lesson, index) => (
                  <div className="lesson-item" key={index}>
                    <div className="lesson-number">{index + 1}</div>
                    <div className="lesson-details">
                      <h3 className="lesson-title">{lesson.title}</h3>
                      {lesson.duration && (
                        <span className="lesson-duration">{Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}</span>
                      )}
                    </div>
                    <div className="lesson-preview-badge">Preview</div>
                  </div>
                ))}
                
                {course.totalLessons > course.lessons.length && (
                  <div className="locked-lessons">
                    <p>
                      + {course.totalLessons - course.lessons.length} more lessons available in the full course
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="no-lessons">No lessons available in this preview.</p>
            )}
          </div>
        )}
        
        {activeTab === 'comments' && course.previewSettings.allowComments && (
          <div className="comments-tab">
            <h2>Comments</h2>
            
            <form className="comment-form" onSubmit={handleCommentSubmit}>
              <textarea
                placeholder="Leave your feedback about this course..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                required
              ></textarea>
              <button type="submit" className="btn btn-primary">Submit Comment</button>
            </form>
            
            <div className="comments-list">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div className="comment-item" key={comment.id}>
                    <div className="comment-header">
                      <span className="comment-author">{comment.author}</span>
                      <span className="comment-date">
                        {new Date(comment.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                ))
              ) : (
                <p className="no-comments">No comments yet. Be the first to leave feedback!</p>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="preview-footer">
        <p>This is a preview version of the course.</p>
        <Link to="/" className="btn btn-outline">Back to Home</Link>
      </div>
    </div>
  );
};

export default CoursePreview;
