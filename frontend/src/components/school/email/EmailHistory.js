import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaEnvelope, 
  FaSpinner, 
  FaExclamationTriangle, 
  FaSearch, 
  FaFilter, 
  FaSort, 
  FaCheck, 
  FaTimes, 
  FaEye, 
  FaDownload
} from 'react-icons/fa';
import { getEmailHistory } from '../../../services/schoolService';

/**
 * EmailHistory component displays a history of all emails sent through the system
 * with filtering, sorting, and detailed view capabilities.
 */
const EmailHistory = () => {
  const { t } = useTranslation();
  
  // State variables
  const [emailHistory, setEmailHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('sentAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Fetch email history on component mount
  useEffect(() => {
    fetchEmailHistory();
  }, [currentPage]);

  // Fetch email history from API
  const fetchEmailHistory = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        limit: itemsPerPage,
        offset: (currentPage - 1) * itemsPerPage
      };
      const data = await getEmailHistory(params);
      setEmailHistory(data || []);
    } catch (err) {
      console.error('Error fetching email history:', err);
      setError(t('emailHistory.fetchError', 'Failed to load email history'));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle sorting
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  // View email details
  const handleViewDetails = (email) => {
    setSelectedEmail(email);
    setShowDetailsModal(true);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Filter and sort emails
  const filteredAndSortedEmails = emailHistory
    .filter(email => {
      const matchesSearch = 
        email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (email.sender && email.sender.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesStatus = filterStatus === 'all' || email.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'subject':
          comparison = a.subject.localeCompare(b.subject);
          break;
        case 'recipient':
          comparison = a.recipient.localeCompare(b.recipient);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'sentAt':
        default:
          comparison = new Date(a.sentAt) - new Date(b.sentAt);
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  // Calculate pagination
  const totalPages = Math.ceil(emailHistory.length / itemsPerPage);
  
  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Loading state
  if (isLoading && emailHistory.length === 0) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('emailHistory.loading', 'Loading email history...')}</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p>{error}</p>
        <button 
          className="btn btn-primary" 
          onClick={fetchEmailHistory}
        >
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="email-history-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaEnvelope className="header-icon" />
            {t('emailHistory.title', 'Email History')}
          </h1>
          <p className="page-description">
            {t('emailHistory.description', 'View the history of all emails sent through the system.')}
          </p>
        </div>
      </div>

      <div className="filters-container">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('emailHistory.searchPlaceholder', 'Search by subject, recipient, or sender...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-container">
          <FaFilter className="filter-icon" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="status-filter"
          >
            <option value="all">{t('emailHistory.allStatuses', 'All Statuses')}</option>
            <option value="sent">{t('emailHistory.sent', 'Sent')}</option>
            <option value="delivered">{t('emailHistory.delivered', 'Delivered')}</option>
            <option value="opened">{t('emailHistory.opened', 'Opened')}</option>
            <option value="clicked">{t('emailHistory.clicked', 'Clicked')}</option>
            <option value="bounced">{t('emailHistory.bounced', 'Bounced')}</option>
            <option value="failed">{t('emailHistory.failed', 'Failed')}</option>
          </select>
        </div>
        <button 
          className="btn btn-secondary refresh-button" 
          onClick={fetchEmailHistory}
          disabled={isLoading}
        >
          {isLoading ? <FaSpinner className="spinner" /> : t('common.refresh', 'Refresh')}
        </button>
      </div>

      {filteredAndSortedEmails.length === 0 ? (
        <div className="no-data-container">
          <FaEnvelope className="no-data-icon" />
          <p>
            {searchTerm || filterStatus !== 'all'
              ? t('emailHistory.noSearchResults', 'No emails found matching your search criteria.')
              : t('emailHistory.noEmails', 'No emails have been sent yet.')}
          </p>
        </div>
      ) : (
        <div className="email-table-container">
          <table className="email-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('sentAt')}>
                  {t('emailHistory.sentAt', 'Sent At')}
                  {sortBy === 'sentAt' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('subject')}>
                  {t('emailHistory.subject', 'Subject')}
                  {sortBy === 'subject' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('recipient')}>
                  {t('emailHistory.recipient', 'Recipient')}
                  {sortBy === 'recipient' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('status')}>
                  {t('emailHistory.status', 'Status')}
                  {sortBy === 'status' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th>{t('emailHistory.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedEmails.map((email) => (
                <tr key={email.id}>
                  <td className="email-date">{formatDate(email.sentAt)}</td>
                  <td className="email-subject">{email.subject}</td>
                  <td className="email-recipient">{email.recipient}</td>
                  <td className="email-status">
                    <span className={`status-badge ${email.status}`}>
                      {t(`emailHistory.${email.status}`, email.status)}
                    </span>
                  </td>
                  <td className="email-actions">
                    <button 
                      className="action-button view-button" 
                      onClick={() => handleViewDetails(email)}
                      title={t('emailHistory.viewDetails', 'View Details')}
                    >
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination-button"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            {t('common.previous', 'Previous')}
          </button>
          <span className="pagination-info">
            {t('common.pageInfo', 'Page {{current}} of {{total}}', { current: currentPage, total: totalPages })}
          </span>
          <button 
            className="pagination-button"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            {t('common.next', 'Next')}
          </button>
        </div>
      )}

      {/* Email Details Modal */}
      {showDetailsModal && selectedEmail && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('emailHistory.emailDetails', 'Email Details')}</h2>
              <button 
                className="close-button"
                onClick={() => setShowDetailsModal(false)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="email-detail-item">
                <strong>{t('emailHistory.subject', 'Subject')}:</strong>
                <span>{selectedEmail.subject}</span>
              </div>
              <div className="email-detail-item">
                <strong>{t('emailHistory.sender', 'Sender')}:</strong>
                <span>{selectedEmail.sender || t('emailHistory.systemEmail', 'System Email')}</span>
              </div>
              <div className="email-detail-item">
                <strong>{t('emailHistory.recipient', 'Recipient')}:</strong>
                <span>{selectedEmail.recipient}</span>
              </div>
              <div className="email-detail-item">
                <strong>{t('emailHistory.sentAt', 'Sent At')}:</strong>
                <span>{formatDate(selectedEmail.sentAt)}</span>
              </div>
              <div className="email-detail-item">
                <strong>{t('emailHistory.status', 'Status')}:</strong>
                <span className={`status-badge ${selectedEmail.status}`}>
                  {t(`emailHistory.${selectedEmail.status}`, selectedEmail.status)}
                </span>
              </div>
              {selectedEmail.openedAt && (
                <div className="email-detail-item">
                  <strong>{t('emailHistory.openedAt', 'Opened At')}:</strong>
                  <span>{formatDate(selectedEmail.openedAt)}</span>
                </div>
              )}
              {selectedEmail.clickedAt && (
                <div className="email-detail-item">
                  <strong>{t('emailHistory.clickedAt', 'Clicked At')}:</strong>
                  <span>{formatDate(selectedEmail.clickedAt)}</span>
                </div>
              )}
              {selectedEmail.bouncedAt && (
                <div className="email-detail-item">
                  <strong>{t('emailHistory.bouncedAt', 'Bounced At')}:</strong>
                  <span>{formatDate(selectedEmail.bouncedAt)}</span>
                </div>
              )}
              {selectedEmail.failureReason && (
                <div className="email-detail-item">
                  <strong>{t('emailHistory.failureReason', 'Failure Reason')}:</strong>
                  <span className="failure-reason">{selectedEmail.failureReason}</span>
                </div>
              )}
              <div className="email-detail-item">
                <strong>{t('emailHistory.template', 'Template')}:</strong>
                <span>{selectedEmail.templateName || t('emailHistory.custom', 'Custom')}</span>
              </div>
              <div className="email-detail-item">
                <strong>{t('emailHistory.campaign', 'Campaign')}:</strong>
                <span>{selectedEmail.campaignName || t('emailHistory.notPart', 'Not part of a campaign')}</span>
              </div>
              <div className="email-content">
                <strong>{t('emailHistory.content', 'Email Content')}:</strong>
                <div 
                  className="email-html-content"
                  dangerouslySetInnerHTML={{ __html: selectedEmail.htmlContent }}
                ></div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowDetailsModal(false)}
              >
                {t('common.close', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailHistory;
