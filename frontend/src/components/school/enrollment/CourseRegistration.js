import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FaBook, FaCalendarAlt, FaCheck, FaExclamationTriangle, FaSearch, FaSpinner, FaTimes, FaUserGraduate } from 'react-icons/fa';
import { getCourses, getStudents, enrollStudentsInCourse } from '../../../services/schoolService';
import '../students/school-students.css';

/**
 * CourseRegistration component allows administrators to register students for courses
 * with filtering, search, and detailed course information.
 */
const CourseRegistration = () => {
  const { t } = useTranslation(['courses', 'common']);
  
  // State for courses and students
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  
  // UI state
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Search and filter state
  const [courseSearchTerm, setCourseSearchTerm] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [studentFilter, setStudentFilter] = useState('all');

  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Load courses and students from API
  useEffect(() => {
    const fetchData = async () => {
      setError(null);
      
      try {
        // Fetch courses
        setIsLoadingCourses(true);
        const coursesData = await getCourses();
        setCourses(coursesData || []);
        setIsLoadingCourses(false);
        
        // Fetch students
        setIsLoadingStudents(true);
        const studentsData = await getStudents();
        setStudents(studentsData || []);
        setIsLoadingStudents(false);
      } catch (err) {
        console.error('Error fetching data for course registration:', err);
        setError(t('errors.loadFailed', 'Failed to load necessary data. Please try again.', { ns: 'common' }));
        setIsLoadingCourses(false);
        setIsLoadingStudents(false);
      }
    };
    
    fetchData();
  }, [t]);

  // Filter courses based on search term and filter
  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      (course.title?.toLowerCase().includes(courseSearchTerm.toLowerCase()) || 
       course.code?.toLowerCase().includes(courseSearchTerm.toLowerCase()));
    
    if (courseFilter === 'all') return matchesSearch;
    if (courseFilter === 'active') return matchesSearch && course.status === 'active';
    if (courseFilter === 'upcoming') return matchesSearch && course.status === 'upcoming';
    if (courseFilter === 'archived') return matchesSearch && course.status === 'archived';
    
    return matchesSearch;
  });

  // Filter students based on search term and filter
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      (student.name?.toLowerCase().includes(studentSearchTerm.toLowerCase()) || 
       student.email?.toLowerCase().includes(studentSearchTerm.toLowerCase()));
    
    if (studentFilter === 'all') return matchesSearch;
    
    // If a course is selected, filter by enrollment status in that course
    if (selectedCourse) {
      const isEnrolled = student.enrolledCourses?.some(
        courseId => courseId === selectedCourse.id
      );
      
      if (studentFilter === 'enrolled') return matchesSearch && isEnrolled;
      if (studentFilter === 'not-enrolled') return matchesSearch && !isEnrolled;
    } else {
      if (studentFilter === 'enrolled') return matchesSearch && (student.enrolledCourses?.length > 0);
      if (studentFilter === 'not-enrolled') return matchesSearch && (!student.enrolledCourses || student.enrolledCourses.length === 0);
    }
    
    return matchesSearch;
  });

  // Toggle student selection
  const toggleStudentSelection = useCallback((studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  }, []);

  // Select all visible students
  const selectAllVisibleStudents = useCallback(() => {
    const visibleStudentIds = filteredStudents.map(student => student.id);
    setSelectedStudents(visibleStudentIds);
  }, [filteredStudents]);

  // Clear all student selections
  const clearStudentSelection = useCallback(() => {
    setSelectedStudents([]);
  }, []);

  // Handle course selection
  const handleCourseSelection = useCallback((course) => {
    setSelectedCourse(course);
    setSelectedStudents([]);
  }, []);

  // Handle student registration
  const handleRegisterStudents = async () => {
    if (!selectedCourse) {
      setError(t('registration.selectCourse', 'Please select a course', { ns: 'courses' }));
      return;
    }
    
    if (selectedStudents.length === 0) {
      setError(t('registration.selectStudents', 'Please select at least one student', { ns: 'courses' }));
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Enroll selected students in the selected course
      await enrollStudentsInCourse(selectedCourse.id, selectedStudents);
      
      // Show success message
      setSuccessMessage(
        t('registration.success', 'Successfully registered {{count}} students for {{course}}', { 
          count: selectedStudents.length,
          course: selectedCourse.title,
          ns: 'courses' 
        })
      );
      
      // Reset selections
      setSelectedStudents([]);
      
      // Refresh student and course data
      const [updatedStudents, updatedCourses] = await Promise.all([
        getStudents(),
        getCourses()
      ]);
      
      setStudents(updatedStudents || []);
      setCourses(updatedCourses || []);
    } catch (err) {
      console.error('Error registering students:', err);
      setError(t('errors.registerFailed', 'Failed to register students. Please try again.', { ns: 'common' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (isLoadingCourses || isLoadingStudents) {
    return (
      <div className="loading-container" role="status" aria-live="polite">
        <FaSpinner className="spinner" aria-hidden="true" />
        <p>{t('status.loading', 'Loading data...', { ns: 'common' })}</p>
      </div>
    );
  }
  
  // Error state (when no data is available)
  if (error && !students.length && !courses.length) {
    return (
      <div className="error-container" role="alert">
        <FaExclamationTriangle className="error-icon" aria-hidden="true" />
        <h2>{t('status.error', 'Error', { ns: 'common' })}</h2>
        <p>{error}</p>
        <button 
          className="retry-button" 
          onClick={() => {
            window.location.reload();
          }}
          aria-label={t('actions.retry', 'Retry loading data', { ns: 'common' })}
        >
          {t('actions.retry', 'Retry', { ns: 'common' })}
        </button>
      </div>
    );
  }

  return (
    <div className="course-registration-container">
      <div className="page-header">
        <h1 className="page-title">{t('registration.title', 'Course Registration', { ns: 'courses' })}</h1>
        <p className="page-description">
          {t('registration.description', 'Register students for courses by selecting a course and the students you want to enroll.', { ns: 'courses' })}
        </p>
      </div>
      
      {/* Success Message */}
      {successMessage && (
        <div className="success-message" role="status" aria-live="polite">
          <FaCheck className="success-icon" aria-hidden="true" />
          <span>{successMessage}</span>
          <button 
            className="close-button" 
            onClick={() => setSuccessMessage('')}
            aria-label={t('actions.dismiss', 'Dismiss message', { ns: 'common' })}
          >
            <FaTimes aria-hidden="true" />
            <span className="sr-only">{t('actions.dismiss', 'Dismiss', { ns: 'common' })}</span>
          </button>
        </div>
      )}
      
      {/* Error Message (inline) */}
      {error && (students.length > 0 || courses.length > 0) && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle className="error-icon" aria-hidden="true" />
          <span>{error}</span>
          <button 
            className="close-button" 
            onClick={() => setError(null)}
            aria-label={t('actions.dismiss', 'Dismiss error message', { ns: 'common' })}
          >
            <FaTimes aria-hidden="true" />
            <span className="sr-only">{t('actions.dismiss', 'Dismiss', { ns: 'common' })}</span>
          </button>
        </div>
      )}

      <div className="registration-container">
        {/* Course Selection Panel */}
        <div className="course-selection-panel">
          <h2>{t('registration.selectCourse', 'Select a Course', { ns: 'courses' })}</h2>
          
          <div className="search-filter-container">
            <div className="search-box">
              <FaSearch className="search-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder={t('actions.searchCourses', 'Search courses...', { ns: 'common' })}
                value={courseSearchTerm}
                onChange={(e) => setCourseSearchTerm(e.target.value)}
                aria-label={t('actions.searchCourses', 'Search courses', { ns: 'common' })}
              />
            </div>
            
            <div className="filter-dropdown">
              <label htmlFor="course-filter">{t('filters.status', 'Status:', { ns: 'common' })}</label>
              <select
                id="course-filter"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label={t('filters.courseStatus', 'Filter courses by status', { ns: 'common' })}
              >
                <option value="all">{t('filters.all', 'All', { ns: 'common' })}</option>
                <option value="active">{t('filters.active', 'Active', { ns: 'common' })}</option>
                <option value="upcoming">{t('filters.upcoming', 'Upcoming', { ns: 'common' })}</option>
                <option value="archived">{t('filters.archived', 'Archived', { ns: 'common' })}</option>
              </select>
            </div>
          </div>
          
          <div className="courses-list">
            {filteredCourses.length === 0 ? (
              <div className="no-results">{t('status.noCoursesFound', 'No courses found', { ns: 'common' })}</div>
            ) : (
              filteredCourses.map(course => (
                <div 
                  key={course.id}
                  className={`course-item ${selectedCourse?.id === course.id ? 'selected' : ''}`}
                  onClick={() => handleCourseSelection(course)}
                >
                  <div className="course-icon">
                    <FaBook aria-hidden="true" />
                  </div>
                  <div className="course-details">
                    <h3>{course.title}</h3>
                    <div className="course-meta">
                      <span className="course-code">{course.code}</span>
                      <span className={`course-status status-${course.status}`}>
                        {t(`status.${course.status}`, course.status, { ns: 'courses' })}
                      </span>
                    </div>
                    {course.startDate && (
                      <div className="course-dates">
                        <FaCalendarAlt aria-hidden="true" />
                        <span>{new Date(course.startDate).toLocaleDateString()}</span>
                        {course.endDate && (
                          <>
                            <span> - </span>
                            <span>{new Date(course.endDate).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Student Selection Panel */}
        <div className="student-selection-panel">
          <h2>
            {selectedCourse 
              ? t('registration.selectStudentsForCourse', 'Select Students for {{course}}', { course: selectedCourse.title, ns: 'courses' })
              : t('registration.selectStudents', 'Select Students', { ns: 'courses' })}
          </h2>
          
          <div className="search-filter-container">
            <div className="search-box">
              <FaSearch className="search-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder={t('actions.searchStudents', 'Search students...', { ns: 'common' })}
                value={studentSearchTerm}
                onChange={(e) => setStudentSearchTerm(e.target.value)}
                aria-label={t('actions.searchStudents', 'Search students', { ns: 'common' })}
              />
            </div>
            
            <div className="filter-dropdown">
              <label htmlFor="student-filter">{t('filters.enrollment', 'Enrollment:', { ns: 'common' })}</label>
              <select
                id="student-filter"
                value={studentFilter}
                onChange={(e) => setStudentFilter(e.target.value)}
                aria-label={t('filters.studentEnrollment', 'Filter students by enrollment status', { ns: 'common' })}
              >
                <option value="all">{t('filters.all', 'All', { ns: 'common' })}</option>
                <option value="enrolled">{t('filters.enrolled', 'Enrolled', { ns: 'common' })}</option>
                <option value="not-enrolled">{t('filters.notEnrolled', 'Not Enrolled', { ns: 'common' })}</option>
              </select>
            </div>
          </div>
          
          <div className="selection-actions">
            <button 
              className="btn btn-sm btn-outline"
              onClick={selectAllVisibleStudents}
              disabled={filteredStudents.length === 0}
              aria-label={t('actions.selectAll', 'Select all visible students', { ns: 'common' })}
            >
              {t('actions.selectAll', 'Select All', { ns: 'common' })}
            </button>
            <button 
              className="btn btn-sm btn-outline"
              onClick={clearStudentSelection}
              disabled={selectedStudents.length === 0}
              aria-label={t('actions.clearSelection', 'Clear student selection', { ns: 'common' })}
            >
              {t('actions.clearSelection', 'Clear Selection', { ns: 'common' })}
            </button>
          </div>
          
          <div className="students-list">
            {filteredStudents.length === 0 ? (
              <div className="no-results">{t('status.noStudentsFound', 'No students found', { ns: 'common' })}</div>
            ) : (
              filteredStudents.map(student => {
                const isSelected = selectedStudents.includes(student.id);
                const isEnrolled = selectedCourse && student.enrolledCourses?.some(
                  courseId => courseId === selectedCourse.id
                );
                
                return (
                  <div 
                    key={student.id}
                    className={`student-item ${isSelected ? 'selected' : ''} ${isEnrolled ? 'enrolled' : ''}`}
                    onClick={() => toggleStudentSelection(student.id)}
                  >
                    <div className="checkbox">
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => {}} // Handled by the onClick on the parent div
                        aria-label={t('actions.selectStudent', 'Select {{name}}', { name: student.name, ns: 'common' })}
                      />
                    </div>
                    <div className="student-icon">
                      <FaUserGraduate aria-hidden="true" />
                    </div>
                    <div className="student-details">
                      <h3>{student.name}</h3>
                      <div className="student-email">{student.email}</div>
                      {isEnrolled && (
                        <div className="enrollment-badge">
                          {t('status.alreadyEnrolled', 'Already Enrolled', { ns: 'courses' })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      
      {/* Registration Action */}
      <div className="registration-actions">
        <button 
          className="btn btn-primary"
          onClick={handleRegisterStudents}
          disabled={isSubmitting || !selectedCourse || selectedStudents.length === 0}
          aria-label={t('registration.registerStudents', 'Register selected students', { ns: 'courses' })}
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="icon spinner" aria-hidden="true" /> 
              {t('status.processing', 'Processing...', { ns: 'common' })}
            </>
          ) : (
            <>
              {t('registration.registerStudents', 'Register Students', { ns: 'courses' })}
            </>
          )}
        </button>
        
        <div className="selection-summary">
          {selectedCourse && (
            <div className="selected-course">
              <strong>{t('registration.selectedCourse', 'Selected Course:', { ns: 'courses' })}</strong> {selectedCourse.title}
            </div>
          )}
          <div className="selected-students">
            <strong>{t('registration.selectedStudents', 'Selected Students:', { ns: 'courses' })}</strong> {selectedStudents.length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseRegistration;
