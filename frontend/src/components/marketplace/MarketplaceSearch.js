import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Form, Dropdown, Spinner, Alert, Pagination } from 'react-bootstrap';
import { FaFilter, FaSort, FaTh, FaList, FaSearch, FaTimes } from 'react-icons/fa';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import MarketplaceLayout from './common/MarketplaceLayout';
import SearchBar from './common/SearchBar';
import CategoryNavigation from './common/CategoryNavigation';
import ItemCard from './common/ItemCard';
import './MarketplaceSearch.css';

/**
 * Marketplace Search Component
 * 
 * Features:
 * - Advanced search with filters
 * - Category filtering
 * - Sorting options
 * - Grid/List view toggle
 * - Pagination
 * - Search suggestions
 * - Filter persistence
 */
const MarketplaceSearch = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State management
  const [searchResults, setSearchResults] = useState({
    items: [],
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    categories: [],
    suggestions: [],
    facets: {}
  });
  
  const [searchState, setSearchState] = useState({
    query: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    type: searchParams.get('type') || '',
    pricing: searchParams.get('pricing') || '',
    rating: searchParams.get('rating') || '',
    sortBy: searchParams.get('sort') || 'relevance',
    page: parseInt(searchParams.get('page')) || 1,
    limit: parseInt(searchParams.get('limit')) || 12
  });
  
  const [uiState, setUiState] = useState({
    loading: false,
    error: '',
    viewMode: localStorage.getItem('marketplace-view-mode') || 'grid',
    showFilters: false,
    searchHistory: JSON.parse(localStorage.getItem('marketplace-search-history') || '[]')
  });
  
  // Search function
  const performSearch = useCallback(async (params = searchState) => {
    try {
      setUiState(prev => ({ ...prev, loading: true, error: '' }));
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
      
      const response = await api.get(`/marketplace/search?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success) {
        setSearchResults(response.data.data);
        
        // Update search history
        if (params.query && params.query.trim()) {
          const newHistory = [params.query, ...uiState.searchHistory.filter(h => h !== params.query)].slice(0, 10);
          setUiState(prev => ({ ...prev, searchHistory: newHistory }));
          localStorage.setItem('marketplace-search-history', JSON.stringify(newHistory));
        }
      } else {
        setUiState(prev => ({ ...prev, error: response.data.message || 'Search failed' }));
      }
    } catch (err) {
      console.error('Search error:', err);
      setUiState(prev => ({ ...prev, error: 'Failed to perform search. Please try again.' }));
    } finally {
      setUiState(prev => ({ ...prev, loading: false }));
    }
  }, [searchState, uiState.searchHistory]);
  
  // Update URL parameters
  const updateUrlParams = useCallback((newParams) => {
    const params = new URLSearchParams();
    Object.entries(newParams).forEach(([key, value]) => {
      if (value && value !== '' && value !== 'relevance' && value !== 1) {
        params.set(key, value.toString());
      }
    });
    setSearchParams(params);
  }, [setSearchParams]);
  
  // Handle search state changes
  const updateSearchState = useCallback((updates) => {
    const newState = { ...searchState, ...updates, page: updates.page || 1 };
    setSearchState(newState);
    updateUrlParams(newState);
    performSearch(newState);
  }, [searchState, updateUrlParams, performSearch]);
  
  // Handle search input
  const handleSearch = useCallback((query, filters = {}) => {
    updateSearchState({ query, ...filters });
  }, [updateSearchState]);
  
  // Handle filter changes
  const handleFilterChange = useCallback((filters) => {
    updateSearchState(filters);
  }, [updateSearchState]);
  
  // Handle category selection
  const handleCategorySelect = useCallback((categorySlug) => {
    updateSearchState({ category: categorySlug });
  }, [updateSearchState]);
  
  // Handle sorting
  const handleSortChange = useCallback((sortBy) => {
    updateSearchState({ sortBy });
  }, [updateSearchState]);
  
  // Handle pagination
  const handlePageChange = useCallback((page) => {
    updateSearchState({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [updateSearchState]);
  
  // Handle view mode toggle
  const toggleViewMode = useCallback(() => {
    const newMode = uiState.viewMode === 'grid' ? 'list' : 'grid';
    setUiState(prev => ({ ...prev, viewMode: newMode }));
    localStorage.setItem('marketplace-view-mode', newMode);
  }, [uiState.viewMode]);
  
  // Handle item click
  const handleItemClick = useCallback((itemId) => {
    navigate(`/marketplace/items/${itemId}`);
  }, [navigate]);
  
  // Clear all filters
  const clearAllFilters = useCallback(() => {
    const clearedState = {
      query: searchState.query,
      category: '',
      type: '',
      pricing: '',
      rating: '',
      sortBy: 'relevance',
      page: 1,
      limit: searchState.limit
    };
    updateSearchState(clearedState);
  }, [searchState.query, searchState.limit, updateSearchState]);
  
  // Load initial search results
  useEffect(() => {
    performSearch();
  }, []); // Only run on mount
  
  // Sort options
  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'downloads', label: 'Most Downloaded' }
  ];
  
  // Active filters count
  const activeFiltersCount = useMemo(() => {
    return Object.entries(searchState).filter(([key, value]) => 
      key !== 'query' && key !== 'page' && key !== 'limit' && key !== 'sortBy' && value && value !== ''
    ).length;
  }, [searchState]);
  
  // Generate pagination items
  const paginationItems = useMemo(() => {
    const items = [];
    const { currentPage, totalPages } = searchResults;
    const maxVisible = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    
    return items;
  }, [searchResults.currentPage, searchResults.totalPages, handlePageChange]);
  
  return (
    <MarketplaceLayout>
      <div className="marketplace-search">
        {/* Search Header */}
        <section className="search-header bg-light py-4">
          <Container>
            <Row>
              <Col lg={8} className="mx-auto">
                <SearchBar
                  value={searchState.query}
                  onChange={(query) => setSearchState(prev => ({ ...prev, query }))}
                  onSearch={handleSearch}
                  onFilterChange={handleFilterChange}
                  suggestions={searchResults.suggestions}
                  searchHistory={uiState.searchHistory}
                  showFilters={true}
                  filters={searchState}
                  size="lg"
                />
              </Col>
            </Row>
          </Container>
        </section>
        
        <Container className="py-4">
          <Row>
            {/* Sidebar Filters */}
            <Col lg={3} className={`filters-sidebar ${uiState.showFilters ? 'show' : ''}`}>
              <Card className="filters-card">
                <Card.Header className="d-flex align-items-center justify-content-between">
                  <h6 className="mb-0">Filters</h6>
                  {activeFiltersCount > 0 && (
                    <Button variant="link" size="sm" onClick={clearAllFilters}>
                      Clear All ({activeFiltersCount})
                    </Button>
                  )}
                </Card.Header>
                
                <Card.Body>
                  {/* Category Filter */}
                  <div className="filter-section mb-4">
                    <h6 className="filter-title">Categories</h6>
                    <CategoryNavigation
                      categories={searchResults.categories}
                      onCategorySelect={handleCategorySelect}
                      selectedCategory={searchState.category}
                      layout="list"
                      showSubcategories={true}
                      maxVisible={10}
                    />
                  </div>
                  
                  {/* Type Filter */}
                  <div className="filter-section mb-4">
                    <h6 className="filter-title">Item Type</h6>
                    <Form>
                      {['course', 'certificate', 'integration', 'template', 'service'].map(type => (
                        <Form.Check
                          key={type}
                          type="radio"
                          name="type"
                          id={`type-${type}`}
                          label={type.charAt(0).toUpperCase() + type.slice(1) + 's'}
                          checked={searchState.type === type}
                          onChange={() => updateSearchState({ type: searchState.type === type ? '' : type })}
                        />
                      ))}
                    </Form>
                  </div>
                  
                  {/* Pricing Filter */}
                  <div className="filter-section mb-4">
                    <h6 className="filter-title">Pricing</h6>
                    <Form>
                      {[
                        { value: 'free', label: 'Free' },
                        { value: 'under-25', label: 'Under $25' },
                        { value: 'under-50', label: 'Under $50' },
                        { value: 'under-100', label: 'Under $100' },
                        { value: 'premium', label: 'Premium ($100+)' }
                      ].map(option => (
                        <Form.Check
                          key={option.value}
                          type="radio"
                          name="pricing"
                          id={`pricing-${option.value}`}
                          label={option.label}
                          checked={searchState.pricing === option.value}
                          onChange={() => updateSearchState({ pricing: searchState.pricing === option.value ? '' : option.value })}
                        />
                      ))}
                    </Form>
                  </div>
                  
                  {/* Rating Filter */}
                  <div className="filter-section mb-4">
                    <h6 className="filter-title">Rating</h6>
                    <Form>
                      {[
                        { value: '4+', label: '4+ Stars' },
                        { value: '3+', label: '3+ Stars' },
                        { value: '2+', label: '2+ Stars' }
                      ].map(option => (
                        <Form.Check
                          key={option.value}
                          type="radio"
                          name="rating"
                          id={`rating-${option.value}`}
                          label={option.label}
                          checked={searchState.rating === option.value}
                          onChange={() => updateSearchState({ rating: searchState.rating === option.value ? '' : option.value })}
                        />
                      ))}
                    </Form>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            
            {/* Main Content */}
            <Col lg={9}>
              {/* Results Header */}
              <div className="results-header mb-4">
                <Row className="align-items-center">
                  <Col>
                    <div className="results-info">
                      {uiState.loading ? (
                        <span className="text-muted">Searching...</span>
                      ) : (
                        <span className="text-muted">
                          {searchResults.totalItems.toLocaleString()} results
                          {searchState.query && ` for "${searchState.query}"`}
                        </span>
                      )}
                    </div>
                  </Col>
                  
                  <Col xs="auto">
                    <div className="results-controls d-flex align-items-center gap-3">
                      {/* Mobile Filter Toggle */}
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="d-lg-none"
                        onClick={() => setUiState(prev => ({ ...prev, showFilters: !prev.showFilters }))}
                      >
                        <FaFilter className="me-1" />
                        Filters
                        {activeFiltersCount > 0 && (
                          <span className="badge bg-primary ms-1">{activeFiltersCount}</span>
                        )}
                      </Button>
                      
                      {/* Sort Dropdown */}
                      <Dropdown>
                        <Dropdown.Toggle variant="outline-secondary" size="sm">
                          <FaSort className="me-1" />
                          {sortOptions.find(opt => opt.value === searchState.sortBy)?.label || 'Sort'}
                        </Dropdown.Toggle>
                        
                        <Dropdown.Menu>
                          {sortOptions.map(option => (
                            <Dropdown.Item
                              key={option.value}
                              active={searchState.sortBy === option.value}
                              onClick={() => handleSortChange(option.value)}
                            >
                              {option.label}
                            </Dropdown.Item>
                          ))}
                        </Dropdown.Menu>
                      </Dropdown>
                      
                      {/* View Mode Toggle */}
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={toggleViewMode}
                        title={`Switch to ${uiState.viewMode === 'grid' ? 'list' : 'grid'} view`}
                      >
                        {uiState.viewMode === 'grid' ? <FaList /> : <FaTh />}
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>
              
              {/* Error State */}
              {uiState.error && (
                <Alert variant="danger" className="mb-4">
                  <h6>Search Error</h6>
                  <p className="mb-0">{uiState.error}</p>
                </Alert>
              )}
              
              {/* Loading State */}
              {uiState.loading && (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" size="lg" />
                  <p className="mt-3 text-muted">Searching marketplace...</p>
                </div>
              )}
              
              {/* No Results */}
              {!uiState.loading && !uiState.error && searchResults.items.length === 0 && (
                <div className="no-results text-center py-5">
                  <FaSearch size={48} className="text-muted mb-3" />
                  <h5>No results found</h5>
                  <p className="text-muted mb-4">
                    {searchState.query 
                      ? `No items found for "${searchState.query}". Try adjusting your search terms or filters.`
                      : 'No items match your current filters. Try adjusting your criteria.'
                    }
                  </p>
                  <Button variant="primary" onClick={clearAllFilters}>
                    Clear All Filters
                  </Button>
                </div>
              )}
              
              {/* Results Grid/List */}
              {!uiState.loading && !uiState.error && searchResults.items.length > 0 && (
                <>
                  <div className={`results-container ${uiState.viewMode}`}>
                    {uiState.viewMode === 'grid' ? (
                      <Row>
                        {searchResults.items.map((item) => (
                          <Col key={item._id} lg={4} md={6} className="mb-4">
                            <ItemCard
                              item={item}
                              onClick={() => handleItemClick(item._id)}
                              showActions={true}
                            />
                          </Col>
                        ))}
                      </Row>
                    ) : (
                      <div className="list-view">
                        {searchResults.items.map((item) => (
                          <div key={item._id} className="mb-3">
                            <ItemCard
                              item={item}
                              onClick={() => handleItemClick(item._id)}
                              showActions={true}
                              className="list-item-card"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Pagination */}
                  {searchResults.totalPages > 1 && (
                    <div className="d-flex justify-content-center mt-5">
                      <Pagination>
                        <Pagination.First 
                          disabled={searchResults.currentPage === 1}
                          onClick={() => handlePageChange(1)}
                        />
                        <Pagination.Prev 
                          disabled={searchResults.currentPage === 1}
                          onClick={() => handlePageChange(searchResults.currentPage - 1)}
                        />
                        
                        {paginationItems}
                        
                        <Pagination.Next 
                          disabled={searchResults.currentPage === searchResults.totalPages}
                          onClick={() => handlePageChange(searchResults.currentPage + 1)}
                        />
                        <Pagination.Last 
                          disabled={searchResults.currentPage === searchResults.totalPages}
                          onClick={() => handlePageChange(searchResults.totalPages)}
                        />
                      </Pagination>
                    </div>
                  )}
                </>
              )}
            </Col>
          </Row>
        </Container>
      </div>
    </MarketplaceLayout>
  );
};

export default MarketplaceSearch;