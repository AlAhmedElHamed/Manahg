import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaHistory, FaCheck, FaExclamationTriangle, FaDownload, FaEye, FaTrash, FaRedo } from 'react-icons/fa';
import '../students/school-students.css';

const BatchProcessingSystem = () => {
  const { t } = useTranslation();
  const [batchJobs, setBatchJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Load mock batch jobs
    const mockJobs = generateMockBatchJobs(10);
    setBatchJobs(mockJobs);
  }, []);

  const generateMockBatchJobs = (count) => {
    const statuses = ['completed', 'processing', 'failed', 'queued'];
    const types = ['enrollment', 'unenrollment', 'certificate-generation', 'email-notification'];
    const jobs = [];

    for (let i = 0; i < count; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const type = types[Math.floor(Math.random() * types.length)];
      const totalItems = Math.floor(Math.random() * 100) + 5;
      const processedItems = status === 'completed' ? totalItems : Math.floor(Math.random() * totalItems);
      const failedItems = status === 'failed' ? Math.floor(Math.random() * 10) : 0;
      
      jobs.push({
        id: `batch-${i + 1}`,
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} Batch ${i + 1}`,
        type,
        status,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)),
        completedAt: status === 'completed' || status === 'failed' ? 
          new Date(Date.now() - Math.floor(Math.random() * 2 * 24 * 60 * 60 * 1000)) : null,
        totalItems,
        processedItems,
        failedItems,
        createdBy: `admin${Math.floor(Math.random() * 5) + 1}@example.com`,
        logs: generateMockLogs(status, totalItems, failedItems)
      });
    }

    return jobs.sort((a, b) => b.createdAt - a.createdAt);
  };

  const generateMockLogs = (status, totalItems, failedItems) => {
    const logs = [];
    
    logs.push({
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)),
      message: 'Batch job created',
      type: 'info'
    });
    
    logs.push({
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000) + 60000),
      message: `Processing started for ${totalItems} items`,
      type: 'info'
    });
    
    if (status === 'completed' || status === 'failed') {
      if (failedItems > 0) {
        logs.push({
          timestamp: new Date(Date.now() - Math.floor(Math.random() * 2 * 24 * 60 * 60 * 1000) - 120000),
          message: `Encountered ${failedItems} errors during processing`,
          type: 'error'
        });
      }
      
      logs.push({
        timestamp: new Date(Date.now() - Math.floor(Math.random() * 2 * 24 * 60 * 60 * 1000)),
        message: status === 'completed' ? 
          `Batch processing completed successfully. Processed ${totalItems} items with ${failedItems} errors.` : 
          `Batch processing failed after processing ${totalItems - failedItems} items.`,
        type: status === 'completed' ? 'success' : 'error'
      });
    }
    
    return logs.sort((a, b) => a.timestamp - b.timestamp);
  };

  const viewJobDetails = (job) => {
    setSelectedJob(job);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedJob(null);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'completed': return 'status-badge enrolled';
      case 'processing': return 'status-badge invited';
      case 'failed': return 'status-badge error';
      case 'queued': return 'status-badge pending';
      default: return 'status-badge';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <FaCheck className="status-icon" />;
      case 'processing': return <FaHistory className="status-icon" />;
      case 'failed': return <FaExclamationTriangle className="status-icon" />;
      case 'queued': return <FaHistory className="status-icon" />;
      default: return null;
    }
  };

  const downloadJobResults = (jobId) => {
    console.log(`Downloading results for job ${jobId}`);
    // In a real implementation, this would trigger a download of the job results
  };

  const retryJob = (jobId) => {
    console.log(`Retrying job ${jobId}`);
    // In a real implementation, this would retry the failed job
  };

  const deleteJob = (jobId) => {
    if (window.confirm(t('Are you sure you want to delete this batch job? This action cannot be undone.'))) {
      console.log(`Deleting job ${jobId}`);
      // In a real implementation, this would delete the job from the database
      setBatchJobs(prevJobs => prevJobs.filter(job => job.id !== jobId));
    }
  };

  return (
    <div className="school-enrollment-system">
      <div className="page-header">
        <h1 className="page-title">{t('Batch Processing System')}</h1>
        <p className="page-description">
          {t('Monitor and manage batch processing jobs for enrollments, notifications, and other bulk operations.')}
        </p>
      </div>

      <div className="batch-jobs-container">
        <div className="batch-jobs-header">
          <div className="batch-status-summary">
            <div className="status-item">
              <span className="status-count">{batchJobs.filter(job => job.status === 'completed').length}</span>
              <span className="status-label">{t('Completed')}</span>
            </div>
            <div className="status-item">
              <span className="status-count">{batchJobs.filter(job => job.status === 'processing').length}</span>
              <span className="status-label">{t('Processing')}</span>
            </div>
            <div className="status-item">
              <span className="status-count">{batchJobs.filter(job => job.status === 'failed').length}</span>
              <span className="status-label">{t('Failed')}</span>
            </div>
            <div className="status-item">
              <span className="status-count">{batchJobs.filter(job => job.status === 'queued').length}</span>
              <span className="status-label">{t('Queued')}</span>
            </div>
          </div>
        </div>

        <div className="batch-jobs-table-container">
          <table className="students-table">
            <thead>
              <tr>
                <th>{t('Batch Name')}</th>
                <th>{t('Type')}</th>
                <th>{t('Status')}</th>
                <th>{t('Created')}</th>
                <th>{t('Completed')}</th>
                <th>{t('Progress')}</th>
                <th>{t('Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {batchJobs.length > 0 ? (
                batchJobs.map(job => (
                  <tr key={job.id}>
                    <td>{job.name}</td>
                    <td>{job.type}</td>
                    <td>
                      <span className={getStatusBadgeClass(job.status)}>
                        {getStatusIcon(job.status)} {t(job.status.charAt(0).toUpperCase() + job.status.slice(1))}
                      </span>
                    </td>
                    <td>{formatDate(job.createdAt)}</td>
                    <td>{formatDate(job.completedAt)}</td>
                    <td>
                      <div className="progress-bar-container">
                        <div 
                          className="progress-bar" 
                          style={{ width: `${(job.processedItems / job.totalItems) * 100}%` }}
                        ></div>
                      </div>
                      <div className="progress-label">
                        <span>{job.processedItems}/{job.totalItems}</span>
                        {job.failedItems > 0 && (
                          <span className="error-count">{job.failedItems} {t('errors')}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          title={t('View Details')}
                          onClick={() => viewJobDetails(job)}
                        >
                          <FaEye />
                        </button>
                        {(job.status === 'completed' || job.status === 'failed') && (
                          <button 
                            className="btn-icon" 
                            title={t('Download Results')}
                            onClick={() => downloadJobResults(job.id)}
                          >
                            <FaDownload />
                          </button>
                        )}
                        {job.status === 'failed' && (
                          <button 
                            className="btn-icon" 
                            title={t('Retry Job')}
                            onClick={() => retryJob(job.id)}
                          >
                            <FaRedo />
                          </button>
                        )}
                        <button 
                          className="btn-icon" 
                          title={t('Delete Job')}
                          onClick={() => deleteJob(job.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-results">
                    <p>{t('No batch jobs found')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Details Modal */}
      {showModal && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-container batch-details-modal">
            <div className="modal-header">
              <h2>{selectedJob.name}</h2>
              <button className="close-button" onClick={closeModal}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="batch-details">
                <div className="batch-info-grid">
                  <div className="info-card">
                    <h3 className="card-title">{t('Batch Information')}</h3>
                    <div className="info-item">
                      <span className="label">{t('ID')}:</span>
                      <span className="value">{selectedJob.id}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">{t('Type')}:</span>
                      <span className="value">{selectedJob.type}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">{t('Status')}:</span>
                      <span className={getStatusBadgeClass(selectedJob.status)}>
                        {getStatusIcon(selectedJob.status)} {t(selectedJob.status.charAt(0).toUpperCase() + selectedJob.status.slice(1))}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">{t('Created')}:</span>
                      <span className="value">{formatDate(selectedJob.createdAt)}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">{t('Created By')}:</span>
                      <span className="value">{selectedJob.createdBy}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">{t('Completed')}:</span>
                      <span className="value">{formatDate(selectedJob.completedAt)}</span>
                    </div>
                  </div>

                  <div className="info-card">
                    <h3 className="card-title">{t('Processing Statistics')}</h3>
                    <div className="progress-stats">
                      <div className="stat-item">
                        <div className="stat-value">{selectedJob.totalItems}</div>
                        <div className="stat-label">{t('Total Items')}</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-value">{selectedJob.processedItems}</div>
                        <div className="stat-label">{t('Processed')}</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-value">{selectedJob.failedItems}</div>
                        <div className="stat-label">{t('Failed')}</div>
                      </div>
                    </div>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar" 
                        style={{ width: `${(selectedJob.processedItems / selectedJob.totalItems) * 100}%` }}
                      ></div>
                    </div>
                    <div className="progress-label">
                      <span>{Math.round((selectedJob.processedItems / selectedJob.totalItems) * 100)}% {t('Complete')}</span>
                    </div>
                  </div>
                </div>

                <div className="batch-logs">
                  <h3 className="section-title">{t('Processing Logs')}</h3>
                  <div className="logs-container">
                    {selectedJob.logs.map((log, index) => (
                      <div key={index} className={`log-entry ${log.type}`}>
                        <div className="log-timestamp">{formatDate(log.timestamp)}</div>
                        <div className="log-message">{log.message}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={closeModal}
              >
                {t('Close')}
              </button>
              {selectedJob.status === 'completed' || selectedJob.status === 'failed' ? (
                <button 
                  className="btn btn-primary" 
                  onClick={() => downloadJobResults(selectedJob.id)}
                >
                  <FaDownload className="icon" /> {t('Download Results')}
                </button>
              ) : null}
              {selectedJob.status === 'failed' && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => retryJob(selectedJob.id)}
                >
                  <FaRedo className="icon" /> {t('Retry Job')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchProcessingSystem;
