import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './CourseReviewDashboard.css';

const CourseReviewDashboard = () => {
  const [pendingCourses, setPendingCourses] = useState([]);
  const [recentlyReviewed, setRecentlyReviewed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  
const fetchCourses = useCallback(async () => {
      try {
        setLoading(true);
        
        // Fetch pending courses
        const pendingResponse = await axios.get('/api/courses/pending-review');
        setPendingCourses(pendingResponse.data);
        
        // Fetch recently reviewed courses (approved or rejected in the last 30 days)
        const reviewedResponse = await axios.get('/api/courses?status=reviewed&limit=5');
        setRecentlyReviewed(reviewedResponse.data);
        
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load courses');
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchCourses();
  }, []);

  // Format date for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Calculate time since submission
  const getTimeSince = (dateString) => {
    const submittedDate = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - submittedDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      if (diffHours === 0) {
        const diffMinutes = Math.floor(diffTime / (1000 * 60));
        return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
      }
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    }
    
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="course-review-dashboard">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="course-review-dashboard">
      <div className="dashboard-header">
        <h1>Course Review Dashboard</h1>
        <p>Manage course submissions and review processes</p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <span>{error}</span>
          <button className="close-btn" onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-value">{pendingCourses.length}</div>
          <div className="stat-label">Pending Reviews</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{recentlyReviewed.filter(c => c.publishStatus === 'approved').length}</div>
          <div className="stat-label">Recently Approved</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{recentlyReviewed.filter(c => c.publishStatus === 'rejected').length}</div>
          <div className="stat-label">Recently Rejected</div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="pending-reviews">
          <div className="section-header">
            <h2>Pending Reviews</h2>
            {pendingCourses.length > 0 && (
              <span className="badge">{pendingCourses.length}</span>
            )}
          </div>
          
          {pendingCourses.length > 0 ? (
            <div className="courses-table">
              <div className="table-header">
                <div className="col-title">Course Title</div>
                <div className="col-instructor">Instructor</div>
                <div className="col-submitted">Submitted</div>
                <div className="col-actions">Actions</div>
              </div>
              
              <div className="table-body">
                {pendingCourses.map(course => (
                  <div className="table-row" key={course._id}>
                    <div className="col-title">
                      <div className="course-title">{course.title}</div>
                      <div className="course-category">{course.category || 'Uncategorized'}</div>
                    </div>
                    
                    <div className="col-instructor">
                      <div className="instructor-name">{course.instructor.name}</div>
                      <div className="instructor-email">{course.instructor.email}</div>
                    </div>
                    
                    <div className="col-submitted">
                      <div className="submitted-date">{formatDate(course.updatedAt)}</div>
                      <div className="submitted-time-ago">{getTimeSince(course.updatedAt)}</div>
                    </div>
                    
                    <div className="col-actions">
                      <Link to={`/admin/course-review/${course._id}`} className="btn btn-primary btn-sm">
                        Review
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No Pending Reviews</h3>
              <p>There are no courses waiting for review at this time.</p>
            </div>
          )}
        </div>

        <div className="recent-reviews">
          <div className="section-header">
            <h2>Recently Reviewed</h2>
          </div>
          
          {recentlyReviewed.length > 0 ? (
            <div className="recent-list">
              {recentlyReviewed.map(course => (
                <div className="recent-item" key={course._id}>
                  <div className="recent-status">
                    <div className={`status-indicator ${course.publishStatus}`}></div>
                    <span>{course.publishStatus.charAt(0).toUpperCase() + course.publishStatus.slice(1)}</span>
                  </div>
                  
                  <div className="recent-details">
                    <h3>{course.title}</h3>
                    <div className="recent-meta">
                      <span>By {course.instructor.name}</span>
                      <span>Reviewed {formatDate(course.reviewedAt)}</span>
                    </div>
                  </div>
                  
                  <div className="recent-actions">
                    <Link to={`/admin/course-review/${course._id}`} className="btn btn-outline btn-sm">
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No Recent Reviews</h3>
              <p>No courses have been reviewed recently.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseReviewDashboard;
