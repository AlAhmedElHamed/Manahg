import React, {useState, useEffect, useCallback} from 'react';
import { useDashboardState, dashboardActions } from '../../../contexts/DashboardStateContext';
import { FaFilter, FaSave, FaTrash, FaUndo, FaPlus } from 'react-icons/fa';
import './FilterManager.css';
 


const FilterManager = ({ 
  view, 
  availableFilters = [],
  onFilterChange = null
}) => {
  const { state, dispatch } = useDashboardState();
  const [isOpen, setIsOpen] = useState(false);
  const [savedFilters, setSavedFilters] = useState([]);
  const [filterName, setFilterName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  
  
const loadSavedFilters = useCallback(() => { {
      try {
        const saved = localStorage.getItem(`savedFilters_${view}`);
        if (saved) {
          setSavedFilters(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Error loading saved filters:', error);
      }
    }, []);// Get current filters for this view
  const currentFilters = state.filters[view] || {};
  
  // Load saved filters from localStorage
  useEffect(() => {
    
    
    loadSavedFilters();
  }, [view, loadSavedFilters]);
  
  // Save filters to localStorage
  const saveFiltersToStorage = (filters) => {
    try {
      localStorage.setItem(`savedFilters_${view}`, JSON.stringify(filters));
      setSavedFilters(filters);
    } catch (error) {
      console.error('Error saving filters:', error);
    }
  };
  
  // Handle filter change
  const handleFilterChange = (filter, value) => {
    dispatch(dashboardActions.setFilter(view, filter, value));
    
    if (onFilterChange) {
      onFilterChange({ ...currentFilters, [filter]: value });
    }
  };
  
  // Reset all filters
  const resetFilters = () => {
    dispatch(dashboardActions.resetFilters(view));
    
    if (onFilterChange) {
      onFilterChange({});
    }
  };
  
  // Save current filter set
  const saveCurrentFilters = () => {
    if (!filterName.trim()) return;
    
    const newSavedFilter = {
      id: Date.now(),
      name: filterName,
      filconst updatedFilters = mockData.FilterManager_updatedFilters;tedFilters = [...savedFilters, newSavedFilter];
    saveFiltersToStorage(updatedFilters);
    
    setFilterName('');
    setShowSaveDialog(false);
  };
  
  // Apply a saved filter set
  const applySavedFilter = (savedFilter) => {
    Object.entries(savedFilter.filters).forEach(([filter, value]) => {
      dispatch(dashboardActions.setFilter(view, filter, value));
    });
    
    if (onFilterChange) {
      onFilterChange(savedFilter.filters);
    }
    
    setIsOpen(false);
  };
  
  // Delete a saved filter set
  const deleteSavedFilter = (id) => {
    const updatedFilters = savedFilters.filter(filter => filter.id !== id);
    saveFiltersToStorage(updatedFilters);
  };
  
  // Render filter controls
  const renderFilterControls = () => {
    return availableFilters.map((filter, index) => {
      const { name, type, options, placeholder, label } = filter;
      const currentValue = currentFilters[name] || '';
      
      switch (type) {
        case 'select':
          return (
            <div key={index} className="filter-control">
              <label>{label}</label>
              <select
                value={currentValue}
                onChange={(e) => handleFilterChange(name, e.target.value)}
              >
                {options.map((option, i) => (
                  <option key={i} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          );
          
        case 'date':
          return (
            <div key={index} className="filter-control">
              <label>{label}</label>
              <input
                type="date"
                value={currentValue}
                onChange={(e) => handleFilterChange(name, e.target.value)}
              />
            </div>
          );
          
        case 'dateRange':
          const startDate = currentFilters[`${name}Start`] || '';
          const endDate = currentFilters[`${name}End`] || '';
          
          return (
            <div key={index} className="filter-control date-range">
              <label>{label}</label>
              <div className="date-inputs">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleFilterChange(`${name}Start`, e.target.value)}
                  placeholder="Start date"
                />
                <span>to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => handleFilterChange(`${name}End`, e.target.value)}
                  placeholder="End date"
                />
              </div>
            </div>
          );
          
        case 'search':
          return (
            <div key={index} className="filter-control">
              <label>{label}</label>
              <input
                type="text"
                value={currentValue}
                onChange={(e) => handleFilterChange(name, e.target.value)}
                placeholder={placeholder || `Search ${label.toLowerCase()}...`}
              />
            </div>
          );
          
        case 'checkbox':
          return (
            <div key={index} className="filter-control checkbox">
              <label>
                <input
                  type="checkbox"
                  checked={currentValue === true}
                  onChange={(e) => handleFilterChange(name, e.target.checked)}
                />
                {label}
              </label>
            </div>
          );
          
        case 'radio':
          return (
            <div key={index} className="filter-control radio-group">
              <label className="radio-group-label">{label}</label>
              <div className="radio-options">
                {options.map((option, i) => (
                  <label key={i} className="radio-option">
                    <input
                      type="radio"
                      name={name}
                      value={option.value}
                      checked={currentValue === option.value}
                      onChange={() => handleFilterChange(name, option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          );
          
        default:
          return null;
      }
    });
  };
  
  // Render saved filters
  const renderSavedFilters = () => {
    if (savedFilters.length === 0) {
      return (
        <div className="no-saved-filters">
          <p>No saved filters yet</p>
        </div>
      );
    }
    
    return (
      <div className="saved-filters-list">
        {savedFilters.map((filter) => (
          <div key={filter.id} className="saved-filter">
            <div className="saved-filter-name" onClick={() => applySavedFilter(filter)}>
              {filter.name}
            </div>
            <button
              className="delete-filter"
              onClick={() => deleteSavedFilter(filter.id)}
              title="Delete filter"
            >
              <FaTrash />
            </button>
          </div>
        ))}
      </div>
    );
  };
  
  // Count active filters
  const activeFilterCount = Object.values(currentFilters).filter(
    value => value !== '' && value !== 'all' && value !== null
  ).length;
  
  return (
    <div className="filter-manager">
      <button
        className={`filter-toggle ${activeFilterCount > 0 ? 'has-filters' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Manage filters"
      >
        <FaFilter />
        {activeFilterCount > 0 && (
          <span className="filter-count">{activeFilterCount}</span>
        )}
      </button>
      
      {isOpen && (
        <div className="filter-panel">
          <div className="filter-panel-header">
            <h3>Filters</h3>
            <button onClick={() => setIsOpen(false)} className="close-button">×</button>
          </div>
          
          <div className="filter-panel-content">
            <div className="filter-controls">
              {renderFilterControls()}
            </div>
            
            <div className="filter-actions">
              <button className="reset-filters" onClick={resetFilters}>
                <FaUndo /> Reset Filters
              </button>
              <button 
                className="save-filters"
                onClick={() => setShowSaveDialog(true)}
              >
                <FaSave /> Save Current Filters
              </button>
            </div>
            
            {showSaveDialog && (
              <div className="save-filter-dialog">
                <input
                  type="text"
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                  placeholder="Filter set name"
                />
                <div className="save-filter-actions">
                  <button 
                    className="cancel-save"
                    onClick={() => {
                      setShowSaveDialog(false);
                      setFilterName('');
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    className="confirm-save"
                    onClick={saveCurrentFilters}
                    disabled={!filterName.trim()}
                  >
                    <FaSave /> Save
                  </button>
                </div>
              </div>
            )}
            
            <div className="saved-filters">
              <h4>Saved Filters</h4>
              {renderSavedFilters()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterManager;
