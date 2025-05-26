import React, {useState, useCallback} from 'react';
import './MediaDetailsModal.css';

const MediaDetailsModal = ({ media, onClose, onDelete, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formData, setFormData] = useState({
    title: media.title,
    description: media.description || '',
    tags: media.tags ? media.tags.join(', ') : ''
  });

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
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Save changes
  const saveChanges = () => {
    if (onUpdate) {
      onUpdate(media._id, formData);
    }
    setEditing(false);
  };

  // Delete media
  const deleteMedia = () => {
    if (onDelete) {
      onDelete(media._id);
      onClose();
    }
  };

  // Render preview based on media type
  const renderPreview = () => {
    switch (media.mediaType) {
      case 'image':
        return (
          <div className="media-preview">
            <img src={media.mediaUrl} alt={media.title} />
          </div>
        );
      case 'video':
        return (
          <div className="media-preview">
            <video controls>
              <source src={media.mediaUrl} type={media.mimeType} />
              Your browser does not support the video tag.
            </video>
          </div>
        );
      case 'audio':
        return (
          <div className="media-preview">
            <audio controls>
              <source src={media.mediaUrl} type={media.mimeType} />
              Your browser does not support the audio tag.
            </audio>
          </div>
        );
      default:
        return (
          <div className="media-preview">
            <div className="default-preview">
              <span>📄</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="media-details-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{editing ? 'Edit Media' : 'Media Details'}</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body">
          <div className="media-details-grid">
            <div className="media-preview-container">
              {renderPreview()}
            </div>
            
            <div className="media-details-info">
              {editing ? (
                <div className="media-edit-form">
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="form-control"
                      rows="3"
                    ></textarea>
                  </div>
                  
                  <div className="form-group">
                    <label>Tags (comma separated)</label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="e.g. course, intro, lecture"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <h4>{media.title}</h4>
                  
                  {media.description && (
                    <div className="media-description">
                      <p>{media.description}</p>
                    </div>
                  )}
                  
                  {media.tags && media.tags.length > 0 && (
                    <div className="media-tags">
                      <label>Tags:</label>
                      <div className="tags-list">
                        {media.tags.map((tag, index) => (
                          <span key={index} className="tag-badge">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="media-metadata">
                    <div className="metadata-item">
                      <label>Type:</label>
                      <span>{media.mediaType}</span>
                    </div>
                    
                    <div className="metadata-item">
                      <label>Size:</label>
                      <span>{formatFileSize(media.size)}</span>
                    </div>
                    
                    <div className="metadata-item">
                      <label>Original Filename:</label>
                      <span>{media.originalName}</span>
                    </div>
                    
                    <div className="metadata-item">
                      <label>Uploaded:</label>
                      <span>{formatDate(media.createdAt)}</span>
                    </div>
                    
                    <div className="metadata-item">
                      <label>Last Updated:</label>
                      <span>{formatDate(media.updatedAt)}</span>
                    </div>
                    
                    <div className="metadata-item">
                      <label>Usage Count:</label>
                      <span>{media.usageCount || 0}</span>
                    </div>
                    
                    <div className="metadata-item">
                      <label>Last Used:</label>
                      <span>{formatDate(media.metadata?.lastUsedAt)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          {editing ? (
            <>
              <button 
                className="btn btn-primary"
                onClick={saveChanges}
              >
                Save Changes
              </button>
              
              <button 
                className="btn btn-secondary"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button 
                className="btn btn-primary"
                onClick={() => setEditing(true)}
              >
                Edit
              </button>
              
              {confirmDelete ? (
                <>
                  <button 
                    className="btn btn-danger"
                    onClick={deleteMedia}
                  >
                    Confirm Delete
                  </button>
                  
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  className="btn btn-danger"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </button>
              )}
              
              <button 
                className="btn btn-secondary"
                onClick={onClose}
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaDetailsModal;
