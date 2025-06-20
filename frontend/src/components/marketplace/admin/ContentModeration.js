import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import {
  FaFlag,
  FaEye,
  FaCheck,
  FaTimes,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaClock,
  FaUser,
  FaComment,
  FaImage,
  FaFileAlt,
  FaShieldAlt
} from 'react-icons/fa';
import './ContentModeration.css';

const ContentModeration = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [reportsPerPage] = useState(10);

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, searchTerm, filterStatus, filterType, filterSeverity]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      // Simulate API call
      const mockReports = [
        {
          id: 1,
          type: 'listing',
          title: 'Inappropriate Content in Course Description',
          description: 'Course contains misleading information about certification',
          reported_content: {
            id: 'listing_123',
            title: 'Complete Web Development Bootcamp',
            type: 'course_listing',
            vendor: 'TechCorp'
          },
          reporter: {
            id: 'user_456',
            name: 'John Doe',
            email: 'john.doe@email.com'
          },
          status: 'pending',
          severity: 'medium',
          category: 'misleading_content',
          created_at: '2024-01-20T10:30:00Z',
          updated_at: '2024-01-20T10:30:00Z',
          assigned_to: null,
          evidence: [
            {
              type: 'screenshot',
              url: '/evidence/screenshot1.png',
              description: 'Screenshot of misleading claim'
            }
          ]
        },
        {
          id: 2,
          type: 'review',
          title: 'Spam Review with Fake Rating',
          description: 'User posted multiple fake positive reviews',
          reported_content: {
            id: 'review_789',
            title: 'Amazing course, highly recommend!',
            type: 'user_review',
            reviewer: 'fake_user_123'
          },
          reporter: {
            id: 'user_789',
            name: 'Jane Smith',
            email: 'jane.smith@email.com'
          },
          status: 'in_review',
          severity: 'high',
          category: 'spam',
          created_at: '2024-01-19T15:45:00Z',
          updated_at: '2024-01-20T09:15:00Z',
          assigned_to: 'admin_001',
          evidence: []
        },
        {
          id: 3,
          type: 'user_profile',
          title: 'Inappropriate Profile Picture',
          description: 'User uploaded offensive profile image',
          reported_content: {
            id: 'user_999',
            title: 'User Profile: baduser123',
            type: 'user_profile',
            user: 'baduser123'
          },
          reporter: {
            id: 'user_111',
            name: 'Mike Johnson',
            email: 'mike.johnson@email.com'
          },
          status: 'resolved',
          severity: 'high',
          category: 'inappropriate_content',
          created_at: '2024-01-18T12:20:00Z',
          updated_at: '2024-01-19T14:30:00Z',
          assigned_to: 'admin_002',
          resolution: 'Content removed and user warned',
          evidence: [
            {
              type: 'image',
              url: '/evidence/profile_image.jpg',
              description: 'Reported profile image'
            }
          ]
        },
        {
          id: 4,
          type: 'comment',
          title: 'Harassment in Course Comments',
          description: 'User posting threatening messages to other students',
          reported_content: {
            id: 'comment_555',
            title: 'Comment on "JavaScript Fundamentals"',
            type: 'course_comment',
            commenter: 'angry_user'
          },
          reporter: {
            id: 'user_222',
            name: 'Sarah Wilson',
            email: 'sarah.wilson@email.com'
          },
          status: 'pending',
          severity: 'critical',
          category: 'harassment',
          created_at: '2024-01-20T08:15:00Z',
          updated_at: '2024-01-20T08:15:00Z',
          assigned_to: null,
          evidence: [
            {
              type: 'text',
              content: 'Screenshots of threatening messages',
              description: 'Multiple threatening comments'
            }
          ]
        }
      ];
      
      setReports(mockReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = reports.filter(report => {
      const matchesSearch = 
        report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.reporter.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
      const matchesType = filterType === 'all' || report.type === filterType;
      const matchesSeverity = filterSeverity === 'all' || report.severity === filterSeverity;
      
      return matchesSearch && matchesStatus && matchesType && matchesSeverity;
    });

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    setFilteredReports(filtered);
    setCurrentPage(1);
  };

  const handleReportAction = async (reportId, action, resolution = '') => {
    try {
      console.log(`Performing ${action} on report ${reportId}`, { resolution });
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update local state
      setReports(prev => prev.map(report => {
        if (report.id === reportId) {
          const updatedReport = {
            ...report,
            status: action === 'approve' ? 'resolved' : action === 'reject' ? 'dismissed' : action,
            updated_at: new Date().toISOString(),
            assigned_to: user?.id || 'current_admin'
          };
          
          if (resolution) {
            updatedReport.resolution = resolution;
          }
          
          return updatedReport;
        }
        return report;
      }));
      
      setShowReportModal(false);
      setSelectedReport(null);
    } catch (error) {
      console.error(`Error performing ${action}:`, error);
    }
  };

  const getCurrentPageReports = () => {
    const indexOfLastReport = currentPage * reportsPerPage;
    const indexOfFirstReport = indexOfLastReport - reportsPerPage;
    return filteredReports.slice(indexOfFirstReport, indexOfLastReport);
  };

  const totalPages = Math.ceil(filteredReports.length / reportsPerPage);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'warning', text: 'Pending' },
      in_review: { color: 'info', text: 'In Review' },
      resolved: { color: 'success', text: 'Resolved' },
      dismissed: { color: 'secondary', text: 'Dismissed' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span className={`status-badge ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const getSeverityBadge = (severity) => {
    const severityConfig = {
      low: { color: 'success', text: 'Low' },
      medium: { color: 'warning', text: 'Medium' },
      high: { color: 'error', text: 'High' },
      critical: { color: 'critical', text: 'Critical' }
    };
    
    const config = severityConfig[severity] || severityConfig.low;
    
    return (
      <span className={`severity-badge ${config.color}`}>
        <FaExclamationTriangle />
        {config.text}
      </span>
    );
  };

  const getTypeIcon = (type) => {
    const typeIcons = {
      listing: FaFileAlt,
      review: FaComment,
      user_profile: FaUser,
      comment: FaComment,
      image: FaImage
    };
    
    const Icon = typeIcons[type] || FaFileAlt;
    return <Icon />;
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - new Date(timestamp);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 24) {
      return `${hours} hours ago`;
    } else {
      return `${days} days ago`;
    }
  };

  if (loading) {
    return (
      <div className="content-moderation">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="content-moderation">
      <div className="moderation-header">
        <h1>Content Moderation</h1>
        <p>Review and manage reported content</p>
      </div>

      <div className="moderation-stats">
        <div className="stat-card pending">
          <FaClock />
          <div>
            <h3>{reports.filter(r => r.status === 'pending').length}</h3>
            <p>Pending Reports</p>
          </div>
        </div>
        <div className="stat-card in-review">
          <FaEye />
          <div>
            <h3>{reports.filter(r => r.status === 'in_review').length}</h3>
            <p>In Review</p>
          </div>
        </div>
        <div className="stat-card resolved">
          <FaCheck />
          <div>
            <h3>{reports.filter(r => r.status === 'resolved').length}</h3>
            <p>Resolved</p>
          </div>
        </div>
        <div className="stat-card critical">
          <FaShieldAlt />
          <div>
            <h3>{reports.filter(r => r.severity === 'critical').length}</h3>
            <p>Critical Issues</p>
          </div>
        </div>
      </div>

      <div className="moderation-controls">
        <div className="search-filter-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filters">
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_review">In Review</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>
            
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Types</option>
              <option value="listing">Listings</option>
              <option value="review">Reviews</option>
              <option value="user_profile">User Profiles</option>
              <option value="comment">Comments</option>
            </select>
            
            <select 
              value={filterSeverity} 
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Severity</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      <div className="reports-list">
        {getCurrentPageReports().map(report => (
          <div key={report.id} className={`report-card ${report.severity}`}>
            <div className="report-header">
              <div className="report-type">
                {getTypeIcon(report.type)}
                <span>{report.type.replace('_', ' ')}</span>
              </div>
              <div className="report-meta">
                {getSeverityBadge(report.severity)}
                {getStatusBadge(report.status)}
              </div>
            </div>
            
            <div className="report-content">
              <h3>{report.title}</h3>
              <p className="report-description">{report.description}</p>
              
              <div className="report-details">
                <div className="detail-item">
                  <strong>Reported Content:</strong> {report.reported_content.title}
                </div>
                <div className="detail-item">
                  <strong>Reporter:</strong> {report.reporter.name} ({report.reporter.email})
                </div>
                <div className="detail-item">
                  <strong>Reported:</strong> {formatTimeAgo(report.created_at)}
                </div>
                {report.assigned_to && (
                  <div className="detail-item">
                    <strong>Assigned to:</strong> {report.assigned_to}
                  </div>
                )}
                {report.resolution && (
                  <div className="detail-item resolution">
                    <strong>Resolution:</strong> {report.resolution}
                  </div>
                )}
              </div>
            </div>
            
            <div className="report-actions">
              <button 
                className="action-btn view"
                onClick={() => {
                  setSelectedReport(report);
                  setShowReportModal(true);
                }}
              >
                <FaEye />
                View Details
              </button>
              
              {report.status === 'pending' && (
                <>
                  <button 
                    className="action-btn review"
                    onClick={() => handleReportAction(report.id, 'in_review')}
                  >
                    <FaClock />
                    Start Review
                  </button>
                </>
              )}
              
              {(report.status === 'pending' || report.status === 'in_review') && (
                <>
                  <button 
                    className="action-btn approve"
                    onClick={() => handleReportAction(report.id, 'approve', 'Content violation confirmed and action taken')}
                  >
                    <FaCheck />
                    Approve
                  </button>
                  <button 
                    className="action-btn reject"
                    onClick={() => handleReportAction(report.id, 'reject', 'No violation found')}
                  >
                    <FaTimes />
                    Dismiss
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
          >
            Previous
          </button>
          
          <div className="pagination-info">
            Page {currentPage} of {totalPages} ({filteredReports.length} reports)
          </div>
          
          <button 
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* Report Detail Modal */}
      {showReportModal && selectedReport && (
        <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Report Details</h2>
              <button 
                className="close-btn"
                onClick={() => setShowReportModal(false)}
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="report-full-details">
                <div className="detail-section">
                  <h3>Report Information</h3>
                  <p><strong>Title:</strong> {selectedReport.title}</p>
                  <p><strong>Description:</strong> {selectedReport.description}</p>
                  <p><strong>Category:</strong> {selectedReport.category}</p>
                  <p><strong>Severity:</strong> {selectedReport.severity}</p>
                  <p><strong>Status:</strong> {selectedReport.status}</p>
                </div>
                
                <div className="detail-section">
                  <h3>Reported Content</h3>
                  <p><strong>Type:</strong> {selectedReport.reported_content.type}</p>
                  <p><strong>Title:</strong> {selectedReport.reported_content.title}</p>
                  <p><strong>ID:</strong> {selectedReport.reported_content.id}</p>
                </div>
                
                <div className="detail-section">
                  <h3>Reporter Information</h3>
                  <p><strong>Name:</strong> {selectedReport.reporter.name}</p>
                  <p><strong>Email:</strong> {selectedReport.reporter.email}</p>
                  <p><strong>User ID:</strong> {selectedReport.reporter.id}</p>
                </div>
                
                {selectedReport.evidence && selectedReport.evidence.length > 0 && (
                  <div className="detail-section">
                    <h3>Evidence</h3>
                    {selectedReport.evidence.map((evidence, index) => (
                      <div key={index} className="evidence-item">
                        <p><strong>Type:</strong> {evidence.type}</p>
                        <p><strong>Description:</strong> {evidence.description}</p>
                        {evidence.url && (
                          <p><strong>File:</strong> <a href={evidence.url} target="_blank" rel="noopener noreferrer">View Evidence</a></p>
                        )}
                        {evidence.content && (
                          <p><strong>Content:</strong> {evidence.content}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-actions">
              {(selectedReport.status === 'pending' || selectedReport.status === 'in_review') && (
                <>
                  <button 
                    className="btn success"
                    onClick={() => handleReportAction(selectedReport.id, 'approve', 'Content violation confirmed and action taken')}
                  >
                    <FaCheck />
                    Approve Report
                  </button>
                  <button 
                    className="btn danger"
                    onClick={() => handleReportAction(selectedReport.id, 'reject', 'No violation found')}
                  >
                    <FaTimes />
                    Dismiss Report
                  </button>
                </>
              )}
              <button 
                className="btn secondary"
                onClick={() => setShowReportModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentModeration;