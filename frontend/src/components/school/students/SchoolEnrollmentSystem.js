import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaSearch, 
  FaFilter, 
  FaUpload, 
  FaDownload, 
  FaUserPlus, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaInfoCircle,
  FaFileExcel,
  FaFileAlt,
  FaSpinner
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getStudents, processBulkEnrollmentCsv } from '../../../services/schoolService';

const SchoolEnrollmentSystem = () => {
  const { t } = useTranslation('courses');
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [processingResults, setProcessingResults] = useState(null);

  useEffect(() => {
    // Fetch students data from API
    const fetchStudents = async () => {
      setIsLoading(true);
      try {
        const response = await getStudents({
          status: filterStatus !== 'all' ? filterStatus : undefined,
          search: searchQuery || undefined
        });
        
        if (response && Array.isArray(response)) {
          setStudents(response);
        } else {
          setStudents([]);
          console.error('Invalid response format from API');
        }
      } catch (error) {
        console.error('Error fetching students:', error);
        setStudents([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudents();
  }, [searchQuery, filterStatus]);

  // Filter students based on search query and status
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleSelectStudent = (studentId) => {
    if (selectedStudents.includes(studentId)) {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    } else {
      setSelectedStudents([...selectedStudents, studentId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents.map(student => student.id));
    }
  };

  const handleBulkEnroll = async () => {
    if (selectedStudents.length === 0) return;
    
    try {
      const response = await getStudents({
        status: 'enrolled',
        search: searchQuery || undefined
      });
      
      if (response && Array.isArray(response)) {
        const updatedStudents = response.map(student => {
          if (selectedStudents.includes(student.id)) {
            return {
              ...student,
              status: 'enrolled',
              enrollmentDate: new Date().toISOString().split('T')[0]
            };
          }
          return student;
        });
        
        setStudents(updatedStudents);
        setSelectedStudents([]);
      } else {
        console.error('Invalid response format from API');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
    } else {
      alert(t('Please select a valid CSV file'));
      setCsvFile(null);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    
    setUploadStatus('processing');
    
    try {
      const formData = new FormData();
      formData.append('file', csvFile);
      
      const response = await processBulkEnrollmentCsv(formData);
      
      if (response && response.data) {
        const results = {
          total: response.data.total || 0,
          successful: response.data.successful || 0,
          failed: response.data.failed || 0,
          errors: response.data.errors || []
        };
        
        setProcessingResults(results);
        setUploadStatus('success');
        
        // Refresh student list after successful upload
        if (results.successful > 0) {
          // Fetch updated student list from API
          const updatedStudents = await getStudents();
          if (updatedStudents && Array.isArray(updatedStudents)) {
            setStudents(updatedStudents);
          }
        }
      } else {
        setUploadStatus('error');
      }
    } catch (error) {
      console.error('Error processing CSV file:', error);
      setUploadStatus('error');
    }
  };

  const handleDownloadTemplate = () => {
    // In a real application, this would generate and download a CSV template
    alert(t('CSV template downloaded'));
  };

  const closeModal = () => {
    setShowUploadModal(false);
    setCsvFile(null);
    setUploadStatus(null);
    setProcessingResults(null);
  };

  return (
    <div className="school-enrollment-system">
      <div className="page-header">
        <h1 className="page-title">{t('School Enrollment System')}</h1>
        <p className="page-description">
          {t('Manage student enrollments, import student data, and track enrollment status.')}
        </p>
      </div>

      <div className="enrollment-actions">
        <div className="action-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => setShowUploadModal(true)}
          >
            <FaUpload className="icon" />
            {t('Bulk Import')}
          </button>
          <button 
            className="btn btn-outline"
            onClick={handleDownloadTemplate}
          >
            <FaDownload className="icon" />
            {t('Download Template')}
          </button>
          <Link to="/school/students/add" className="btn btn-outline">
            <FaUserPlus className="icon" />
            {t('Add Student')}
          </Link>
        </div>

        <div className="search-filter-container">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('Search students...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="filter-dropdown">
            <FaFilter className="filter-icon" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">{t('All Status')}</option>
              <option value="enrolled">{t('Enrolled')}</option>
              <option value="pending">{t('Pending')}</option>
              <option value="invited">{t('Invited')}</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <FaSpinner className="spinner" />
          <p>{t('Loading students...')}</p>
        </div>
      ) : (
        <>
          {selectedStudents.length > 0 && (
            <div className="bulk-actions">
              <span className="selected-count">
                {t('{{count}} students selected', { count: selectedStudents.length })}
              </span>
              <button 
                className="btn btn-success"
                onClick={handleBulkEnroll}
              >
                <FaCheckCircle className="icon" />
                {t('Enroll Selected')}
              </button>
            </div>
          )}

          <div className="students-table-container">
            <table className="students-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>{t('Name')}</th>
                  <th>{t('Email')}</th>
                  <th>{t('School')}</th>
                  <th>{t('Grade')}</th>
                  <th>{t('Status')}</th>
                  <th>{t('Enrollment Date')}</th>
                  <th>{t('Courses')}</th>
                  <th>{t('Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="no-results">
                      <FaInfoCircle className="icon" />
                      {t('No students found matching your criteria')}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map(student => (
                    <tr key={student.id} className={`status-${student.status}`}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => handleSelectStudent(student.id)}
                        />
                      </td>
                      <td>
                        <Link to={`/school/students/${student.id}`} className="student-name">
                          {student.name}
                        </Link>
                      </td>
                      <td>{student.email}</td>
                      <td>{student.school}</td>
                      <td>{student.grade}</td>
                      <td>
                        <span className={`status-badge ${student.status}`}>
                          {student.status === 'enrolled' && <FaCheckCircle className="status-icon" />}
                          {student.status === 'pending' && <FaExclamationTriangle className="status-icon" />}
                          {student.status === 'invited' && <FaInfoCircle className="status-icon" />}
                          {t(student.status.charAt(0).toUpperCase() + student.status.slice(1))}
                        </span>
                      </td>
                      <td>{student.enrollmentDate || '-'}</td>
                      <td>{student.courses}</td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/school/students/${student.id}`} className="btn btn-icon" title={t('View Details')}>
                            <FaInfoCircle />
                          </Link>
                          {student.status !== 'enrolled' && (
                            <button 
                              className="btn btn-icon success" 
                              title={t('Enroll')}
                              onClick={() => {
                                const updatedStudents = students.map(s => 
                                  s.id === student.id 
                                    ? {...s, status: 'enrolled', enrollmentDate: new Date().toISOString().split('T')[0]} 
                                    : s
                                );
                                setStudents(updatedStudents);
                              }}
                            >
                              <FaCheckCircle />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* CSV Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('Bulk Import Students')}</h2>
              <button className="close-button" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              {!uploadStatus ? (
                <>
                  <div className="upload-instructions">
                    <div className="instruction-item">
                      <div className="instruction-icon">
                        <FaFileExcel />
                      </div>
                      <div className="instruction-text">
                        <h3>{t('Prepare Your CSV File')}</h3>
                        <p>{t('Use our template or create a CSV with the following columns: Name, Email, Grade, School')}</p>
                        <button className="btn btn-sm btn-outline" onClick={handleDownloadTemplate}>
                          <FaDownload className="icon" />
                          {t('Download Template')}
                        </button>
                      </div>
                    </div>
                    <div className="instruction-item">
                      <div className="instruction-icon">
                        <FaFileAlt />
                      </div>
                      <div className="instruction-text">
                        <h3>{t('Upload Your File')}</h3>
                        <p>{t('Select your CSV file to import. Maximum 500 students per import.')}</p>
                        <div className="file-upload-container">
                          <input
                            type="file"
                            id="csv-upload"
                            accept=".csv"
                            onChange={handleFileChange}
                            className="file-input"
                          />
                          <label htmlFor="csv-upload" className="file-upload-label">
                            {csvFile ? csvFile.name : t('Choose CSV File')}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : uploadStatus === 'processing' ? (
                <div className="processing-state">
                  <FaSpinner className="spinner" />
                  <p>{t('Processing your file...')}</p>
                </div>
              ) : (
                <div className="upload-results">
                  <div className="result-summary">
                    <div className="result-item success">
                      <FaCheckCircle className="icon" />
                      <div className="result-text">
                        <h3>{t('Successfully Imported')}</h3>
                        <p>{processingResults.successful} {t('students')}</p>
                      </div>
                    </div>
                    {processingResults.failed > 0 && (
                      <div className="result-item error">
                        <FaExclamationTriangle className="icon" />
                        <div className="result-text">
                          <h3>{t('Failed to Import')}</h3>
                          <p>{processingResults.failed} {t('students')}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {processingResults.failed > 0 && (
                    <div className="error-details">
                      <h3>{t('Error Details')}</h3>
                      <table className="error-table">
                        <thead>
                          <tr>
                            <th>{t('Row')}</th>
                            <th>{t('Error')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {processingResults.errors.map((error, index) => (
                            <tr key={index}>
                              <td>{error.row}</td>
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
              {!uploadStatus ? (
                <>
                  <button className="btn btn-secondary" onClick={closeModal}>
                    {t('Cancel')}
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleCsvUpload}
                    disabled={!csvFile}
                  >
                    <FaUpload className="icon" />
                    {t('Upload and Process')}
                  </button>
                </>
              ) : uploadStatus === 'processing' ? (
                <button className="btn btn-secondary" disabled>
                  {t('Processing...')}
                </button>
              ) : (
                <button className="btn btn-primary" onClick={closeModal}>
                  {t('Done')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolEnrollmentSystem;
