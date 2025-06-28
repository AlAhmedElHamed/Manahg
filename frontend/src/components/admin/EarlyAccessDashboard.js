import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import './EarlyAccessDashboard.css';

const EarlyAccessDashboard = () => {
  const { t } = useTranslation('admin');
  const [applications, setApplications] = useState([]);
  const [invitationCodes, setInvitationCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [earlyAccessEnabled, setEarlyAccessEnabled] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'approve', 'reject', 'view'
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
  });
  const [analytics, setAnalytics] = useState({
    totalApplications: 0,
    approvedApplications: 0,
    pendingApplications: 0,
    rejectedApplications: 0,
    conversionRate: 0,
    averageTimeToApproval: 0,
  });

  // Fetch applications on component mount and when filters/page change
  useEffect(() => {
    fetchApplications();
    fetchInvitationCodes();
    fetchEarlyAccessStatus();
    fetchAnalytics();
  }, [currentPage, filters]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/early-access/applications`, {
        params: {
          page: currentPage,
          limit: 10,
          status: filters.status !== 'all' ? filters.status : undefined,
          search: filters.search || undefined,
        },
      });

      setApplications(res.data.data.applications);
      setTotalPages(res.data.data.totalPages);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch applications');
      setLoading(false);
    }
  };

  const fetchInvitationCodes = async () => {
    try {
      const res = await api.get('/api/early-access/codes');
      setInvitationCodes(res.data.data.codes);
    } catch (err) {
      console.error('Failed to fetch invitation codes:', err);
    }
  };

  const fetchEarlyAccessStatus = async () => {
    try {
      const res = await api.get('/api/early-access/status');
      setEarlyAccessEnabled(res.data.data.enabled);
    } catch (err) {
      console.error('Failed to fetch early access status:', err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/api/early-access/analytics');
      setAnalytics(res.data.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    }
  };

  const toggleEarlyAccessMode = async () => {
    try {
      await api.post('/api/early-access/toggle', {
        enabled: !earlyAccessEnabled,
      });
      setEarlyAccessEnabled(!earlyAccessEnabled);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle early access mode');
    }
  };

  const handleApprove = (application) => {
    setSelectedApplication(application);
    setModalType('approve');
    setShowModal(true);
  };

  const handleReject = (application) => {
    setSelectedApplication(application);
    setModalType('reject');
    setShowModal(true);
  };

  const handleView = (application) => {
    setSelectedApplication(application);
    setModalType('view');
    setShowModal(true);
  };

  const confirmApprove = async () => {
    try {
      await api.post(`/api/early-access/applications/${selectedApplication._id}/approve`);
      fetchApplications();
      fetchInvitationCodes();
      fetchAnalytics();
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve application');
    }
  };

  const confirmReject = async () => {
    try {
      await api.post(`/api/early-access/applications/${selectedApplication._id}/reject`, {
        reason: rejectionReason,
      });
      fetchApplications();
      fetchAnalytics();
      setShowModal(false);
      setRejectionReason('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject application');
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchApplications();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="early-access-dashboard">
      <div className="dashboard-header">
        <h1>{t('earlyAccess.title')}</h1>
        <div className="toggle-container">
          <span>{t('earlyAccess.status')}: </span>
          <button 
            className={`toggle-button ${earlyAccessEnabled ? 'active' : ''}`}
            onClick={toggleEarlyAccessMode}
          >
            {earlyAccessEnabled ? t('earlyAccess.enabled') : t('earlyAccess.disabled')}
          </button>
        </div>
      </div>

      <div className="analytics-cards">
        <div className="analytics-card">
          <h3>{t('earlyAccess.totalApplications')}</h3>
          <p className="analytics-value">{analytics.totalApplications}</p>
        </div>
        <div className="analytics-card">
          <h3>{t('earlyAccess.pendingApplications')}</h3>
          <p className="analytics-value">{analytics.pendingApplications}</p>
        </div>
        <div className="analytics-card">
          <h3>{t('earlyAccess.approvedApplications')}</h3>
          <p className="analytics-value">{analytics.approvedApplications}</p>
        </div>
        <div className="analytics-card">
          <h3>{t('earlyAccess.conversionRate')}</h3>
          <p className="analytics-value">{analytics.conversionRate}%</p>
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-group">
          <label htmlFor="status">{t('earlyAccess.filterByStatus')}:</label>
          <select 
            id="status" 
            name="status" 
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="all">{t('earlyAccess.all')}</option>
            <option value="pending">{t('earlyAccess.pending')}</option>
            <option value="approved">{t('earlyAccess.approved')}</option>
            <option value="rejected">{t('earlyAccess.rejected')}</option>
          </select>
        </div>
        
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            name="search"
            placeholder={t('earlyAccess.searchPlaceholder')}
            value={filters.search}
            onChange={handleFilterChange}
          />
          <button type="submit">{t('earlyAccess.search')}</button>
        </form>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="applications-table-container">
        <h2>{t('earlyAccess.applications')}</h2>
        {loading ? (
          <div className="loading">{t('loading')}</div>
        ) : (
          <table className="applications-table">
            <thead>
              <tr>
                <th>{t('earlyAccess.name')}</th>
                <th>{t('earlyAccess.email')}</th>
                <th>{t('earlyAccess.company')}</th>
                <th>{t('earlyAccess.status')}</th>
                <th>{t('earlyAccess.date')}</th>
                <th>{t('earlyAccess.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {applications.length > 0 ? (
                applications.map((app) => (
                  <tr key={app._id} className={`status-${app.status}`}>
                    <td>{app.name}</td>
                    <td>{app.email}</td>
                    <td>{app.companyName}</td>
                    <td>
                      <span className={`status-badge ${app.status}`}>
                        {t(`earlyAccess.${app.status}`)}
                      </span>
                    </td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td className="actions">
                      <button 
                        className="view-btn"
                        onClick={() => handleView(app)}
                      >
                        {t('earlyAccess.view')}
                      </button>
                      {app.status === 'pending' && (
                        <>
                          <button 
                            className="approve-btn"
                            onClick={() => handleApprove(app)}
                          >
                            {t('earlyAccess.approve')}
                          </button>
                          <button 
                            className="reject-btn"
                            onClick={() => handleReject(app)}
                          >
                            {t('earlyAccess.reject')}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    {t('earlyAccess.noApplications')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            {t('previous')}
          </button>
          <span>
            {t('page')} {currentPage} {t('of')} {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            {t('next')}
          </button>
        </div>
      )}

      <div className="invitation-codes-section">
        <h2>{t('earlyAccess.invitationCodes')}</h2>
        <table className="invitation-codes-table">
          <thead>
            <tr>
              <th>{t('earlyAccess.code')}</th>
              <th>{t('earlyAccess.email')}</th>
              <th>{t('earlyAccess.used')}</th>
              <th>{t('earlyAccess.expires')}</th>
            </tr>
          </thead>
          <tbody>
            {invitationCodes.length > 0 ? (
              invitationCodes.map((code) => (
                <tr key={code._id}>
                  <td>{code.code}</td>
                  <td>{code.email}</td>
                  <td>
                    <span className={`status-badge ${code.used ? 'used' : 'available'}`}>
                      {code.used ? t('earlyAccess.yes') : t('earlyAccess.no')}
                    </span>
                  </td>
                  <td>{formatDate(code.expiresAt)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-data">
                  {t('earlyAccess.noCodes')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>
                {modalType === 'approve' && t('earlyAccess.approveApplication')}
                {modalType === 'reject' && t('earlyAccess.rejectApplication')}
                {modalType === 'view' && t('earlyAccess.applicationDetails')}
              </h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              {selectedApplication && (
                <>
                  {modalType === 'view' && (
                    <div className="application-details">
                      <div className="detail-row">
                        <strong>{t('earlyAccess.name')}:</strong> {selectedApplication.name}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.email')}:</strong> {selectedApplication.email}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.company')}:</strong> {selectedApplication.companyName}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.companySize')}:</strong> {selectedApplication.companySize}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.role')}:</strong> {selectedApplication.role}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.industry')}:</strong> {selectedApplication.industry}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.useCase')}:</strong> {selectedApplication.useCase}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.referralSource')}:</strong> {selectedApplication.referralSource}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.interestedFeatures')}:</strong> {selectedApplication.interestedFeatures.join(', ')}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.problemsToSolve')}:</strong> {selectedApplication.problemsToSolve}
                      </div>
                      <div className="detail-row">
                        <strong>{t('earlyAccess.submittedOn')}:</strong> {formatDate(selectedApplication.createdAt)}
                      </div>
                    </div>
                  )}
                  
                  {modalType === 'approve' && (
                    <div>
                      <p>{t('earlyAccess.approveConfirmation')}</p>
                      <p><strong>{selectedApplication.name}</strong> ({selectedApplication.email})</p>
                      <p>{t('earlyAccess.approveDescription')}</p>
                    </div>
                  )}
                  
                  {modalType === 'reject' && (
                    <div>
                      <p>{t('earlyAccess.rejectConfirmation')}</p>
                      <p><strong>{selectedApplication.name}</strong> ({selectedApplication.email})</p>
                      
                      <div className="form-group">
                        <label htmlFor="rejectionReason">{t('earlyAccess.rejectionReason')}:</label>
                        <textarea
                          id="rejectionReason"
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder={t('earlyAccess.rejectionReasonPlaceholder')}
                          rows="4"
                        ></textarea>
                        <small>{t('earlyAccess.rejectionReasonHelp')}</small>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            
            <div className="modal-footer">
              {modalType === 'view' && (
                <button onClick={() => setShowModal(false)}>{t('close')}</button>
              )}
              
              {modalType === 'approve' && (
                <>
                  <button className="cancel-btn" onClick={() => setShowModal(false)}>{t('cancel')}</button>
                  <button className="approve-btn" onClick={confirmApprove}>{t('earlyAccess.approve')}</button>
                </>
              )}
              
              {modalType === 'reject' && (
                <>
                  <button className="cancel-btn" onClick={() => setShowModal(false)}>{t('cancel')}</button>
                  <button className="reject-btn" onClick={confirmReject}>{t('earlyAccess.reject')}</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EarlyAccessDashboard;
