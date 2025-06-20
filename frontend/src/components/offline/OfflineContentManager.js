import React, { useState, useEffect } from 'react';
import { Card, Button, ProgressBar, Alert, Badge, Tabs, Tab, ListGroup, Modal } from 'react-bootstrap';
import { FaDownload, FaTrash, FaSync, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import offlineContentService from '../../services/offline-content.service';
import './OfflineContentManager.css';
 


/**
 * Offline Content Manager Component
 * 
 * Allows students to manage their offline content, including downloading,
 * deleting, and viewing the status of offline content.
 */
const OfflineContentManager = ({ courseId }) => {
  const [offlineContent, setOfflineContent] = useState([]);
  const [storageInfo, setStorageInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('available');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contentToDelete, setContentToDelete] = useState(null);
  const [offlineSupported, setOfflineSupported] = useState(true);

  // Load offline content and storage info
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Check if offline features are supported
        const isSupported = offlineContentService.isOfflineSupported();
        setOfflineSupported(isSupported);

        if (!isSupported) {
          setError('Your browser does not support offline content features. Please use a modern browser like Chrome, Firefox, or Edge.');
          setLoading(false);
          return;
        }

        // Load content based on whether courseId is provided
        let content;
        if (courseId) {
          content = await offlineContentService.getCourseOfflineContent(courseId);
        } else {
          content = await offlineContentService.getUserOfflineContent();
        }

        setOfflineContent(content);

        // Load storage info
        const storage = await offlineContentService.getStorageInfo();
        setStorageInfo(storage);

        setLoading(false);
      } catch (err) {
        console.error('Error loading offline content:', err);
        setError('Failed to load offline content. Please try again.');
        setLoading(false);
      }
    };

    loadData();
  }, [courseId]);

  // Request content for offline access - function not currently used
  // const handleRequestContent = async (contentType, contentId, expirationDays = 30) => {
  //   try {
  //     setLoading(true);
  //     
  //     await offlineContentService.requestOfflineContent({
  //       courseId: courseId || (contentType === 'course' ? contentId : null),
  //       contentType,
  //       contentId,
  //       expirationDays
  //     });
  //
  //     // Refresh content list
  //     const content = courseId 
  //       ? await offlineContentService.getCourseOfflineContent(courseId)
  //       : await offlineContentService.getUserOfflineContent();
  //     
  //     setOfflineContent(content);
  //     setLoading(false);
  //   } catch (err) {
  //     console.error('Error requesting offline content:', err);
  //     setError('Failed to request offline content. Please try again.');
  //     setLoading(false);
  //   }
  // };

  // Download content
  const handleDownloadContent = async (contentId) => {
    try {
      const content = offlineContent.find(item => item.id === contentId);
      if (!content) return;
      
      const updatedContent = [...offlineContent];
      const index = updatedContent.findIndex(item => item.id === contentId);
      updatedContent[index] = {
        ...updatedContent[index],
        downloadStatus: 'downloading',
        downloadProgress: 0
      };
      setOfflineContent(updatedContent);

      // Start download
      await offlineContentService.downloadOfflineContent(contentId);

      // Refresh content list
      const refreshedContent = courseId 
        ? await offlineContentService.getCourseOfflineContent(courseId)
        : await offlineContentService.getUserOfflineContent();
      
      setOfflineContent(refreshedContent);

      // Refresh storage info
      const storage = await offlineContentService.getStorageInfo();
      setStorageInfo(storage);
    } catch (err) {
      console.error('Error downloading content:', err);
      setError('Failed to download content. Please try again.');
      
      // Create a copy of the current content to update the status
      const updatedContent = [...offlineContent];
      const index = updatedContent.findIndex(item => item.id === contentId);
      if (index !== -1) {
        updatedContent[index] = {
          ...updatedContent[index],
          downloadStatus: 'failed'
        };
        setOfflineContent(updatedContent);
      }
    }
  };

  // Show delete confirmation modal
  const confirmDelete = (contentId) => {
    const content = offlineContent.find(item => item.id === contentId);
    if (!content) return;

    setContentToDelete(content);
    setShowDeleteModal(true);
  };

  // Delete content
  const handleDeleteContent = async () => {
    if (!contentToDelete) return;

    try {
      setLoading(true);
      
      await offlineContentService.deleteOfflineContent(contentToDelete.id);

      // Refresh content list
      const content = courseId 
        ? await offlineContentService.getCourseOfflineContent(courseId)
        : await offlineContentService.getUserOfflineContent();
      
      setOfflineContent(content);

      // Refresh storage info
      const storage = await offlineContentService.getStorageInfo();
      setStorageInfo(storage);

      setShowDeleteModal(false);
      setContentToDelete(null);
      setLoading(false);
    } catch (err) {
      console.error('Error deleting content:', err);
      setError('Failed to delete content. Please try again.');
      setShowDeleteModal(false);
      setContentToDelete(null);
      setLoading(false);
    }
  };

  // Sync offline progress
  const handleSyncProgress = async () => {
    try {
      setLoading(true);
      
      await offlineContentService.syncOfflineProgress();

      // Refresh content list
      const content = courseId 
        ? await offlineContentService.getCourseOfflineContent(courseId)
        : await offlineContentService.getUserOfflineContent();
      
      setOfflineContent(content);
      setLoading(false);
    } catch (err) {
      console.error('Error syncing progress:', err);
      setError('Failed to sync progress. Please try again.');
      setLoading(false);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    // Use direct array instead of mock data
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get content type label
  const getContentTypeLabel = (type) => {
    switch (type) {
      case 'course':
        return 'Course';
      case 'module':
        return 'Module';
      case 'lesson':
        return 'Lesson';
      default:
        return type;
    }
  };

  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge bg="secondary">Pending</Badge>;
      case 'downloading':
        return <Badge bg="info">Downloading</Badge>;
      case 'completed':
        return <Badge bg="success">Downloaded</Badge>;
      case 'failed':
        return <Badge bg="danger">Failed</Badge>;
      case 'expired':
        return <Badge bg="warning">Expired</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  // Filter content based on active tab
  const filteredContent = offlineContent.filter(content => {
    switch (activeTab) {
      case 'available':
        return content.downloadStatus === 'completed';
      case 'downloading':
        return content.downloadStatus === 'downloading' || content.downloadStatus === 'pending';
      case 'all':
        return true;
      default:
        return true;
    }
  });

  // Render loading state
  if (loading && !offlineContent.length) {
    return (
      <div className="offline-content-manager loading">
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading offline content...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error && !offlineContent.length && !offlineSupported) {
    return (
      <div className="offline-content-manager">
        <Alert variant="danger">
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      </div>
    );
  }

  return (
    <div className="offline-content-manager">
      {/* Storage Info */}
      {storageInfo && (
        <Card className="mb-4 storage-info-card">
          <Card.Body>
            <Card.Title>Storage Usage</Card.Title>
            <div className="storage-info">
              <ProgressBar 
                now={storageInfo.storagePercentage} 
                variant={storageInfo.storagePercentage > 90 ? 'danger' : 'primary'} 
                className="mb-2"
              />
              <div className="storage-details">
                <span>{formatFileSize(storageInfo.storageUsed)} used</span>
                <span>of {formatFileSize(storageInfo.storageQuota)}</span>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Sync Button */}
      <div className="d-flex justify-content-end mb-3">
        <Button 
          variant="outline-primary" 
          size="sm" 
          onClick={handleSyncProgress}
          disabled={loading}
        >
          <FaSync className="me-1" /> Sync Progress
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}

      {/* Content Tabs */}
      <Tabs
        activeKey={activeTab}
        onSelect={(key) => setActiveTab(key)}
        className="mb-3"
      >
        <Tab eventKey="available" title="Available Offline">
          {filteredContent.length === 0 ? (
            <div className="text-center p-4 empty-state">
              <FaInfoCircle size={32} className="mb-3 text-muted" />
              <h5>No Content Available Offline</h5>
              <p className="text-muted">
                Download course content to access it when you're offline.
              </p>
            </div>
          ) : (
            <ListGroup>
              {filteredContent.map(content => (
                <ListGroup.Item key={content.id} className="content-item">
                  <div className="content-info">
                    <div className="content-type">
                      {getContentTypeLabel(content.contentType)}
                    </div>
                    <div className="content-name">
                      {content.contentName || `${getContentTypeLabel(content.contentType)} ${content.contentId}`}
                    </div>
                    <div className="content-meta">
                      {content.packageSize && (
                        <span className="content-size">{formatFileSize(content.packageSize)}</span>
                      )}
                      {content.downloadedAt && (
                        <span className="download-date">
                          Downloaded: {new Date(content.downloadedAt).toLocaleDateString()}
                        </span>
                      )}
                      {content.expiresAt && (
                        <span className="expiry-date">
                          Expires: {new Date(content.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="content-actions">
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => confirmDelete(content.id)}
                      disabled={loading}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>
        <Tab eventKey="downloading" title="Downloading">
          {filteredContent.length === 0 ? (
            <div className="text-center p-4 empty-state">
              <FaInfoCircle size={32} className="mb-3 text-muted" />
              <h5>No Downloads in Progress</h5>
              <p className="text-muted">
                Any content you're currently downloading will appear here.
              </p>
            </div>
          ) : (
            <ListGroup>
              {filteredContent.map(content => (
                <ListGroup.Item key={content.id} className="content-item">
                  <div className="content-info">
                    <div className="content-type">
                      {getContentTypeLabel(content.contentType)}
                    </div>
                    <div className="content-name">
                      {content.contentName || `${getContentTypeLabel(content.contentType)} ${content.contentId}`}
                    </div>
                    <div className="download-progress">
                      <ProgressBar 
                        now={content.downloadProgress} 
                        label={`${content.downloadProgress}%`}
                        variant="info" 
                      />
                    </div>
                  </div>
                  <div className="content-actions">
                    {content.downloadStatus === 'pending' && (
                      <Button 
                        variant="primary" 
                        size="sm" 
                        onClick={() => handleDownloadContent(content.id)}
                        disabled={loading}
                      >
                        <FaDownload className="me-1" /> Start
                      </Button>
                    )}
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => confirmDelete(content.id)}
                      disabled={loading}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>
        <Tab eventKey="all" title="All Content">
          {filteredContent.length === 0 ? (
            <div className="text-center p-4 empty-state">
              <FaInfoCircle size={32} className="mb-3 text-muted" />
              <h5>No Offline Content</h5>
              <p className="text-muted">
                You haven't downloaded any content for offline access yet.
              </p>
            </div>
          ) : (
            <ListGroup>
              {filteredContent.map(content => (
                <ListGroup.Item key={content.id} className="content-item">
                  <div className="content-info">
                    <div className="content-type">
                      {getContentTypeLabel(content.contentType)}
                    </div>
                    <div className="content-name">
                      {content.contentName || `${getContentTypeLabel(content.contentType)} ${content.contentId}`}
                    </div>
                    <div className="content-status">
                      {getStatusBadge(content.downloadStatus)}
                      {content.packageSize && (
                        <span className="content-size ms-2">{formatFileSize(content.packageSize)}</span>
                      )}
                    </div>
                    {content.downloadStatus === 'downloading' && (
                      <div className="download-progress mt-2">
                        <ProgressBar 
                          now={content.downloadProgress} 
                          label={`${content.downloadProgress}%`}
                          variant="info" 
                        />
                      </div>
                    )}
                  </div>
                  <div className="content-actions">
                    {content.downloadStatus === 'pending' && (
                      <Button 
                        variant="primary" 
                        size="sm" 
                        onClick={() => handleDownloadContent(content.id)}
                        disabled={loading}
                      >
                        <FaDownload className="me-1" /> Download
                      </Button>
                    )}
                    {content.downloadStatus === 'failed' && (
                      <Button 
                        variant="warning" 
                        size="sm" 
                        onClick={() => handleDownloadContent(content.id)}
                        disabled={loading}
                      >
                        <FaSync className="me-1" /> Retry
                      </Button>
                    )}
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => confirmDelete(content.id)}
                      disabled={loading}
                      className="ms-2"
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>
      </Tabs>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {contentToDelete && (
            <p>
              Are you sure you want to delete the offline content for{' '}
              <strong>
                {contentToDelete.contentName || 
                 `${getContentTypeLabel(contentToDelete.contentType)} ${contentToDelete.contentId}`}
              </strong>?
              {contentToDelete.downloadStatus === 'completed' && (
                <span className="d-block mt-2">
                  This will remove the downloaded content from your device, and you'll need to download it again to access it offline.
                </span>
              )}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteContent} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OfflineContentManager;
