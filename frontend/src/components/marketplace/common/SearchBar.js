import React, { useState, useRef, useEffect } from 'react';
import { Form, InputGroup, Button, Dropdown, Badge } from 'react-bootstrap';
import { FaSearch, FaTimes, FaFilter, FaHistory } from 'react-icons/fa';
import './SearchBar.css';

/**
 * Advanced Search Bar Component
 * 
 * Features:
 * - Auto-complete suggestions
 * - Search history
 * - Quick filters
 * - Advanced search options
 * - Responsive design
 */
const SearchBar = ({ 
  value = '', 
  onChange, 
  onSearch, 
  onFilterChange,
  placeholder = 'Search marketplace...', 
  size = 'md',
  showFilters = true,
  filters = {},
  suggestions = [],
  searchHistory = [],
  className = ''
}) => {
  const [query, setQuery] = useState(value);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [activeFilters, setActiveFilters] = useState(filters);
  const searchInputRef = useRef(null);
  const suggestionsRef = useRef(null);
  
  // Update local state when prop changes
  useEffect(() => {
    setQuery(value);
  }, [value]);
  
  // Handle input change
  const handleInputChange = (e) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    onChange?.(newQuery);
    
    // Show suggestions when typing
    if (newQuery.length > 0) {
      setShowSuggestions(true);
      setShowHistory(false);
    } else {
      setShowSuggestions(false);
      setShowHistory(true);
    }
  };
  
  // Handle search submission
  const handleSearch = (searchQuery = query) => {
    if (searchQuery.trim()) {
      onSearch?.(searchQuery.trim(), activeFilters);
      setShowSuggestions(false);
      setShowHistory(false);
      searchInputRef.current?.blur();
    }
  };
  
  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setShowHistory(false);
      searchInputRef.current?.blur();
    }
  };
  
  // Handle input focus
  const handleFocus = () => {
    if (query.length > 0) {
      setShowSuggestions(true);
    } else if (searchHistory.length > 0) {
      setShowHistory(true);
    }
  };
  
  // Handle input blur (with delay for clicks)
  const handleBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
      setShowHistory(false);
    }, 200);
  };
  
  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    onChange?.(suggestion);
    handleSearch(suggestion);
  };
  
  // Handle history item click
  const handleHistoryClick = (historyItem) => {
    setQuery(historyItem);
    onChange?.(historyItem);
    handleSearch(historyItem);
  };
  
  // Clear search
  const clearSearch = () => {
    setQuery('');
    onChange?.('');
    setShowSuggestions(false);
    setShowHistory(false);
    searchInputRef.current?.focus();
  };
  
  // Handle filter change
  const handleFilterToggle = (filterKey, filterValue) => {
    const newFilters = { ...activeFilters };
    
    if (newFilters[filterKey] === filterValue) {
      delete newFilters[filterKey];
    } else {
      newFilters[filterKey] = filterValue;
    }
    
    setActiveFilters(newFilters);
    onFilterChange?.(newFilters);
  };
  
  // Quick filters configuration
  const quickFilters = [
    { key: 'type', value: 'course', label: 'Courses' },
    { key: 'type', value: 'certificate', label: 'Certificates' },
    { key: 'type', value: 'integration', label: 'Integrations' },
    { key: 'type', value: 'template', label: 'Templates' },
    { key: 'pricing', value: 'free', label: 'Free' },
    { key: 'pricing', value: 'premium', label: 'Premium' }
  ];
  
  // Count active filters
  const activeFilterCount = Object.keys(activeFilters).length;
  
  return (
    <div className={`marketplace-search-bar ${className}`}>
      <div className="search-input-container position-relative">
        <InputGroup size={size}>
          <Form.Control
            ref={searchInputRef}
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="search-input"
          />
          
          {query && (
            <Button 
              variant="outline-secondary" 
              onClick={clearSearch}
              className="clear-button"
              title="Clear search"
            >
              <FaTimes />
            </Button>
          )}
          
          <Button 
            variant="primary" 
            onClick={() => handleSearch()}
            className="search-button"
          >
            <FaSearch />
            <span className="d-none d-md-inline ms-2">Search</span>
          </Button>
        </InputGroup>
        
        {/* Search Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div ref={suggestionsRef} className="search-suggestions">
            <div className="suggestions-header">
              <small className="text-muted">Suggestions</small>
            </div>
            {suggestions.slice(0, 8).map((suggestion, index) => (
              <div
                key={index}
                className="suggestion-item"
                onClick={() => handleSuggestionClick(suggestion)}
              >
                <FaSearch className="suggestion-icon" />
                <span className="suggestion-text">{suggestion}</span>
              </div>
            ))}
          </div>
        )}
        
        {/* Search History */}
        {showHistory && searchHistory.length > 0 && (
          <div className="search-suggestions">
            <div className="suggestions-header">
              <small className="text-muted">Recent Searches</small>
            </div>
            {searchHistory.slice(0, 5).map((historyItem, index) => (
              <div
                key={index}
                className="suggestion-item"
                onClick={() => handleHistoryClick(historyItem)}
              >
                <FaHistory className="suggestion-icon" />
                <span className="suggestion-text">{historyItem}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Quick Filters */}
      {showFilters && (
        <div className="search-filters mt-3">
          <div className="d-flex align-items-center flex-wrap gap-2">
            <div className="filter-label">
              <FaFilter className="me-1" />
              <small className="text-muted">Quick Filters:</small>
            </div>
            
            {quickFilters.map((filter) => {
              const isActive = activeFilters[filter.key] === filter.value;
              return (
                <Badge
                  key={`${filter.key}-${filter.value}`}
                  bg={isActive ? 'primary' : 'light'}
                  text={isActive ? 'white' : 'dark'}
                  className="filter-badge cursor-pointer"
                  onClick={() => handleFilterToggle(filter.key, filter.value)}
                >
                  {filter.label}
                  {isActive && <FaTimes className="ms-1" />}
                </Badge>
              );
            })}
            
            {/* Advanced Filters Button */}
            <Dropdown>
              <Dropdown.Toggle 
                variant="outline-secondary" 
                size="sm" 
                className="advanced-filters-toggle"
              >
                <FaFilter className="me-1" />
                Advanced
                {activeFilterCount > 0 && (
                  <Badge bg="primary" className="ms-1">
                    {activeFilterCount}
                  </Badge>
                )}
              </Dropdown.Toggle>
              
              <Dropdown.Menu className="advanced-filters-menu">
                <Dropdown.Header>Price Range</Dropdown.Header>
                <Dropdown.Item onClick={() => handleFilterToggle('pricing', 'free')}>Free Items</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterToggle('pricing', 'under-50')}>Under $50</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterToggle('pricing', 'under-100')}>Under $100</Dropdown.Item>
                
                <Dropdown.Divider />
                <Dropdown.Header>Rating</Dropdown.Header>
                <Dropdown.Item onClick={() => handleFilterToggle('rating', '4+')}>4+ Stars</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterToggle('rating', '3+')}>3+ Stars</Dropdown.Item>
                
                <Dropdown.Divider />
                <Dropdown.Header>Recency</Dropdown.Header>
                <Dropdown.Item onClick={() => handleFilterToggle('recency', 'week')}>This Week</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterToggle('recency', 'month')}>This Month</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterToggle('recency', 'year')}>This Year</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            
            {/* Clear All Filters */}
            {activeFilterCount > 0 && (
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => {
                  setActiveFilters({});
                  onFilterChange?.({});
                }}
              >
                Clear All
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;