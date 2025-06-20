import React, {useState, useEffect, useCallback} from 'react';
import './MediaFilters.css';
 


const MediaFilters = ({ filters, onFilterChange }) => {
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

  // Reset filters to default values
  const resetFilters = () => {
    const defaultFilters = {
      search: '',
      type: '',
      tags: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    
    setLocalFilters(defaultFilters);
    
    if (onFilterChange) {
      onFilterChange(defaultFilters);
    }
  };

  return (
    <div className="media-filters">
      <h3>Filters</h3>
      
      <div className="form-group">
        <label>Search</label>
        <input
          type="text"
          name="search"
          value={localFilters.search}
          onChange={handleInputChange}
          className="form-control"
          placeholder="Search by title or description"
        />
      </div>
      
      <div className="form-group">
        <label>Media Type</label>
        <select
          name="type"
          value={localFilters.type}
          onChange={handleInputChange}
          className="form-control"
        >
          <option value="">All Types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
          <option value="audio">Audio</option>
        </select>
      </div>
      
      <button
        className="btn btn-link toggle-advanced"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? 'Hide Advanced Filters' : 'Show Advanced Filters'}
      </button>
      
      {showAdvanced && (
        <div className="advanced-filters">
          <div className="form-group">
            <label>Tags</label>
            <input
              type="text"
              name="tags"
              value={localFilters.tags}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Comma separated tags"
            />
          </div>
          
          <div className="form-group">
            <label>Sort By</label>
            <select
              name="sortBy"
              value={localFilters.sortBy}
              onChange={handleInputChange}
              className="form-control"
            >
              <option value="createdAt">Date Uploaded</option>
              <option value="title">Title</option>
              <option value="size">File Size</option>
              <option value="usageCount">Usage Count</option>
            </select>
          </div>
          
          <div className="form-group">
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
      )}
      
      <div className="filter-actions">
        <button
          className="btn btn-primary"
          onClick={applyFilters}
        >
          Apply Filters
        </button>
        
        <button
          className="btn btn-secondary"
          onClick={resetFilters}
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default MediaFilters;
