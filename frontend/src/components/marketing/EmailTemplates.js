import React, {useState, useEffect, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './EmailTemplates.css';

const EmailTemplates = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  

const handleDeleteTemplate = useCallback(async (templateId) => { {
    if (!window.confirm('Are you sure you want to delete this template? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/api/email-marketing/templates/${templateId}`);
      
      // Update the templates list
      setTemplates(templates.filter(template => template._id !== templateId));
      
      setSuccessMessage('Template deleted successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error deleting template:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to delete template. Please try again.');
      }
    }
  }, []);\n\nconst fetchTemplates = useCallback(async () => { {
    try {
      setLoading(true);
      const response = await axios.get('/api/email-marketing/templates');
      setTemplates(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching email templates:', err);
      setError('Failed to load email templates. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);\n\n  useEffect(() => {
    fetchTemplates();
  }, []);

  

  

  const handleDuplicateTemplate = async (templateId) => {
    try {
      const response = await axios.post(`/api/email-marketing/templates/${templateId}/duplicate`);
      
      // Add the new template to the list
      setTemplates([...templates, response.data]);
      
      setSuccessMessage('Template duplicated successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error duplicating template:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to duplicate template. Please try again.');
      }
    }
  };

  const handleFilterChange = (e) => {
    setFilterType(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  // Filter and sort templates
  const filteredTemplates = templates
    .filter(template => {
      // Filter by type
      if (filterType !== 'all' && template.type !== filterType) {
        return false;
      }
      
      // Filter by search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          template.name.toLowerCase().includes(term) ||
          template.subject.toLowerCase().includes(term) ||
          template.description.toLowerCase().includes(term)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by selected field
      let valueA, valueB;
      
      if (sortBy === 'name') {
        valueA = a.name.toLowerCase();
        valueB = b.name.toLowerCase();
      } else if (sortBy === 'type') {
        valueA = a.type;
        valueB = b.type;
      } else if (sortBy === 'createdAt') {
        valueA = new Date(a.createdAt);
        valueB = new Date(b.createdAt);
      } else {
        valueA = new Date(a.updatedAt);
        valueB = new Date(b.updatedAt);
      }
      
      // Apply sort order
      if (sortOrder === 'asc') {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

  if (loading) {
    return (
      <div className="email-templates loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading email templates...</p>
      </div>
    );
  }

  return (
    <div className="email-templates">
      <div className="templates-header">
        <div className="header-content">
          <h1>Email Templates</h1>
          <p>Create and manage reusable email templates for your marketing campaigns.</p>
        </div>
        <div className="header-actions">
          <Link to="/email-marketing" className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Dashboard
          </Link>
          <Link to="/email-marketing/templates/create" className="btn btn-primary">
            <i className="fas fa-plus"></i> Create Template
          </Link>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      {successMessage && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i> {successMessage}
          <button className="close-btn" onClick={() => setSuccessMessage('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="templates-filters">
        <div className="filter-group">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
        
        <div className="filter-group">
          <select 
            value={filterType} 
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="all">All Types</option>
            <option value="welcome">Welcome</option>
            <option value="newsletter">Newsletter</option>
            <option value="promotional">Promotional</option>
            <option value="announcement">Announcement</option>
            <option value="follow-up">Follow-up</option>
            <option value="custom">Custom</option>
          </select>
          
          <select 
            value={sortBy} 
            onChange={handleSortChange}
            className="filter-select"
          >
            <option value="updatedAt">Sort by Last Updated</option>
            <option value="createdAt">Sort by Created Date</option>
            <option value="name">Sort by Name</option>
            <option value="type">Sort by Type</option>
          </select>
          
          <button 
            className="sort-order-btn" 
            onClick={toggleSortOrder}
            title={sortOrder === 'asc' ? 'Ascending Order' : 'Descending Order'}
          >
            <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
          </button>
        </div>
      </div>
      
      {filteredTemplates.length === 0 ? (
        <div className="empty-templates">
          {searchTerm || filterType !== 'all' ? (
            <>
              <i className="fas fa-search"></i>
              <p>No templates match your search criteria.</p>
              <button 
                className="btn btn-outline-primary"
                onClick={() => {
                  setSearchTerm('');
                  setFilterType('all');
                }}
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <i className="fas fa-file-alt"></i>
              <p>You haven't created any email templates yet.</p>
              <Link to="/email-marketing/templates/create" className="btn btn-primary">
                Create Your First Template
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="templates-grid">
          {filteredTemplates.map(template => (
            <div key={template._id} className="template-card">
              <div className="template-preview">
                <div className="template-type">
                  <span>{template.type}</span>
                </div>
                <div className="template-thumbnail">
                  {template.thumbnail ? (
                    <img src={template.thumbnail} alt={template.name} />
                  ) : (
                    <div className="default-thumbnail">
                      <i className="fas fa-file-alt"></i>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="template-info">
                <h3>{template.name}</h3>
                <p className="template-subject">{template.subject}</p>
                <p className="template-description">{template.description}</p>
                <div className="template-meta">
                  <span>
                    <i className="fas fa-calendar-alt"></i> 
                    Updated {new Date(template.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              
              <div className="template-actions">
                <Link 
                  to={`/email-marketing/templates/${template._id}`} 
                  className="btn-action view"
                  title="View Template"
                >
                  <i className="fas fa-eye"></i>
                </Link>
                <Link 
                  to={`/email-marketing/templates/${template._id}/edit`} 
                  className="btn-action edit"
                  title="Edit Template"
                >
                  <i className="fas fa-edit"></i>
                </Link>
                <button 
                  className="btn-action duplicate"
                  title="Duplicate Template"
                  onClick={() => handleDuplicateTemplate(template._id)}
                >
                  <i className="fas fa-copy"></i>
                </button>
                <button 
                  className="btn-action delete"
                  title="Delete Template"
                  onClick={() => handleDeleteTemplate(template._id)}
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmailTemplates;
