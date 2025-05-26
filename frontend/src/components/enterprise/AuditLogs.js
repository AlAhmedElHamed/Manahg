import React, {useState, useEffect, useCallback} from 'react';
import { FaSearch, FaFilter, FaDownload, FaCalendarAlt, FaUser, FaDatabase, FaFileAlt, FaCloudDownloadAlt, FaCloudUploadAlt, FaHistory, FaChartBar } from 'react-icons/fa';
import './AuditLogs.css';

const AuditLogs = () => {
  const [activeTab, setActiveTab] = useState('activity');
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [backups, setBackups] = useState([]);
  const [reports, setReports] = useState([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [userFilter, setUserFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Fetch logs, backups, and reports
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockLogs = [
      {
        id: 1,
        timestamp: '2025-05-22T15:30:22',
        user: 'John Smith',
        userId: 1,
        action: 'login',
        resource: 'system',
        resourceId: null,
        details: 'User logged in successfully',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
      },
      {
        id: 2,
        timestamp: '2025-05-22T15:35:47',
        user: 'John Smith',
        userId: 1,
        action: 'create',
        resource: 'course',
        resourceId: 101,
        details: 'Created new course "Advanced JavaScript"',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
      },
      {
        id: 3,
        timestamp: '2025-05-22T16:12:33',
        user: 'Sarah Johnson',
        userId: 2,
        action: 'update',
        resource: 'user',
        resourceId: 5,
        details: 'Updated user profile for Michael Brown',
        ipAddress: '192.168.1.2',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      },
      {
        id: 4,
        timestamp: '2025-05-22T16:45:10',
        user: 'David Miller',
        userId: 7,
        action: 'delete',
        resource: 'lesson',
        resourceId: 203,
        details: 'Deleted lesson "Introduction to APIs"',
        ipAddress: '192.168.1.3',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
      },
      {
        id: 5,
        timestamp: '2025-05-22T17:20:55',
        user: 'Emily Davis',
        userId: 4,
        action: 'view',
        resource: 'report',
        resourceId: 15,
        details: 'Viewed financial report for Q2 2025',
        ipAddress: '192.168.1.4',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)'
      }
    ];
    
    const mockBackups = [
      {
        id: 1,
        name: 'Full System Backup',
        date: '2025-05-22T01:00:00',
        size: '2.4 GB',
        status: 'completed',
        type: 'automatic',
        location: 'Amazon S3',
        retention: '90 days'
      },
      {
        id: 2,
        name: 'User Data Backup',
        date: '2025-05-21T01:00:00',
        size: '1.1 GB',
        status: 'completed',
        type: 'automatic',
        location: 'Amazon S3',
        retention: '90 days'
      },
      {
        id: 3,
        name: 'Course Content Backup',
        date: '2025-05-20T01:00:00',
        size: '1.8 GB',
        status: 'completed',
        type: 'automatic',
        location: 'Amazon S3',
        retention: '90 days'
      },
      {
        id: 4,
        name: 'Pre-Update Backup',
        date: '2025-05-15T14:30:00',
        size: '2.3 GB',
        status: 'completed',
        type: 'manual',
        location: 'Amazon S3',
        retention: '180 days'
      }
    ];
    
    const mockReports = [
      {
        id: 1,
        name: 'GDPR Compliance Report',
        date: '2025-05-01T10:00:00',
        type: 'compliance',
        status: 'generated',
        format: 'PDF',
        size: '1.2 MB',
        schedule: 'Monthly'
      },
      {
        id: 2,
        name: 'User Data Access Report',
        date: '2025-05-15T11:30:00',
        type: 'audit',
        status: 'generated',
        format: 'PDF',
        size: '0.8 MB',
        schedule: 'Bi-weekly'
      },
      {
        id: 3,
        name: 'Security Incident Report',
        date: '2025-04-28T09:15:00',
        type: 'security',
        status: 'generated',
        format: 'PDF',
        size: '1.5 MB',
        schedule: 'On-demand'
      }
    ];
    
    setLogs(mockLogs);
    setFilteredLogs(mockLogs);
    setBackups(mockBackups);
    setReports(mockReports);
  }, []);
  
  // Filter logs based on date range, user, and action
  useEffect(() => {
    let filtered = [...logs];
    
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      
      filtered = filtered.filter(log => {
        const logDate = new Date(log.timestamp);
        return logDate >= startDate && logDate <= endDate;
      });
    }
    
    if (userFilter !== 'all') {
      filtered = filtered.filter(log => log.userId === parseInt(userFilter));
    }
    
    if (actionFilter !== 'all') {
      filtered = filtered.filter(log => log.action === actionFilter);
    }
    
    setFilteredLogs(filtered);
    setCurrentPage(1);
  }, [dateRange, userFilter, actionFilter, logs]);
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };
  
  // Get action badge class
  const getActionBadgeClass = (action) => {
    switch (action) {
      case 'create':
        return 'action-badge create';
      case 'update':
        return 'action-badge update';
      case 'delete':
        return 'action-badge delete';
      case 'login':
        return 'action-badge login';
      case 'logout':
        return 'action-badge logout';
      case 'view':
        return 'action-badge view';
      default:
        return 'action-badge';
    }
  };
  
  // Get current logs for pagination
  const getCurrentLogs = () => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredLogs.slice(indexOfFirstItem, indexOfLastItem);
  };
  
  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Export logs
  const exportLogs = () => {
    // In a real app, this would generate a CSV file for download
    console.log('Exporting logs:', filteredLogs);
  };
  
  // Render pagination
  const renderPagination = () => {
    const pageNumbers = [];
    for (let i = 1; i <= Math.ceil(filteredLogs.length / itemsPerPage); i++) {
      pageNumbers.push(i);
    }
    
    return (
      <div className="pagination">
        <button 
          className="pagination-button"
          onClick={() => paginate(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        
        <div className="page-numbers">
          {pageNumbers.map(number => (
            <button
              key={number}
              className={`page-number ${currentPage === number ? 'active' : ''}`}
              onClick={() => paginate(number)}
            >
              {number}
            </button>
          ))}
        </div>
        
        <button 
          className="pagination-button"
          onClick={() => paginate(currentPage + 1)}
          disabled={currentPage === pageNumbers.length}
        >
          Next
        </button>
      </div>
    );
  };
  
  // Render activity logs tab
  const renderActivityLogsTab = () => (
    <>
      <div className="filters-bar">
        <div className="date-range">
          <div className="filter-label">
            <FaCalendarAlt /> Date Range
          </div>
          <div className="date-inputs">
            <input 
              type="date" 
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
            <span>to</span>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
        </div>
        
        <div className="filter-select">
          <div className="filter-label">
            <FaUser /> User
          </div>
          <select 
            value={userFilter} 
            onChange={(e) => setUserFilter(e.target.value)}
          >
            <option value="all">All Users</option>
            <option value="1">John Smith</option>
            <option value="2">Sarah Johnson</option>
            <option value="4">Emily Davis</option>
            <option value="7">David Miller</option>
          </select>
        </div>
        
        <div className="filter-select">
          <div className="filter-label">
            <FaFilter /> Action
          </div>
          <select 
            value={actionFilter} 
            onChange={(e) => setActionFilter(e.target.value)}
          >
            <option value="all">All Actions</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="delete">Delete</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="view">View</option>
          </select>
        </div>
        
        <button 
          className="export-button"
          onClick={exportLogs}
        >
          <FaDownload /> Export Logs
        </button>
      </div>
      
      <div className="logs-table-container">
        <table className="logs-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Resource</th>
              <th>Details</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {getCurrentLogs().map(log => (
              <tr key={log.id}>
                <td>{formatDate(log.timestamp)}</td>
                <td>{log.user}</td>
                <td>
                  <span className={getActionBadgeClass(log.action)}>
                    {log.action}
                  </span>
                </td>
                <td>{log.resource}</td>
                <td>{log.details}</td>
                <td>{log.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredLogs.length === 0 && (
          <div className="no-results">
            <p>No logs found matching your criteria.</p>
          </div>
        )}
      </div>
      
      {filteredLogs.length > 0 && renderPagination()}
    </>
  );
  
  // Render data backup tab
  const renderDataBackupTab = () => (
    <div className="backup-container">
      <div className="backup-actions">
        <div className="action-card">
          <div className="action-icon">
            <FaCloudDownloadAlt />
          </div>
          <div className="action-title">Create Backup</div>
          <div className="action-description">
            Create a manual backup of your system data
          </div>
          <button className="action-button">Start Backup</button>
        </div>
        
        <div className="action-card">
          <div className="action-icon">
            <FaCloudUploadAlt />
          </div>
          <div className="action-title">Restore Backup</div>
          <div className="action-description">
            Restore your system from a previous backup
          </div>
          <button className="action-button">Select Backup</button>
        </div>
        
        <div className="action-card">
          <div className="action-icon">
            <FaDatabase />
          </div>
          <div className="action-title">Export Data</div>
          <div className="action-description">
            Export specific data in various formats
          </div>
          <button className="action-button">Export Options</button>
        </div>
      </div>
      
      <div className="backup-schedule">
        <h3>Backup Schedule</h3>
        <div className="schedule-options">
          <div className="schedule-option">
            <input type="checkbox" id="daily-backup" defaultChecked />
            <label htmlFor="daily-backup">Daily Backup</label>
            <select defaultValue="01:00">
              <option value="00:00">12:00 AM</option>
              <option value="01:00">1:00 AM</option>
              <option value="02:00">2:00 AM</option>
              <option value="03:00">3:00 AM</option>
              <option value="04:00">4:00 AM</option>
            </select>
          </div>
          
          <div className="schedule-option">
            <input type="checkbox" id="weekly-backup" defaultChecked />
            <label htmlFor="weekly-backup">Weekly Backup</label>
            <select defaultValue="sunday">
              <option value="sunday">Sunday</option>
              <option value="monday">Monday</option>
              <option value="tuesday">Tuesday</option>
              <option value="wednesday">Wednesday</option>
              <option value="thursday">Thursday</option>
              <option value="friday">Friday</option>
              <option value="saturday">Saturday</option>
            </select>
          </div>
          
          <div className="schedule-option">
            <input type="checkbox" id="monthly-backup" defaultChecked />
            <label htmlFor="monthly-backup">Monthly Backup</label>
            <select defaultValue="1">
              {Array.from({ length: 28 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="retention-settings">
          <h4>Retention Policy</h4>
          <div className="retention-option">
            <label>Keep daily backups for</label>
            <select defaultValue="7">
              <option value="3">3 days</option>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
            </select>
          </div>
          
          <div className="retention-option">
            <label>Keep weekly backups for</label>
            <select defaultValue="4">
              <option value="2">2 weeks</option>
              <option value="4">4 weeks</option>
              <option value="8">8 weeks</option>
              <option value="12">12 weeks</option>
            </select>
          </div>
          
          <div className="retention-option">
            <label>Keep monthly backups for</label>
            <select defaultValue="12">
              <option value="3">3 months</option>
              <option value="6">6 months</option>
              <option value="12">12 months</option>
              <option value="24">24 months</option>
            </select>
          </div>
        </div>
        
        <button className="save-schedule-button">Save Schedule</button>
      </div>
      
      <div className="backup-history">
        <h3>Backup History</h3>
        <table className="backup-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date</th>
              <th>Size</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {backups.map(backup => (
              <tr key={backup.id}>
                <td>{backup.name}</td>
                <td>{formatDate(backup.date)}</td>
                <td>{backup.size}</td>
                <td>
                  <span className={`type-badge ${backup.type}`}>
                    {backup.type}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${backup.status}`}>
                    {backup.status}
                  </span>
                </td>
                <td>
                  <div className="backup-actions">
                    <button className="icon-button" title="Download">
                      <FaDownload />
                    </button>
                    <button className="icon-button" title="Restore">
                      <FaCloudUploadAlt />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
  
  // Render compliance reports tab
  const renderComplianceReportsTab = () => (
    <div className="compliance-container">
      <div className="report-actions">
        <div className="action-card">
          <div className="action-icon">
            <FaFileAlt />
          </div>
          <div className="action-title">Generate Report</div>
          <div className="action-description">
            Create a new compliance or audit report
          </div>
          <button className="action-button">New Report</button>
        </div>
        
        <div className="action-card">
          <div className="action-icon">
            <FaHistory />
          </div>
          <div className="action-title">Scheduled Reports</div>
          <div className="action-description">
            Manage your scheduled report generation
          </div>
          <button className="action-button">View Schedule</button>
        </div>
        
        <div className="action-card">
          <div className="action-icon">
            <FaChartBar />
          </div>
          <div className="action-title">Compliance Dashboard</div>
          <div className="action-description">
            View your compliance status and metrics
          </div>
          <button className="action-button">View Dashboard</button>
        </div>
      </div>
      
      <div className="report-templates">
        <h3>Report Templates</h3>
        <div className="templates-list">
          <div className="template-card">
            <div className="template-title">GDPR Compliance Report</div>
            <div className="template-description">
              Comprehensive report on GDPR compliance status
            </div>
            <button className="generate-button">Generate</button>
          </div>
          
          <div className="template-card">
            <div className="template-title">Data Access Audit</div>
            <div className="template-description">
              Detailed audit of all data access events
            </div>
            <button className="generate-button">Generate</button>
          </div>
          
          <div className="template-card">
            <div className="template-title">Security Incident Report</div>
            <div className="template-description">
              Analysis of security incidents and responses
            </div>
            <button className="generate-button">Generate</button>
          </div>
          
          <div className="template-card">
            <div className="template-title">User Consent Report</div>
            <div className="template-description">
              Summary of user consent status and changes
            </div>
            <button className="generate-button">Generate</button>
          </div>
        </div>
      </div>
      
      <div className="report-history">
        <h3>Report History</h3>
        <table className="report-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date</th>
              <th>Type</th>
              <th>Format</th>
              <th>Size</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(report => (
              <tr key={report.id}>
                <td>{report.name}</td>
                <td>{formatDate(report.date)}</td>
                <td>
                  <span className={`report-type ${report.type}`}>
                    {report.type}
                  </span>
                </td>
                <td>{report.format}</td>
                <td>{report.size}</td>
                <td>
                  <div className="report-actions">
                    <button className="icon-button" title="Download">
                      <FaDownload />
                    </button>
                    <button className="icon-button" title="View">
                      <FaFileAlt />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
  
  return (
    <div className="audit-logs">
      <div className="audit-header">
        <h2>Audit Logs & Compliance</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'activity' ? 'active' : ''} 
            onClick={() => setActiveTab('activity')}
          >
            <FaHistory /> Activity Logs
          </button>
          <button 
            className={activeTab === 'backup' ? 'active' : ''} 
            onClick={() => setActiveTab('backup')}
          >
            <FaDatabase /> Data Backup & Export
          </button>
          <button 
            className={activeTab === 'compliance' ? 'active' : ''} 
            onClick={() => setActiveTab('compliance')}
          >
            <FaFileAlt /> Compliance Reports
          </button>
        </div>
      </div>
      
      <div className="audit-content">
        {activeTab === 'activity' && renderActivityLogsTab()}
        {activeTab === 'backup' && renderDataBackupTab()}
        {activeTab === 'compliance' && renderComplianceReportsTab()}
      </div>
    </div>
  );
};

export default AuditLogs;
