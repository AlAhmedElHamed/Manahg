import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FaArrowLeft, 
  FaEdit, 
  FaChalkboardTeacher, 
  FaUserGraduate, 
  FaStar, 
  FaClock,
  FaCalendarAlt,
  FaChartLine,
  FaBook,
  FaMoneyBillWave,
  FaGraduationCap,
  FaCheck,
  FaTimes,
  FaEllipsisV
} from 'react-icons/fa';
import { getMockCourseById } from '../../../utils/mockDataIntegration';

const CourseDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [approvalStatus, setApprovalStatus] = useState('pending'); // pending, approved, rejected

  useEffect(() => {
    // Fetch course data
    const fetchCourseData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call
        const courseData = getMockCourseById(parseInt(id));
        setCourse(courseData);
        
        // Set approval status based on course status
        if (courseData.status === 'pending_approval') {
          setApprovalStatus('pending');
        } else if (courseData.status === 'active') {
          setApprovalStatus('approved');
        } else if (courseData.status === 'rejected') {
          setApprovalStatus('rejected');
        }
      } catch (error) {
        console.error('Error fetching course data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseData();
  }, [id]);

  // Handle course approval
  const handleApprove = () => {
    setApprovalStatus('approved');
    // In a real application, this would be an API call to update the course status
    setCourse(prev => ({
      ...prev,
      status: 'active'
    }));
  };

  // Handle course rejection
  const handleReject = () => {
    setApprovalStatus('rejected');
    // In a real application, this would be an API call to update the course status
    setCourse(prev => ({
      ...prev,
      status: 'rejected'
    }));
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="error-container">
        <h2>{t('common.notFound', 'Not Found')}</h2>
        <p>{t('school.courseNotFound', 'The course you are looking for does not exist.')}</p>
        <Link to="/school/courses" className="back-link">
          <FaArrowLeft />
          <span>{t('common.backToCourses', 'Back to Courses')}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="course-detail-page">
      <div className="page-header">
        <div className="header-navigation">
          <Link to="/school/courses" className="back-link">
            <FaArrowLeft />
            <span>{t('common.backToCourses', 'Back to Courses')}</span>
          </Link>
        </div>
        <div className="header-actions">
          <Link to={`/school/courses/${id}/edit`} className="edit-button">
            <FaEdit />
            <span>{t('common.edit', 'Edit')}</span>
          </Link>
          <div className="action-dropdown">
            <button className="more-button">
              <FaEllipsisV />
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-item">
                <span>{t('common.preview', 'Preview')}</span>
              </div>
              <div className="dropdown-item">
                <span>{t('common.duplicate', 'Duplicate')}</span>
              </div>
              {course.status === 'active' && (
                <div className="dropdown-item">
                  <span>{t('common.archive', 'Archive')}</span>
                </div>
              )}
              {course.status === 'archived' && (
                <div className="dropdown-item">
                  <span>{t('common.restore', 'Restore')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="course-header">
        <div className="course-thumbnail">
          <img 
            src={course.thumbnail || 'https://via.placeholder.com/600x400?text=Course'} 
            alt={course.title} 
            className="course-image"
          />
        </div>
        <div className="course-info">
          <h1 className="course-title">{course.title}</h1>
          <div className="course-meta">
            <div className="meta-item">
              <FaChalkboardTeacher />
              <span>{t('common.instructor', 'Instructor')}: {course.instructorName || 'John Doe'}</span>
            </div>
            <div className="meta-item">
              <FaUserGraduate />
              <span>{t('common.students', 'Students')}: {course.studentsCount}</span>
            </div>
            <div className="meta-item">
              <FaStar />
              <span>{t('common.rating', 'Rating')}: {course.rating}</span>
            </div>
            <div className="meta-item">
              <FaClock />
              <span>{t('common.duration', 'Duration')}: {course.duration} {t('common.hours', 'hours')}</span>
            </div>
            <div className="meta-item">
              <FaBook />
              <span>{t('common.lessons', 'Lessons')}: {course.lessons}</span>
            </div>
            <div className="meta-item">
              <FaGraduationCap />
              <span>{t('common.level', 'Level')}: {t(`common.${course.level.toLowerCase()}`, course.level)}</span>
            </div>
            <div className="meta-item">
              <FaMoneyBillWave />
              <span>{t('common.price', 'Price')}: EGP {course.price.toFixed(2)}</span>
            </div>
            <div className="meta-item">
              <FaCalendarAlt />
              <span>{t('common.created', 'Created')}: {course.createdAt}</span>
            </div>
          </div>
          <div className="course-status">
            <span className={`status-badge ${course.status}`}>
              {t(`common.${course.status}`, course.status)}
            </span>
          </div>
          {course.status === 'pending_approval' && (
            <div className="approval-actions">
              <button 
                className={`approve-button ${approvalStatus === 'approved' ? 'active' : ''}`}
                onClick={handleApprove}
                disabled={approvalStatus === 'approved'}
              >
                <FaCheck />
                <span>{t('school.approve', 'Approve')}</span>
              </button>
              <button 
                className={`reject-button ${approvalStatus === 'rejected' ? 'active' : ''}`}
                onClick={handleReject}
                disabled={approvalStatus === 'rejected'}
              >
                <FaTimes />
                <span>{t('school.reject', 'Reject')}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="course-tabs">
        <div 
          className={`tab-item ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          {t('common.overview', 'Overview')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'curriculum' ? 'active' : ''}`}
          onClick={() => setActiveTab('curriculum')}
        >
          {t('common.curriculum', 'Curriculum')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          {t('common.students', 'Students')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          {t('common.analytics', 'Analytics')}
        </div>
        <div 
          className={`tab-item ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          {t('common.reviews', 'Reviews')}
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="content-section">
              <h2 className="section-title">{t('common.description', 'Description')}</h2>
              <div className="course-description">
                <p>{course.description}</p>
                <p>{t('school.courseDescriptionPlaceholder', 'This is a comprehensive course designed to provide students with a solid foundation in the subject matter. Through a combination of lectures, hands-on exercises, and real-world projects, students will gain practical skills that can be applied immediately.')}</p>
              </div>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('common.whatYouWillLearn', 'What You Will Learn')}</h2>
              <ul className="learning-objectives">
                <li>{t('school.learningObjective1', 'Understand core concepts and principles')}</li>
                <li>{t('school.learningObjective2', 'Apply theoretical knowledge to practical scenarios')}</li>
                <li>{t('school.learningObjective3', 'Develop problem-solving skills in the subject area')}</li>
                <li>{t('school.learningObjective4', 'Create professional-quality projects')}</li>
                <li>{t('school.learningObjective5', 'Master essential tools and techniques')}</li>
              </ul>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('common.requirements', 'Requirements')}</h2>
              <ul className="requirements-list">
                <li>{t('school.requirement1', 'Basic understanding of the subject')}</li>
                <li>{t('school.requirement2', 'Access to required software or tools')}</li>
                <li>{t('school.requirement3', 'Dedication to complete assignments and projects')}</li>
              </ul>
            </div>

            <div className="content-section">
              <h2 className="section-title">{t('common.targetAudience', 'Target Audience')}</h2>
              <ul className="audience-list">
                <li>{t('school.audience1', 'Beginners looking to enter the field')}</li>
                <li>{t('school.audience2', 'Professionals seeking to update their skills')}</li>
                <li>{t('school.audience3', 'Students pursuing academic or career advancement')}</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'curriculum' && (
          <div className="curriculum-tab">
            <div className="content-section">
              <h2 className="section-title">{t('common.courseCurriculum', 'Course Curriculum')}</h2>
              <p className="section-description">{t('school.curriculumDescription', 'The curriculum is structured to provide a comprehensive learning experience.')}</p>
              
              <div className="curriculum-sections">
                <div className="curriculum-section">
                  <div className="section-header">
                    <h3 className="section-name">{t('school.section1', 'Section 1: Introduction')}</h3>
                    <div className="section-meta">
                      <span>{t('common.lessons', 'Lessons')}: 5</span>
                      <span>{t('common.duration', 'Duration')}: 2 {t('common.hours', 'hours')}</span>
                    </div>
                  </div>
                  <div className="section-lessons">
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson1', 'Lesson 1: Getting Started')}</span>
                        <span className="lesson-duration">20 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson2', 'Lesson 2: Core Concepts')}</span>
                        <span className="lesson-duration">25 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson3', 'Lesson 3: Basic Principles')}</span>
                        <span className="lesson-duration">30 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson4', 'Lesson 4: First Exercise')}</span>
                        <span className="lesson-duration">25 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson5', 'Lesson 5: Section Review')}</span>
                        <span className="lesson-duration">20 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="curriculum-section">
                  <div className="section-header">
                    <h3 className="section-name">{t('school.section2', 'Section 2: Intermediate Topics')}</h3>
                    <div className="section-meta">
                      <span>{t('common.lessons', 'Lessons')}: 4</span>
                      <span>{t('common.duration', 'Duration')}: 3 {t('common.hours', 'hours')}</span>
                    </div>
                  </div>
                  <div className="section-lessons">
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson6', 'Lesson 6: Advanced Concepts')}</span>
                        <span className="lesson-duration">45 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson7', 'Lesson 7: Practical Application')}</span>
                        <span className="lesson-duration">50 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson8', 'Lesson 8: Case Studies')}</span>
                        <span className="lesson-duration">45 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                    <div className="lesson-item">
                      <div className="lesson-info">
                        <span className="lesson-title">{t('school.lesson9', 'Lesson 9: Section Project')}</span>
                        <span className="lesson-duration">40 {t('common.minutes', 'minutes')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="students-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.enrolledStudents', 'Enrolled Students')}</h2>
              <p className="section-description">
                {t('school.totalEnrolledStudents', 'Total Enrolled Students')}: {course.studentsCount}
              </p>
              
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('common.name', 'Name')}</th>
                      <th>{t('common.enrollmentDate', 'Enrollment Date')}</th>
                      <th>{t('common.progress', 'Progress')}</th>
                      <th>{t('common.lastActivity', 'Last Activity')}</th>
                      <th>{t('common.actions', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 5 }, (_, i) => (
                      <tr key={i}>
                        <td>
                          <div className="student-info">
                            <img 
                              src={`https://picsum.photos/seed/student${i + 1}/100`} 
                              alt={`Student ${i + 1}`} 
                              className="student-avatar"
                            />
                            <div className="student-details">
                              <div className="student-name">{getRandomName()}</div>
                              <div className="student-email">{getRandomEmail()}</div>
                            </div>
                          </div>
                        </td>
                        <td>{getRandomDate()}</td>
                        <td>
                          <div className="progress-container">
                            <div 
                              className="progress-bar" 
                              style={{ width: `${Math.floor(Math.random() * 100)}%` }}
                            ></div>
                            <span className="progress-text">{Math.floor(Math.random() * 100)}%</span>
                          </div>
                        </td>
                        <td>{getRandomDate(true)}</td>
                        <td>
                          <Link to={`/school/students/${i + 1}`} className="action-button view">
                            {t('common.view', 'View')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.courseAnalytics', 'Course Analytics')}</h2>
              <p className="section-description">
                {t('school.analyticsDescription', 'Performance metrics and analytics for this course.')}
              </p>
              
              <div className="analytics-metrics">
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.completionRate', 'Completion Rate')}</h3>
                  <div className="metric-value">{Math.floor(Math.random() * 30) + 70}%</div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${Math.floor(Math.random() * 30) + 70}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.averageRating', 'Average Rating')}</h3>
                  <div className="metric-value">{course.rating}</div>
                  <div className="rating-display large">
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} className={star <= Math.round(course.rating) ? 'star filled' : 'star'}>★</span>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.studentEngagement', 'Student Engagement')}</h3>
                  <div className="metric-value">{Math.floor(Math.random() * 20) + 80}%</div>
                  <div className="progress-container large">
                    <div 
                      className="progress-bar" 
                      style={{ width: `${Math.floor(Math.random() * 20) + 80}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="metric-card">
                  <h3 className="metric-title">{t('school.totalRevenue', 'Total Revenue')}</h3>
                  <div className="metric-value">EGP {(course.price * course.studentsCount).toFixed(2)}</div>
                  <p className="metric-description">{t('school.revenueDescription', 'Based on total enrollments')}</p>
                </div>
              </div>
              
              <div className="analytics-charts">
                <div className="chart-container">
                  <h3 className="chart-title">{t('school.enrollmentTrend', 'Enrollment Trend')}</h3>
                  <div className="chart-placeholder">
                    <p>{t('school.chartPlaceholder', 'Chart visualization will be displayed here.')}</p>
                  </div>
                </div>
                
                <div className="chart-container">
                  <h3 className="chart-title">{t('school.lessonCompletionRate', 'Lesson Completion Rate')}</h3>
                  <div className="chart-placeholder">
                    <p>{t('school.chartPlaceholder', 'Chart visualization will be displayed here.')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="reviews-tab">
            <div className="content-section">
              <h2 className="section-title">{t('school.studentReviews', 'Student Reviews')}</h2>
              <div className="reviews-summary">
                <div className="rating-overview">
                  <div className="average-rating">
                    <span className="rating-number">{course.rating}</span>
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} className={star <= Math.round(course.rating) ? 'star filled' : 'star'}>★</span>
                      ))}
                    </div>
                    <span className="total-reviews">{Math.floor(Math.random() * 50) + 10} {t('common.reviews', 'reviews')}</span>
                  </div>
                  <div className="rating-breakdown">
                    {[5, 4, 3, 2, 1].map(rating => {
                      const percentage = rating === 5 ? 70 : rating === 4 ? 20 : rating === 3 ? 7 : rating === 2 ? 2 : 1;
                      return (
                        <div className="rating-bar" key={rating}>
                          <span className="rating-level">{rating} {t('common.stars', 'stars')}</span>
                          <div className="progress-container">
                            <div className="progress-bar" style={{ width: `${percentage}%` }}></div>
                          </div>
                          <span className="rating-percentage">{percentage}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              
              <div className="reviews-list">
                {Array.from({ length: 5 }, (_, i) => (
                  <div className="review-item" key={i}>
                    <div className="reviewer-info">
                      <img 
                        src={`https://picsum.photos/seed/reviewer${i + 1}/100`} 
                        alt={`Reviewer ${i + 1}`} 
                        className="reviewer-avatar"
                      />
                      <div className="reviewer-details">
                        <div className="reviewer-name">{getRandomName()}</div>
                        <div className="review-date">{getRandomDate()}</div>
                      </div>
                    </div>
                    <div className="review-rating">
                      {[1, 2, 3, 4, 5].map(star => {
                        const rating = Math.floor(Math.random() * 2) + 4; // Random rating between 4-5
                        return (
                          <span key={star} className={star <= rating ? 'star filled' : 'star'}>★</span>
                        );
                      })}
                    </div>
                    <div className="review-content">
                      <p>{getRandomReview()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper functions for generating random data
function getRandomName() {
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson'];
  
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function getRandomEmail() {
  const name = getRandomName().toLowerCase().replace(' ', '.') + Math.floor(Math.random() * 100);
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
  return `${name}@${domains[Math.floor(Math.random() * domains.length)]}`;
}

function getRandomDate(recent = false) {
  const start = recent ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) : new Date(2023, 0, 1);
  const end = new Date();
  
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getRandomReview() {
  const reviews = [
    "This course exceeded my expectations. The instructor explains complex concepts in a way that's easy to understand.",
    "Great content and well-structured lessons. I learned a lot and can apply these skills immediately.",
    "Very informative and practical. The hands-on projects really helped solidify my understanding.",
    "Excellent course! The instructor is knowledgeable and engaging. I highly recommend it.",
    "This course provided exactly what I needed to advance my skills. The materials are comprehensive and up-to-date."
  ];
  
  return reviews[Math.floor(Math.random() * reviews.length)];
}

export default CourseDetail;
