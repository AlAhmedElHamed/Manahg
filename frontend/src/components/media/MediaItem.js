import React, { useCallback } from 'react';
import './MediaItem.css';

const MediaItem = ({ media, selected, onSelect, onShowDetails }) => {
  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) {
      return bytes + ' B';
    } else if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    } else if (bytes < 1024 * 1024 * 1024) {
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    } else {
      return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get media type icon
  const getMediaTypeIcon = () => {
    switch (media.mediaType) {
      case 'image':
        return '🖼️';
      case 'video':
        return '🎬';
      case 'audio':
        return '🎵';
      default:
        return '📄';
    }
  };

  // Render preview based on media type
  const renderPreview = () => {
    switch (media.mediaType) {
      case 'image':
        return (
          <div className="media-item-preview">
            <img src={media.mediaUrl} alt={media.title} />
          </div>
        );
      case 'video':
        return (
          <div className="media-item-preview video-preview">
            <div className="video-icon">
              <i className="fas fa-play-circle"></i>
            </div>
            {media.metadata?.thumbnailUrl ? (
              <img src={media.metadata.thumbnailUrl} alt={media.title} />
            ) : (
              <div className="video-placeholder">
                <span>🎬</span>
              </div>
            )}
          </div>
        );
      case 'audio':
        return (
          <div className="media-item-preview audio-preview">
            <div className="audio-icon">
              <i className="fas fa-music"></i>
            </div>
            <div className="audio-placeholder">
              <span>🎵</span>
            </div>
          </div>
        );
      default:
        return (
          <div className="media-item-preview default-preview">
            <div className="default-placeholder">
              <span>📄</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div 
      className={`media-item ${selected ? 'selected' : ''}`} 
      onClick={onSelect}
    >
      <div className="media-item-inner">
        {renderPreview()}
        
        <div className="media-item-info">
          <h4 className="media-item-title">{media.title}</h4>
          <div className="media-item-meta">
            <span className="media-type">
              {getMediaTypeIcon()} {media.mediaType}
            </span>
            <span className="media-size">
              {formatFileSize(media.size)}
            </span>
          </div>
          <div className="media-item-date">
            {formatDate(media.createdAt)}
          </div>
        </div>
        
        {selected && (
          <div className="media-item-selected-indicator">
            <i className="fas fa-check-circle"></i>
          </div>
        )}
        
        <div className="media-item-actions">
          <button 
            className="btn btn-sm btn-info"
            onClick={(e) => {
              e.stopPropagation();
              onShowDetails();
            }}
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaItem;
