import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FaFileUpload, FaCheck, FaExclamationTriangle, FaDownload, FaInfoCircle, FaUsers, FaBook, FaSearch, FaSpinner, FaTimes } from 'react-icons/fa';
import '../students/school-students.css';
import { getStudents, getCourses, enrollStudentsInCourse, processBulkEnrollmentCsv } from '../../../services/schoolService';

const BulkCourseEnrollment = () => {
  const { t, i18n } = useTranslation(['courses', 'common']);
  const [showModal, setShowModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processComplete, setProcessComplete] = useState(false);
  const [processResults, setProcessResults] = useState({
    success: 0,
    errors: 0,
    errorDetails: []
  });
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [studentFilter, setStudentFilter] = useState('all');
  const [error, setError] = useState(null);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');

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
        // Fetch students
        setIsLoadingStudents(true);
        const studentsData = await getStudents();
        setStudents(studentsData || []);
        setIsLoadingStudents(false);
        
        // Fetch courses
        setIsLoadingCourses(true);
        const coursesData = await getCourses();
        setCourses(coursesData || []);
        setIsLoadingCourses(false);
      } catch (err) {
        console.error('Error fetching data for bulk enrollment:', err);
        setError(t('errors.loadFailed', 'Failed to load necessary data. Please try again.', { ns: 'common' }));
        setIsLoadingStudents(false);
        setIsLoadingCourses(false);
      }
    };
    
    fetchData();
  }, [t]);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setCsvFile(e.target.files[0]);
      setError(null); // Clear any previous errors
    }
  };

  const handleUpload = async () => {
    if (!csvFile) return;

    setIsProcessing(true);
    setError(null);
    
    try {
      // Create a FormData object to send the file
      const formData = new FormData();
      formData.append('file', csvFile);
      
      // Process the CSV file through the API
      const results = await processBulkEnrollmentCsv(formData);
      
      setProcessResults(results || {
        success: 0,
        errors: 0,
        errorDetails: []
      });
      setProcessComplete(true);
      
      // Show success message if there were successful enrollments
      if (results && results.success > 0) {
        setSuccessMessage(t('enrollment.csvSuccess', '{{count}} students successfully enrolled from CSV', { 
          count: results.success,
          ns: 'courses' 
        }));
      }
    } catch (err) {
      console.error('Error processing CSV file:', err);
      setError(t('errors.csvProcessFailed', 'Failed to process the CSV file. Please check the format and try again.', { ns: 'common' }));
    } finally {
      setIsProcessing(false);
    }
  };

  // Generate and download CSV template
  const downloadTemplate = useCallback(() => {
    try {
      // Create CSV content with headers
      const headers = ['Student Email', 'Course ID', 'Notes'];
      const csvContent = headers.join(',') + '\n' + 
                        'student@example.com,COURSE123,Optional notes' + '\n' +
                        'another@example.com,COURSE456,More notes';
      
      // Create a blob and download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      
      // Create temporary link and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bulk_enrollment_template.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setSuccessMessage(t('enrollment.templateDownloaded', 'CSV template downloaded successfully', { ns: 'courses' }));
    } catch (error) {
      console.error('Error generating template:', error);
      setError(t('errors.templateFailed', 'Failed to generate CSV template', { ns: 'common' }));
    }
  }, [t]);

  // Clean up object URL when component unmounts or URL changes
  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  const resetUpload = () => {
    setCsvFile(null);
    setProcessComplete(false);
    setProcessResults({
      success: 0,
      errors: 0,
      errorDetails: []
    });
  };

  const closeModal = () => {
    setShowModal(false);
    resetUpload();
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      (student.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
       student.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (studentFilter === 'all') return matchesSearch;
    if (studentFilter === 'enrolled') return matchesSearch && (student.enrolledCourses?.length > 0);
    if (studentFilter === 'not-enrolled') return matchesSearch && (!student.enrolledCourses || student.enrolledCourses.length === 0);
    
    return matchesSearch;
  });

  const toggleStudentSelection = useCallback((studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  }, []);

  const toggleCourseSelection = useCallback((courseId) => {
    setSelectedCourses(prev => {
      if (prev.includes(courseId)) {
        return prev.filter(id => id !== courseId);
      } else {
        return [...prev, courseId];
      }
    });
  }, []);

  const handleBulkEnroll = async () => {
    if (selectedStudents.length === 0 || selectedCourses.length === 0) {
      setError(t('enrollment.selectRequired', 'Please select at least one student and one course', { ns: 'courses' }));
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      // Enroll students in each selected course
      const enrollmentPromises = selectedCourses.map(courseId => 
        enrollStudentsInCourse(courseId, selectedStudents)
      );
      
      await Promise.all(enrollmentPromises);
      
      // Show success message
      setSuccessMessage(
        t('enrollment.success', 'Successfully enrolled {{studentCount}} students in {{courseCount}} courses', { 
          studentCount: selectedStudents.length,
          courseCount: selectedCourses.length,
          ns: 'courses' 
        })
      );
      
      // Reset selections
      setSelectedStudents([]);
      setSelectedCourses([]);
      
      // Refresh student and course data
      const [updatedStudents, updatedCourses] = await Promise.all([
        getStudents(),
        getCourses()
      ]);
      
      setStudents(updatedStudents || []);
      setCourses(updatedCourses || []);
    } catch (err) {
      console.error('Error enrolling students:', err);
      setError(t('errors.enrollFailed', 'Failed to enroll students. Please try again.', { ns: 'common' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingStudents || isLoadingCourses) {
    return (
      <div className="loading-container" role="status" aria-live="polite">
        <FaSpinner className="spinner" aria-hidden="true" />
        <p>{t('status.loading', 'Loading data...', { ns: 'common' })}</p>
      </div>
    );
  }
  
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
  
  if (isProcessing) {
    return (
      <div className="loading-container" role="status" aria-live="polite">
        <FaSpinner className="spinner" aria-hidden="true" />
        <p>{t('status.processing', 'Processing your request...', { ns: 'common' })}</p>
      </div>
    );
  }

  return (
    <div className="school-enrollment-system">
      <div className="page-header">
        <h1 className="page-title">{t('enrollment.title', 'Bulk Course Enrollment', { ns: 'courses' })}</h1>
        <p className="page-description">
          {t('enrollment.description', 'Enroll multiple students in courses at once or import enrollments from a CSV file.', { ns: 'courses' })}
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

      <div className="enrollment-actions">
        <div className="action-buttons">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowModal(true)}
            disabled={isSubmitting}
            aria-label={t('enrollment.importCsv', 'Import enrollments from CSV file', { ns: 'courses' })}
          >
            {isSubmitting ? (
              <>
                <FaSpinner className="icon spinner" aria-hidden="true" /> 
                {t('status.processing', 'Processing...', { ns: 'common' })}
              </>
            ) : (
              <>
                <FaFileUpload className="icon" aria-hidden="true" /> 
                {t('enrollment.importCsv', 'Import from CSV', { ns: 'courses' })}
              </>
            )}
          </button>
          <button 
            className="btn btn-success"
            onClick={handleBulkEnroll}
            disabled={isSubmitting || selectedStudents.length === 0 || selectedCourses.length === 0}
            aria-label={t('enrollment.enrollSelected', 'Enroll selected students in selected courses', { ns: 'courses' })}
          >
            {isSubmitting ? (
              <>
                <FaSpinner className="icon spinner" aria-hidden="true" /> 
                {t('status.processing', 'Processing...', { ns: 'common' })}
              </>
            ) : (
              <>
                <FaUsers className="icon" aria-hidden="true" /> 
                {t('enrollment.enrollSelected', 'Enroll Selected', { ns: 'courses' })}
              </>
            )}
          </button>
          <button 
            className="btn btn-outline"
            onClick={downloadTemplate}
            disabled={isSubmitting}
            aria-label={t('enrollment.downloadTemplate', 'Download CSV template file', { ns: 'courses' })}
          >
            <FaDownload className="icon" aria-hidden="true" /> 
            {t('enrollment.downloadTemplate', 'Download Template', { ns: 'courses' })}
          </button>
        </div>

        <div className="search-filter-container">
          <div className="search-box">
            <label htmlFor="student-search" className="sr-only">
              {t('enrollment.searchStudents', 'Search students', { ns: 'courses' })}
            </label>
            <FaSearch className="search-icon" aria-hidden="true" />
            <input
              id="student-search"
              type="text"
              className="search-input"
              placeholder={t('enrollment.searchPlaceholder', 'Search students...', { ns: 'courses' })}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label={t('enrollment.searchStudents', 'Search students by name or email', { ns: 'courses' })}
            />
          </div>
          <div className="filter-dropdown">
            <label htmlFor="student-filter" className="sr-only">
              {t('enrollment.filterStudents', 'Filter students', { ns: 'courses' })}
            </label>
            <select 
              id="student-filter"
              className="filter-select"
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              aria-label={t('enrollment.filterStudents', 'Filter students by enrollment status', { ns: 'courses' })}
            >
              <option value="all">{t('enrollment.filterAll', 'All Students', { ns: 'courses' })}</option>
              <option value="enrolled">{t('enrollment.filterEnrolled', 'Enrolled', { ns: 'courses' })}</option>
              <option value="not-enrolled">{t('enrollment.filterNotEnrolled', 'Not Enrolled', { ns: 'courses' })}</option>
            </select>
          </div>
        </div>
      </div>

      {selectedStudents.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">
            {t('{{count}} students selected', { count: selectedStudents.length })}
          </span>
          <button 
            className="btn btn-sm btn-outline"
            onClick={() => setSelectedStudents([])}
          >
            {t('Clear Selection')}
          </button>
        </div>
      )}

      <div className="enrollment-grid">
        <div className="enrollment-tables">
          <div className="students-table">
            <h2 className="table-title">
              {t('enrollment.students', 'Students', { ns: 'courses' })} 
              <span className="count-badge" aria-label={t('enrollment.studentCount', '{{count}} students', { count: filteredStudents.length, ns: 'courses' })}>
                ({filteredStudents.length})
              </span>
            </h2>
            <div className="table-container">
              <table aria-label={t('enrollment.studentsTable', 'Students available for enrollment', { ns: 'courses' })}>
                <thead>
                  <tr>
                    <th className="checkbox-column">
                      <input 
                        type="checkbox" 
                        id="select-all-students"
                        checked={filteredStudents.length > 0 && selectedStudents.length === filteredStudents.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStudents(filteredStudents.map(student => student.id));
                          } else {
                            setSelectedStudents([]);
                          }
                        }}
                        aria-label={t('enrollment.selectAllStudents', 'Select all students', { ns: 'courses' })}
                      />
                      <label htmlFor="select-all-students" className="sr-only">
                        {t('enrollment.selectAllStudents', 'Select all students', { ns: 'courses' })}
                      </label>
                    </th>
                    <th>{t('enrollment.name', 'Name', { ns: 'courses' })}</th>
                    <th>{t('enrollment.email', 'Email', { ns: 'courses' })}</th>
                    <th>{t('enrollment.enrolledCourses', 'Enrolled Courses', { ns: 'courses' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="empty-message">
                        {searchTerm ? 
                          t('enrollment.noStudentsFound', 'No students match your search.', { ns: 'courses' }) : 
                          t('enrollment.noStudents', 'No students found.', { ns: 'courses' })
                        }
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td className="checkbox-column">
                          <input 
                            type="checkbox" 
                            id={`student-${student.id}`}
                            checked={selectedStudents.includes(student.id)}
                            onChange={() => toggleStudentSelection(student.id)}
                            aria-label={t('enrollment.selectStudent', 'Select {{name}}', { name: student.name, ns: 'courses' })}
                          />
                          <label htmlFor={`student-${student.id}`} className="sr-only">
                            {t('enrollment.selectStudent', 'Select {{name}}', { name: student.name, ns: 'courses' })}
                          </label>
                        </td>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.enrolledCourses?.length || 0}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="courses-table">
            <h2 className="table-title">
              {t('enrollment.courses', 'Courses', { ns: 'courses' })} 
              <span className="count-badge" aria-label={t('enrollment.courseCount', '{{count}} courses', { count: courses.length, ns: 'courses' })}>
                ({courses.length})
              </span>
            </h2>
            <div className="table-container">
              <table aria-label={t('enrollment.coursesTable', 'Courses available for enrollment', { ns: 'courses' })}>
                <thead>
                  <tr>
                    <th className="checkbox-column">
                      <input 
                        type="checkbox" 
                        id="select-all-courses"
                        checked={courses.length > 0 && selectedCourses.length === courses.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCourses(courses.map(course => course.id));
                          } else {
                            setSelectedCourses([]);
                          }
                        }}
                        aria-label={t('enrollment.selectAllCourses', 'Select all courses', { ns: 'courses' })}
                      />
                      <label htmlFor="select-all-courses" className="sr-only">
                        {t('enrollment.selectAllCourses', 'Select all courses', { ns: 'courses' })}
                      </label>
                    </th>
                    <th>{t('enrollment.title', 'Title', { ns: 'courses' })}</th>
                    <th>{t('enrollment.id', 'ID', { ns: 'courses' })}</th>
                    <th>{t('enrollment.enrolledStudents', 'Enrolled Students', { ns: 'courses' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="empty-message">
                        {t('enrollment.noCourses', 'No courses found.', { ns: 'courses' })}
                      </td>
                    </tr>
                  ) : (
                    courses.map(course => (
                      <tr key={course.id}>
                        <td className="checkbox-column">
                          <input 
                            type="checkbox" 
                            id={`course-${course.id}`}
                            checked={selectedCourses.includes(course.id)}
                            onChange={() => toggleCourseSelection(course.id)}
                            aria-label={t('enrollment.selectCourse', 'Select {{title}}', { title: course.title, ns: 'courses' })}
                          />
                          <label htmlFor={`course-${course.id}`} className="sr-only">
                            {t('enrollment.selectCourse', 'Select {{title}}', { title: course.title, ns: 'courses' })}
                          </label>
                        </td>
                        <td>{course.title}</td>
                        <td>{course.courseId}</td>
                        <td>{course.enrolledStudents || 0}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* CSV Upload Modal */}
      {showModal && (
        <div 
          className="modal-overlay" 
          role="dialog" 
          aria-labelledby="csv-modal-title" 
          aria-modal="true"
        >
          <div className="modal-container">
            <div className="modal-header">
              <h2 id="csv-modal-title">
                {processComplete 
                  ? t('enrollment.importResults', 'Import Results', { ns: 'courses' }) 
                  : t('enrollment.importFromCsv', 'Import Students from CSV', { ns: 'courses' })}
              </h2>
              <button 
                className="close-button" 
                onClick={closeModal}
                aria-label={t('actions.close', 'Close modal', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
                <span className="sr-only">{t('actions.close', 'Close', { ns: 'common' })}</span>
              </button>
            </div>
            <div className="modal-body">
              {!isProcessing && !processComplete && (
                <div className="upload-instructions">
                  <div className="instruction-item">
                    <div className="instruction-icon" aria-hidden="true">1</div>
                    <div className="instruction-text">
                      <h3>{t('enrollment.downloadTemplateTitle', 'Download Template', { ns: 'courses' })}</h3>
                      <p>{t('enrollment.downloadTemplateDesc', 'Start by downloading our CSV template with the correct format.', { ns: 'courses' })}</p>
                      <button 
                        className="btn btn-outline btn-sm" 
                        onClick={downloadTemplate}
                        aria-label={t('enrollment.downloadTemplate', 'Download CSV template file', { ns: 'courses' })}
                      >
                        <FaDownload className="icon" aria-hidden="true" /> 
                        {t('enrollment.downloadTemplate', 'Download Template', { ns: 'courses' })}
                      </button>
                    </div>
                  </div>
                  
                  <div className="instruction-item">
                    <div className="instruction-icon" aria-hidden="true">2</div>
                    <div className="instruction-text">
                      <h3>{t('enrollment.fillDataTitle', 'Fill in Your Data', { ns: 'courses' })}</h3>
                      <p>{t('enrollment.fillDataDesc', 'Add your student and course information to the template. Required fields: Student Email, Course ID.', { ns: 'courses' })}</p>
                    </div>
                  </div>
                  
                  <div className="instruction-item">
                    <div className="instruction-icon" aria-hidden="true">3</div>
                    <div className="instruction-text">
                      <h3>{t('enrollment.uploadFileTitle', 'Upload Your File', { ns: 'courses' })}</h3>
                      <p>{t('enrollment.uploadFileDesc', 'Select your completed CSV file and click Upload to process the enrollments.', { ns: 'courses' })}</p>
                      <div className="file-upload-container">
                        <input 
                          type="file" 
                          id="csv-file" 
                          className="file-input" 
                          accept=".csv" 
                          onChange={handleFileChange}
                          aria-label={t('enrollment.selectCsvFile', 'Select CSV file for bulk enrollment', { ns: 'courses' })}
                        />
                        <label htmlFor="csv-file" className="file-upload-label">
                          {csvFile ? csvFile.name : t('enrollment.selectCsvFile', 'Select CSV File', { ns: 'courses' })}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="processing-state" role="status" aria-live="polite">
                  <FaSpinner className="spinner" aria-hidden="true" />
                  <p>{t('status.processingFile', 'Processing your file...', { ns: 'common' })}</p>
                </div>
              )}

              {processComplete && (
                <div className="upload-results">
                  <div className="result-summary">
                    <div className="result-item success">
                      <FaCheck className="icon" aria-hidden="true" />
                      <div className="result-text">
                        <h3>{t('enrollment.successfullyEnrolled', 'Successfully Enrolled', { ns: 'courses' })}</h3>
                        <p aria-live="polite">{processResults.success}</p>
                      </div>
                    </div>
                    
                    <div className="result-item error">
                      <FaExclamationTriangle className="icon" aria-hidden="true" />
                      <div className="result-text">
                        <h3>{t('enrollment.errors', 'Errors', { ns: 'courses' })}</h3>
                        <p aria-live="polite">{processResults.errors}</p>
                      </div>
                    </div>
                  </div>

                  {processResults.errors > 0 && (
                    <div className="error-details" role="region" aria-label={t('enrollment.errorDetails', 'Error details', { ns: 'courses' })}>
                      <h3 id="error-details-title">{t('enrollment.errorDetails', 'Error Details', { ns: 'courses' })}</h3>
                      <table className="error-table" aria-labelledby="error-details-title">
                        <thead>
                          <tr>
                            <th scope="col">{t('enrollment.row', 'Row', { ns: 'courses' })}</th>
                            <th scope="col">{t('enrollment.email', 'Email', { ns: 'courses' })}</th>
                            <th scope="col">{t('enrollment.error', 'Error', { ns: 'courses' })}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {processResults.errorDetails.map((error, index) => (
                            <tr key={index}>
                              <td>{error.row}</td>
                              <td>{error.email}</td>
                              <td>{error.error}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              {!isProcessing && !processComplete && (
                <>
                  <button 
                    className="btn btn-secondary" 
                    onClick={closeModal}
                    aria-label={t('actions.cancel', 'Cancel upload', { ns: 'common' })}
                  >
                    {t('actions.cancel', 'Cancel', { ns: 'common' })}
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleUpload}
                    disabled={!csvFile}
                    aria-label={t('enrollment.uploadAndProcess', 'Upload and process CSV file', { ns: 'courses' })}
                  >
                    {t('enrollment.uploadAndProcess', 'Upload & Process', { ns: 'courses' })}
                  </button>
                </>
              )}
              
              {processComplete && (
                <>
                  <button 
                    className="btn btn-secondary" 
                    onClick={closeModal}
                    aria-label={t('actions.close', 'Close dialog', { ns: 'common' })}
                  >
                    {t('actions.close', 'Close', { ns: 'common' })}
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={resetUpload}
                    aria-label={t('enrollment.uploadAnother', 'Upload another CSV file', { ns: 'courses' })}
                  >
                    {t('enrollment.uploadAnother', 'Upload Another File', { ns: 'courses' })}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkCourseEnrollment;

