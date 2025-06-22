import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaBook, 
  FaGraduationCap, 
  FaCheck, 
  FaExclamationTriangle, 
  FaSearch, 
  FaSpinner, 
  FaTimes, 
  FaEdit, 
  FaTrash,
  FaPlus,
  FaSave
} from 'react-icons/fa';
import { 
  getCourses, 
  getStudents
} from '../../../services/schoolService';
import gradingService from '../../../services/gradingService';
import '../students/school-students.css';

/**
 * GradingSystem component allows teachers and administrators to manage student grades
 * with features like grade submission, editing, and viewing grade history.
 */
const GradingSystem = () => {
  const { t } = useTranslation(['courses', 'common']);
  
  // Data state
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [gradingScales, setGradingScales] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Form state for creating/editing grades
  const [gradeForm, setGradeForm] = useState({
    studentId: '',
    courseId: '',
    assignmentName: '',
    score: '',
    maxScore: '',
    weight: '',
    comments: '',
    gradingScaleId: ''
  });
  const [editingGradeId, setEditingGradeId] = useState(null);
  
  // UI state
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isLoadingGrades, setIsLoadingGrades] = useState(true);
  const [isLoadingScales, setIsLoadingScales] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showGradeForm, setShowGradeForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [gradeToDelete, setGradeToDelete] = useState(null);
  
  // Search and filter state
  const [courseSearchTerm, setCourseSearchTerm] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  
  // Reset form to default values
  const resetForm = useCallback(() => {
    setGradeForm({
      studentId: selectedStudent?.id || '',
      courseId: selectedCourse?.id || '',
      assignmentName: '',
      score: '',
      maxScore: '100',
      weight: '1',
      comments: '',
      gradingScaleId: gradingScales[0]?.id || ''
    });
  }, [selectedStudent, selectedCourse, gradingScales]);

  // Handle grade submission (create or update)
  const handleSubmitGrade = async () => {
    // Validate form
    if (!gradeForm.studentId || !gradeForm.courseId || !gradeForm.assignmentName || 
        !gradeForm.score || !gradeForm.maxScore || !gradeForm.weight) {
      setError(t('errors.missingFields', 'Please fill in all required fields.', { ns: 'common' }));
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Prepare grade data
      const gradeData = {
        studentId: gradeForm.studentId,
        courseId: gradeForm.courseId,
        assignmentName: gradeForm.assignmentName,
        score: parseFloat(gradeForm.score),
        maxScore: parseFloat(gradeForm.maxScore),
        weight: parseFloat(gradeForm.weight),
        comments: gradeForm.comments,
        gradingScaleId: gradeForm.gradingScaleId,
        submittedDate: new Date().toISOString()
      };
      
      if (editingGradeId) {
        // Update existing grade
        await gradingService.updateGrade(editingGradeId, gradeData);
        setSuccessMessage(t('grading.gradeUpdated', 'Grade updated successfully', { ns: 'courses' }));
      } else {
        // Create new grade
        await gradingService.submitGrade(gradeData);
        setSuccessMessage(t('grading.gradeAdded', 'Grade added successfully', { ns: 'courses' }));
      }
      
      // Refresh grades
      const params = { courseId: selectedCourse.id };
      if (selectedStudent) {
        params.studentId = selectedStudent.id;
      }
      
      const updatedGrades = await gradingService.getGrades(params);
      setGrades(updatedGrades || []);
      
      // Close the form
      setShowGradeForm(false);
    } catch (err) {
      console.error('Error submitting grade:', err);
      setError(t('errors.gradeSaveFailed', 'Failed to save grade. Please try again.', { ns: 'common' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle grade deletion
  const handleDeleteGrade = async () => {
    if (!gradeToDelete) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      await gradingService.deleteGrade(gradeToDelete.id);
      
      // Refresh grades
      const params = { courseId: selectedCourse.id };
      if (selectedStudent) {
        params.studentId = selectedStudent.id;
      }
      
      const updatedGrades = await gradingService.getGrades(params);
      setGrades(updatedGrades || []);
      
      setSuccessMessage(t('grading.gradeDeleted', 'Grade deleted successfully', { ns: 'courses' }));
      setShowDeleteConfirm(false);
    } catch (err) {
      console.error('Error deleting grade:', err);
      setError(t('errors.deleteGradeFailed', 'Failed to delete grade. Please try again.', { ns: 'common' }));
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Auto-dismiss success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Load data from API
  useEffect(() => {
    const fetchData = async () => {
      setError(null);
      
      try {
        // Fetch courses
        setIsLoadingCourses(true);
        const coursesData = await getCourses();
        setCourses(coursesData || []);
        setIsLoadingCourses(false);
        
        // Fetch grading scales
        setIsLoadingScales(true);
        const scalesData = await gradingService.getGradingScales();
        setGradingScales(scalesData || []);
        setIsLoadingScales(false);
        
        // Fetch students (only if no course is selected)
        if (!selectedCourse) {
          setIsLoadingStudents(true);
          const studentsData = await getStudents();
          setStudents(studentsData || []);
          setIsLoadingStudents(false);
        }
      } catch (err) {
        console.error('Error fetching data for grading system:', err);
        setError(t('errors.loadFailed', 'Failed to load necessary data. Please try again.', { ns: 'common' }));
        setIsLoadingCourses(false);
        setIsLoadingStudents(false);
        setIsLoadingScales(false);
      }
    };
    
    fetchData();
  }, [t, selectedCourse]);
  
  // Fetch grades when course or student selection changes
  useEffect(() => {
    const fetchGrades = async () => {
      if (!selectedCourse) return;
      
      setIsLoadingGrades(true);
      setError(null);
      
      try {
        const params = { courseId: selectedCourse.id };
        if (selectedStudent) {
          params.studentId = selectedStudent.id;
        }
        
        const gradesData = await gradingService.getGrades(params);
        setGrades(gradesData || []);
      } catch (err) {
        console.error('Error fetching grades:', err);
        setError(t('errors.gradesLoadFailed', 'Failed to load grades. Please try again.', { ns: 'common' }));
      } finally {
        setIsLoadingGrades(false);
      }
    };
    
    fetchGrades();
  }, [t, selectedCourse, selectedStudent]);
  
  // Fetch students for a specific course
  const fetchStudentsForCourse = useCallback(async (courseId) => {
    if (!courseId) return;
    
    setIsLoadingStudents(true);
    setError(null);
    
    try {
      const studentsData = await getStudents({ courseId });
      setStudents(studentsData || []);
    } catch (err) {
      console.error('Error fetching students for course:', err);
      setError(t('errors.studentsLoadFailed', 'Failed to load students. Please try again.', { ns: 'common' }));
    } finally {
      setIsLoadingStudents(false);
    }
  }, [t]);

  // Filter courses based on search term
  const filteredCourses = courses.filter(course => 
    course.title?.toLowerCase().includes(courseSearchTerm.toLowerCase()) || 
    course.code?.toLowerCase().includes(courseSearchTerm.toLowerCase())
  );

  // Filter students based on search term
  const filteredStudents = students.filter(student => 
    student.name?.toLowerCase().includes(studentSearchTerm.toLowerCase()) || 
    student.email?.toLowerCase().includes(studentSearchTerm.toLowerCase())
  );

  // Loading state
  if ((isLoadingCourses && courses.length === 0) || 
      (isLoadingScales && gradingScales.length === 0)) {
    return (
      <div className="loading-container" role="status" aria-live="polite">
        <FaSpinner className="spinner" aria-hidden="true" />
        <p>{t('status.loading', 'Loading data...', { ns: 'common' })}</p>
      </div>
    );
  }
  
  // Error state (when no data is available)
  if (error && !courses.length) {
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
    <div className="grading-system-container">
      <div className="page-header">
        <h1 className="page-title">{t('grading.title', 'Grading System', { ns: 'courses' })}</h1>
        <p className="page-description">
          {t('grading.description', 'Manage student grades, assignments, and view grade history.', { ns: 'courses' })}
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
      {error && courses.length > 0 && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle className="error-icon" aria-hidden="true" />
          <span>{error}</span>
          <button 
            className="close-button" 
            onClick={() => setError(null)}
            aria-label={t('actions.dismiss', 'Dismiss message', { ns: 'common' })}
          >
            <FaTimes aria-hidden="true" />
            <span className="sr-only">{t('actions.dismiss', 'Dismiss', { ns: 'common' })}</span>
          </button>
        </div>
      )}
      
      <div className="grading-system-content">
        {/* Course Selection */}
        <div className="course-selection-section">
          <h2>{t('grading.selectCourse', 'Select Course', { ns: 'courses' })}</h2>
          
          <div className="search-bar">
            <FaSearch className="search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder={t('actions.searchCourses', 'Search courses...', { ns: 'common' })}
              value={courseSearchTerm}
              onChange={(e) => setCourseSearchTerm(e.target.value)}
              aria-label={t('actions.searchCourses', 'Search courses', { ns: 'common' })}
            />
          </div>
          
          <div className="courses-list" role="listbox" aria-label={t('grading.coursesList', 'Available courses', { ns: 'courses' })}>
            {isLoadingCourses ? (
              <div className="loading-indicator">
                <FaSpinner className="spinner" aria-hidden="true" />
                <span>{t('status.loading', 'Loading...', { ns: 'common' })}</span>
              </div>
            ) : filteredCourses.length === 0 ? (
              <p className="no-results">{t('status.noCoursesFound', 'No courses found', { ns: 'common' })}</p>
            ) : (
              filteredCourses.map(course => (
                <div 
                  key={course.id}
                  className={`course-item ${selectedCourse?.id === course.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedCourse(course);
                    setSelectedStudent(null);
                    fetchStudentsForCourse(course.id);
                  }}
                  role="option"
                  aria-selected={selectedCourse?.id === course.id}
                >
                  <div className="course-info">
                    <h3 className="course-title">{course.title}</h3>
                    <p className="course-code">{course.code}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Student Selection (only visible when a course is selected) */}
        {selectedCourse && (
          <div className="student-selection-section">
            <h2>{t('grading.selectStudent', 'Select Student', { ns: 'courses' })}</h2>
            
            <div className="search-bar">
              <FaSearch className="search-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder={t('actions.searchStudents', 'Search students...', { ns: 'common' })}
                value={studentSearchTerm}
                onChange={(e) => setStudentSearchTerm(e.target.value)}
                aria-label={t('actions.searchStudents', 'Search students', { ns: 'common' })}
              />
            </div>
            
            <div className="students-list" role="listbox" aria-label={t('grading.studentsList', 'Enrolled students', { ns: 'courses' })}>
              {isLoadingStudents ? (
                <div className="loading-indicator">
                  <FaSpinner className="spinner" aria-hidden="true" />
                  <span>{t('status.loading', 'Loading...', { ns: 'common' })}</span>
                </div>
              ) : filteredStudents.length === 0 ? (
                <p className="no-results">{t('status.noStudentsFound', 'No students found', { ns: 'common' })}</p>
              ) : (
                <>
                  {/* Option to view all students */}
                  <div 
                    className={`student-item ${selectedStudent === null ? 'selected' : ''}`}
                    onClick={() => setSelectedStudent(null)}
                    role="option"
                    aria-selected={selectedStudent === null}
                  >
                    <div className="student-info">
                      <h3>{t('grading.allStudents', 'All Students', { ns: 'courses' })}</h3>
                      <p>{t('grading.viewAllGrades', 'View grades for all students', { ns: 'courses' })}</p>
                    </div>
                  </div>
                  
                  {/* Individual students */}
                  {filteredStudents.map(student => (
                    <div 
                      key={student.id}
                      className={`student-item ${selectedStudent?.id === student.id ? 'selected' : ''}`}
                      onClick={() => setSelectedStudent(student)}
                      role="option"
                      aria-selected={selectedStudent?.id === student.id}
                    >
                      <div className="student-info">
                        <h3>{student.name}</h3>
                        <p>{student.email}</p>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Grades Display (only visible when a course is selected) */}
      {selectedCourse && (
        <div className="grades-display-section">
          <div className="grades-header">
            <h2>
              {selectedStudent
                ? t('grading.studentGrades', 'Grades for {{name}}', { name: selectedStudent.name, ns: 'courses' })
                : t('grading.courseGrades', 'Grades for {{course}}', { course: selectedCourse.title, ns: 'courses' })}
            </h2>
            
            <button 
              className="add-grade-button"
              onClick={() => {
                setGradeForm({
                  studentId: selectedStudent?.id || '',
                  courseId: selectedCourse.id,
                  assignmentName: '',
                  score: '',
                  maxScore: '100',
                  weight: '1',
                  comments: '',
                  gradingScaleId: gradingScales[0]?.id || ''
                });
                setEditingGradeId(null);
                setShowGradeForm(true);
              }}
              aria-label={t('grading.addGrade', 'Add new grade', { ns: 'courses' })}
            >
              <FaPlus aria-hidden="true" />
              {t('grading.addGrade', 'Add Grade', { ns: 'courses' })}
            </button>
          </div>
          
          {/* Grade Filter */}
          <div className="grade-filter">
            <label htmlFor="grade-filter">{t('grading.filterBy', 'Filter by:', { ns: 'courses' })}</label>
            <select 
              id="grade-filter"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              aria-label={t('grading.filterGrades', 'Filter grades', { ns: 'courses' })}
            >
              <option value="all">{t('grading.allGrades', 'All Grades', { ns: 'courses' })}</option>
              <option value="recent">{t('grading.recentGrades', 'Recent Grades', { ns: 'courses' })}</option>
              <option value="highest">{t('grading.highestGrades', 'Highest Grades', { ns: 'courses' })}</option>
              <option value="lowest">{t('grading.lowestGrades', 'Lowest Grades', { ns: 'courses' })}</option>
            </select>
          </div>
          
          {/* Grades Table */}
          <div className="grades-table-container">
            {isLoadingGrades ? (
              <div className="loading-indicator">
                <FaSpinner className="spinner" aria-hidden="true" />
                <span>{t('status.loading', 'Loading grades...', { ns: 'common' })}</span>
              </div>
            ) : grades.length === 0 ? (
              <div className="no-grades">
                <p>{t('grading.noGrades', 'No grades found for this selection.', { ns: 'courses' })}</p>
                <button 
                  className="add-grade-button"
                  onClick={() => {
                    setGradeForm({
                      studentId: selectedStudent?.id || '',
                      courseId: selectedCourse.id,
                      assignmentName: '',
                      score: '',
                      maxScore: '100',
                      weight: '1',
                      comments: '',
                      gradingScaleId: gradingScales[0]?.id || ''
                    });
                    setEditingGradeId(null);
                    setShowGradeForm(true);
                  }}
                  aria-label={t('grading.addFirstGrade', 'Add first grade', { ns: 'courses' })}
                >
                  {t('grading.addFirstGrade', 'Add First Grade', { ns: 'courses' })}
                </button>
              </div>
            ) : (
              <table className="grades-table" aria-label={t('grading.gradesTable', 'Student grades', { ns: 'courses' })}>
                <thead>
                  <tr>
                    {!selectedStudent && <th>{t('grading.student', 'Student', { ns: 'courses' })}</th>}
                    <th>{t('grading.assignment', 'Assignment', { ns: 'courses' })}</th>
                    <th>{t('grading.score', 'Score', { ns: 'courses' })}</th>
                    <th>{t('grading.percentage', 'Percentage', { ns: 'courses' })}</th>
                    <th>{t('grading.weight', 'Weight', { ns: 'courses' })}</th>
                    <th>{t('grading.submittedDate', 'Submitted', { ns: 'courses' })}</th>
                    <th>{t('grading.actions', 'Actions', { ns: 'courses' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map(grade => {
                    const percentage = (grade.score / grade.maxScore) * 100;
                    const formattedDate = new Date(grade.submittedDate).toLocaleDateString();
                    
                    return (
                      <tr key={grade.id}>
                        {!selectedStudent && <td>{grade.studentName}</td>}
                        <td>{grade.assignmentName}</td>
                        <td>{`${grade.score}/${grade.maxScore}`}</td>
                        <td>{`${percentage.toFixed(1)}%`}</td>
                        <td>{grade.weight}</td>
                        <td>{formattedDate}</td>
                        <td className="action-buttons">
                          <button
                            className="edit-button"
                            onClick={() => {
                              setGradeForm({
                                studentId: grade.studentId,
                                courseId: grade.courseId,
                                assignmentName: grade.assignmentName,
                                score: grade.score.toString(),
                                maxScore: grade.maxScore.toString(),
                                weight: grade.weight.toString(),
                                comments: grade.comments || '',
                                gradingScaleId: grade.gradingScaleId || gradingScales[0]?.id || ''
                              });
                              setEditingGradeId(grade.id);
                              setShowGradeForm(true);
                            }}
                            aria-label={t('actions.edit', 'Edit grade', { ns: 'common' })}
                          >
                            <FaEdit aria-hidden="true" />
                          </button>
                          <button
                            className="delete-button"
                            onClick={() => {
                              setGradeToDelete(grade);
                              setShowDeleteConfirm(true);
                            }}
                            aria-label={t('actions.delete', 'Delete grade', { ns: 'common' })}
                          >
                            <FaTrash aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
      
      {/* Grade Form Modal */}
      {showGradeForm && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="grade-form-title">
          <div className="modal-content">
            <div className="modal-header">
              <h2 id="grade-form-title">
                {editingGradeId
                  ? t('grading.editGrade', 'Edit Grade', { ns: 'courses' })
                  : t('grading.addNewGrade', 'Add New Grade', { ns: 'courses' })}
              </h2>
              <button 
                className="close-button" 
                onClick={() => setShowGradeForm(false)}
                aria-label={t('actions.close', 'Close modal', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              handleSubmitGrade();
            }}>
              {/* Student Selection (if no student is selected) */}
              {!selectedStudent && (
                <div className="form-group">
                  <label htmlFor="studentId">{t('grading.student', 'Student', { ns: 'courses' })}:</label>
                  <select
                    id="studentId"
                    value={gradeForm.studentId}
                    onChange={(e) => setGradeForm({...gradeForm, studentId: e.target.value})}
                    required
                  >
                    <option value="">{t('grading.selectStudent', 'Select a student', { ns: 'courses' })}</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>{student.name}</option>
                    ))}
                  </select>
                </div>
              )}
              
              {/* Assignment Name */}
              <div className="form-group">
                <label htmlFor="assignmentName">{t('grading.assignmentName', 'Assignment Name', { ns: 'courses' })}:</label>
                <input
                  type="text"
                  id="assignmentName"
                  value={gradeForm.assignmentName}
                  onChange={(e) => setGradeForm({...gradeForm, assignmentName: e.target.value})}
                  required
                />
              </div>
              
              {/* Score */}
              <div className="form-group score-group">
                <label htmlFor="score">{t('grading.score', 'Score', { ns: 'courses' })}:</label>
                <div className="score-inputs">
                  <input
                    type="number"
                    id="score"
                    value={gradeForm.score}
                    onChange={(e) => setGradeForm({...gradeForm, score: e.target.value})}
                    min="0"
                    max={gradeForm.maxScore}
                    required
                  />
                  <span className="score-separator">/</span>
                  <input
                    type="number"
                    id="maxScore"
                    value={gradeForm.maxScore}
                    onChange={(e) => setGradeForm({...gradeForm, maxScore: e.target.value})}
                    min="1"
                    required
                  />
                </div>
              </div>
              
              {/* Weight */}
              <div className="form-group">
                <label htmlFor="weight">{t('grading.weight', 'Weight', { ns: 'courses' })}:</label>
                <input
                  type="number"
                  id="weight"
                  value={gradeForm.weight}
                  onChange={(e) => setGradeForm({...gradeForm, weight: e.target.value})}
                  min="0"
                  step="0.1"
                  required
                />
              </div>
              
              {/* Grading Scale */}
              <div className="form-group">
                <label htmlFor="gradingScaleId">{t('grading.gradingScale', 'Grading Scale', { ns: 'courses' })}:</label>
                <select
                  id="gradingScaleId"
                  value={gradeForm.gradingScaleId}
                  onChange={(e) => setGradeForm({...gradeForm, gradingScaleId: e.target.value})}
                  required
                >
                  <option value="">{t('grading.selectScale', 'Select a grading scale', { ns: 'courses' })}</option>
                  {gradingScales.map(scale => (
                    <option key={scale.id} value={scale.id}>{scale.name}</option>
                  ))}
                </select>
              </div>
              
              {/* Comments */}
              <div className="form-group">
                <label htmlFor="comments">{t('grading.comments', 'Comments', { ns: 'courses' })}:</label>
                <textarea
                  id="comments"
                  value={gradeForm.comments}
                  onChange={(e) => setGradeForm({...gradeForm, comments: e.target.value})}
                  rows="3"
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={() => setShowGradeForm(false)}
                >
                  {t('actions.cancel', 'Cancel', { ns: 'common' })}
                </button>
                <button 
                  type="submit" 
                  className="submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="spinner" aria-hidden="true" />
                      {t('status.saving', 'Saving...', { ns: 'common' })}
                    </>
                  ) : (
                    <>
                      <FaSave aria-hidden="true" />
                      {editingGradeId
                        ? t('actions.update', 'Update', { ns: 'common' })
                        : t('actions.save', 'Save', { ns: 'common' })}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && gradeToDelete && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
          <div className="modal-content delete-confirm">
            <div className="modal-header">
              <h2 id="delete-confirm-title">{t('grading.confirmDelete', 'Confirm Deletion', { ns: 'courses' })}</h2>
              <button 
                className="close-button" 
                onClick={() => setShowDeleteConfirm(false)}
                aria-label={t('actions.close', 'Close modal', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <div className="delete-message">
              <FaExclamationTriangle className="warning-icon" aria-hidden="true" />
              <p>
                {t('grading.deleteWarning', 'Are you sure you want to delete the grade for "{{assignment}}"?', { 
                  assignment: gradeToDelete.assignmentName,
                  ns: 'courses' 
                })}
              </p>
              <p className="delete-note">
                {t('grading.deleteNote', 'This action cannot be undone.', { ns: 'courses' })}
              </p>
            </div>
            
            <div className="form-actions">
              <button 
                className="cancel-button"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t('actions.cancel', 'Cancel', { ns: 'common' })}
              </button>
              <button 
                className="delete-button"
                onClick={handleDeleteGrade}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="spinner" aria-hidden="true" />
                    {t('status.deleting', 'Deleting...', { ns: 'common' })}
                  </>
                ) : (
                  <>
                    <FaTrash aria-hidden="true" />
                    {t('actions.delete', 'Delete', { ns: 'common' })}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};



export default GradingSystem;
