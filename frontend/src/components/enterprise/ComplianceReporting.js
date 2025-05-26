import React, {useState, useEffect, useCallback} from 'react';
import { FaFileAlt, FaDownload, FaCalendarAlt, FaFilter, FaSearch, FaChartBar, FaShieldAlt, FaClipboardCheck, FaFileExport, FaEye, FaTrash, FaCog } from 'react-icons/fa';
import './ComplianceReporting.css';

const ComplianceReporting = () => {
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [complianceStatus, setComplianceStatus] = useState({});
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  
const paginate = useCallback((pageNumber) => { setCurrentPage(pageNumber);
  
  // Generate report
  const generateReport = (templateId) => {
    console.log(`Generating report from template ID: ${templateId}`);
    alert('Report generation started. You will be notified when it is complete.');
  }, []);// Fetch data
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockReports = [
      {
        id: 1,
        name: 'GDPR Compliance Report - Q1 2025',
        type: 'gdpr',
        status: 'completed',
        date: '2025-03-31',
        size: '2.4 MB',
        createdBy: 'John Smith',
        downloadUrl: '#'
      },
      {
        id: 2,
        name: 'CCPA Compliance Audit',
        type: 'ccpa',
        status: 'completed',
        date: '2025-02-15',
        size: '1.8 MB',
        createdBy: 'Sarah Johnson',
        downloadUrl: '#'
      },
      {
        id: 3,
        name: 'Security Assessment Report',
        type: 'security',
        status: 'completed',
        date: '2025-01-20',
        size: '3.2 MB',
        createdBy: 'Michael Brown',
        downloadUrl: '#'
      },
      {
        id: 4,
        name: 'Data Processing Audit',
        type: 'data',
        status: 'completed',
        date: '2024-12-10',
        size: '1.5 MB',
        createdBy: 'Emily Davis',
        downloadUrl: '#'
      },
      {
        id: 5,
        name: 'HIPAA Compliance Check',
        type: 'hipaa',
        status: 'in-progress',
        date: '2025-04-05',
        size: '-',
        createdBy: 'Robert Wilson',
        downloadUrl: null
      },
      {
        id: 6,
        name: 'User Consent Audit',
        type: 'gdpr',
        status: 'completed',
        date: '2024-11-25',
        size: '1.1 MB',
        createdBy: 'John Smith',
        downloadUrl: '#'
      },
      {
        id: 7,
        name: 'Data Retention Policy Compliance',
        type: 'data',
        status: 'completed',
        date: '2024-10-15',
        size: '0.9 MB',
        createdBy: 'Sarah Johnson',
        downloadUrl: '#'
      },
      {
        id: 8,
        name: 'Third-Party Vendor Assessment',
        type: 'security',
        status: 'scheduled',
        date: '2025-04-20',
        size: '-',
        createdBy: 'System',
        downloadUrl: null
      }
    ];
    
    const mockTemplates = [
      {
        id: 1,
        name: 'GDPR Compliance Report',
        description: 'Comprehensive report on GDPR compliance status, user consent, and data processing activities',
        type: 'gdpr',
        lastGenerated: '2025-03-31'
      },
      {
        id: 2,
        name: 'CCPA Compliance Audit',
        description: 'Audit report for California Consumer Privacy Act compliance',
        type: 'ccpa',
        lastGenerated: '2025-02-15'
      },
      {
        id: 3,
        name: 'Security Assessment Report',
        description: 'Security controls assessment and vulnerability analysis',
        type: 'security',
        lastGenerated: '2025-01-20'
      },
      {
        id: 4,
        name: 'Data Processing Inventory',
        description: 'Complete inventory of data processing activities and data flows',
        type: 'data',
        lastGenerated: '2024-12-10'
      },
      {
        id: 5,
        name: 'HIPAA Compliance Report',
        description: 'Health Insurance Portability and Accountability Act compliance status',
        type: 'hipaa',
        lastGenerated: '2025-04-05'
      },
      {
        id: 6,
        name: 'User Consent Audit',
        description: 'Audit of user consent collection and management practices',
        type: 'gdpr',
        lastGenerated: '2024-11-25'
      }
    ];
    
    const mockComplianceStatus = {
      gdpr: {
        status: 'compliant',
        lastChecked: '2025-03-31',
        score: 92,
        issues: 2,
        criticalIssues: 0
      },
      ccpa: {
        status: 'compliant',
        lastChecked: '2025-02-15',
        score: 88,
        issues: 3,
        criticalIssues: 0
      },
      hipaa: {
        status: 'attention',
        lastChecked: '2025-04-05',
        score: 78,
        issues: 5,
        criticalIssues: 1
      },
      security: {
        status: 'compliant',
        lastChecked: '2025-01-20',
        score: 90,
        issues: 4,
        criticalIssues: 0
      }
    };
    
    setReports(mockReports);
    setTemplates(mockTemplates);
    setComplianceStatus(mockComplianceStatus);
  }, []);
  
  // Filter reports based on search, type, and date range
  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         report.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         report.createdBy.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = filterType === 'all' || report.type === filterType;
    
    const reportDate = new Date(report.date);
    const startDate = dateRange.start ? new Date(dateRange.start) : null;
    const endDate = dateRange.end ? new Date(dateRange.end) : null;
    
    const matchesDateRange = (!startDate || reportDate >= startDate) && 
                            (!endDate || reportDate <= endDate);
    
    return matchesSearch && matchesType && matchesDateRange;
  });
  
  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReports = filteredReports.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  
  // Handle page change
  
  
  // Download report
  const downloadReport = (reportId) => {
    console.log(`Downloading report ID: ${reportId}`);
    // In a real app, this would trigger a file download
  };
  
  // Delete report
  const deleteReport = (reportId) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      setReports(reports.filter(report => report.id !== reportId));
      console.log(`Deleted report ID: ${reportId}`);
    }
  };
  
  // View report
  const viewReport = (reportId) => {
    console.log(`Viewing report ID: ${reportId}`);
    // In a real app, this would open a modal or navigate to a report viewer
    alert('Report viewer would open here');
  };
  
  // Render reports tab
  const renderReportsTab = () => {
    return (
      <div className="reports-container">
        <div className="filters-bar">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search reports..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="filter-select">
            <FaFilter className="filter-icon" />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="gdpr">GDPR</option>
              <option value="ccpa">CCPA</option>
              <option value="hipaa">HIPAA</option>
              <option value="security">Security</option>
              <option value="data">Data Processing</option>
            </select>
          </div>
          
          <div className="date-range">
            <div className="date-inputs">
              <FaCalendarAlt className="calendar-icon" />
              <input 
                type="date" 
                placeholder="Start Date"
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              />
              <span>to</span>
              <input 
                type="date" 
                placeholder="End Date"
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              />
            </div>
          </div>
          
          <button className="generate-button">
            <FaFileAlt /> Generate New Report
          </button>
        </div>
        
        <div className="reports-table-container">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Type</th>
                <th>Date</th>
                <th>Status</th>
                <th>Size</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentReports.length > 0 ? (
                currentReports.map(report => (
                  <tr key={report.id}>
                    <td>{report.name}</td>
                    <td>
                      <span className={`type-badge ${report.type}`}>
                        {report.type.toUpperCase()}
                      </span>
                    </td>
                    <td>{report.date}</td>
                    <td>
                      <span className={`status-badge ${report.status}`}>
                        {report.status}
                      </span>
                    </td>
                    <td>{report.size}</td>
                    <td>{report.createdBy}</td>
                    <td>
                      <div className="report-actions">
                        {report.status === 'completed' && (
                          <>
                            <button 
                              className="icon-button" 
                              title="View Report"
                              onClick={() => viewReport(report.id)}
                            >
                              <FaEye />
                            </button>
                            <button 
                              className="icon-button" 
                              title="Download Report"
                              onClick={() => downloadReport(report.id)}
                            >
                              <FaDownload />
                            </button>
                          </>
                        )}
                        <button 
                          className="icon-button danger" 
                          title="Delete Report"
                          onClick={() => deleteReport(report.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-results">No reports found matching your criteria</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {filteredReports.length > itemsPerPage && (
          <div className="pagination">
            <button 
              className="pagination-button"
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            
            <div className="page-numbers">
              {Array.from({ length: totalPages }, (_, i) => (
                <button 
                  key={i + 1}
                  className={`page-number ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => paginate(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            
            <button 
              className="pagination-button"
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  };
  
  // Render templates tab
  const renderTemplatesTab = () => {
    return (
      <div className="templates-container">
        <div className="templates-header">
          <h3>Report Templates</h3>
          <button className="create-template-button">
            <FaFileAlt /> Create Custom Template
          </button>
        </div>
        
        <div className="templates-grid">
          {templates.map(template => (
            <div key={template.id} className="template-card">
              <div className="template-icon">
                {template.type === 'gdpr' && <FaShieldAlt />}
                {template.type === 'ccpa' && <FaShieldAlt />}
                {template.type === 'hipaa' && <FaShieldAlt />}
                {template.type === 'security' && <FaShieldAlt />}
                {template.type === 'data' && <FaFileAlt />}
              </div>
              <div className="template-content">
                <h4 className="template-name">{template.name}</h4>
                <p className="template-description">{template.description}</p>
                <div className="template-meta">
                  <span className={`type-badge ${template.type}`}>
                    {template.type.toUpperCase()}
                  </span>
                  {template.lastGenerated && (
                    <span className="last-generated">
                      Last generated: {template.lastGenerated}
                    </span>
                  )}
                </div>
              </div>
              <div className="template-actions">
                <button 
                  className="generate-report-button"
                  onClick={() => generateReport(template.id)}
                >
                  Generate Report
                </button>
                <button className="template-settings-button">
                  <FaCog />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  // Render dashboard tab
  const renderDashboardTab = () => {
    return (
      <div className="dashboard-container">
        <div className="compliance-overview">
          <h3>Compliance Overview</h3>
          
          <div className="compliance-cards">
            <div className="compliance-card">
              <div className="compliance-header">
                <h4>GDPR Compliance</h4>
                <div className={`compliance-status ${complianceStatus.gdpr.status}`}>
                  {complianceStatus.gdpr.status}
                </div>
              </div>
              <div className="compliance-score">
                <div className="score-circle">
                  <svg viewBox="0 0 36 36">
                    <path
                      className="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="circle-fill"
                      strokeDasharray={`${complianceStatus.gdpr.score}, 100`}
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="score-text">{complianceStatus.gdpr.score}%</text>
                  </svg>
                </div>
                <div className="score-details">
                  <div className="score-item">
                    <span className="score-label">Issues:</span>
                    <span className="score-value">{complianceStatus.gdpr.issues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Critical:</span>
                    <span className="score-value">{complianceStatus.gdpr.criticalIssues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Last Check:</span>
                    <span className="score-value">{complianceStatus.gdpr.lastChecked}</span>
                  </div>
                </div>
              </div>
              <div className="compliance-actions">
                <button className="view-details-button">View Details</button>
                <button className="run-check-button">Run Check</button>
              </div>
            </div>
            
            <div className="compliance-card">
              <div className="compliance-header">
                <h4>CCPA Compliance</h4>
                <div className={`compliance-status ${complianceStatus.ccpa.status}`}>
                  {complianceStatus.ccpa.status}
                </div>
              </div>
              <div className="compliance-score">
                <div className="score-circle">
                  <svg viewBox="0 0 36 36">
                    <path
                      className="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="circle-fill"
                      strokeDasharray={`${complianceStatus.ccpa.score}, 100`}
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="score-text">{complianceStatus.ccpa.score}%</text>
                  </svg>
                </div>
                <div className="score-details">
                  <div className="score-item">
                    <span className="score-label">Issues:</span>
                    <span className="score-value">{complianceStatus.ccpa.issues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Critical:</span>
                    <span className="score-value">{complianceStatus.ccpa.criticalIssues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Last Check:</span>
                    <span className="score-value">{complianceStatus.ccpa.lastChecked}</span>
                  </div>
                </div>
              </div>
              <div className="compliance-actions">
                <button className="view-details-button">View Details</button>
                <button className="run-check-button">Run Check</button>
              </div>
            </div>
            
            <div className="compliance-card">
              <div className="compliance-header">
                <h4>HIPAA Compliance</h4>
                <div className={`compliance-status ${complianceStatus.hipaa.status}`}>
                  {complianceStatus.hipaa.status}
                </div>
              </div>
              <div className="compliance-score">
                <div className="score-circle">
                  <svg viewBox="0 0 36 36">
                    <path
                      className="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="circle-fill"
                      strokeDasharray={`${complianceStatus.hipaa.score}, 100`}
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="score-text">{complianceStatus.hipaa.score}%</text>
                  </svg>
                </div>
                <div className="score-details">
                  <div className="score-item">
                    <span className="score-label">Issues:</span>
                    <span className="score-value">{complianceStatus.hipaa.issues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Critical:</span>
                    <span className="score-value critical">{complianceStatus.hipaa.criticalIssues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Last Check:</span>
                    <span className="score-value">{complianceStatus.hipaa.lastChecked}</span>
                  </div>
                </div>
              </div>
              <div className="compliance-actions">
                <button className="view-details-button">View Details</button>
                <button className="run-check-button">Run Check</button>
              </div>
            </div>
            
            <div className="compliance-card">
              <div className="compliance-header">
                <h4>Security Assessment</h4>
                <div className={`compliance-status ${complianceStatus.security.status}`}>
                  {complianceStatus.security.status}
                </div>
              </div>
              <div className="compliance-score">
                <div className="score-circle">
                  <svg viewBox="0 0 36 36">
                    <path
                      className="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="circle-fill"
                      strokeDasharray={`${complianceStatus.security.score}, 100`}
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="score-text">{complianceStatus.security.score}%</text>
                  </svg>
                </div>
                <div className="score-details">
                  <div className="score-item">
                    <span className="score-label">Issues:</span>
                    <span className="score-value">{complianceStatus.security.issues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Critical:</span>
                    <span className="score-value">{complianceStatus.security.criticalIssues}</span>
                  </div>
                  <div className="score-item">
                    <span className="score-label">Last Check:</span>
                    <span className="score-value">{complianceStatus.security.lastChecked}</span>
                  </div>
                </div>
              </div>
              <div className="compliance-actions">
                <button className="view-details-button">View Details</button>
                <button className="run-check-button">Run Check</button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="compliance-actions-section">
          <h3>Quick Actions</h3>
          
          <div className="action-cards">
            <div className="action-card">
              <div className="action-icon"><FaClipboardCheck /></div>
              <h4 className="action-title">Run Compliance Check</h4>
              <p className="action-description">Run a comprehensive check across all compliance frameworks</p>
              <button className="action-button">Start Check</button>
            </div>
            
            <div className="action-card">
              <div className="action-icon"><FaFileExport /></div>
              <h4 className="action-title">Export Compliance Data</h4>
              <p className="action-description">Export all compliance data for external review</p>
              <button className="action-button">Export Data</button>
            </div>
            
            <div className="action-card">
              <div className="action-icon"><FaChartBar /></div>
              <h4 className="action-title">Compliance Trends</h4>
              <p className="action-description">View compliance trends and historical data</p>
              <button className="action-button">View Trends</button>
            </div>
            
            <div className="action-card">
              <div className="action-icon"><FaShieldAlt /></div>
              <h4 className="action-title">Security Assessment</h4>
              <p className="action-description">Run a security assessment to identify vulnerabilities</p>
              <button className="action-button">Start Assessment</button>
            </div>
          </div>
        </div>
        
        <div className="recent-activity">
          <h3>Recent Compliance Activity</h3>
          
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon"><FaFileAlt /></div>
              <div className="activity-content">
                <div className="activity-title">GDPR Compliance Report Generated</div>
                <div className="activity-meta">
                  <span className="activity-time">2025-03-31</span>
                  <span className="activity-user">by John Smith</span>
                </div>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-icon"><FaClipboardCheck /></div>
              <div className="activity-content">
                <div className="activity-title">HIPAA Compliance Check Completed</div>
                <div className="activity-meta">
                  <span className="activity-time">2025-04-05</span>
                  <span className="activity-user">by System</span>
                </div>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-icon"><FaShieldAlt /></div>
              <div className="activity-content">
                <div className="activity-title">Security Assessment Started</div>
                <div className="activity-meta">
                  <span className="activity-time">2025-04-10</span>
                  <span className="activity-user">by Robert Wilson</span>
                </div>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-icon"><FaFileExport /></div>
              <div className="activity-content">
                <div className="activity-title">Compliance Data Exported</div>
                <div className="activity-meta">
                  <span className="activity-time">2025-04-12</span>
                  <span className="activity-user">by Sarah Johnson</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="compliance-reporting">
      <div className="compliance-header">
        <h2>Compliance Reporting</h2>
        
        <div className="tab-navigation">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''} 
            onClick={() => setActiveTab('dashboard')}
          >
            <FaChartBar /> Dashboard
          </button>
          <button 
            className={activeTab === 'reports' ? 'active' : ''} 
            onClick={() => setActiveTab('reports')}
          >
            <FaFileAlt /> Reports
          </button>
          <button 
            className={activeTab === 'templates' ? 'active' : ''} 
            onClick={() => setActiveTab('templates')}
          >
            <FaClipboardCheck /> Templates
          </button>
        </div>
      </div>
      
      <div className="compliance-content">
        {activeTab === 'dashboard' && renderDashboardTab()}
        {activeTab === 'reports' && renderReportsTab()}
        {activeTab === 'templates' && renderTemplatesTab()}
      </div>
    </div>
  );
};

export default ComplianceReporting;
