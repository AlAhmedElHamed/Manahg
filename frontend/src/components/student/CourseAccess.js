import React, { useState, useEffect } from 'react';
import { 
  FaBook, 
  FaPlay, 
  FaLock, 
  FaCheckCircle, 
  FaClock,
  FaUsers,
  FaStar,
  FaCalendarAlt,
  FaGraduationCap,
  FaArrowRight
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentCourses } from '../../services/schoolService';
import { getCourses } from '../../services/courseService';

const CourseAccess = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('enrolled'); // enrolled, available, completed

  useEffect(() => {
    fetchCourses();
  }, [user, activeTab]);

  const fetchCourses = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      let data;
      
      if (activeTab === 'enrolled' || activeTab === 'completed') {
        data = await getStudentCourses(user.id, { status: activeTab });
      } else {
        data = await getCourses({ available: true });
      }
      
      setCourses(data || []);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <FaCheckCircle className="status-icon completed" />;
      case 'in_progress':
        return <FaPlay className="status-icon in-progress" />;
      case 'locked':
        return <FaLock className="status-icon locked" />;
      default:
        return <FaBook className="status-icon available" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'locked':
        return 'Locked';
      default:
        return 'Available';
    }
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const handleCourseClick = (course) => {
    if (course.status === 'locked') {
      return;
    }
    // Navigate to course detail or lesson
    window.location.href = `/student/courses/${course.id}`;
  };

  const renderCourseCard = (course) => (
    <div 
      key={course.id} 
      className={`course-card ${course.status === 'locked' ? 'locked' : 'clickable'}`}
      onClick={() => handleCourseClick(course)}
    >
      <div className="course-image">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.title} />
        ) : (
          <div className="course-placeholder">
            <FaGraduationCap />
          </div>
        )}
        <div className="course-status">
          {getStatusIcon(course.status)}
        </div>
        {course.progress && (
          <div className="course-progress-overlay">
            <div 
              className="progress-fill" 
              style={{ width: `${course.progress}%` }}
            ></div>
          </div>
        )}
      </div>
      
      <div className="course-content">
        <div className="course-header">
          <h3 className="course-title">{course.title}</h3>
          <span className={`status-badge ${course.status}`}>
            {getStatusText(course.status)}
          </span>
        </div>
        
        <p className="course-description">{course.description}</p>
        
        <div className="course-meta">
          <div className="meta-item">
            <FaClock className="meta-icon" />
            <span>{formatDuration(course.duration || 0)}</span>
          </div>
          
          <div className="meta-item">
            <FaUsers className="meta-icon" />
            <span>{course.enrolledCount || 0} students</span>
          </div>
          
          {course.rating && (
            <div className="meta-item">
              <FaStar className="meta-icon" />
              <span>{course.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
        
        {course.nextLesson && (
          <div className="next-lesson">
            <span className="next-lesson-label">Next:</span>
            <span className="next-lesson-title">{course.nextLesson}</span>
          </div>
        )}
        
        {course.dueDate && (
          <div className="course-due-date">
            <FaCalendarAlt className="due-icon" />
            <span>Due: {new Date(course.dueDate).toLocaleDateString()}</span>
          </div>
        )}
        
        <div className="course-actions">
          {course.status === 'completed' ? (
            <button className="action-btn review">
              <FaCheckCircle /> Review Course
            </button>
          ) : course.status === 'in_progress' ? (
            <button className="action-btn continue">
              <FaPlay /> Continue Learning
            </button>
          ) : course.status === 'locked' ? (
            <button className="action-btn locked" disabled>
              <FaLock /> Locked
            </button>
          ) : (
            <button className="action-btn start">
              <FaArrowRight /> Start Course
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="course-access-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading courses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-access-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchCourses} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="course-access-container">
      <div className="course-access-header">
        <h2>My Courses</h2>
        <div className="course-tabs">
          <button 
            className={`tab-btn ${activeTab === 'enrolled' ? 'active' : ''}`}
            onClick={() => setActiveTab('enrolled')}
          >
            Enrolled
          </button>
          <button 
            className={`tab-btn ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            Available
          </button>
          <button 
            className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed
          </button>
        </div>
      </div>
      
      <div className="courses-grid">
        {courses.length > 0 ? (
          courses.map(renderCourseCard)
        ) : (
          <div className="no-courses">
            <div className="no-courses-icon">
              <FaBook />
            </div>
            <h3>No courses found</h3>
            <p>
              {activeTab === 'enrolled' 
                ? "You haven't enrolled in any courses yet."
                : activeTab === 'completed'
                ? "You haven't completed any courses yet."
                : "No courses are currently available."}
            </p>
            {activeTab === 'enrolled' && (
              <button 
                className="browse-courses-btn"
                onClick={() => setActiveTab('available')}
              >
                Browse Available Courses
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseAccess;