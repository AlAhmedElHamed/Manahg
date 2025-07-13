import React, {useState, useEffect, useCallback} from 'react';
import api from '../../utils/api';
import TemplateCard from './TemplateCard';
import TemplateFilters from './TemplateFilters';
import './TemplateGallery.css';

const TemplateGallery = ({ onSelectTemplate, showFilters = true }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    tags: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  // Fetch templates from the server
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      setError('');

      const { category, search, tags, sortBy, sortOrder } = filters;
      const { page, limit } = pagination;

      const response = await api.get('/templates', {
        params: {
          category,
          search,
          tags,
          sortBy,
          sortOrder,
          page,
          limit,
          isPublished: true
        }
      });

      setTemplates(response.data.templates);
      setPagination({
        ...pagination,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages
      });
      
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch templates');
      setLoading(false);
    }
  };

  // Load templates on component mount and when filters or pagination change
  useEffect(() => {
    fetchTemplates();
  }, [filters, pagination.page, pagination.limit]);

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

  // Handle template selection
  const handleTemplateSelect = (template) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
    }
  };

  if (loading && templates.length === 0) {
    return (
      <div className="template-gallery-loading">
        <div className="spinner-border" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="template-gallery">
      {error && <div className="alert alert-danger">{error}</div>}
      
      {showFilters && (
        <div className="template-gallery-header">
          <TemplateFilters 
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </div>
      )}
      
      <div className="template-gallery-content">
        {templates.length === 0 ? (
          <div className="no-templates">
            <p>No templates found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="templates-grid">
            {templates.map(template => (
              <TemplateCard
                key={template._id}
                template={template}
                onSelect={() => handleTemplateSelect(template)}
              />
            ))}
          </div>
        )}
        
        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="template-pagination">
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
  );
};

export default TemplateGallery;
