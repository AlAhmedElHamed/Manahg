import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCalendarAlt, FaUserCheck, FaUserTimes, 
  FaUserClock, FaFileExport, FaFilter, 
  FaSearch, FaChevronLeft, FaChevronRight,
  FaArrowUp, FaArrowDown
} from 'react-icons/fa';
import './calendar.css';

const AttendanceTracking = () => {
  const { t } = useTranslation();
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

  useEffect(() => {
    // Load mock data
    const mockEvents = generateMockEvents();
    const mockStudents = generateMockStudents();
    const mockAttendance = generateMockAttendanceRecords(mockEvents, mockStudents);
    
    setEvents(mockEvents);
    setStudents(mockStudents);
    setAttendanceRecords(mockAttendance);
    
    // Set first event as selected by default
    if (mockEvents.length > 0) {
      setSelectedEvent(mockEvents[0].id);
    }
  }, []);

  const generateMockEvents = () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return [
      {
        id: 'event-1',
        title: 'Mathematics Class',
        date: today,
        startTime: '09:00',
        endTime: '10:30',
        location: 'Room 101',
        category: 'class'
      },
      {
        id: 'event-2',
        title: 'Science Lab',
        date: yesterday,
        startTime: '11:00',
        endTime: '12:30',
        location: 'Laboratory',
        category: 'class'
      },
      {
        id: 'event-3',
        title: 'History Lecture',
        date: twoDaysAgo,
        startTime: '14:00',
        endTime: '15:30',
        location: 'Room 203',
        category: 'class'
      },
      {
        id: 'event-4',
        title: 'English Literature',
        date: threeDaysAgo,
        startTime: '10:00',
        endTime: '11:30',
        location: 'Room 105',
        category: 'class'
      },
      {
        id: 'event-5',
        title: 'Computer Science',
        date: tomorrow,
        startTime: '13:00',
        endTime: '14:30',
        location: 'Computer Lab',
        category: 'class'
      }
    ];
  };

  const generateMockStudents = () => {
    return Array.from({ length: 25 }, (_, index) => ({
      id: `student-${index + 1}`,
      name: `Student ${index + 1}`,
      email: `student${index + 1}@example.com`,
      studentId: `S${10000 + index + 1}`,
      profileImage: null
    }));
  };

  const generateMockAttendanceRecords = (mockEvents, mockStudents) => {
    const records = [];
    
    mockEvents.forEach(event => {
      // Skip future events
      if (new Date(event.date) > new Date()) {
        return;
      }
      
      mockStudents.forEach(student => {
        // Randomly assign attendance status
        const random = Math.random();
        let status;
        
        if (random < 0.7) {
          status = 'present';
        } else if (random < 0.9) {
          status = 'absent';
        } else {
          status = 'late';
        }
        
        // Add notes for some records
        const hasNotes = Math.random() < 0.3;
        const notes = hasNotes ? 
          (status === 'absent' ? 'Medical leave' : 
           status === 'late' ? 'Traffic delay' : 'Participated actively') : '';
        
        records.push({
          id: `attendance-${event.id}-${student.id}`,
          eventId: event.id,
          studentId: student.id,
          status,
          timestamp: new Date(event.date).toISOString(),
          notes,
          markedBy: 'Admin User'
        });
      });
    });
    
    return records;
  };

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

  const handleStatusChange = (studentId, newStatus) => {
    setAttendanceRecords(prevRecords => 
      prevRecords.map(record => 
        record.eventId === selectedEvent && record.studentId === studentId
          ? { ...record, status: newStatus }
          : record
      )
    );
  };

  const handleNotesChange = (studentId, notes) => {
    setAttendanceRecords(prevRecords => 
      prevRecords.map(record => 
        record.eventId === selectedEvent && record.studentId === studentId
          ? { ...record, notes }
          : record
      )
    );
  };

  const handleBulkStatusChange = (status) => {
    if (window.confirm(t('Are you sure you want to mark all displayed students as {{status}}?', { status: t(status) }))) {
      const displayedStudentIds = filteredAndSortedRecords.map(record => record.studentId);
      
      setAttendanceRecords(prevRecords => 
        prevRecords.map(record => 
          record.eventId === selectedEvent && displayedStudentIds.includes(record.studentId)
            ? { ...record, status }
            : record
        )
      );
    }
  };

  const handleExportOptionsChange = (e) => {
    const { name, value } = e.target;
    setExportOptions(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleExport = () => {
    // In a real application, this would generate and download the export file
    alert(t('Attendance report would be exported with the selected options.'));
    setShowExportModal(false);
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
      student
    };
  });

  // Apply search filter
  const searchFilteredRecords = searchTerm
    ? attendanceWithStudentDetails.filter(record => 
        record.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.notes.toLowerCase().includes(searchTerm.toLowerCase())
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
        valueA = a.student.name;
        valueB = b.student.name;
        break;
      case 'studentId':
        valueA = a.student.studentId;
        valueB = b.student.studentId;
        break;
      case 'status':
        valueA = a.status;
        valueB = b.status;
        break;
      default:
        valueA = a.student.name;
        valueB = b.student.name;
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

  return (
    <div className="attendance-container">
      <div className="page-header">
        <h1 className="page-title">{t('Attendance Tracking')}</h1>
        <p className="page-description">
          {t('Track and manage student attendance for classes and events.')}
        </p>
      </div>

      <div className="attendance-header">
        <div className="event-selector">
          <label className="form-label">{t('Select Event')}:</label>
          <select 
            className="form-control"
            value={selectedEvent || ''}
            onChange={handleEventChange}
          >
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
        >
          <FaFileExport className="icon" /> {t('Export Report')}
        </button>
      </div>

      {selectedEventDetails && (
        <div className="event-details-card">
          <div className="event-details-header">
            <FaCalendarAlt className="icon" />
            <h3>{selectedEventDetails.title}</h3>
          </div>
          <div className="event-details-body">
            <div className="event-detail">
              <strong>{t('Date')}:</strong> {formatDate(selectedEventDetails.date)}
            </div>
            <div className="event-detail">
              <strong>{t('Time')}:</strong> {selectedEventDetails.startTime} - {selectedEventDetails.endTime}
            </div>
            <div className="event-detail">
              <strong>{t('Location')}:</strong> {selectedEventDetails.location}
            </div>
          </div>
        </div>
      )}

      <div className="attendance-summary">
        <div className="summary-card">
          <div className="summary-title">{t('Total Students')}</div>
          <div className="summary-value">{totalStudents}</div>
        </div>
        <div className="summary-card">
          <div className="summary-title">{t('Present')}</div>
          <div className="summary-value">{presentCount}</div>
          <div className="summary-percentage">
            {presentPercentage.toFixed(1)}%
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-title">{t('Absent')}</div>
          <div className="summary-value">{absentCount}</div>
          <div className="summary-percentage">
            {absentPercentage.toFixed(1)}%
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-title">{t('Late')}</div>
          <div className="summary-value">{lateCount}</div>
          <div className="summary-percentage">
            {latePercentage.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="attendance-filters">
        <div className="search-group">
          <div className="search-input-container">
            <FaSearch className="search-icon" />
            <input 
              type="text"
              className="form-control search-input"
              placeholder={t('Search by name, ID or notes')}
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>
        
        <div className="filter-group">
          <FaFilter className="icon" />
          <div className="filter-label">{t('Status')}:</div>
          <div className="filter-options">
            <button 
              className={`filter-option ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              {t('All')}
            </button>
            <button 
              className={`filter-option ${filterStatus === 'present' ? 'active' : ''}`}
              onClick={() => handleFilterChange('present')}
            >
              {t('Present')}
            </button>
            <button 
              className={`filter-option ${filterStatus === 'absent' ? 'active' : ''}`}
              onClick={() => handleFilterChange('absent')}
            >
              {t('Absent')}
            </button>
            <button 
              className={`filter-option ${filterStatus === 'late' ? 'active' : ''}`}
              onClick={() => handleFilterChange('late')}
            >
              {t('Late')}
            </button>
          </div>
        </div>
      </div>

      <div className="bulk-actions">
        <div className="bulk-actions-label">{t('Bulk Actions')}:</div>
        <button 
          className="btn btn-outline status-present"
          onClick={() => handleBulkStatusChange('present')}
        >
          <FaUserCheck className="icon" /> {t('Mark All Present')}
        </button>
        <button 
          className="btn btn-outline status-absent"
          onClick={() => handleBulkStatusChange('absent')}
        >
          <FaUserTimes className="icon" /> {t('Mark All Absent')}
        </button>
        <button 
          className="btn btn-outline status-late"
          onClick={() => handleBulkStatusChange('late')}
        >
          <FaUserClock className="icon" /> {t('Mark All Late')}
        </button>
      </div>

      <div className="attendance-table-container">
        <table className="attendance-table">
          <thead>
            <tr>
              <th 
                className="sortable-header"
                onClick={() => handleSort('name')}
              >
                {t('Student Name')}
                {sortField === 'name' && (
                  sortDirection === 'asc' ? <FaArrowUp className="sort-icon" /> : <FaArrowDown className="sort-icon" />
                )}
              </th>
              <th 
                className="sortable-header"
                onClick={() => handleSort('studentId')}
              >
                {t('Student ID')}
                {sortField === 'studentId' && (
                  sortDirection === 'asc' ? <FaArrowUp className="sort-icon" /> : <FaArrowDown className="sort-icon" />
                )}
              </th>
              <th 
                className="sortable-header"
                onClick={() => handleSort('status')}
              >
                {t('Status')}
                {sortField === 'status' && (
                  sortDirection === 'asc' ? <FaArrowUp className="sort-icon" /> : <FaArrowDown className="sort-icon" />
                )}
              </th>
              <th>{t('Notes')}</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRecords.length > 0 ? (
              paginatedRecords.map(record => (
                <tr key={record.id}>
                  <td>
                    <div className="student-info">
                      <div className="student-avatar">
                        {record.student.profileImage ? (
                          <img src={record.student.profileImage} alt={record.student.name} />
                        ) : (
                          <div className="avatar-placeholder">
                            {record.student.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="student-name">{record.student.name}</div>
                    </div>
                  </td>
                  <td>{record.student.studentId}</td>
                  <td>
                    <div className="attendance-status">
                      <div 
                        className={`status-option status-present ${record.status === 'present' ? 'active' : ''}`}
                        onClick={() => handleStatusChange(record.student.id, 'present')}
                      >
                        <FaUserCheck className="icon" /> {t('Present')}
                      </div>
                      <div 
                        className={`status-option status-absent ${record.status === 'absent' ? 'active' : ''}`}
                        onClick={() => handleStatusChange(record.student.id, 'absent')}
                      >
                        <FaUserTimes className="icon" /> {t('Absent')}
                      </div>
                      <div 
                        className={`status-option status-late ${record.status === 'late' ? 'active' : ''}`}
                        onClick={() => handleStatusChange(record.student.id, 'late')}
                      >
                        <FaUserClock className="icon" /> {t('Late')}
                      </div>
                    </div>
                  </td>
                  <td>
                    <input 
                      type="text"
                      className="form-control notes-input"
                      placeholder={t('Add notes')}
                      value={record.notes}
                      onChange={(e) => handleNotesChange(record.student.id, e.target.value)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-records">
                  {t('No attendance records found')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="attendance-pagination">
          <div className="pagination-info">
            {t('Showing {{start}} to {{end}} of {{total}} students', {
              start: startIndex + 1,
              end: Math.min(startIndex + itemsPerPage, filteredAndSortedRecords.length),
              total: filteredAndSortedRecords.length
            })}
          </div>
          <div className="pagination-controls">
            <button 
              className="btn btn-icon"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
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
                    >
                      {page}
                    </button>
                  </React.Fragment>
                );
              })}
            
            <button 
              className="btn btn-icon"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <FaChevronRight />
            </button>
            
            <select 
              className="form-control items-per-page"
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
            >
              <option value="5">5 / {t('page')}</option>
              <option value="10">10 / {t('page')}</option>
              <option value="25">25 / {t('page')}</option>
              <option value="50">50 / {t('page')}</option>
            </select>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('Export Attendance Report')}</h2>
              <button className="close-button" onClick={() => setShowExportModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">{t('Export Format')}:</label>
                <select 
                  className="form-control"
                  name="format"
                  value={exportOptions.format}
                  onChange={handleExportOptionsChange}
                >
                  <option value="csv">CSV</option>
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Date Range')}:</label>
                <select 
                  className="form-control"
                  name="dateRange"
                  value={exportOptions.dateRange}
                  onChange={handleExportOptionsChange}
                >
                  <option value="current">{t('Current Event Only')}</option>
                  <option value="week">{t('Last Week')}</option>
                  <option value="month">{t('Last Month')}</option>
                  <option value="custom">{t('Custom Range')}</option>
                </select>
              </div>
              
              {exportOptions.dateRange === 'custom' && (
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('Start Date')}:</label>
                    <input 
                      type="date" 
                      className="form-control"
                      name="startDate"
                      onChange={handleExportOptionsChange}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">{t('End Date')}:</label>
                    <input 
                      type="date" 
                      className="form-control"
                      name="endDate"
                      onChange={handleExportOptionsChange}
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
                  />
                  {t('Include detailed notes and timestamps')}
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowExportModal(false)}
              >
                {t('Cancel')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleExport}
              >
                <FaFileExport className="icon" /> {t('Export')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTracking;
