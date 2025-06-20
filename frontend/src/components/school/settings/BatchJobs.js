import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { 
  FaTasks, FaSearch, FaSpinner, FaExclamationTriangle, 
  FaEye, FaTrash, FaRedo, FaDownload, FaFilter, FaSort
} from 'react-icons/fa';
import { 
  getBatchJobs, 
  deleteBatchJob, 
  retryBatchJob, 
  downloadBatchJobResults 
} from '../../../services/schoolService';
import './settings.css';

const BatchJobs = () => {
  const { t } = useTranslation('settings');
  const [batchJobs, setBatchJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    fetchBatchJobs();
  }, []);

  const fetchBatchJobs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBatchJobs();
      setBatchJobs(data || []);
    } catch (err) {
      console.error('Error fetching batch jobs:', err);
      setError(t('batchJobs.fetchError', 'Failed to load batch jobs'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  const handleDeleteJob = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedJob) return;
    
    setActionInProgress('delete');
    setActionError(null);
    
    try {
      await deleteBatchJob(selectedJob.id);
      
      // Remove deleted job from list
      setBatchJobs(prev => 
        prev.filter(job => job.id !== selectedJob.id)
      );
      
      // Show success message
      setActionSuccess(t('batchJobs.deleteSuccess', 'Batch job deleted successfully'));
      
      // Close modal after a delay
      setTimeout(() => {
        setShowDeleteModal(false);
        setSelectedJob(null);
        setActionSuccess(null);
      }, 1500);
      
    } catch (err) {
      console.error('Error deleting batch job:', err);
      setActionError(err.message || t('batchJobs.deleteError', 'Failed to delete batch job'));
    } finally {
      setActionInProgress(null);
    }
  };

  const handleRetryJob = async (job) => {
    setActionInProgress(`retry-${job.id}`);
    setActionError(null);
    
    try {
      const updatedJob = await retryBatchJob(job.id);
      
      // Update job in the list
      setBatchJobs(prev => 
        prev.map(j => j.id === job.id ? updatedJob : j)
      );
      
      // Show success message
      setActionSuccess(t('batchJobs.retrySuccess', 'Batch job retry initiated successfully'));
      
      // Clear success message after a delay
      setTimeout(() => {
        setActionSuccess(null);
      }, 3000);
      
    } catch (err) {
      console.error('Error retrying batch job:', err);
      setActionError(err.message || t('batchJobs.retryError', 'Failed to retry batch job'));
      
      // Clear error message after a delay
      setTimeout(() => {
        setActionError(null);
      }, 5000);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDownloadResults = async (job) => {
    setActionInProgress(`download-${job.id}`);
    setActionError(null);
    
    try {
      await downloadBatchJobResults(job.id);
      
      // Show success message
      setActionSuccess(t('batchJobs.downloadSuccess', 'Batch job results downloaded successfully'));
      
      // Clear success message after a delay
      setTimeout(() => {
        setActionSuccess(null);
      }, 3000);
      
    } catch (err) {
      console.error('Error downloading batch job results:', err);
      setActionError(err.message || t('batchJobs.downloadError', 'Failed to download batch job results'));
      
      // Clear error message after a delay
      setTimeout(() => {
        setActionError(null);
      }, 5000);
    } finally {
      setActionInProgress(null);
    }
  };

  // Filter and sort batch jobs
  const filteredAndSortedJobs = batchJobs
    .filter(job => {
      const matchesSearch = 
        job.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.description && job.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesStatus = filterStatus === 'all' || job.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'createdAt':
        default:
          comparison = new Date(a.createdAt) - new Date(b.createdAt);
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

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

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'completed':
        return 'status-success';
      case 'failed':
        return 'status-error';
      case 'processing':
        return 'status-processing';
      case 'queued':
        return 'status-queued';
      default:
        return '';
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('batchJobs.loading', 'Loading batch jobs...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p>{error}</p>
        <button 
          className="btn btn-primary" 
          onClick={fetchBatchJobs}
        >
          {t('common.retry', 'Retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="batch-jobs-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaTasks className="header-icon" />
            {t('batchJobs.title', 'Batch Job Management')}
          </h1>
          <p className="page-description">
            {t('batchJobs.description', 'View and manage batch jobs for your school.')}
          </p>
        </div>
      </div>

      {actionSuccess && (
        <div className="action-success-message">
          <FaSpinner className="success-icon" />
          <span>{actionSuccess}</span>
        </div>
      )}
      
      {actionError && (
        <div className="action-error-message">
          <FaExclamationTriangle className="error-icon" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="filters-container">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('batchJobs.searchPlaceholder', 'Search batch jobs...')}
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
            <option value="all">{t('batchJobs.allStatuses', 'All Statuses')}</option>
            <option value="completed">{t('batchJobs.completed', 'Completed')}</option>
            <option value="processing">{t('batchJobs.processing', 'Processing')}</option>
            <option value="queued">{t('batchJobs.queued', 'Queued')}</option>
            <option value="failed">{t('batchJobs.failed', 'Failed')}</option>
          </select>
        </div>
        <button 
          className="btn btn-secondary refresh-button" 
          onClick={fetchBatchJobs}
          disabled={isLoading}
        >
          {isLoading ? <FaSpinner className="spinner" /> : t('common.refresh', 'Refresh')}
        </button>
      </div>

      {filteredAndSortedJobs.length === 0 ? (
        <div className="no-data-container">
          <FaTasks className="no-data-icon" />
          <p>
            {searchTerm || filterStatus !== 'all'
              ? t('batchJobs.noSearchResults', 'No batch jobs found matching your search criteria.')
              : t('batchJobs.noJobs', 'No batch jobs have been created yet.')}
          </p>
        </div>
      ) : (
        <div className="batch-jobs-table-container">
          <table className="batch-jobs-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>
                  {t('batchJobs.name', 'Name')}
                  {sortBy === 'name' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('type')}>
                  {t('batchJobs.type', 'Type')}
                  {sortBy === 'type' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('status')}>
                  {t('batchJobs.status', 'Status')}
                  {sortBy === 'status' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th onClick={() => handleSort('createdAt')}>
                  {t('batchJobs.createdAt', 'Created')}
                  {sortBy === 'createdAt' && (
                    <FaSort className={`sort-icon ${sortDirection}`} />
                  )}
                </th>
                <th>{t('batchJobs.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedJobs.map((job) => (
                <tr key={job.id}>
                  <td className="job-name">{job.name}</td>
                  <td className="job-type">{job.type}</td>
                  <td className="job-status">
                    <span className={`status-badge ${getStatusBadgeClass(job.status)}`}>
                      {t(`batchJobs.${job.status}`, job.status)}
                    </span>
                  </td>
                  <td className="job-date">{formatDate(job.createdAt)}</td>
                  <td className="job-actions">
                    <Link 
                      to={`/school/settings/batch-jobs/${job.id}`}
                      className="action-button view-button"
                      title={t('common.view', 'View Details')}
                    >
                      <FaEye />
                    </Link>
                    
                    {job.status === 'completed' && (
                      <button 
                        className="action-button download-button" 
                        onClick={() => handleDownloadResults(job)}
                        disabled={actionInProgress === `download-${job.id}`}
                        title={t('batchJobs.download', 'Download Results')}
                      >
                        {actionInProgress === `download-${job.id}` ? (
                          <FaSpinner className="spinner" />
                        ) : (
                          <FaDownload />
                        )}
                      </button>
                    )}
                    
                    {job.status === 'failed' && (
                      <button 
                        className="action-button retry-button" 
                        onClick={() => handleRetryJob(job)}
                        disabled={actionInProgress === `retry-${job.id}`}
                        title={t('batchJobs.retry', 'Retry Job')}
                      >
                        {actionInProgress === `retry-${job.id}` ? (
                          <FaSpinner className="spinner" />
                        ) : (
                          <FaRedo />
                        )}
                      </button>
                    )}
                    
                    <button 
                      className="action-button delete-button" 
                      onClick={() => handleDeleteJob(job)}
                      disabled={job.status === 'processing'}
                      title={t('common.delete', 'Delete')}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Job Modal */}
      {showDeleteModal && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>{t('batchJobs.deleteJob', 'Delete Batch Job')}</h2>
            </div>
            <div className="modal-body">
              {actionError && (
                <div className="form-error">
                  <FaExclamationTriangle />
                  <span>{actionError}</span>
                </div>
              )}
              {actionSuccess && (
                <div className="form-success">
                  <FaSpinner />
                  <span>{actionSuccess}</span>
                </div>
              )}
              <p className="confirmation-message">
                {t('batchJobs.deleteConfirmation', 'Are you sure you want to delete the batch job "{{name}}"? This action cannot be undone.', {
                  name: selectedJob.name
                })}
              </p>
              {selectedJob.status === 'completed' && (
                <div className="warning-message">
                  <FaExclamationTriangle />
                  <span>
                    {t('batchJobs.deleteWarning', 'This job has completed successfully. Deleting it will remove all associated results and logs.')}
                  </span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={actionInProgress === 'delete'}
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={actionInProgress === 'delete'}
              >
                {actionInProgress === 'delete' ? (
                  <>
                    <FaSpinner className="spinner" />
                    {t('common.deleting', 'Deleting...')}
                  </>
                ) : (
                  t('common.delete', 'Delete')
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchJobs;
