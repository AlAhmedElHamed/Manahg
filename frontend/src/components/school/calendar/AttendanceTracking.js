import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCalendarAlt, FaUserCheck, FaUserTimes, 
  FaUserClock, FaFileExport, FaFilter, 
  FaSearch, FaChevronLeft, FaChevronRight,
  FaArrowUp, FaArrowDown, FaSpinner,
  FaExclamationTriangle, FaUndo, FaCheck
} from 'react-icons/fa';
import { 
  getAttendanceEvents, 
  getAttendanceStudents, 
  getAttendanceRecords,
  updateAttendanceStatus,
  updateAttendanceNotes,
  bulkUpdateAttendanceStatus,
  exportAttendanceReport
} from '../../../services/schoolService';
import './calendar.css';

/**
 * AttendanceTracking component for tracking and managing student attendance
 * for classes and events with API integration
 */
const AttendanceTracking = () => {
  const { t } = useTranslation();
  
  // State variables
  const [events, setEvents] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'present', 'absent', 'late'
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportOptions, setExportOptions] = useState({
    format: 'csv',
    dateRange: 'current',
    includeDetails: true
  });
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch events for attendance tracking
  const fetchEvents = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getAttendanceEvents();
      setEvents(data);
      
      // Set first event as selected by default if available
      if (data.length > 0) {
        setSelectedEvent(data[0].id);
      }
    } catch (err) {
      console.error('Error fetching attendance events:', err);
      setError(t('attendance.errors.fetchEventsFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch students for attendance tracking
  const fetchStudents = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getAttendanceStudents();
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError(t('attendance.errors.fetchStudentsFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch attendance records for a selected event
  const fetchAttendanceRecords = async (eventId) => {
    if (!eventId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getAttendanceRecords(eventId);
      setAttendanceRecords(data);
    } catch (err) {
      console.error(`Error fetching attendance records for event ${eventId}:`, err);
      setError(t('attendance.errors.fetchRecordsFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  // Load data when component mounts
  useEffect(() => {
    fetchEvents();
    fetchStudents();
  }, []);

  // Fetch attendance records when selected event changes
  useEffect(() => {
    if (selectedEvent) {
      fetchAttendanceRecords(selectedEvent);
    }
  }, [selectedEvent]);

  const handleEventChange = (e) => {
    setSelectedEvent(e.target.value);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };
  // Update attendance status for a student
  const handleStatusChange = async (studentId, newStatus) => {
    setIsSubmitting(true);
    
    try {
      // Find the record ID for this student and event
      const record = attendanceRecords.find(
        record => record.eventId === selectedEvent && record.studentId === studentId
      );
      
      if (!record) {
        throw new Error(`No attendance record found for student ${studentId}`);
      }
      
      // Update the status via API
      await updateAttendanceStatus(record.id, { status: newStatus });
      
      // Update local state
      setAttendanceRecords(prevRecords => 
        prevRecords.map(record => 
          record.eventId === selectedEvent && record.studentId === studentId
            ? { ...record, status: newStatus }
            : record
        )
      );
      
      setSuccessMessage(t('attendance.success.statusUpdated'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error(`Error updating attendance status for student ${studentId}:`, err);
      setError(t('attendance.errors.updateStatusFailed'));
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update notes for a student's attendance record
  const handleNotesChange = async (studentId, notes) => {
    // Don't trigger API calls for every keystroke
    // Instead, update local state immediately
    setAttendanceRecords(prevRecords => 
      prevRecords.map(record => 
        record.eventId === selectedEvent && record.studentId === studentId
          ? { ...record, notes }
          : record
      )
    );
  };

  // Save notes when user stops typing (debounced)
  const saveNotes = async (studentId, notes) => {
    setIsSubmitting(true);
    
    try {
      // Find the record ID for this student and event
      const record = attendanceRecords.find(
        record => record.eventId === selectedEvent && record.studentId === studentId
      );
      
      if (!record) {
        throw new Error(`No attendance record found for student ${studentId}`);
      }
      
      // Update the notes via API
      await updateAttendanceNotes(record.id, notes);
      
      // Success message is not shown for notes to avoid too many notifications
    } catch (err) {
      console.error(`Error updating notes for student ${studentId}:`, err);
      setError(t('attendance.errors.updateNotesFailed'));
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Debounce function for notes saving
  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  // Create debounced version of saveNotes
  const debouncedSaveNotes = React.useCallback(
    debounce(saveNotes, 1000),
    []
  );

  // Use effect to trigger debounced save when notes change
  useEffect(() => {
    const saveAllPendingNotes = () => {
      attendanceRecords.forEach(record => {
        if (record.eventId === selectedEvent && record.notesPending) {
          debouncedSaveNotes(record.studentId, record.notes);
        }
      });
    };

    saveAllPendingNotes();
  }, [attendanceRecords, selectedEvent]);

  // Handle bulk status change for all displayed students
  const handleBulkStatusChange = async (status) => {
    if (window.confirm(t('attendance.confirmBulkStatusChange', { status: t(`attendance.status.${status}`) }))) {
      setIsSubmitting(true);
      
      try {
        const displayedStudentIds = filteredAndSortedRecords.map(record => record.studentId);
        
        // Update status via API
        await bulkUpdateAttendanceStatus(selectedEvent, displayedStudentIds, status);
        
        // Update local state
        setAttendanceRecords(prevRecords => 
          prevRecords.map(record => 
            record.eventId === selectedEvent && displayedStudentIds.includes(record.studentId)
              ? { ...record, status }
              : record
          )
        );
        
        setSuccessMessage(t('attendance.success.bulkStatusUpdated', { count: displayedStudentIds.length }));
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        console.error(`Error bulk updating attendance status:`, err);
        setError(t('attendance.errors.bulkUpdateFailed'));
        setTimeout(() => setError(null), 5000);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Handle export options change
  const handleExportOptionsChange = (e) => {
    const { name, value, type, checked } = e.target;
    setExportOptions(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle export report
  const handleExport = async () => {
    setIsSubmitting(true);
    
    try {
      const blob = await exportAttendanceReport({
        ...exportOptions,
        eventId: selectedEvent
      });
      
      // Create a download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      
      // Set filename based on format and event name
      const selectedEventDetails = events.find(event => event.id === selectedEvent);
      const eventName = selectedEventDetails ? selectedEventDetails.title.replace(/\s+/g, '_') : 'attendance';
      const timestamp = new Date().toISOString().split('T')[0];
      a.download = `${eventName}_attendance_${timestamp}.${exportOptions.format}`;
      
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setShowExportModal(false);
      setSuccessMessage(t('attendance.success.reportExported'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error exporting attendance report:', err);
      setError(t('attendance.errors.exportFailed'));
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };
  // Get the selected event details
  const selectedEventDetails = events.find(event => event.id === selectedEvent) || null;

  // Filter attendance records for the selected event
  const eventAttendanceRecords = attendanceRecords.filter(
    record => record.eventId === selectedEvent
  );

  // Get student details for each attendance record
  const attendanceWithStudentDetails = eventAttendanceRecords.map(record => {
    const student = students.find(s => s.id === record.studentId);
    return {
      ...record,
      student: student || { 
        id: record.studentId, 
        name: t('attendance.unknownStudent'), 
        studentId: t('attendance.unknownId') 
      }
    };
  });

  // Apply search filter
  const searchFilteredRecords = searchTerm
    ? attendanceWithStudentDetails.filter(record => 
        (record.student.name && record.student.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (record.student.studentId && record.student.studentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (record.notes && record.notes.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : attendanceWithStudentDetails;

  // Apply status filter
  const statusFilteredRecords = filterStatus === 'all'
    ? searchFilteredRecords
    : searchFilteredRecords.filter(record => record.status === filterStatus);

  // Apply sorting
  const filteredAndSortedRecords = [...statusFilteredRecords].sort((a, b) => {
    let valueA, valueB;
    
    switch (sortField) {
      case 'name':
        valueA = a.student?.name || '';
        valueB = b.student?.name || '';
        break;
      case 'studentId':
        valueA = a.student?.studentId || '';
        valueB = b.student?.studentId || '';
        break;
      case 'status':
        valueA = a.status || '';
        valueB = b.status || '';
        break;
      default:
        valueA = a.student?.name || '';
        valueB = b.student?.name || '';
    }
    
    if (sortDirection === 'asc') {
      return valueA.localeCompare(valueB);
    } else {
      return valueB.localeCompare(valueA);
    }
  });

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedRecords = filteredAndSortedRecords.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Calculate attendance statistics
  const totalStudents = eventAttendanceRecords.length;
  const presentCount = eventAttendanceRecords.filter(record => record.status === 'present').length;
  const absentCount = eventAttendanceRecords.filter(record => record.status === 'absent').length;
  const lateCount = eventAttendanceRecords.filter(record => record.status === 'late').length;
  
  const presentPercentage = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;
  const absentPercentage = totalStudents > 0 ? (absentCount / totalStudents) * 100 : 0;
  const latePercentage = totalStudents > 0 ? (lateCount / totalStudents) * 100 : 0;

  // Format date for display
  const formatDate = (date) => {
    if (!date) return '';
    
    const d = new Date(date);
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Handle retry for failed API calls
  const handleRetry = () => {
    setError(null);
    
    if (!events.length) {
      fetchEvents();
    }
    
    if (!students.length) {
      fetchStudents();
    }
    
    if (selectedEvent && !attendanceRecords.length) {
      fetchAttendanceRecords(selectedEvent);
    }
  };

  // Render loading spinner
  const renderLoading = () => (
    <div className="loading-container">
      <FaSpinner className="spinner" />
      <p>{t('attendance.loading')}</p>
    </div>
  );

  // Render error message
  const renderError = () => (
    <div className="error-container">
      <FaExclamationTriangle className="error-icon" />
      <p className="error-message">{error}</p>
      <button className="btn btn-primary" onClick={handleRetry}>
        <FaUndo className="icon" /> {t('attendance.retry')}
      </button>
    </div>
  );

  // Render success message
  const renderSuccessMessage = () => (
    <div className="success-message">
      <FaCheck className="success-icon" />
      <span>{successMessage}</span>
    </div>
  );
  return (
    <div className="attendance-container">
      <div className="page-header">
        <h1 className="page-title">{t('attendance.title')}</h1>
        <p className="page-description">
          {t('attendance.description')}
        </p>
      </div>

      {/* Success message notification */}
      {successMessage && renderSuccessMessage()}

      {/* Error message */}
      {error && renderError()}

      <div className="attendance-header">
        <div className="event-selector">
          <label className="form-label">{t('attendance.selectEvent')}:</label>
          <select 
            className="form-control"
            value={selectedEvent || ''}
            onChange={handleEventChange}
            disabled={isLoading || !events.length}
          >
            {events.length === 0 && (
              <option value="">{t('attendance.noEvents')}</option>
            )}
            {events.map(event => (
              <option key={event.id} value={event.id}>
                {event.title} - {formatDate(event.date)} ({event.startTime}-{event.endTime})
              </option>
            ))}
          </select>
        </div>
        
        <button 
          className="btn btn-primary"
          onClick={() => setShowExportModal(true)}
          disabled={isLoading || isSubmitting || !selectedEvent || !attendanceRecords.length}
        >
          <FaFileExport className="icon" /> {t('attendance.exportReport')}
        </button>
      </div>

      {/* Show loading indicator when fetching data */}
      {isLoading && renderLoading()}

      {/* Show event details if selected and not loading */}
      {!isLoading && selectedEventDetails && (
        <div className="event-details-card">
          <div className="event-details-header">
            <FaCalendarAlt className="icon" />
            <h3>{selectedEventDetails.title}</h3>
          </div>
          <div className="event-details-body">
            <div className="event-detail">
              <strong>{t('attendance.date')}:</strong> {formatDate(selectedEventDetails.date)}
            </div>
            <div className="event-detail">
              <strong>{t('attendance.time')}:</strong> {selectedEventDetails.startTime} - {selectedEventDetails.endTime}
            </div>
            <div className="event-detail">
              <strong>{t('attendance.location')}:</strong> {selectedEventDetails.location}
            </div>
          </div>
        </div>
      )}

      {/* Show attendance summary if data is available and not loading */}
      {!isLoading && selectedEventDetails && attendanceRecords.length > 0 && (
        <div className="attendance-summary">
          <div className="summary-card">
            <div className="summary-title">{t('attendance.totalStudents')}</div>
            <div className="summary-value">{totalStudents}</div>
          </div>
          <div className="summary-card">
            <div className="summary-title">{t('attendance.status.present')}</div>
            <div className="summary-value">{presentCount}</div>
            <div className="summary-percentage">
              {presentPercentage.toFixed(1)}%
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-title">{t('attendance.status.absent')}</div>
            <div className="summary-value">{absentCount}</div>
            <div className="summary-percentage">
              {absentPercentage.toFixed(1)}%
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-title">{t('attendance.status.late')}</div>
            <div className="summary-value">{lateCount}</div>
            <div className="summary-percentage">
              {latePercentage.toFixed(1)}%
            </div>
          </div>
        </div>
      )}

      {/* Show search and filters if data is available and not loading */}
      {!isLoading && selectedEventDetails && attendanceRecords.length > 0 && (
        <>
          <div className="attendance-filters">
            <div className="search-group">
              <div className="search-input-container">
                <FaSearch className="search-icon" />
                <input 
                  type="text"
                  className="form-control search-input"
                  placeholder={t('attendance.searchPlaceholder')}
                  value={searchTerm}
                  onChange={handleSearchChange}
                  disabled={isSubmitting}
                />
              </div>
            </div>
            
            <div className="filter-group">
              <FaFilter className="icon" />
              <div className="filter-label">{t('attendance.status.label')}:</div>
              <div className="filter-options">
                <button 
                  className={`filter-option ${filterStatus === 'all' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('all')}
                  disabled={isSubmitting}
                >
                  {t('attendance.status.all')}
                </button>
                <button 
                  className={`filter-option ${filterStatus === 'present' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('present')}
                  disabled={isSubmitting}
                >
                  {t('attendance.status.present')}
                </button>
                <button 
                  className={`filter-option ${filterStatus === 'absent' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('absent')}
                  disabled={isSubmitting}
                >
                  {t('attendance.status.absent')}
                </button>
                <button 
                  className={`filter-option ${filterStatus === 'late' ? 'active' : ''}`}
                  onClick={() => handleFilterChange('late')}
                  disabled={isSubmitting}
                >
                  {t('attendance.status.late')}
                </button>
              </div>
            </div>
          </div>

          <div className="bulk-actions">
            <div className="bulk-actions-label">{t('attendance.bulkActions')}:</div>
            <button 
              className="btn btn-outline status-present"
              onClick={() => handleBulkStatusChange('present')}
              disabled={isSubmitting || filteredAndSortedRecords.length === 0}
            >
              <FaUserCheck className="icon" /> {t('attendance.markAllPresent')}
            </button>
            <button 
              className="btn btn-outline status-absent"
              onClick={() => handleBulkStatusChange('absent')}
              disabled={isSubmitting || filteredAndSortedRecords.length === 0}
            >
              <FaUserTimes className="icon" /> {t('attendance.markAllAbsent')}
            </button>
            <button 
              className="btn btn-outline status-late"
              onClick={() => handleBulkStatusChange('late')}
              disabled={isSubmitting || filteredAndSortedRecords.length === 0}
            >
              <FaUserClock className="icon" /> {t('attendance.markAllLate')}
            </button>
          </div>
        </>
      )}
      {/* Show attendance table if data is available and not loading */}
      {!isLoading && selectedEventDetails && (
        <div className="attendance-table-container">
          <table className="attendance-table">
            <thead>
              <tr>
                <th 
                  className="sortable-header"
                  onClick={() => handleSort('name')}
                >
                  {t('attendance.studentName')}
                  {sortField === 'name' && (
                    sortDirection === 'asc' ? <FaArrowUp className="sort-icon" /> : <FaArrowDown className="sort-icon" />
                  )}
                </th>
                <th 
                  className="sortable-header"
                  onClick={() => handleSort('studentId')}
                >
                  {t('attendance.studentId')}
                  {sortField === 'studentId' && (
                    sortDirection === 'asc' ? <FaArrowUp className="sort-icon" /> : <FaArrowDown className="sort-icon" />
                  )}
                </th>
                <th 
                  className="sortable-header"
                  onClick={() => handleSort('status')}
                >
                  {t('attendance.status.label')}
                  {sortField === 'status' && (
                    sortDirection === 'asc' ? <FaArrowUp className="sort-icon" /> : <FaArrowDown className="sort-icon" />
                  )}
                </th>
                <th>{t('attendance.notes')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecords.length > 0 ? (
                paginatedRecords.map(record => (
                  <tr key={record.id}>
                    <td>
                      <div className="student-info">
                        <div className="student-avatar">
                          {record.student?.profileImage ? (
                            <img src={record.student.profileImage} alt={record.student.name} />
                          ) : (
                            <div className="avatar-placeholder">
                              {record.student?.name?.charAt(0) || '?'}
                            </div>
                          )}
                        </div>
                        <div className="student-name">{record.student?.name}</div>
                      </div>
                    </td>
                    <td>{record.student?.studentId}</td>
                    <td>
                      <div className="attendance-status">
                        <div 
                          className={`status-option status-present ${record.status === 'present' ? 'active' : ''}`}
                          onClick={() => !isSubmitting && handleStatusChange(record.student.id, 'present')}
                        >
                          <FaUserCheck className="icon" /> {t('attendance.status.present')}
                        </div>
                        <div 
                          className={`status-option status-absent ${record.status === 'absent' ? 'active' : ''}`}
                          onClick={() => !isSubmitting && handleStatusChange(record.student.id, 'absent')}
                        >
                          <FaUserTimes className="icon" /> {t('attendance.status.absent')}
                        </div>
                        <div 
                          className={`status-option status-late ${record.status === 'late' ? 'active' : ''}`}
                          onClick={() => !isSubmitting && handleStatusChange(record.student.id, 'late')}
                        >
                          <FaUserClock className="icon" /> {t('attendance.status.late')}
                        </div>
                      </div>
                    </td>
                    <td>
                      <input 
                        type="text"
                        className="form-control notes-input"
                        placeholder={t('attendance.addNotes')}
                        value={record.notes || ''}
                        onChange={(e) => handleNotesChange(record.student.id, e.target.value)}
                        onBlur={(e) => debouncedSaveNotes(record.student.id, e.target.value)}
                        disabled={isSubmitting}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="no-records">
                    {searchTerm || filterStatus !== 'all' 
                      ? t('attendance.noMatchingRecords')
                      : t('attendance.noRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Show pagination if needed */}
      {!isLoading && totalPages > 1 && (
        <div className="attendance-pagination">
          <div className="pagination-info">
            {t('attendance.showing', {
              start: startIndex + 1,
              end: Math.min(startIndex + itemsPerPage, filteredAndSortedRecords.length),
              total: filteredAndSortedRecords.length
            })}
          </div>
          <div className="pagination-controls">
            <button 
              className="btn btn-icon"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || isSubmitting}
            >
              <FaChevronLeft />
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(page => {
                // Show first page, last page, current page, and pages around current page
                return (
                  page === 1 ||
                  page === totalPages ||
                  Math.abs(page - currentPage) <= 1
                );
              })
              .map((page, index, array) => {
                // Add ellipsis if there are gaps
                const prevPage = array[index - 1];
                const showEllipsisBefore = prevPage && page - prevPage > 1;
                
                return (
                  <React.Fragment key={page}>
                    {showEllipsisBefore && <span className="pagination-ellipsis">...</span>}
                    <button 
                      className={`btn ${currentPage === page ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => handlePageChange(page)}
                      disabled={isSubmitting}
                    >
                      {page}
                    </button>
                  </React.Fragment>
                );
              })}
            
            <button 
              className="btn btn-icon"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || isSubmitting}
            >
              <FaChevronRight />
            </button>
            
            <select 
              className="form-control items-per-page"
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
              disabled={isSubmitting}
            >
              <option value="5">5 / {t('attendance.page')}</option>
              <option value="10">10 / {t('attendance.page')}</option>
              <option value="25">25 / {t('attendance.page')}</option>
              <option value="50">50 / {t('attendance.page')}</option>
            </select>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('attendance.exportTitle')}</h2>
              <button 
                className="close-button" 
                onClick={() => setShowExportModal(false)}
                disabled={isSubmitting}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">{t('attendance.exportFormat')}:</label>
                <select 
                  className="form-control"
                  name="format"
                  value={exportOptions.format}
                  onChange={handleExportOptionsChange}
                  disabled={isSubmitting}
                >
                  <option value="csv">CSV</option>
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('attendance.dateRange')}:</label>
                <select 
                  className="form-control"
                  name="dateRange"
                  value={exportOptions.dateRange}
                  onChange={handleExportOptionsChange}
                  disabled={isSubmitting}
                >
                  <option value="current">{t('attendance.currentEventOnly')}</option>
                  <option value="week">{t('attendance.lastWeek')}</option>
                  <option value="month">{t('attendance.lastMonth')}</option>
                  <option value="custom">{t('attendance.customRange')}</option>
                </select>
              </div>
              
              {exportOptions.dateRange === 'custom' && (
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('attendance.startDate')}:</label>
                    <input 
                      type="date" 
                      className="form-control"
                      name="startDate"
                      onChange={handleExportOptionsChange}
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">{t('attendance.endDate')}:</label>
                    <input 
                      type="date" 
                      className="form-control"
                      name="endDate"
                      onChange={handleExportOptionsChange}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              )}
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="includeDetails"
                    checked={exportOptions.includeDetails}
                    onChange={(e) => {
                      setExportOptions(prev => ({
                        ...prev,
                        includeDetails: e.target.checked
                      }));
                    }}
                    disabled={isSubmitting}
                  />
                  {t('attendance.includeDetails')}
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowExportModal(false)}
                disabled={isSubmitting}
              >
                {t('attendance.cancel')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleExport}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <><FaSpinner className="spinner" /> {t('attendance.exporting')}</>
                ) : (
                  <><FaFileExport className="icon" /> {t('attendance.export')}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTracking;
