import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Modal, Alert } from 'react-bootstrap';
import { FaDownload, FaTrash, FaEye, FaSync, FaExclamationTriangle } from 'react-icons/fa';
import { format } from 'date-fns';
import contentImportExportService from '../../services/content-import-export.service';

/**
 * Import/Export Jobs List Component
 * 
 * Displays a list of content import and export jobs with their status and actions.
 */
const ImportExportJobsList = ({ jobs, loading, onJobDeleted, onRefresh }) => {
  const [selectedJob, setSelectedJob] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle view job details
  const handleViewDetails = async (jobId) => {
    try {
      setActionLoading(true);
      setError(null);
      
      const jobDetails = await contentImportExportService.getJobStatus(jobId);
      setSelectedJob(jobDetails.job);
      setShowDetailsModal(true);
      setActionLoading(false);
    } catch (err) {
      console.error('Error getting job details:', err);
      setError('Failed to load job details. Please try again.');
      setActionLoading(false);
    }
  };

  // Handle download export file
  const handleDownload = async (jobId) => {
    try {
      setActionLoading(true);
      
      await contentImportExportService.downloadExportFile(jobId);
      
      setActionLoading(false);
    } catch (err) {
      console.error('Error downloading export file:', err);
      setError('Failed to download export file. Please try again.');
      setActionLoading(false);
    }
  };

  // Show delete confirmation modal
  const confirmDelete = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  // Handle delete job
  const handleDelete = async () => {
    if (!selectedJob) return;
    
    try {
      setActionLoading(true);
      setError(null);
      
      await contentImportExportService.deleteJob(selectedJob.id);
      
      setShowDeleteModal(false);
      setSelectedJob(null);
      setActionLoading(false);
      
      // Notify parent component
      if (onJobDeleted) {
        onJobDeleted();
      }
    } catch (err) {
      console.error('Error deleting job:', err);
      setError('Failed to delete job. Please try again.');
      setActionLoading(false);
    }
  };

  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge bg="secondary">Pending</Badge>;
      case 'processing':
        return <Badge bg="info">Processing</Badge>;
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'failed':
        return <Badge bg="danger">Failed</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  // Get content type label
  const getContentTypeLabel = (type) => {
    switch (type) {
      case 'all':
        return 'Complete Course';
      case 'course':
        return 'Course Only';
      case 'module':
        return 'Modules Only';
      case 'lesson':
        return 'Lessons Only';
      default:
        return type;
    }
  };

  // Get format label
  const getFormatLabel = (format) => {
    switch (format) {
      case 'json':
        return 'JSON';
      case 'csv':
        return 'CSV';
      case 'zip':
        return 'ZIP';
      default:
        return format;
    }
  };

  return (
    <div className="import-export-jobs-list">
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}
      
      <div className="d-flex justify-content-end mb-3">
        <Button 
          variant="outline-secondary" 
          size="sm" 
          onClick={onRefresh}
          disabled={loading || actionLoading}
        >
          <FaSync className={loading ? 'me-2 fa-spin' : 'me-2'} /> Refresh
        </Button>
      </div>
      
      {loading ? (
        <div className="text-center p-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center p-5 bg-light rounded">
          <p className="mb-0">No import/export jobs found.</p>
          <p className="text-muted">
            Create an import or export job to see it here.
          </p>
        </div>
      ) : (
        <Table responsive hover>
          <thead>
            <tr>
              <th>Type</th>
              <th>Content</th>
              <th>Format</th>
              <th>Status</th>
              <th>Created</th>
              <th>Completed</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  {job.jobType === 'import' ? 'Import' : 'Export'}
                </td>
                <td>{getContentTypeLabel(job.contentType)}</td>
                <td>{getFormatLabel(job.format)}</td>
                <td>{getStatusBadge(job.status)}</td>
                <td>{formatDate(job.createdAt)}</td>
                <td>{formatDate(job.completedAt)}</td>
                <td>
                  <div className="d-flex gap-2">
                    <Button 
                      variant="outline-info" 
                      size="sm" 
                      onClick={() => handleViewDetails(job.id)}
                      disabled={actionLoading}
                      title="View Details"
                    >
                      <FaEye />
                    </Button>
                    
                    {job.jobType === 'export' && job.status === 'completed' && (
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        onClick={() => handleDownload(job.id)}
                        disabled={actionLoading}
                        title="Download"
                      >
                        <FaDownload />
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline-danger" 
                      size="sm" 
                      onClick={() => confirmDelete(job)}
                      disabled={actionLoading}
                      title="Delete"
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      
      {/* Job Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedJob?.jobType === 'import' ? 'Import' : 'Export'} Job Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedJob && (
            <div>
              <div className="mb-4">
                <h6>Job Information</h6>
                <Table bordered>
                  <tbody>
                    <tr>
                      <th style={{ width: '30%' }}>Job ID</th>
                      <td>{selectedJob.id}</td>
                    </tr>
                    <tr>
                      <th>Type</th>
                      <td>{selectedJob.jobType === 'import' ? 'Import' : 'Export'}</td>
                    </tr>
                    <tr>
                      <th>Content Type</th>
                      <td>{getContentTypeLabel(selectedJob.contentType)}</td>
                    </tr>
                    <tr>
                      <th>Format</th>
                      <td>{getFormatLabel(selectedJob.format)}</td>
                    </tr>
                    <tr>
                      <th>Status</th>
                      <td>
                        {getStatusBadge(selectedJob.status)}
                        {selectedJob.status === 'processing' && (
                          <span className="ms-2">
                            ({selectedJob.progress}% complete)
                          </span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th>Created</th>
                      <td>{formatDate(selectedJob.createdAt)}</td>
                    </tr>
                    <tr>
                      <th>Completed</th>
                      <td>{formatDate(selectedJob.completedAt)}</td>
                    </tr>
                  </tbody>
                </Table>
              </div>
              
              {selectedJob.results && (
                <div className="mb-4">
                  <h6>Results</h6>
                  <Table bordered>
                    <tbody>
                      <tr>
                        <th style={{ width: '30%' }}>Total Items</th>
                        <td>{selectedJob.results.totalItems}</td>
                      </tr>
                      <tr>
                        <th>Successful Items</th>
                        <td>{selectedJob.results.successItems}</td>
                      </tr>
                      <tr>
                        <th>Failed Items</th>
                        <td>{selectedJob.results.failedItems}</td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
              )}
              
              {selectedJob.results && selectedJob.results.errors && selectedJob.results.errors.length > 0 && (
                <div className="mb-4">
                  <h6>Errors</h6>
                  <Table bordered>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedJob.results.errors.map((error, index) => (
                        <tr key={index}>
                          <td>{error.item}</td>
                          <td>{error.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
              
              {selectedJob.results && selectedJob.results.warnings && selectedJob.results.warnings.length > 0 && (
                <div>
                  <h6>Warnings</h6>
                  <Table bordered>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Warning</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedJob.results.warnings.map((warning, index) => (
                        <tr key={index}>
                          <td>{warning.item}</td>
                          <td>{warning.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          {selectedJob?.jobType === 'export' && selectedJob?.status === 'completed' && (
            <Button 
              variant="primary" 
              onClick={() => handleDownload(selectedJob.id)}
              disabled={actionLoading}
            >
              <FaDownload className="me-2" /> Download
            </Button>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedJob && (
            <p>
              Are you sure you want to delete this {selectedJob.jobType} job?
              {selectedJob.jobType === 'export' && selectedJob.status === 'completed' && (
                <span className="d-block mt-2">
                  This will also delete the exported file.
                </span>
              )}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDelete}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Deleting...
              </>
            ) : (
              <>Delete</>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ImportExportJobsList;
