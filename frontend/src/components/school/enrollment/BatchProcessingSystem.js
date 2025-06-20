import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FaHistory, FaCheck, FaExclamationTriangle, FaDownload, FaEye, FaTrash, FaRedo, FaTimes, FaSpinner } from 'react-icons/fa';
import '../students/school-students.css';
import { getBatchJobs, getBatchJobDetails, retryBatchJob, deleteBatchJob, downloadBatchJobResults } from '../../../services/schoolService';

const BatchProcessingSystem = () => {
  const { t } = useTranslation(['courses', 'common']);
  const [batchJobs, setBatchJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJobDetailsLoading, setIsJobDetailsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch batch jobs from API
  const fetchBatchJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBatchJobs();
      setBatchJobs(data || []);
    } catch (err) {
      console.error('Error fetching batch jobs:', err);
      setError(t('common:errors.loadFailed', 'Failed to load batch jobs. Please try again later.'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  // Reference to store the interval ID for auto-refresh
  const refreshIntervalRef = useRef(null);
  
  // Initial data fetch and setup auto-refresh
  useEffect(() => {
    // Initial fetch
    fetchBatchJobs();
    
    // Set up auto-refresh every 30 seconds
    refreshIntervalRef.current = setInterval(() => {
      // Only refresh if no modal is open and no action is in progress
      if (!showModal && !showDeleteConfirmation && !actionInProgress) {
        fetchBatchJobs();
      }
    }, 30000); // 30 seconds
    
    // Cleanup interval on component unmount
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [fetchBatchJobs, showModal, showDeleteConfirmation, actionInProgress]);

  // Define statuses and types for batch jobs
  const statuses = ['pending', 'in_progress', 'completed', 'failed', 'cancelled'];
  const types = ['enrollment', 'grade-update', 'certificate-generation', 'email-notification'];

  // Helper functions for formatting and display

  const viewJobDetails = useCallback(async (job) => {
    setSelectedJob(job);
    setShowModal(true);
    setIsJobDetailsLoading(true);
    setError(null);
    
    try {
      // Get detailed job information from API
      const jobDetails = await getBatchJobDetails(job.id);
      if (jobDetails) {
        setSelectedJob(jobDetails);
      }
    } catch (err) {
      console.error(`Error fetching details for job ${job.id}:`, err);
      setError(t('common.errors.detailsFetchFailed', 'Failed to load complete job details. Showing basic information only.'));
      // Keep showing the basic job info we already have
    } finally {
      setIsJobDetailsLoading(false);
    }
  }, [t]);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setSelectedJob(null);
    setError(null);
  }, []);

  const formatDate = useCallback((date) => {
    if (!date) return t('common.notAvailable', 'N/A');
    return new Date(date).toLocaleString();
  }, [t]);

  const getStatusBadgeClass = useCallback((status) => {
    switch (status) {
      case 'completed': return 'status-badge enrolled';
      case 'processing': return 'status-badge invited';
      case 'failed': return 'status-badge error';
      case 'queued': return 'status-badge pending';
      default: return 'status-badge';
    }
  }, []);

  const getStatusIcon = useCallback((status) => {
    switch (status) {
      case 'completed': return <FaCheck className="status-icon" aria-hidden="true" />;
      case 'processing': return <FaHistory className="status-icon" aria-hidden="true" />;
      case 'failed': return <FaExclamationTriangle className="status-icon" aria-hidden="true" />;
      case 'queued': return <FaHistory className="status-icon" aria-hidden="true" />;
      default: return null;
    }
  }, []);

  // Show delete confirmation modal
  const confirmDelete = useCallback((job) => {
    setJobToDelete(job);
    setShowDeleteConfirmation(true);
  }, []);

  // Cancel delete operation
  const cancelDelete = useCallback(() => {
    setJobToDelete(null);
    setShowDeleteConfirmation(false);
  }, []);

  const downloadJobResults = useCallback(async (jobId) => {
    setActionInProgress(jobId);
    setError(null);
    setSuccessMessage('');
    try {
      // Call API to download job results
      await downloadBatchJobResults(jobId);
      setSuccessMessage(t('school.batchJob.downloadSuccess', 'Results downloaded successfully'));
      
      // Auto-clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error(`Error downloading results for job ${jobId}:`, err);
      setError(t('school.batchJob.downloadError', 'Failed to download job results. Please try again.'));
    } finally {
      setActionInProgress(null);
    }
  }, [t]);

  const retryJob = useCallback(async (jobId) => {
    setActionInProgress(jobId);
    setError(null);
    setSuccessMessage('');
    try {
      // Call API to retry the job
      await retryBatchJob(jobId);
      
      setSuccessMessage(t('school.batchJob.retrySuccess', 'Job retry initiated successfully'));
      
      // Refresh the job list
      const jobs = await getBatchJobs();
      setBatchJobs(jobs || []);
      
      // Update the selected job if it's the one being retried
      if (selectedJob && selectedJob.id === jobId) {
        const updatedJob = await getBatchJobDetails(jobId);
        if (updatedJob) {
          setSelectedJob(updatedJob);
        }
      }
      
      // Auto-clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error(`Error retrying job ${jobId}:`, err);
      setError(t('school.batchJob.retryError', 'Failed to retry job. Please try again.'));
    } finally {
      setActionInProgress(null);
    }
  }, [t, selectedJob, getBatchJobs]);

  const deleteJob = useCallback(async () => {
    if (!jobToDelete) return;
    
    const jobId = jobToDelete.id;
    setActionInProgress(jobId);
    setError(null);
    setSuccessMessage('');
    setShowDeleteConfirmation(false);
    
    try {
      // Call API to delete the job
      await deleteBatchJob(jobId);
      
      // Update local state to remove the deleted job
      setBatchJobs(prev => prev.filter(job => job.id !== jobId));
      
      // Close modal if the deleted job is the selected one
      if (selectedJob && selectedJob.id === jobId) {
        setShowModal(false);
        setSelectedJob(null);
      }
      
      setSuccessMessage(t('school.batchJob.deleteSuccess', 'Job deleted successfully'));
      
      // Auto-clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error(`Error deleting job ${jobId}:`, err);
      setError(t('school.batchJob.deleteError', 'Failed to delete job. Please try again.'));
    } finally {
      setActionInProgress(null);
      setJobToDelete(null);
    }
  }, [jobToDelete, selectedJob, t]);

  if (isLoading && !batchJobs.length) {
    return (
      <div className="loading-container" role="status" aria-live="polite">
        <div className="loading-spinner" aria-hidden="true"></div>
        <p>{t('common:loading', 'Loading...')}</p>
      </div>
    );
  }

  if (error && !batchJobs.length) {
    return (
      <div className="error-container" role="alert">
        <h2>{t('common:error', 'Error')}</h2>
        <p>{error}</p>
        <button 
          className="retry-button" 
          onClick={fetchBatchJobs}
          aria-label={t('common:retry', 'Retry')}
        >
          {t('common:retry', 'Retry')}
        </button>
      </div>
    );
  }
  
  return (
    <div className="batch-processing-system">
      <div className="page-header">
        <h1>
          <FaHistory className="header-icon" aria-hidden="true" />
          {t('school.batchProcessingSystem', 'Batch Processing System')}
        </h1>
        <p className="page-description">
          {t('courses:school.batchProcessingDescription', 'Monitor and manage batch processing jobs for enrollments, notifications, and other bulk operations.')}
        </p>
      </div>
      
      {/* Success message */}
      {successMessage && (
        <div className="success-message" role="status" aria-live="polite">
          <FaCheck className="success-icon" aria-hidden="true" /> {successMessage}
        </div>
      )}
      
      {/* Error message (when we have jobs but encountered an error) */}
      {error && batchJobs.length > 0 && (
        <div className="error-message" role="alert">
          <FaExclamationTriangle className="error-icon" aria-hidden="true" /> {error}
          <button 
            className="dismiss-button" 
            onClick={() => setError(null)}
            aria-label={t('common:dismiss', 'Dismiss')}
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>
      )}
      
      {/* Loading indicator when refreshing */}
      {isLoading && batchJobs.length > 0 && (
        <div className="refresh-indicator" role="status" aria-live="polite">
          <FaSpinner className="spinner-icon" aria-hidden="true" /> {t('common:refreshing', 'Refreshing data...')}
        </div>
      )}

      <div className="batch-jobs-container">
        <div className="batch-jobs-header">
          <div className="batch-status-summary" aria-label={t('courses:school.batchJob.statusSummary', 'Batch jobs status summary')}>
            <div className="status-item">
              <span className="status-count" aria-label={t('courses:school.batchJob.completedCount', '{{count}} completed jobs', { count: batchJobs.filter(job => job.status === 'completed').length })}>
                {batchJobs.filter(job => job.status === 'completed').length}
              </span>
              <span className="status-label">{t('courses:school.batchJob.completed', 'Completed')}</span>
            </div>
            <div className="status-item">
              <span className="status-count" aria-label={t('courses:school.batchJob.processingCount', '{{count}} processing jobs', { count: batchJobs.filter(job => job.status === 'processing').length })}>
                {batchJobs.filter(job => job.status === 'processing').length}
              </span>
              <span className="status-label">{t('courses:school.batchJob.processing', 'Processing')}</span>
            </div>
            <div className="status-item">
              <span className="status-count" aria-label={t('courses:school.batchJob.failedCount', '{{count}} failed jobs', { count: batchJobs.filter(job => job.status === 'failed').length })}>
                {batchJobs.filter(job => job.status === 'failed').length}
              </span>
              <span className="status-label">{t('courses:school.batchJob.failed', 'Failed')}</span>
            </div>
            <div className="status-item">
              <span className="status-count" aria-label={t('courses:school.batchJob.queuedCount', '{{count}} queued jobs', { count: batchJobs.filter(job => job.status === 'queued').length })}>
                {batchJobs.filter(job => job.status === 'queued').length}
              </span>
              <span className="status-label">{t('courses:school.batchJob.queued', 'Queued')}</span>
            </div>
          </div>
        </div>

        <div className="batch-jobs-table-container">
          <table className="students-table" aria-label={t('courses:school.batchJob.jobsTable', 'Batch processing jobs')}>
            <thead>
              <tr>
                <th scope="col">{t('courses:school.batchJob.name', 'Batch Name')}</th>
                <th scope="col">{t('courses:school.batchJob.type', 'Type')}</th>
                <th scope="col">{t('courses:school.batchJob.status', 'Status')}</th>
                <th scope="col">{t('courses:school.batchJob.created', 'Created')}</th>
                <th scope="col">{t('courses:school.batchJob.completed', 'Completed')}</th>
                <th scope="col">{t('courses:school.batchJob.progress', 'Progress')}</th>
                <th scope="col">{t('courses:school.batchJob.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {batchJobs.length > 0 ? (
                batchJobs.map(job => (
                  <tr key={job.id}>
                    <td>{job.name}</td>
                    <td>{t(`courses:school.batchJob.types.${job.type}`, job.type)}</td>
                    <td>
                      <span className={getStatusBadgeClass(job.status)}>
                        {getStatusIcon(job.status)} {t(`courses:school.batchJob.statuses.${job.status}`, job.status.charAt(0).toUpperCase() + job.status.slice(1))}
                      </span>
                    </td>
                    <td>{formatDate(job.createdAt)}</td>
                    <td>{formatDate(job.completedAt)}</td>
                    <td>
                      <div 
                        className="progress-bar-container" 
                        role="progressbar" 
                        aria-valuenow={Math.round((job.processedItems / job.totalItems) * 100)} 
                        aria-valuemin="0" 
                        aria-valuemax="100"
                        aria-label={t('courses:school.batchJob.progressPercent', '{{percent}}% complete', { percent: Math.round((job.processedItems / job.totalItems) * 100) })}
                      >
                        <div 
                          className="progress-bar" 
                          style={{ width: `${(job.processedItems / job.totalItems) * 100}%` }}
                        ></div>
                      </div>
                      <div className="progress-label">
                        <span>{job.processedItems}/{job.totalItems}</span>
                        {job.failedItems > 0 && (
                          <span className="error-count" role="status">
                            {job.failedItems} {t('courses:school.batchJob.errors', 'errors')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          aria-label={t('courses:school.batchJob.viewDetails', 'View details for {{name}}', { name: job.name })}
                          onClick={() => viewJobDetails(job)}
                          disabled={actionInProgress === job.id}
                        >
                          <FaEye aria-hidden="true" />
                        </button>
                        {(job.status === 'completed' || job.status === 'failed') && (
                          <button 
                            className="btn-icon" 
                            aria-label={t('courses:school.batchJob.downloadResults', 'Download results for {{name}}', { name: job.name })}
                            onClick={() => downloadJobResults(job.id)}
                            disabled={actionInProgress === job.id}
                          >
                            {actionInProgress === job.id ? <FaSpinner className="spinner-icon" aria-hidden="true" /> : <FaDownload aria-hidden="true" />}
                          </button>
                        )}
                        {job.status === 'failed' && (
                          <button 
                            className="btn-icon" 
                            aria-label={t('courses:school.batchJob.retryJob', 'Retry job {{name}}', { name: job.name })}
                            onClick={() => retryJob(job.id)}
                            disabled={actionInProgress === job.id}
                          >
                            {actionInProgress === job.id ? <FaSpinner className="spinner-icon" aria-hidden="true" /> : <FaRedo aria-hidden="true" />}
                          </button>
                        )}
                        <button 
                          className="btn-icon" 
                          aria-label={t('courses:school.batchJob.deleteJob', 'Delete job {{name}}', { name: job.name })}
                          onClick={() => confirmDelete(job)}
                          disabled={actionInProgress === job.id}
                        >
                          <FaTrash aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-results">
                    <p>{t('courses:school.batchJob.noJobsFound', 'No batch jobs found')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Details Modal */}
      {showModal && selectedJob && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="job-details-title">
          <div className="modal-content">
            <div className="modal-header">
              <h2 id="job-details-title">{t('courses:school.batchJob.jobDetails', 'Job Details')}: {selectedJob.name}</h2>
              <button 
                className="close-button" 
                onClick={closeModal} 
                aria-label={t('common:close', 'Close')}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="modal-body">
              {isJobDetailsLoading ? (
                <div className="loading-container" role="status" aria-live="polite">
                  <div className="loading-spinner" aria-hidden="true"></div>
                  <p>{t('common:loading', 'Loading job details...')}</p>
                </div>
              ) : (
                <div className="job-details">
                  <div className="detail-row">
                    <div className="detail-label">{t('courses:school.batchJob.status', 'Status')}:</div>
                    <div className="detail-value">
                      <span className={getStatusBadgeClass(selectedJob.status)}>
                        {getStatusIcon(selectedJob.status)} {t(`courses:school.batchJob.statuses.${selectedJob.status}`, selectedJob.status.charAt(0).toUpperCase() + selectedJob.status.slice(1))}
                      </span>
                    </div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">{t('courses:school.batchJob.type', 'Type')}:</div>
                    <div className="detail-value">{t(`courses:school.batchJob.types.${selectedJob.type}`, selectedJob.type)}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">{t('courses:school.batchJob.created', 'Created')}:</div>
                    <div className="detail-value">{formatDate(selectedJob.createdAt)}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">{t('courses:school.batchJob.completed', 'Completed')}:</div>
                    <div className="detail-value">{formatDate(selectedJob.completedAt)}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">{t('courses:school.batchJob.progress', 'Progress')}:</div>
                    <div className="detail-value">
                      <div 
                        className="progress-bar-container"
                        role="progressbar" 
                        aria-valuenow={Math.round((selectedJob.processedItems / selectedJob.totalItems) * 100)} 
                        aria-valuemin="0" 
                        aria-valuemax="100"
                        aria-label={t('courses:school.batchJob.progressPercent', '{{percent}}% complete', { percent: Math.round((selectedJob.processedItems / selectedJob.totalItems) * 100) })}
                      >
                        <div 
                          className="progress-bar" 
                          style={{ width: `${(selectedJob.processedItems / selectedJob.totalItems) * 100}%` }}
                        ></div>
                      </div>
                      <div className="progress-label">
                        <span>{selectedJob.processedItems}/{selectedJob.totalItems}</span>
                        {selectedJob.failedItems > 0 && (
                          <span className="error-count" role="status">
                            {selectedJob.failedItems} {t('courses:school.batchJob.errors', 'errors')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Display job logs if available */}
                  {selectedJob.logs && selectedJob.logs.length > 0 && (
                    <div className="job-logs">
                      <h3 id="job-logs-heading">{t('courses:school.batchJob.jobLogs', 'Job Logs')}</h3>
                      <div className="logs-container" aria-labelledby="job-logs-heading" role="log">
                        {selectedJob.logs.map((log, index) => (
                          <div key={index} className={`log-entry ${log.level}`}>
                            <span className="log-timestamp">{formatDate(log.timestamp)}</span>
                            <span className="log-level">{log.level}</span>
                            <span className="log-message">{log.message}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Error message in modal */}
              {error && (
                <div className="error-message modal-error" role="alert">
                  <FaExclamationTriangle className="error-icon" aria-hidden="true" /> {error}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <div className="modal-actions">
                {(selectedJob.status === 'completed' || selectedJob.status === 'failed') && (
                  <button 
                    className="btn-primary" 
                    onClick={() => downloadJobResults(selectedJob.id)}
                    disabled={actionInProgress === selectedJob.id || isJobDetailsLoading}
                    aria-label={t('courses:school.batchJob.downloadResults', 'Download results for {{name}}', { name: selectedJob.name })}
                  >
                    {actionInProgress === selectedJob.id ? 
                      <FaSpinner className="spinner-icon" aria-hidden="true" /> : 
                      <FaDownload className="btn-icon" aria-hidden="true" />
                    } {t('courses:school.batchJob.downloadResults', 'Download Results')}
                  </button>
                )}
                {selectedJob.status === 'failed' && (
                  <button 
                    className="btn-secondary" 
                    onClick={() => retryJob(selectedJob.id)}
                    disabled={actionInProgress === selectedJob.id || isJobDetailsLoading}
                    aria-label={t('courses:school.batchJob.retryJob', 'Retry job {{name}}', { name: selectedJob.name })}
                  >
                    {actionInProgress === selectedJob.id ? 
                      <FaSpinner className="spinner-icon" aria-hidden="true" /> : 
                      <FaRedo className="btn-icon" aria-hidden="true" />
                    } {t('courses:school.batchJob.retryJob', 'Retry Job')}
                  </button>
                )}
                <button 
                  className="btn-danger" 
                  onClick={() => confirmDelete(selectedJob)}
                  disabled={actionInProgress === selectedJob.id || isJobDetailsLoading}
                  aria-label={t('courses:school.batchJob.deleteJob', 'Delete job {{name}}', { name: selectedJob.name })}
                >
                  <FaTrash className="btn-icon" aria-hidden="true" /> {t('courses:school.batchJob.delete', 'Delete Job')}
                </button>
                <button 
                  className="btn-tertiary" 
                  onClick={closeModal}
                  aria-label={t('common:close', 'Close')}
                >
                  {t('common:close', 'Close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && jobToDelete && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-confirmation-title">
          <div className="modal-content delete-confirmation">
            <div className="modal-header">
              <h2 id="delete-confirmation-title">{t('courses:school.batchJob.confirmDelete', 'Confirm Deletion')}</h2>
              <button 
                className="close-button" 
                onClick={cancelDelete} 
                aria-label={t('common:cancel', 'Cancel')}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="modal-body">
              <div className="confirmation-message">
                <FaExclamationTriangle className="warning-icon" aria-hidden="true" />
                <p>
                  {t('courses:school.batchJob.deleteWarning', 'Are you sure you want to delete the job "{{name}}"? This action cannot be undone.', { name: jobToDelete.name })}
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <div className="modal-actions">
                <button 
                  className="btn-danger" 
                  onClick={deleteJob}
                  disabled={actionInProgress === jobToDelete.id}
                  aria-label={t('courses:school.batchJob.confirmDeleteAction', 'Yes, delete job {{name}}', { name: jobToDelete.name })}
                >
                  {actionInProgress === jobToDelete.id ? 
                    <FaSpinner className="spinner-icon" aria-hidden="true" /> : 
                    <FaTrash className="btn-icon" aria-hidden="true" />
                  } {t('courses:school.batchJob.confirmDeleteAction', 'Yes, Delete')}
                </button>
                <button 
                  className="btn-tertiary" 
                  onClick={cancelDelete}
                  aria-label={t('common:cancel', 'Cancel')}
                >
                  {t('common:cancel', 'Cancel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchProcessingSystem;
