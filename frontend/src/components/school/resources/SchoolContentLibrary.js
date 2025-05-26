import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaSearch, FaThLarge, FaList, FaFileAlt, FaFilePdf, 
  FaFileImage, FaFileVideo, FaFileAudio, FaFileArchive, 
  FaFilePowerpoint, FaFileExcel, FaFileWord, FaDownload, 
  FaEye, FaShare, FaEllipsisH, FaCalendarAlt, FaUser, 
  FaInfoCircle, FaTag, FaExternalLinkAlt
} from 'react-icons/fa';
import './resources.css';

const SchoolContentLibrary = () => {
  const { t } = useTranslation();
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedResource, setSelectedResource] = useState(null);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [sortBy, setSortBy] = useState('date'); // 'date', 'name', 'downloads'
  const [sortDirection, setSortDirection] = useState('desc'); // 'asc' or 'desc'

  useEffect(() => {
    // Load mock resources
    const mockResources = generateMockResources();
    setResources(mockResources);
    setFilteredResources(mockResources);
  }, []);

  useEffect(() => {
    // Apply filters and sorting
    let filtered = [...resources];
    
    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.author.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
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
          valueA = a.downloads;
          valueB = b.downloads;
          break;
        case 'date':
        default:
          valueA = new Date(a.uploadDate);
          valueB = new Date(b.uploadDate);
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

  const generateMockResources = () => {
    const resourceTypes = ['document', 'pdf', 'image', 'video', 'audio', 'archive', 'presentation', 'spreadsheet', 'word'];
    const categories = ['Lesson Plans', 'Worksheets', 'Presentations', 'Assessments', 'Reference Materials', 'Media Resources'];
    const authors = [
      { id: 1, name: 'John Smith', avatar: 'https://picsum.photos/seed/author1/100' },
      { id: 2, name: 'Sarah Johnson', avatar: 'https://picsum.photos/seed/author2/100' },
      { id: 3, name: 'Michael Brown', avatar: 'https://picsum.photos/seed/author3/100' },
      { id: 4, name: 'Emily Davis', avatar: 'https://picsum.photos/seed/author4/100' },
      { id: 5, name: 'David Wilson', avatar: 'https://picsum.photos/seed/author5/100' }
    ];
    
    return Array.from({ length: 20 }, (_, i) => {
      const type = resourceTypes[Math.floor(Math.random() * resourceTypes.length)];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const author = authors[Math.floor(Math.random() * authors.length)];
      const now = new Date();
      const pastDate = new Date(now.setDate(now.getDate() - Math.floor(Math.random() * 60)));
      
      return {
        id: `resource-${i + 1}`,
        title: getResourceTitle(category, type, i),
        description: getResourceDescription(category),
        type,
        category,
        thumbnail: `https://picsum.photos/seed/resource${i + 1}/300/200`,
        fileSize: Math.floor(Math.random() * 10000) / 1000 + 0.1, // in MB
        uploadDate: pastDate.toISOString(),
        author,
        downloads: Math.floor(Math.random() * 200),
        views: Math.floor(Math.random() * 500),
        shares: Math.floor(Math.random() * 50),
        tags: getResourceTags(category, type),
        fileUrl: '#',
        previewUrl: '#',
        permissions: {
          access: ['all', 'teachers', 'specific'][Math.floor(Math.random() * 3)],
          canEdit: Math.random() > 0.7,
          canShare: Math.random() > 0.3
        }
      };
    });
  };

  const getResourceTitle = (category, type, index) => {
    const titles = {
      'Lesson Plans': [
        'Weekly Math Lesson Plan',
        'Science Experiment Guide',
        'History Timeline Activity',
        'Language Arts Comprehension Plan',
        'Art Project Instructions'
      ],
      'Worksheets': [
        'Algebra Practice Problems',
        'Grammar Exercises',
        'Geography Map Quiz',
        'Chemistry Formulas Worksheet',
        'Vocabulary Building Exercise'
      ],
      'Presentations': [
        'Introduction to Photosynthesis',
        'World War II Overview',
        'Literary Devices Explained',
        'Geometry Concepts Slideshow',
        'Renewable Energy Sources'
      ],
      'Assessments': [
        'Mid-Term Exam Template',
        'Reading Comprehension Test',
        'Physics Problem Set',
        'History Quiz Questions',
        'Language Proficiency Assessment'
      ],
      'Reference Materials': [
        'Periodic Table Guide',
        'Grammar Rules Handbook',
        'Mathematical Formulas Reference',
        'Historical Dates Cheatsheet',
        'Scientific Method Explanation'
      ],
      'Media Resources': [
        'Solar System Animation',
        'Cell Division Video',
        'Famous Speeches Audio Collection',
        'Art History Image Gallery',
        'Musical Instruments Sound Library'
      ]
    };
    
    const categoryTitles = titles[category] || titles['Reference Materials'];
    const titleIndex = index % categoryTitles.length;
    
    return `${categoryTitles[titleIndex]} ${index + 1}`;
  };

  const getResourceDescription = (category) => {
    const descriptions = {
      'Lesson Plans': 'Comprehensive lesson plan with objectives, activities, and assessment strategies for effective classroom instruction.',
      'Worksheets': 'Printable worksheet with exercises and problems for student practice and skill reinforcement.',
      'Presentations': 'Engaging slideshow presentation with visual aids and key information for classroom instruction.',
      'Assessments': 'Evaluation tool designed to measure student understanding and knowledge of the subject matter.',
      'Reference Materials': 'Comprehensive reference guide providing essential information and explanations on the topic.',
      'Media Resources': 'Rich media content to enhance learning through visual and auditory engagement.'
    };
    
    return descriptions[category] || 'Educational resource for classroom use and student learning.';
  };

  const getResourceTags = (category, type) => {
    const allTags = [
      'elementary', 'middle school', 'high school', 'math', 'science', 'history',
      'language arts', 'art', 'music', 'physical education', 'computer science',
      'printable', 'interactive', 'homework', 'project', 'group activity',
      'assessment', 'curriculum', 'standards-aligned', 'differentiated instruction'
    ];
    
    // Always include category and type as tags
    const tags = [category.toLowerCase(), type];
    
    // Add 2-4 random tags
    const tagCount = Math.floor(Math.random() * 3) + 2;
    while (tags.length < tagCount + 2) {
      const randomTag = allTags[Math.floor(Math.random() * allTags.length)];
      if (!tags.includes(randomTag)) {
        tags.push(randomTag);
      }
    }
    
    return tags;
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
            <option value="Lesson Plans">{t('Lesson Plans')}</option>
            <option value="Worksheets">{t('Worksheets')}</option>
            <option value="Presentations">{t('Presentations')}</option>
            <option value="Assessments">{t('Assessments')}</option>
            <option value="Reference Materials">{t('Reference Materials')}</option>
            <option value="Media Resources">{t('Media Resources')}</option>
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
                    <div className="resource-author">
                      <FaUser className="icon" />
                      <span>{selectedResource.author.name}</span>
                    </div>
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
              
              <div className="resource-tags">
                {selectedResource.tags.map((tag, index) => (
                  <span key={index} className="resource-tag">{tag}</span>
                ))}
              </div>
              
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
                  <tr>
                    <th>{t('Uploaded By')}</th>
                    <td>{selectedResource.author.name}</td>
                  </tr>
                  <tr>
                    <th>{t('Upload Date')}</th>
                    <td>{formatDate(selectedResource.uploadDate)}</td>
                  </tr>
                  <tr>
                    <th>{t('Downloads')}</th>
                    <td>{selectedResource.downloads}</td>
                  </tr>
                  <tr>
                    <th>{t('Views')}</th>
                    <td>{selectedResource.views}</td>
                  </tr>
                  <tr>
                    <th>{t('Access')}</th>
                    <td>
                      {selectedResource.permissions.access === 'all' && t('All School Members')}
                      {selectedResource.permissions.access === 'teachers' && t('Teachers Only')}
                      {selectedResource.permissions.access === 'specific' && t('Specific Users')}
                    </td>
                  </tr>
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
    </div>
  );
};

export default SchoolContentLibrary;
