import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  FaTasks, FaSpinner, FaExclamationTriangle, FaArrowLeft,
  FaDownload, FaRedo, FaTrash, FaCheck, FaClock, FaCalendarAlt
} from 'react-icons/fa';
import { 
  getBatchJobDetails, 
  deleteBatchJob, 
  retryBatchJob, 
  downloadBatchJobResults 
} from '../../../services/schoolService';
import './settings.css';

const BatchJobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('settings');
  
  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    fetchJobDetails();
  }, [jobId]);

  const fetchJobDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBatchJobDetails(jobId);
      setJob(data);
    } catch (err) {
      console.error('Error fetching batch job details:', err);
      setError(t('batchJobs.fetchDetailError', 'Failed to load batch job details'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetryJob = async () => {
    setActionInProgress('retry');
    setActionError(null);
    
    try {
      const updatedJob = await retryBatchJob(jobId);
      setJob(updatedJob);
      
      // Show success message
      setActionSuccess(t('batchJobs.retrySuccess', 'Batch job retry initiated successfully'));
      
      // Clear success message after a delay
      setTimeout(() => {
        setActionSuccess(null);
      }, 3000);
      
    } catch (err) {
      console.error('Error retrying batch job:', err);
      setActionError(err.message || t('batchJobs.retryError', 'Failed to retry batch job'));
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDownloadResults = async () => {
    setActionInProgress('download');
    setActionError(null);
    
    try {
      await downloadBatchJobResults(jobId);
      
      // Show success message
      setActionSuccess(t('batchJobs.downloadSuccess', 'Batch job results downloaded successfully'));
      
      // Clear success message after a delay
      setTimeout(() => {
        setActionSuccess(null);
      }, 3000);
      
    } catch (err) {
      console.error('Error downloading batch job results:', err);
      setActionError(err.message || t('batchJobs.downloadError', 'Failed to download batch job results'));
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDeleteJob = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    setActionInProgress('delete');
    setActionError(null);
    
    try {
      await deleteBatchJob(jobId);
      
      // Show success message
      setActionSuccess(t('batchJobs.deleteSuccess', 'Batch job deleted successfully'));
      
      // Navigate back to batch jobs list after a delay
      setTimeout(() => {
        navigate('/school/settings/batch-jobs');
      }, 1500);
      
    } catch (err) {
      console.error('Error deleting batch job:', err);
      setActionError(err.message || t('batchJobs.deleteError', 'Failed to delete batch job'));
      setActionInProgress(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  const formatDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return '-';
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationMs = end - start;
    
    // Format duration
    const seconds = Math.floor((durationMs / 1000) % 60);
    const minutes = Math.floor((durationMs / (1000 * 60)) % 60);
    const hours = Math.floor((durationMs / (1000 * 60 * 60)) % 24);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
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
        <p>{t('batchJobs.loadingDetails', 'Loading batch job details...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p>{error}</p>
        <div className="error-actions">
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/school/settings/batch-jobs')}
          >
            <FaArrowLeft /> {t('common.back', 'Back to Batch Jobs')}
          </button>
          <button 
            className="btn btn-primary" 
            onClick={fetchJobDetails}
          >
            {t('common.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="error-container">
        <FaExclamationTriangle className="error-icon" />
        <p>{t('batchJobs.notFound', 'Batch job not found')}</p>
        <button 
          className="btn btn-secondary" 
          onClick={() => navigate('/school/settings/batch-jobs')}
        >
          <FaArrowLeft /> {t('common.back', 'Back to Batch Jobs')}
        </button>
      </div>
    );
  }

  return (
    <div className="batch-job-details-container">
      <div className="page-header">
        <div className="header-content">
          <button 
            className="btn btn-link back-button" 
            onClick={() => navigate('/school/settings/batch-jobs')}
          >
            <FaArrowLeft /> {t('common.back', 'Back to Batch Jobs')}
          </button>
          <h1 className="page-title">
            <FaTasks className="header-icon" />
            {job.name}
          </h1>
          <div className="job-meta">
            <span className={`status-badge ${getStatusBadgeClass(job.status)}`}>
              {t(`batchJobs.${job.status}`, job.status)}
            </span>
            <span className="job-type">{job.type}</span>
          </div>
        </div>
        <div className="header-actions">
          {job.status === 'completed' && (
            <button 
              className="btn btn-secondary" 
              onClick={handleDownloadResults}
              disabled={actionInProgress === 'download'}
            >
              {actionInProgress === 'download' ? (
                <FaSpinner className="spinner" />
              ) : (
                <FaDownload />
              )}
              {t('batchJobs.download', 'Download Results')}
            </button>
          )}
          
          {job.status === 'failed' && (
            <button 
              className="btn btn-primary" 
              onClick={handleRetryJob}
              disabled={actionInProgress === 'retry'}
            >
              {actionInProgress === 'retry' ? (
                <FaSpinner className="spinner" />
              ) : (
                <FaRedo />
              )}
              {t('batchJobs.retry', 'Retry Job')}
            </button>
          )}
          
          {job.status !== 'processing' && (
            <button 
              className="btn btn-danger" 
              onClick={handleDeleteJob}
              disabled={actionInProgress === 'delete'}
            >
              <FaTrash />
              {t('common.delete', 'Delete')}
            </button>
          )}
        </div>
      </div>

      {actionSuccess && (
        <div className="action-success-message">
          <FaCheck className="success-icon" />
          <span>{actionSuccess}</span>
        </div>
      )}
      
      {actionError && (
        <div className="action-error-message">
          <FaExclamationTriangle className="error-icon" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="job-details-card">
        <h2 className="card-title">{t('batchJobs.details', 'Job Details')}</h2>
        
        <div className="details-grid">
          <div className="detail-item">
            <div className="detail-label">{t('batchJobs.id', 'ID')}</div>
            <div className="detail-value">{job.id}</div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">{t('batchJobs.type', 'Type')}</div>
            <div className="detail-value">{job.type}</div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">{t('batchJobs.status', 'Status')}</div>
            <div className="detail-value">
              <span className={`status-badge ${getStatusBadgeClass(job.status)}`}>
                {t(`batchJobs.${job.status}`, job.status)}
              </span>
            </div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">{t('batchJobs.progress', 'Progress')}</div>
            <div className="detail-value">
              <div className="progress-bar-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${job.progress || 0}%` }}
                ></div>
              </div>
              <span className="progress-text">{job.progress || 0}%</span>
            </div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">
              <FaCalendarAlt className="detail-icon" />
              {t('batchJobs.created', 'Created')}
            </div>
            <div className="detail-value">{formatDate(job.createdAt)}</div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">
              <FaCalendarAlt className="detail-icon" />
              {t('batchJobs.started', 'Started')}
            </div>
            <div className="detail-value">{formatDate(job.startedAt)}</div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">
              <FaCalendarAlt className="detail-icon" />
              {t('batchJobs.completed', 'Completed')}
            </div>
            <div className="detail-value">{formatDate(job.completedAt)}</div>
          </div>
          
          <div className="detail-item">
            <div className="detail-label">
              <FaClock className="detail-icon" />
              {t('batchJobs.duration', 'Duration')}
            </div>
            <div className="detail-value">
              {formatDuration(job.startedAt, job.completedAt)}
            </div>
          </div>
        </div>
      </div>

      {job.description && (
        <div className="job-details-card">
          <h2 className="card-title">{t('batchJobs.description', 'Description')}</h2>
          <p className="job-description">{job.description}</p>
        </div>
      )}

      {job.parameters && (
        <div className="job-details-card">
          <h2 className="card-title">{t('batchJobs.parameters', 'Parameters')}</h2>
          <pre className="job-parameters">
            {JSON.stringify(job.parameters, null, 2)}
          </pre>
        </div>
      )}

      {job.result && (
        <div className="job-details-card">
          <h2 className="card-title">{t('batchJobs.result', 'Result Summary')}</h2>
          <div className="job-result">
            {typeof job.result === 'object' ? (
              <pre>{JSON.stringify(job.result, null, 2)}</pre>
            ) : (
              <p>{job.result}</p>
            )}
          </div>
        </div>
      )}

      {job.error && (
        <div className="job-details-card error-card">
          <h2 className="card-title">{t('batchJobs.error', 'Error')}</h2>
          <div className="job-error">
            <FaExclamationTriangle className="error-icon" />
            <pre>{job.error}</pre>
          </div>
        </div>
      )}

      {job.logs && job.logs.length > 0 && (
        <div className="job-details-card">
          <h2 className="card-title">{t('batchJobs.logs', 'Logs')}</h2>
          <div className="job-logs">
            {job.logs.map((log, index) => (
              <div key={index} className={`log-entry log-${log.level}`}>
                <span className="log-timestamp">{formatDate(log.timestamp)}</span>
                <span className="log-level">{log.level}</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Job Modal */}
      {showDeleteModal && (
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
                  <FaCheck />
                  <span>{actionSuccess}</span>
                </div>
              )}
              <p className="confirmation-message">
                {t('batchJobs.deleteConfirmation', 'Are you sure you want to delete the batch job "{{name}}"? This action cannot be undone.', {
                  name: job.name
                })}
              </p>
              {job.status === 'completed' && (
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

export default BatchJobDetails;
