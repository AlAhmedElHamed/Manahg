import React, {useState, useEffect, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './LandingPagesListPage.css';

const LandingPagesListPage = () => {
  const navigate = useNavigate();
  const [landingPages, setLandingPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPages, setSelectedPages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fetch landing pages
  useEffect(() => {
    const fetchLandingPages = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await api.get('/api/landing-pages', {
          params: {
            sortBy,
            sortOrder
          }
        });
        
        setLandingPages(response.data.landingPages);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch landing pages');
        setLoading(false);
      }
    };
    
    fetchLandingPages();
  }, [sortBy, sortOrder]);

  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  // Filter landing pages based on search term
  const filteredPages = landingPages.filter(page => 
    page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    page.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    page.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle sort change
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Toggle page selection
  const togglePageSelection = (pageId) => {
    if (selectedPages.includes(pageId)) {
      setSelectedPages(selectedPages.filter(id => id !== pageId));
    } else {
      setSelectedPages([...selectedPages, pageId]);
    }
  };

  // Toggle all pages selection
  const toggleAllSelection = () => {
    if (selectedPages.length === filteredPages.length) {
      setSelectedPages([]);
    } else {
      setSelectedPages(filteredPages.map(page => page._id));
    }
  };

  // Delete selected pages
  const deleteSelectedPages = async () => {
    if (window.confirm(`Are you sure you want to delete ${selectedPages.length} landing page(s)?`)) {
      try {
        await Promise.all(
          selectedPages.map(pageId => api.delete(`/api/landing-pages/${pageId}`))
        );
        
        // Remove deleted pages from state
        setLandingPages(landingPages.filter(page => !selectedPages.includes(page._id)));
        setSelectedPages([]);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete landing pages');
      }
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

  // Get sort icon
  const getSortIcon = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="landing-pages-list-page">
      <div className="page-header">
        <h1>Landing Pages</h1>
        <div className="header-actions">
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/templates')}
          >
            Create New Landing Page
          </button>
        </div>
      </div>
      
      <div className="page-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search landing pages..."
            value={searchTerm}
            onChange={handleSearch}
            className="form-control"
          />
        </div>
        
        <div className="bulk-actions">
          {selectedPages.length > 0 && (
            <button 
              className="btn btn-danger"
              onClick={deleteSelectedPages}
            >
              Delete Selected ({selectedPages.length})
            </button>
          )}
        </div>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {loading ? (
        <div className="loading-container">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      ) : filteredPages.length === 0 ? (
        <div className="empty-state">
          <h3>No Landing Pages Found</h3>
          <p>Create your first landing page to start converting visitors into customers.</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/templates')}
          >
            Create Landing Page
          </button>
        </div>
      ) : (
        <div className="landing-pages-table-container">
          <table className="landing-pages-table">
            <thead>
              <tr>
                <th className="checkbox-column">
                  <input
                    type="checkbox"
                    checked={selectedPages.length === filteredPages.length && filteredPages.length > 0}
                    onChange={toggleAllSelection}
                  />
                </th>
                <th 
                  className="title-column sortable"
                  onClick={() => handleSortChange('title')}
                >
                  Title {getSortIcon('title')}
                </th>
                <th className="slug-column">URL Slug</th>
                <th 
                  className="created-column sortable"
                  onClick={() => handleSortChange('createdAt')}
                >
                  Created {getSortIcon('createdAt')}
                </th>
                <th 
                  className="updated-column sortable"
                  onClick={() => handleSortChange('updatedAt')}
                >
                  Last Updated {getSortIcon('updatedAt')}
                </th>
                <th 
                  className="visits-column sortable"
                  onClick={() => handleSortChange('visits')}
                >
                  Visits {getSortIcon('visits')}
                </th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPages.map(page => (
                <tr key={page._id}>
                  <td className="checkbox-column">
                    <input
                      type="checkbox"
                      checked={selectedPages.includes(page._id)}
                      onChange={() => togglePageSelection(page._id)}
                    />
                  </td>
                  <td className="title-column">
                    <div className="page-title-cell">
                      <span className="page-title">{page.title}</span>
                      {page.description && (
                        <span className="page-description">{page.description}</span>
                      )}
                    </div>
                  </td>
                  <td className="slug-column">
                    <a 
                      href={`/p/${page.slug}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="page-slug"
                    >
                      {page.slug}
                    </a>
                  </td>
                  <td className="created-column">
                    {formatDate(page.createdAt)}
                  </td>
                  <td className="updated-column">
                    {formatDate(page.updatedAt)}
                  </td>
                  <td className="visits-column">
                    {page.visits || 0}
                  </td>
                  <td className="actions-column">
                    <div className="action-buttons">
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => navigate(`/landing-pages/${page._id}/edit`)}
                        title="Edit Landing Page"
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => navigate(`/landing-pages/${page._id}/visual-editor`)}
                        title="Visual Editor"
                      >
                        Visual Editor
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => window.open(`/p/${page.slug}`, '_blank')}
                        title="View Landing Page"
                      >
                        View
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete "${page.title}"?`)) {
                            api.delete(`/api/landing-pages/${page._id}`)
                              .then(() => {
                                setLandingPages(landingPages.filter(p => p._id !== page._id));
                              })
                              .catch(err => {
                                setError(err.response?.data?.message || 'Failed to delete landing page');
                              });
                          }
                        }}
                        title="Delete Landing Page"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default LandingPagesListPage;
