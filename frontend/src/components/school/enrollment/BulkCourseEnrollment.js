import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaFileUpload, FaCheck, FaExclamationTriangle, FaDownload, FaInfoCircle, FaUsers, FaBook, FaSearch } from 'react-icons/fa';
import { generateMockStudents, generateMockCourses } from '../../../utils/mockDataIntegration';
import '../students/school-students.css';

const BulkCourseEnrollment = () => {
  const { t } = useTranslation();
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

  useEffect(() => {
    // Load mock data
    const mockStudents = generateMockStudents(50);
    const mockCourses = generateMockCourses(15);
    setStudents(mockStudents);
    setCourses(mockCourses);
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (!csvFile) return;

    setIsProcessing(true);
    
    // Simulate processing time
    setTimeout(() => {
      // Mock CSV processing
      const mockResults = {
        success: Math.floor(Math.random() * 30) + 10,
        errors: Math.floor(Math.random() * 5),
        errorDetails: []
      };

      // Generate some mock error details if there are errors
      if (mockResults.errors > 0) {
        for (let i = 0; i < mockResults.errors; i++) {
          mockResults.errorDetails.push({
            row: Math.floor(Math.random() * 20) + 1,
            email: `student${Math.floor(Math.random() * 100)}@example.com`,
            error: i % 2 === 0 ? 'Email not found' : 'Invalid course ID'
          });
        }
      }

      setProcessResults(mockResults);
      setIsProcessing(false);
      setProcessComplete(true);
    }, 2000);
  };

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

  const downloadTemplate = () => {
    // In a real implementation, this would generate and download a CSV template
    console.log('Downloading CSV template');
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (studentFilter === 'all') return matchesSearch;
    if (studentFilter === 'enrolled') return matchesSearch && student.enrolledCourses.length > 0;
    if (studentFilter === 'not-enrolled') return matchesSearch && student.enrolledCourses.length === 0;
    
    return matchesSearch;
  });

  const toggleStudentSelection = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const toggleCourseSelection = (courseId) => {
    setSelectedCourses(prev => {
      if (prev.includes(courseId)) {
        return prev.filter(id => id !== courseId);
      } else {
        return [...prev, courseId];
      }
    });
  };

  const handleBulkEnroll = () => {
    if (selectedStudents.length === 0 || selectedCourses.length === 0) {
      alert(t('Please select at least one student and one course'));
      return;
    }

    // In a real implementation, this would call an API to enroll students in courses
    console.log(`Enrolling ${selectedStudents.length} students in ${selectedCourses.length} courses`);
    
    // Show success message
    alert(t('Students successfully enrolled in selected courses'));
    
    // Reset selections
    setSelectedStudents([]);
    setSelectedCourses([]);
  };

  return (
    <div className="school-enrollment-system">
      <div className="page-header">
        <h1 className="page-title">{t('Bulk Course Enrollment')}</h1>
        <p className="page-description">
          {t('Enroll multiple students in courses at once or import enrollments from a CSV file.')}
        </p>
      </div>

      <div className="enrollment-actions">
        <div className="action-buttons">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowModal(true)}
          >
            <FaFileUpload className="icon" /> {t('Import from CSV')}
          </button>
          <button 
            className="btn btn-success"
            onClick={handleBulkEnroll}
            disabled={selectedStudents.length === 0 || selectedCourses.length === 0}
          >
            <FaUsers className="icon" /> {t('Enroll Selected')}
          </button>
          <button 
            className="btn btn-outline"
            onClick={downloadTemplate}
          >
            <FaDownload className="icon" /> {t('Download Template')}
          </button>
        </div>

        <div className="search-filter-container">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder={t('Search students...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-dropdown">
            <select 
              className="filter-select"
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
            >
              <option value="all">{t('All Students')}</option>
              <option value="enrolled">{t('Enrolled')}</option>
              <option value="not-enrolled">{t('Not Enrolled')}</option>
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
        <div className="students-section">
          <h2 className="section-title">
            <FaUsers className="section-icon" /> {t('Students')}
          </h2>
          <div className="students-table-container">
            <table className="students-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                      onChange={() => {
                        if (selectedStudents.length === filteredStudents.length) {
                          setSelectedStudents([]);
                        } else {
                          setSelectedStudents(filteredStudents.map(s => s.id));
                        }
                      }}
                    />
                  </th>
                  <th>{t('Name')}</th>
                  <th>{t('Email')}</th>
                  <th>{t('Enrolled Courses')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map(student => (
                    <tr key={student.id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => toggleStudentSelection(student.id)}
                        />
                      </td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.enrolledCourses?.length || 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="no-results">
                      <FaInfoCircle className="icon" />
                      <p>{t('No students found')}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="courses-section">
          <h2 className="section-title">
            <FaBook className="section-icon" /> {t('Courses')}
          </h2>
          <div className="courses-table-container">
            <table className="students-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      checked={selectedCourses.length === courses.length && courses.length > 0}
                      onChange={() => {
                        if (selectedCourses.length === courses.length) {
                          setSelectedCourses([]);
                        } else {
                          setSelectedCourses(courses.map(c => c.id));
                        }
                      }}
                    />
                  </th>
                  <th>{t('Course Name')}</th>
                  <th>{t('Instructor')}</th>
                  <th>{t('Enrolled')}</th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map(course => (
                    <tr key={course.id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedCourses.includes(course.id)}
                          onChange={() => toggleCourseSelection(course.id)}
                        />
                      </td>
                      <td>{course.title}</td>
                      <td>{course.instructor}</td>
                      <td>{course.enrolledCount || 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="no-results">
                      <FaInfoCircle className="icon" />
                      <p>{t('No courses found')}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CSV Upload Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{processComplete ? t('Import Results') : t('Import Students from CSV')}</h2>
              <button className="close-button" onClick={closeModal}>&times;</button>
            </div>
            <div className="modal-body">
              {!isProcessing && !processComplete && (
                <div className="upload-instructions">
                  <div className="instruction-item">
                    <div className="instruction-icon">1</div>
                    <div className="instruction-text">
                      <h3>{t('Download Template')}</h3>
                      <p>{t('Start by downloading our CSV template with the correct format.')}</p>
                      <button className="btn btn-outline btn-sm" onClick={downloadTemplate}>
                        <FaDownload className="icon" /> {t('Download Template')}
                      </button>
                    </div>
                  </div>
                  
                  <div className="instruction-item">
                    <div className="instruction-icon">2</div>
                    <div className="instruction-text">
                      <h3>{t('Fill in Your Data')}</h3>
                      <p>{t('Add your student and course information to the template. Required fields: Student Email, Course ID.')}</p>
                    </div>
                  </div>
                  
                  <div className="instruction-item">
                    <div className="instruction-icon">3</div>
                    <div className="instruction-text">
                      <h3>{t('Upload Your File')}</h3>
                      <p>{t('Select your completed CSV file and click Upload to process the enrollments.')}</p>
                      <div className="file-upload-container">
                        <input 
                          type="file" 
                          id="csv-file" 
                          className="file-input" 
                          accept=".csv" 
                          onChange={handleFileChange}
                        />
                        <label htmlFor="csv-file" className="file-upload-label">
                          {csvFile ? csvFile.name : t('Select CSV File')}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="processing-state">
                  <div className="spinner"></div>
                  <p>{t('Processing your file...')}</p>
                </div>
              )}

              {processComplete && (
                <div className="upload-results">
                  <div className="result-summary">
                    <div className="result-item success">
                      <FaCheck className="icon" />
                      <div className="result-text">
                        <h3>{t('Successfully Enrolled')}</h3>
                        <p>{processResults.success}</p>
                      </div>
                    </div>
                    
                    <div className="result-item error">
                      <FaExclamationTriangle className="icon" />
                      <div className="result-text">
                        <h3>{t('Errors')}</h3>
                        <p>{processResults.errors}</p>
                      </div>
                    </div>
                  </div>

                  {processResults.errors > 0 && (
                    <div className="error-details">
                      <h3>{t('Error Details')}</h3>
                      <table className="error-table">
                        <thead>
                          <tr>
                            <th>{t('Row')}</th>
                            <th>{t('Email')}</th>
                            <th>{t('Error')}</th>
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
                  >
                    {t('Cancel')}
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleUpload}
                    disabled={!csvFile}
                  >
                    {t('Upload & Process')}
                  </button>
                </>
              )}
              
              {processComplete && (
                <>
                  <button 
                    className="btn btn-secondary" 
                    onClick={closeModal}
                  >
                    {t('Close')}
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={resetUpload}
                  >
                    {t('Upload Another File')}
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
