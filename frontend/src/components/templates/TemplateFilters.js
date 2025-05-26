import React, {useState, useEffect, useCallback} from 'react';
import './TemplateFilters.css';

const TemplateFilters = ({ filters, onFilterChange }) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Update local filters when props change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLocalFilters({
      ...localFilters,
      [name]: value
    });
  };

  // Apply filters
  const applyFilters = () => {
    if (onFilterChange) {
      onFilterChange(localFilters);
    }
  };

  // Reset filters
  const resetFilters = () => {
    const resetFilters = {
      category: '',
      search: '',
      tags: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    
    setLocalFilters(resetFilters);
    
    if (onFilterChange) {
      onFilterChange(resetFilters);
    }
  };

  return (
    <div className="template-filters">
      <div className="filter-row">
        <div className="filter-group search-filter">
          <input
            type="text"
            name="search"
            value={localFilters.search}
            onChange={handleInputChange}
            className="form-control"
            placeholder="Search templates..."
          />
        </div>
        
        <div className="filter-group">
          <select
            name="category"
            value={localFilters.category}
            onChange={handleInputChange}
            className="form-control"
          >
            <option value="">All Categories</option>
            <option value="landing">Landing Pages</option>
            <option value="sales">Sales Pages</option>
            <option value="checkout">Checkout Pages</option>
            <option value="thank-you">Thank You Pages</option>
            <option value="webinar">Webinar Pages</option>
            <option value="lead-magnet">Lead Magnet Pages</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div className="filter-actions">
          <button
            className="btn btn-primary"
            onClick={applyFilters}
          >
            Apply Filters
          </button>
          
          <button
            className="btn btn-outline-secondary"
            onClick={resetFilters}
          >
            Reset
          </button>
          
          <button
            className="btn btn-link toggle-advanced"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? 'Hide Advanced' : 'Advanced Filters'}
          </button>
        </div>
      </div>
      
      {showAdvanced && (
        <div className="advanced-filters">
          <div className="filter-row">
            <div className="filter-group">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={localFilters.tags}
                onChange={handleInputChange}
                className="form-control"
                placeholder="e.g. modern, minimal, dark"
              />
            </div>
            
            <div className="filter-group">
              <label>Sort By</label>
              <select
                name="sortBy"
                value={localFilters.sortBy}
                onChange={handleInputChange}
                className="form-control"
              >
                <option value="createdAt">Date Added</option>
                <option value="name">Name</option>
                <option value="usageCount">Popularity</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label>Sort Order</label>
              <select
                name="sortOrder"
                value={localFilters.sortOrder}
                onChange={handleInputChange}
                className="form-control"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateFilters;
