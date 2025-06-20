import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaSearch, FaThLarge, FaList, FaInfoCircle, FaUser, FaCalendarAlt, 
  FaTag, FaDownload, FaShare, FaEye, FaExternalLinkAlt, FaFile, 
  FaFilePdf, FaFileImage, FaFileVideo, FaFileAudio, FaFilePowerpoint, 
  FaFileExcel, FaFileWord, FaFileArchive, FaFileAlt, FaSpinner,
  FaExclamationTriangle, FaSync
} from 'react-icons/fa';

// Import API service
import { getTeacherResources } from '../../../services/schoolService';

const SchoolContentLibrary = () => {
  const { t } = useTranslation();
  
  // State for resources
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  
  // State for filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  
  // State for view mode
  const [viewMode, setViewMode] = useState('grid');
  
  // State for resource modal
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  
  // State for API loading and errors
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Available categories for filtering
  const categories = [
    'Lesson Plans',
    'Worksheets',
    'Presentations',
    'Assessments',
    'Reference Materials',
    'Media Resources'
  ];
  
  // Define available resource types
  const resourceTypes = [
    'document',
    'pdf',
    'image',
    'video',
    'audio',
    'presentation',
    'spreadsheet',
    'word',
    'archive'
  ];


  useEffect(() => {
    // Fetch resources from API
    const fetchResources = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await getTeacherResources();
        if (data && Array.isArray(data)) {
          setResources(data);
          setFilteredResources(data);
        } else {
          setResources([]);
          setFilteredResources([]);
        }
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError(t('Failed to load resources. Please try again.'));
        setResources([]);
        setFilteredResources([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchResources();
  }, [t]);

  useEffect(() => {
    // Apply filtering and sorting
    let filtered = [...resources];
    
    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (resource.author && resource.author.name && 
          resource.author.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (resource.tags && Array.isArray(resource.tags) && 
          resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
      );
    }
    
    // Apply category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(resource => resource.category === categoryFilter);
    }
    
    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(resource => resource.type === typeFilter);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      let valueA, valueB;
      
      switch (sortBy) {
        case 'name':
          valueA = a.title;
          valueB = b.title;
          break;
        case 'downloads':
          valueA = a.downloads || 0;
          valueB = b.downloads || 0;
          break;
        case 'date':
        default:
          valueA = new Date(a.uploadDate || 0);
          valueB = new Date(b.uploadDate || 0);
          break;
      }
      
      if (sortDirection === 'asc') {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });
    
    setFilteredResources(filtered);
  }, [resources, searchTerm, categoryFilter, typeFilter, sortBy, sortDirection]);  
  
  // Handle retry when there's an error loading resources
  const handleRetry = () => {
    const fetchResources = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await getTeacherResources();
        if (data && Array.isArray(data)) {
          setResources(data);
          setFilteredResources(data);
        } else {
          setResources([]);
          setFilteredResources([]);
        }
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError(t('Failed to load resources. Please try again.'));
        setResources([]);
        setFilteredResources([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchResources();
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryFilter = (e) => {
    setCategoryFilter(e.target.value);
  };

  const handleTypeFilter = (e) => {
    setTypeFilter(e.target.value);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  const handleSortChange = (e) => {
    const value = e.target.value;
    const [sort, direction] = value.split('-');
    setSortBy(sort);
    setSortDirection(direction);
  };

  const handleResourceClick = (resource) => {
    setSelectedResource(resource);
    setShowResourceModal(true);
  };

  const closeResourceModal = () => {
    setShowResourceModal(false);
    setSelectedResource(null);
  };

  const handleDownload = (e, resource) => {
    e.stopPropagation();
    // In a real application, this would trigger a download
    alert(t('Downloading resource: {{title}}', { title: resource.title }));
    
    // Update download count
    setResources(prevResources => 
      prevResources.map(r => 
        r.id === resource.id ? { ...r, downloads: r.downloads + 1 } : r
      )
    );
  };

  const handleShare = (e, resource) => {
    e.stopPropagation();
    // In a real application, this would open a sharing dialog
    alert(t('Sharing resource: {{title}}', { title: resource.title }));
    
    // Update share count
    setResources(prevResources => 
      prevResources.map(r => 
        r.id === resource.id ? { ...r, shares: r.shares + 1 } : r
      )
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatFileSize = (sizeInMB) => {
    if (sizeInMB < 1) {
      return `${Math.round(sizeInMB * 1000)} KB`;
    }
    return `${sizeInMB.toFixed(1)} MB`;
  };

  const getResourceTypeIcon = (type) => {
    switch (type) {
      case 'document':
        return <FaFileAlt />;
      case 'pdf':
        return <FaFilePdf />;
      case 'image':
        return <FaFileImage />;
      case 'video':
        return <FaFileVideo />;
      case 'audio':
        return <FaFileAudio />;
      case 'archive':
        return <FaFileArchive />;
      case 'presentation':
        return <FaFilePowerpoint />;
      case 'spreadsheet':
        return <FaFileExcel />;
      case 'word':
        return <FaFileWord />;
      default:
        return <FaFileAlt />;
    }
  };

  const renderResourcePreview = (resource) => {
    if (!resource) return null;
    
    switch (resource.type) {
      case 'image':
        return (
          <div className="preview-image-container">
            <img src={resource.thumbnail} alt={resource.title} className="preview-image" />
          </div>
        );
      case 'video':
        return (
          <div className="preview-video-container">
            <video className="preview-video" controls>
              <source src={resource.previewUrl} type="video/mp4" />
              {t('Your browser does not support the video tag.')}
            </video>
          </div>
        );
      case 'audio':
        return (
          <div className="preview-audio-container">
            <audio className="preview-audio" controls>
              <source src={resource.previewUrl} type="audio/mpeg" />
              {t('Your browser does not support the audio tag.')}
            </audio>
          </div>
        );
      case 'pdf':
      case 'document':
      case 'presentation':
      case 'spreadsheet':
      case 'word':
        return (
          <div className="preview-document-container">
            <iframe src={resource.previewUrl} className="preview-document" title={resource.title}>
              {t('Your browser does not support iframe.')}
            </iframe>
          </div>
        );
      default:
        return (
          <div className="preview-placeholder">
            <div className="placeholder-icon">
              {getResourceTypeIcon(resource.type)}
            </div>
            <p>{t('Preview not available for this file type.')}</p>
            <button className="btn btn-primary">
              <FaDownload className="icon" /> {t('Download to View')}
            </button>
          </div>
        );
    }
  };

  const renderGridView = () => {
    return (
      <div className="resources-grid">
        {filteredResources.map(resource => (
          <div 
            key={resource.id} 
            className="resource-card"
            onClick={() => handleResourceClick(resource)}
          >
            <div className="resource-thumbnail">
              <img src={resource.thumbnail} alt={resource.title} />
              <div className="resource-type-icon">
                {getResourceTypeIcon(resource.type)}
              </div>
            </div>
            <div className="resource-content">
              <h3 className="resource-title">{resource.title}</h3>
              <p className="resource-description">{resource.description}</p>
              <div className="resource-meta">
                <div className="resource-author">
                  <div className="author-avatar">
                    <img src={resource.author.avatar} alt={resource.author.name} />
                  </div>
                  <span>{resource.author.name}</span>
                </div>
                <div className="resource-date">
                  <FaCalendarAlt className="icon" />
                  <span>{formatDate(resource.uploadDate)}</span>
                </div>
              </div>
              <div className="resource-actions">
                <div className="resource-stats">
                  <div className="stat-item">
                    <FaDownload className="icon" />
                    <span>{resource.downloads}</span>
                  </div>
                  <div className="stat-item">
                    <FaEye className="icon" />
                    <span>{resource.views}</span>
                  </div>
                </div>
                <div className="action-buttons">
                  <button 
                    className="btn btn-icon" 
                    title={t('Download')}
                    onClick={(e) => handleDownload(e, resource)}
                  >
                    <FaDownload />
                  </button>
                  {resource.permissions.canShare && (
                    <button 
                      className="btn btn-icon" 
                      title={t('Share')}
                      onClick={(e) => handleShare(e, resource)}
                    >
                      <FaShare />
                    </button>
                  )}
                  <button className="btn btn-icon" title={t('More')}>
                    <FaEllipsisH />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderListView = () => {
    return (
      <div className="resources-list">
        {filteredResources.map(resource => (
          <div 
            key={resource.id} 
            className="resource-list-item"
            onClick={() => handleResourceClick(resource)}
          >
            <div className="resource-list-thumbnail">
              <img src={resource.thumbnail} alt={resource.title} />
              <div className="resource-type-icon">
                {getResourceTypeIcon(resource.type)}
              </div>
            </div>
            <div className="resource-list-content">
              <div className="resource-list-header">
                <div className="resource-list-title-container">
                  <h3 className="resource-list-title">{resource.title}</h3>
                  <div className="resource-list-meta">
                    <div className="resource-author">
                      <FaUser className="icon" />
                      <span>{resource.author.name}</span>
                    </div>
                    <div className="resource-date">
                      <FaCalendarAlt className="icon" />
                      <span>{formatDate(resource.uploadDate)}</span>
                    </div>
                    <div className="resource-size">
                      <span>{formatFileSize(resource.fileSize)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="resource-list-description">{resource.description}</p>
              <div className="resource-list-footer">
                <div className="resource-list-stats">
                  <div className="stat-item">
                    <FaDownload className="icon" />
                    <span>{resource.downloads} {t('downloads')}</span>
                  </div>
                  <div className="stat-item">
                    <FaEye className="icon" />
                    <span>{resource.views} {t('views')}</span>
                  </div>
                  <div className="stat-item">
                    <FaTag className="icon" />
                    <span>{resource.category}</span>
                  </div>
                </div>
                <div className="resource-list-actions">
                  <button 
                    className="btn btn-outline" 
                    onClick={(e) => handleDownload(e, resource)}
                  >
                    <FaDownload className="icon" /> {t('Download')}
                  </button>
                  {resource.permissions.canShare && (
                    <button 
                      className="btn btn-outline" 
                      onClick={(e) => handleShare(e, resource)}
                    >
                      <FaShare className="icon" /> {t('Share')}
                    </button>
                  )}
                  <button className="btn btn-primary">
                    <FaEye className="icon" /> {t('View')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="resources-container">
      <div className="page-header">
        <h1 className="page-title">{t('School Content Library')}</h1>
        <p className="page-description">
          {t('Browse and access educational resources shared across the school.')}
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="loading-container">
          <FaSpinner className="spinner-icon" />
          <p>{t('Loading resources...')}</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="error-container">
          <FaExclamationTriangle className="error-icon" />
          <p>{error}</p>
          <button className="btn btn-primary" onClick={handleRetry}>
            <FaSync className="icon" /> {t('Retry')}
          </button>
        </div>
      )}

      {/* Content when loaded successfully */}
      {!isLoading && !error && (
        <>
          <div className="library-actions">
            <div className="search-filter-container">
              <div className="search-input-container">
                <FaSearch className="search-icon" />
                <input 
                  type="text" 
                  className="form-control search-input"
                  placeholder={t('Search resources...')}
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
              
              <select 
                className="form-control filter-dropdown"
                value={categoryFilter}
                onChange={handleCategoryFilter}
              >
                <option value="all">{t('All Categories')}</option>
                {categories.map((category, index) => (
                  <option key={index} value={category}>{t(category)}</option>
                ))}
              </select>
              
              <select 
                className="form-control filter-dropdown"
                value={typeFilter}
                onChange={handleTypeFilter}
              >
                <option value="all">{t('All Types')}</option>
                <option value="document">{t('Documents')}</option>
                <option value="pdf">{t('PDFs')}</option>
                <option value="image">{t('Images')}</option>
                <option value="video">{t('Videos')}</option>
                <option value="audio">{t('Audio')}</option>
                <option value="presentation">{t('Presentations')}</option>
                <option value="spreadsheet">{t('Spreadsheets')}</option>
                <option value="word">{t('Word Documents')}</option>
                <option value="archive">{t('Archives')}</option>
              </select>
              
              <select 
                className="form-control filter-dropdown"
                value={`${sortBy}-${sortDirection}`}
                onChange={handleSortChange}
              >
                <option value="date-desc">{t('Newest First')}</option>
                <option value="date-asc">{t('Oldest First')}</option>
                <option value="name-asc">{t('Name (A-Z)')}</option>
                <option value="name-desc">{t('Name (Z-A)')}</option>
                <option value="downloads-desc">{t('Most Downloaded')}</option>
                <option value="downloads-asc">{t('Least Downloaded')}</option>
              </select>
            </div>
            
            <div className="view-toggle">
              <button 
                className={`view-option ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => handleViewModeChange('grid')}
              >
                <FaThLarge className="icon" /> {t('Grid')}
              </button>
              <button 
                className={`view-option ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => handleViewModeChange('list')}
              >
                <FaList className="icon" /> {t('List')}
              </button>
            </div>
          </div>

          {filteredResources.length > 0 ? (
            viewMode === 'grid' ? renderGridView() : renderListView()
          ) : (
            <div className="no-resources">
              <FaInfoCircle className="icon" />
              <p>{t('No resources found matching your criteria.')}</p>
            </div>
          )}

          {/* Resource Detail Modal */}
          {showResourceModal && selectedResource && (
            <div className="modal-overlay resource-detail-modal" onClick={closeResourceModal}>
              <div className="modal-container" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>{selectedResource.title}</h2>
                  <button className="close-button" onClick={closeResourceModal}>&times;</button>
                </div>
                <div className="modal-body">
                  <div className="resource-detail-header">
                    <div className="resource-detail-icon">
                      {getResourceTypeIcon(selectedResource.type)}
                    </div>
                    <div className="resource-detail-title-container">
                      <h3 className="resource-detail-title">{selectedResource.title}</h3>
                      <div className="resource-detail-meta">
                        {selectedResource.author && selectedResource.author.name && (
                          <div className="resource-author">
                            <FaUser className="icon" />
                            <span>{selectedResource.author.name}</span>
                          </div>
                        )}
                        <div className="resource-date">
                          <FaCalendarAlt className="icon" />
                          <span>{formatDate(selectedResource.uploadDate)}</span>
                        </div>
                        <div className="resource-category">
                          <FaTag className="icon" />
                          <span>{selectedResource.category}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="resource-preview">
                    {renderResourcePreview(selectedResource)}
                  </div>
                  
                  <div className="resource-description-full">
                    {selectedResource.description}
                  </div>
                  
                  {selectedResource.tags && Array.isArray(selectedResource.tags) && (
                    <div className="resource-tags">
                      {selectedResource.tags.map((tag, index) => (
                        <span key={index} className="resource-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                  
                  <table className="resource-details-table">
                    <tbody>
                      <tr>
                        <th>{t('File Type')}</th>
                        <td>{selectedResource.type.toUpperCase()}</td>
                      </tr>
                      <tr>
                        <th>{t('File Size')}</th>
                        <td>{formatFileSize(selectedResource.fileSize)}</td>
                      </tr>
                      {selectedResource.author && selectedResource.author.name && (
                        <tr>
                          <th>{t('Uploaded By')}</th>
                          <td>{selectedResource.author.name}</td>
                        </tr>
                      )}
                      <tr>
                        <th>{t('Upload Date')}</th>
                        <td>{formatDate(selectedResource.uploadDate)}</td>
                      </tr>
                      <tr>
                        <th>{t('Downloads')}</th>
                        <td>{selectedResource.downloads || 0}</td>
                      </tr>
                      <tr>
                        <th>{t('Views')}</th>
                        <td>{selectedResource.views || 0}</td>
                      </tr>
                      {selectedResource.permissions && selectedResource.permissions.access && (
                        <tr>
                          <th>{t('Access')}</th>
                          <td>
                            {selectedResource.permissions.access === 'all' && t('All School Members')}
                            {selectedResource.permissions.access === 'teachers' && t('Teachers Only')}
                            {selectedResource.permissions.access === 'specific' && t('Specific Users')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-outline" onClick={closeResourceModal}>
                    {t('Close')}
                  </button>
                  {selectedResource.previewUrl && (
                    <a 
                      href={selectedResource.previewUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                    >
                      <FaExternalLinkAlt className="icon" /> {t('Open in New Tab')}
                    </a>
                  )}
                  <button 
                    className="btn btn-primary" 
                    onClick={(e) => handleDownload(e, selectedResource)}
                  >
                    <FaDownload className="icon" /> {t('Download')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SchoolContentLibrary;

