import React, { useState, useEffect } from 'react';
import { Button, Dropdown, Modal, ProgressBar, Alert } from 'react-bootstrap';
import { FaDownload, FaCheck, FaSpinner, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import offlineContentService from '../../services/offline-content.service';
import './OfflineContentButton.css';

/**
 * Offline Content Button Component
 * 
 * A button component that allows students to download course content for offline access.
 * This can be integrated into course and lesson pages.
 */
const OfflineContentButton = ({ 
  courseId, 
  contentType = 'course', 
  contentId, 
  contentName,
  size = 'md',
  variant = 'primary',
  className = ''
}) => {
  const [isAvailableOffline, setIsAvailableOffline] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [expirationDays, setExpirationDays] = useState(30);
  const [error, setError] = useState(null);
  const [offlineSupported, setOfflineSupported] = useState(true);
  const [offlineContentId, setOfflineContentId] = useState(null);

  // Check if content is available offline
  useEffect(() => {
    const checkOfflineAvailability = async () => {
      try {
        // Check if offline features are supported
        const isSupported = offlineContentService.isOfflineSupported();
        setOfflineSupported(isSupported);

        if (!isSupported) {
          return;
        }

        // Check if the content is already available offline
        const isAvailable = await offlineContentService.isContentAvailableOffline(
          contentId || courseId,
          contentType
        );

        setIsAvailableOffline(isAvailable);

        // If available, get the offline content ID
        if (isAvailable) {
          const offlineContent = await offlineContentService.getUserOfflineContent();
          const content = offlineContent.find(
            item => item.contentId === (contentId || courseId) && item.contentType === contentType
          );
          
          if (content) {
            setOfflineContentId(content.id);
          }
        }
      } catch (err) {
        console.error('Error checking offline availability:', err);
      }
    };

    checkOfflineAvailability();
  }, [courseId, contentId, contentType]);

  // Handle download button click
  const handleDownloadClick = () => {
    if (!offlineSupported) {
      setError('Your browser does not support offline content features. Please use a modern browser like Chrome, Firefox, or Edge.');
      return;
    }

    setShowModal(true);
  };

  // Handle download confirmation
  const handleDownloadConfirm = async () => {
    try {
      setIsDownloading(true);
      setError(null);
      setShowModal(false);

      // Request content for offline access
      const result = await offlineContentService.requestOfflineContent({
        courseId,
        contentType,
        contentId: contentId || courseId,
        expirationDays
      });

      setOfflineContentId(result.offlineContentId);

      // Start download
      const downloadInterval = setInterval(async () => {
        try {
          const status = await offlineContentService.getOfflineContentStatus(result.offlineContentId);
          
          if (status.downloadStatus === 'downloading') {
            setDownloadProgress(status.downloadProgress);
          } else if (status.downloadStatus === 'completed') {
            clearInterval(downloadInterval);
            setIsDownloading(false);
            setIsAvailableOffline(true);
            setDownloadProgress(100);
          } else if (status.downloadStatus === 'failed') {
            clearInterval(downloadInterval);
            setIsDownloading(false);
            setError('Download failed. Please try again.');
          }
        } catch (err) {
          console.error('Error checking download status:', err);
        }
      }, 1000);

      // Start the actual download
      await offlineContentService.downloadOfflineContent(result.offlineContentId);
    } catch (err) {
      console.error('Error downloading content:', err);
      setError('Failed to download content. Please try again.');
      setIsDownloading(false);
    }
  };

  // Handle download cancel
  const handleDownloadCancel = () => {
    setShowModal(false);
  };

  // Render download button based on state
  const renderButton = () => {
    if (isAvailableOffline) {
      return (
        <Button 
          variant="success" 
          size={size} 
          className={`offline-content-button ${className}`}
          disabled
        >
          <FaCheck className="me-1" /> Available Offline
        </Button>
      );
    }

    if (isDownloading) {
      return (
        <Button 
          variant={variant} 
          size={size} 
          className={`offline-content-button downloading ${className}`}
          disabled
        >
          <FaSpinner className="me-1 spinner" /> Downloading {downloadProgress}%
        </Button>
      );
    }

    return (
      <Button 
        variant={variant} 
        size={size} 
        className={`offline-content-button ${className}`}
        onClick={handleDownloadClick}
      >
        <FaDownload className="me-1" /> Download for Offline
      </Button>
    );
  };

  return (
    <>
      {renderButton()}

      {error && (
        <Alert variant="danger" className="mt-2" dismissible onClose={() => setError(null)}>
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}

      {/* Download Confirmation Modal */}
      <Modal show={showModal} onHide={handleDownloadCancel}>
        <Modal.Header closeButton>
          <Modal.Title>Download for Offline Access</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            You're about to download <strong>{contentName || `this ${contentType}`}</strong> for offline access.
          </p>
          
          <div className="mb-3">
            <label htmlFor="expirationDays" className="form-label">
              Keep offline content for:
            </label>
            <select 
              id="expirationDays" 
              className="form-select"
              value={expirationDays}
              onChange={(e) => setExpirationDays(parseInt(e.target.value))}
            >
              <option value={7}>7 days</option>
              <option value={30}>30 days</option>
              <option value={90}>90 days</option>
              <option value={0}>Forever (until manually deleted)</option>
            </select>
          </div>
          
          <Alert variant="info">
            <FaInfoCircle className="me-2" />
            This content will be downloaded to your device and will be available even when you're offline.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleDownloadCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleDownloadConfirm}>
            Download
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default OfflineContentButton;
