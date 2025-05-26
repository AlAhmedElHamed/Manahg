import React, {useState, useEffect, useCallback} from 'react';
import axios from 'axios';
import MediaUploader from './MediaUploader';
import MediaGrid from './MediaGrid';
import MediaFilters from './MediaFilters';
import './MediaLibrary.css';

const MediaLibrary = ({ onSelectMedia, allowMultiple = false, showUploader = true }) => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    search: '',
    tags: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  
const handleUploadSuccess = useCallback((newMedia) => {
    setSuccessMessage('Media uploaded successfully');
    setMedia([newMedia, ...media]);
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  }, [media]);
  
  // Fetch media from the server
  const fetchMedia = async () => {
    try {
      setLoading(true);
      setError('');

      const { type, search, tags, sortBy, sortOrder } = filters;
      const { page, limit } = pagination;

      const response = await axios.get('/api/media', {
        params: {
          type,
          search,
          tags,
          sortBy,
          sortOrder,
          page,
          limit
        }
      });

      setMedia(response.data.media);
      setPagination({
        ...pagination,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch media');
    } finally {
      setLoading(false);
    }
  };

  // Load media on component mount and when filters or pagination change
  useEffect(() => {
    fetchMedia();
  }, [filters, pagination.page, pagination.limit]);

  // Handle media upload success
  

  // Handle media selection
  const handleMediaSelect = (mediaItem) => {
    if (allowMultiple) {
      // Check if already selected
      const isSelected = selectedMedia.some(item => item._id === mediaItem._id);
      
      if (isSelected) {
        // Remove from selection
        setSelectedMedia(selectedMedia.filter(item => item._id !== mediaItem._id));
      } else {
        // Add to selection
        setSelectedMedia([...selectedMedia, mediaItem]);
      }
    } else {
      // Single selection mode
      setSelectedMedia([mediaItem]);
      if (onSelectMedia) {
        onSelectMedia(mediaItem);
      }
    }
  };

  // Handle filter changes
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination({
      ...pagination,
      page: 1 // Reset to first page when filters change
    });
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setPagination({
      ...pagination,
      page: newPage
    });
  };

  // Handle media deletion
  const handleDeleteMedia = async (mediaId) => {
    try {
      setLoading(true);
      
      await axios.delete(`/api/media/${mediaId}`);
      
      // Remove from state
      setMedia(media.filter(item => item._id !== mediaId));
      
      // Remove from selection if selected
      setSelectedMedia(selectedMedia.filter(item => item._id !== mediaId));
      
      setSuccessMessage('Media deleted successfully');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete media');
    } finally {
      setLoading(false);
    }
  };

  // Handle media update
  const handleUpdateMedia = async (mediaId, updates) => {
    try {
      setLoading(true);
      
      const response = await axios.put(`/api/media/${mediaId}`, updates);
      
      // Update in state
      setMedia(media.map(item => 
        item._id === mediaId ? response.data.media : item
      ));
      
      // Update in selection if selected
      setSelectedMedia(selectedMedia.map(item => 
        item._id === mediaId ? response.data.media : item
      ));
      
      setSuccessMessage('Media updated successfully');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update media');
    } finally {
      setLoading(false);
    }
  };

  // Confirm selection (for multiple selection mode)
  const confirmSelection = () => {
    if (onSelectMedia && selectedMedia.length > 0) {
      onSelectMedia(allowMultiple ? selectedMedia : selectedMedia[0]);
    }
  };

  return (
    <div className="media-library">
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="media-library-header">
        <h2>Media Library</h2>
        {allowMultiple && selectedMedia.length > 0 && (
          <button 
            className="btn btn-primary"
            onClick={confirmSelection}
          >
            Use Selected ({selectedMedia.length})
          </button>
        )}
      </div>
      
      <div className="media-library-content">
        <div className="media-sidebar">
          {showUploader && (
            <MediaUploader onUploadSuccess={handleUploadSuccess} />
          )}
          
          <MediaFilters 
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </div>
        
        <div className="media-main">
          <MediaGrid 
            media={media}
            loading={loading}
            selectedMedia={selectedMedia}
            onSelect={handleMediaSelect}
            onDelete={handleDeleteMedia}
            onUpdate={handleUpdateMedia}
            allowMultiple={allowMultiple}
          />
          
          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="media-pagination">
              <button 
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                Previous
              </button>
              
              <span className="pagination-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              
              <button 
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page === pagination.pages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaLibrary;
