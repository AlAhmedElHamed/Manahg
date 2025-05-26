import React, {useState, useCallback} from 'react';
import MediaItem from './MediaItem';
import MediaDetailsModal from './MediaDetailsModal';
import './MediaGrid.css';

const MediaGrid = ({ 
  media, 
  loading, 
  selectedMedia = [], 
  onSelect, 
  onDelete, 
  onUpdate,
  allowMultiple = false
}) => {
  const [detailsMedia, setDetailsMedia] = useState(null);

  // Show details modal
  const showDetails = (mediaItem) => {
    setDetailsMedia(mediaItem);
  };

  // Close details modal
  const closeDetails = () => {
    setDetailsMedia(null);
  };

  // Check if a media item is selected
  const isSelected = (mediaId) => {
    return selectedMedia.some(item => item._id === mediaId);
  };

  // Handle media update from details modal
  const handleUpdate = (mediaId, updates) => {
    if (onUpdate) {
      onUpdate(mediaId, updates);
    }
    
    // Update the details media if it's the one being updated
    if (detailsMedia && detailsMedia._id === mediaId) {
      setDetailsMedia({
        ...detailsMedia,
        ...updates
      });
    }
  };

  if (loading) {
    return (
      <div className="media-grid-loading">
        <div className="spinner-border" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  if (media.length === 0) {
    return (
      <div className="media-grid-empty">
        <p>No media found. Upload some media to get started.</p>
      </div>
    );
  }

  return (
    <div className="media-grid">
      <div className="media-grid-items">
        {media.map(mediaItem => (
          <MediaItem
            key={mediaItem._id}
            media={mediaItem}
            selected={isSelected(mediaItem._id)}
            onSelect={() => onSelect(mediaItem)}
            onShowDetails={() => showDetails(mediaItem)}
          />
        ))}
      </div>
      
      {detailsMedia && (
        <MediaDetailsModal
          media={detailsMedia}
          onClose={closeDetails}
          onDelete={onDelete}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
};

export default MediaGrid;
