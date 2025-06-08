import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CoursePublishing.css';

const CoursePublishing = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completionStatus, setCompletionStatus] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  
const fetchCourseData = useCallback(async () => {
    if (!courseId) {
      setLoading(false);
      setError('No course ID provided');
      return;
    }
    
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);
      
      // Fetch completion status
      const completionResponse = await axios.get(`/api/courses/${courseId}/completion-status`);
      setCompletionStatus(completionResponse.data);
    } catch (err) {
      setError('Failed to load course data');
    } finally {
      setLoading(false);
    }
  }, [courseId]);
  
  // Fetch course data and completion status
  useEffect(() => {
    fetchCourseData();
  }, [courseId, fetchCourseData]);

  // Handle submit for review
  const handleSubmitForReview = async () => {
    try {
      setSubmitting(true);
      
      const response = await axios.post(`/api/courses/${courseId}/submit`, { 
        notes 
      });
      
      setCourse({
        ...course,
        publishStatus: response.data.publishStatus
      });
      
      setSuccessMessage('Course submitted for review successfully!');
      setNotes('');
      
      // Refresh completion status
      const completionResponse = await axios.get(`/api/courses/${courseId}/completion-status`);
      setCompletionStatus(completionResponse.data);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit course for review');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle publish course
  const handlePublish = async () => {
    try {
      setSubmitting(true);
      
      const response = await axios.post(`/api/courses/${courseId}/publish`);
      
      setCourse({
        ...course,
        publishStatus: response.data.publishStatus,
        published: true
      });
      
      setSuccessMessage('Course published successfully!');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish course');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle unpublish course
  const handleUnpublish = async () => {
    try {
      setSubmitting(true);
      
      const response = await axios.post(`/api/courses/${courseId}/unpublish`);
      
      setCourse({
        ...course,
        publishStatus: response.data.publishStatus,
        published: false
      });
      
      setSuccessMessage('Course unpublished successfully!');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unpublish course');
    } finally {
      setSubmitting(false);
    }
  };

  // Clear messages
  const clearMessages = () => {
    setSuccessMessage('');
    setError('');
  };

  if (loading) {
    return (
      <div className="course-publishing">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="course-publishing">
        <div className="error-message">Course not found</div>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="course-publishing">
      <div className="publishing-header">
        <h1>Publish Your Course</h1>
        <p>Complete all requirements and submit your course for review before publishing.</p>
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

      <div className="publishing-content">
        <div className="course-info-panel">
          <h2>{course.title}</h2>
          <div className="status-badge status-badge-{course.publishStatus}">
            {course.publishStatus.charAt(0).toUpperCase() + course.publishStatus.slice(1)}
          </div>
          
          {course.publishNotes && (
            <div className="publish-notes">
              <h3>Review Notes:</h3>
              <p>{course.publishNotes}</p>
            </div>
          )}
        </div>

        <div className="requirements-panel">
          <h3>Publishing Requirements</h3>
          
          {completionStatus && (
            <div className="requirements-list">
              <div className={`requirement-item ${completionStatus.completionRequirements.hasThumbnail ? 'complete' : 'incomplete'}`}>
                <div className="requirement-icon">
                  {completionStatus.completionRequirements.hasThumbnail ? '✓' : '!'}
                </div>
                <div className="requirement-details">
                  <h4>Course Thumbnail</h4>
                  <p>Add an attractive thumbnail image for your course</p>
                  {!completionStatus.completionRequirements.hasThumbnail && (
                    <button 
                      className="btn btn-sm btn-outline"
                      onClick={() => navigate(`/courses/${courseId}/edit`)}
                    >
                      Add Thumbnail
                    </button>
                  )}
                </div>
              </div>
              
              <div className={`requirement-item ${completionStatus.completionRequirements.hasDescription ? 'complete' : 'incomplete'}`}>
                <div className="requirement-icon">
                  {completionStatus.completionRequirements.hasDescription ? '✓' : '!'}
                </div>
                <div className="requirement-details">
                  <h4>Course Description</h4>
                  <p>Add a detailed description (minimum 100 characters)</p>
                  {!completionStatus.completionRequirements.hasDescription && (
                    <button 
                      className="btn btn-sm btn-outline"
                      onClick={() => navigate(`/courses/${courseId}/edit`)}
                    >
                      Edit Description
                    </button>
                  )}
                </div>
              </div>
              
              <div className={`requirement-item ${completionStatus.completionRequirements.hasLessons ? 'complete' : 'incomplete'}`}>
                <div className="requirement-icon">
                  {completionStatus.completionRequirements.hasLessons ? '✓' : '!'}
                </div>
                <div className="requirement-details">
                  <h4>Course Content</h4>
                  <p>Add at least one lesson to your course</p>
                  {!completionStatus.completionRequirements.hasLessons && (
                    <button 
                      className="btn btn-sm btn-outline"
                      onClick={() => navigate(`/courses/${courseId}/lessons`)}
                    >
                      Add Lessons
                    </button>
                  )}
                </div>
              </div>
              
              <div className={`requirement-item ${completionStatus.completionRequirements.meetsMinimumLessons ? 'complete' : 'incomplete'}`}>
                <div className="requirement-icon">
                  {completionStatus.completionRequirements.meetsMinimumLessons ? '✓' : '!'}
                </div>
                <div className="requirement-details">
                  <h4>Minimum Lessons</h4>
                  <p>Add at least {course.completionRequirements.minimumLessons} lessons to your course</p>
                  {!completionStatus.completionRequirements.meetsMinimumLessons && (
                    <button 
                      className="btn btn-sm btn-outline"
                      onClick={() => navigate(`/courses/${courseId}/lessons`)}
                    >
                      Add More Lessons
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <div className="completion-status">
            <div className="progress-bar">
              <div 
                className="progress" 
                style={{ 
                  width: `${completionStatus ? 
                    Object.values(completionStatus.completionRequirements).filter(Boolean).length / 
                    Object.values(completionStatus.completionRequirements).length * 100 : 0}%` 
                }}
              ></div>
            </div>
            <span className="progress-text">
              {completionStatus ? 
                `${Object.values(completionStatus.completionRequirements).filter(Boolean).length} of ${Object.values(completionStatus.completionRequirements).length} requirements complete` : 
                'Loading requirements...'}
            </span>
          </div>
        </div>

        <div className="publishing-actions">
          {course.publishStatus === 'draft' && (
            <div className="action-panel">
              <h3>Submit for Review</h3>
              <p>Once all requirements are complete, submit your course for review.</p>
              
              <div className="notes-field">
                <label htmlFor="submission-notes">Submission Notes (Optional):</label>
                <textarea
                  id="submission-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes for the reviewers..."
                  rows="3"
                ></textarea>
              </div>
              
              <button 
                className="btn btn-primary" 
                disabled={!completionStatus?.isComplete || submitting}
                onClick={handleSubmitForReview}
              >
                {submitting ? 'Submitting...' : 'Submit for Review'}
              </button>
              
              {!completionStatus?.isComplete && (
                <p className="help-text">Complete all requirements before submitting</p>
              )}
            </div>
          )}
          
          {course.publishStatus === 'submitted' && (
            <div className="action-panel">
              <h3>Under Review</h3>
              <p>Your course is currently being reviewed by our team.</p>
              <div className="status-message">
                <div className="status-icon pending"></div>
                <span>Pending Review</span>
              </div>
            </div>
          )}
          
          {course.publishStatus === 'rejected' && (
            <div className="action-panel">
              <h3>Review Feedback</h3>
              <p>Your course needs some changes before it can be approved.</p>
              <div className="status-message">
                <div className="status-icon rejected"></div>
                <span>Changes Required</span>
              </div>
              
              <div className="feedback-box">
                <h4>Reviewer Feedback:</h4>
                <p>{course.publishNotes || 'No specific feedback provided.'}</p>
              </div>
              
              <button 
                className="btn btn-primary" 
                onClick={() => navigate(`/courses/${courseId}/edit`)}
              >
                Edit Course
              </button>
              
              <button 
                className="btn btn-secondary" 
                disabled={!completionStatus?.isComplete || submitting}
                onClick={handleSubmitForReview}
              >
                {submitting ? 'Resubmitting...' : 'Resubmit for Review'}
              </button>
            </div>
          )}
          
          {course.publishStatus === 'approved' && (
            <div className="action-panel">
              <h3>Ready to Publish</h3>
              <p>Your course has been approved and is ready to be published!</p>
              <div className="status-message">
                <div className="status-icon approved"></div>
                <span>Approved</span>
              </div>
              
              <button 
                className="btn btn-success" 
                disabled={submitting}
                onClick={handlePublish}
              >
                {submitting ? 'Publishing...' : 'Publish Course'}
              </button>
            </div>
          )}
          
          {course.publishStatus === 'published' && (
            <div className="action-panel">
              <h3>Course Published</h3>
              <p>Your course is live and available to students!</p>
              <div className="status-message">
                <div className="status-icon published"></div>
                <span>Published</span>
              </div>
              
              <div className="published-info">
                <p>Published on: {new Date(course.publishedAt).toLocaleDateString()}</p>
              </div>
              
              <button 
                className="btn btn-outline-danger" 
                disabled={submitting}
                onClick={handleUnpublish}
              >
                {submitting ? 'Unpublishing...' : 'Unpublish Course'}
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="publishing-footer">
        <button 
          className="btn btn-outline"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
        
        {course.previewEnabled && (
          <button 
            className="btn btn-outline-primary"
            onClick={() => navigate(`/courses/${courseId}/preview-generator`)}
          >
            Manage Preview
          </button>
        )}
      </div>
    </div>
  );
};

export default CoursePublishing;
