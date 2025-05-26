import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CourseReview.css';

const CourseReview = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  
const fetchCourseData = useCallback(async () => {
    try {
      // Fetch course data from API
      const response = await axios.get(`/api/courses/${courseId}`);
      setCourse(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load course');
      setLoading(false);
    }
  }, [courseId]);// Fetch course data
  useEffect(() => {
    

    fetchCourseData();
  }, [courseId, fetchCourseData]);

  // Handle approve course
  const handleApproveCourse = async () => {
    try {
      setSubmitting(true);
      
      const response = await axios.post(`/api/courses/${courseId}/approve`, { 
        notes: reviewNotes 
      });
      
      setCourse({
        ...course,
        publishStatus: response.data.publishStatus,
        publishNotes: reviewNotes
      });
      
      setSuccessMessage('Course approved successfully!');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve course');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle reject course
  const handleRejectCourse = async () => {
    try {
      if (!reviewNotes.trim()) {
        setError('Please provide feedback for the instructor on why the course was rejected');
        return;
      }
      
      setSubmitting(true);
      
      const response = await axios.post(`/api/courses/${courseId}/reject`, { 
        notes: reviewNotes 
      });
      
      setCourse({
        ...course,
        publishStatus: response.data.publishStatus,
        publishNotes: reviewNotes
      });
      
      setSuccessMessage('Course rejected with feedback');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject course');
    } finally {
      setSubmitting(false);
    }
  };

  // Clear messages
  const clearMessages = () => {
    setSuccessMessage('');
    setError('');
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  if (loading) {
    return (
      <div className="course-review">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="course-review">
        <div className="error-message">Course not found</div>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/admin/course-reviews')}
        >
          Back to Review Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="course-review">
      <div className="review-header">
        <h1>Course Review</h1>
        <div className="status-badge status-badge-{course.publishStatus}">
          {course.publishStatus.charAt(0).toUpperCase() + course.publishStatus.slice(1)}
        </div>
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

      <div className="course-info-bar">
        <h2>{course.title}</h2>
        <div className="course-meta">
          <span>Instructor: {course.instructor.name}</span>
          <span>Submitted: {new Date(course.updatedAt).toLocaleDateString()}</span>
          <span>Price: ${course.price}</span>
        </div>
      </div>

      <div className="review-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => handleTabChange('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => handleTabChange('content')}
        >
          Content
        </button>
        <button 
          className={`tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
          onClick={() => handleTabChange('preview')}
        >
          Preview
        </button>
      </div>

      <div className="review-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="course-details">
              <div className="detail-row">
                <h3>Description</h3>
                <div className="description-content">
                  <p>{course.description}</p>
                </div>
              </div>
              
              <div className="detail-row">
                <h3>Category</h3>
                <p>{course.category || 'No category specified'}</p>
              </div>
              
              <div className="detail-row">
                <h3>Thumbnail</h3>
                <div className="thumbnail-preview">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} />
                  ) : (
                    <div className="no-thumbnail">No thumbnail provided</div>
                  )}
                </div>
              </div>
              
              <div className="detail-row">
                <h3>Submission Notes</h3>
                <p>{course.publishNotes || 'No notes provided by instructor'}</p>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'content' && (
          <div className="content-tab">
            <h3>Course Lessons ({course.lessons?.length || 0})</h3>
            
            {course.lessons && course.lessons.length > 0 ? (
              <div className="lessons-list">
                {course.lessons.map((lesson, index) => (
                  <div className="lesson-item" key={index}>
                    <div className="lesson-number">{index + 1}</div>
                    <div className="lesson-details">
                      <h4>{lesson.title}</h4>
                      <div className="lesson-meta">
                        {lesson.duration && (
                          <span>Duration: {Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}</span>
                        )}
                        {lesson.videoUrl && <span>Has video</span>}
                      </div>
                      <p className="lesson-content-preview">
                        {lesson.content ? 
                          lesson.content.substring(0, 100) + (lesson.content.length > 100 ? '...' : '') : 
                          'No content provided'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-lessons">No lessons found for this course</div>
            )}
          </div>
        )}
        
        {activeTab === 'preview' && (
          <div className="preview-tab">
            <h3>Course Preview</h3>
            
            {course.previewEnabled ? (
              <div className="preview-info">
                <p>Preview is enabled for this course.</p>
                
                {course.previewToken && (
                  <div className="preview-link-container">
                    <p>Preview Link:</p>
                    <div className="preview-link">
                      <input 
                        type="text" 
                        value={`${window.location.origin}/course-preview/${course._id}/${course.previewToken}`} 
                        readOnly 
                      />
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => window.open(`/course-preview/${course._id}/${course.previewToken}`, '_blank')}
                      >
                        Open Preview
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="preview-settings">
                  <h4>Preview Settings:</h4>
                  <ul>
                    <li>Accessible Lessons: {course.previewSettings?.accessibleLessons || 0}</li>
                    <li>Show Pricing: {course.previewSettings?.showPricing ? 'Yes' : 'No'}</li>
                    <li>Allow Comments: {course.previewSettings?.allowComments ? 'Yes' : 'No'}</li>
                    {course.previewExpiration && (
                      <li>Expires: {new Date(course.previewExpiration).toLocaleDateString()}</li>
                    )}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="no-preview">
                <p>Preview is not enabled for this course.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="review-actions">
        <div className="review-notes">
          <label htmlFor="review-notes">Review Notes:</label>
          <textarea
            id="review-notes"
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            placeholder="Provide feedback for the instructor..."
            rows="4"
          ></textarea>
          <p className="notes-hint">
            {course.publishStatus === 'submitted' ? 
              'These notes will be visible to the instructor. If rejecting, please explain why.' : 
              'Add notes about this review for reference.'}
          </p>
        </div>
        
        <div className="action-buttons">
          {course.publishStatus === 'submitted' && (
            <>
              <button 
                className="btn btn-success" 
                disabled={submitting}
                onClick={handleApproveCourse}
              >
                {submitting ? 'Processing...' : 'Approve Course'}
              </button>
              
              <button 
                className="btn btn-danger" 
                disabled={submitting || !reviewNotes.trim()}
                onClick={handleRejectCourse}
              >
                {submitting ? 'Processing...' : 'Reject Course'}
              </button>
            </>
          )}
          
          <button 
            className="btn btn-outline"
            onClick={() => navigate('/admin/course-reviews')}
          >
            Back to Review Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseReview;
