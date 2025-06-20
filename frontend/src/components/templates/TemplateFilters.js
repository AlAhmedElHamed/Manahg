import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Row, Col, Badge } from 'react-bootstrap';
import './TemplateFilters.css';

const TemplateFilters = ({ onFilterChange, categories, initialFilters }) => {
  const [filters, setFilters] = useState({
    search: initialFilters?.search || '',
    category: initialFilters?.category || '',
    tags: initialFilters?.tags || [],
    sortBy: initialFilters?.sortBy || 'newest',
    priceType: initialFilters?.priceType || 'all'
  });

  const [availableTags, setAvailableTags] = useState([
    'Landing Page', 'Sales Page', 'Webinar', 'Course', 'Membership',
    'Funnel', 'Quiz', 'Survey', 'Email', 'Responsive', 'Modern',
    'Minimal', 'Corporate', 'Creative', 'Educational'
  ]);

  const [selectedTags, setSelectedTags] = useState(filters.tags);
  const [expanded, setExpanded] = useState(false);

  // Update filters when initialFilters prop changes
  useEffect(() => {
    if (initialFilters) {
      setFilters({
        search: initialFilters.search || '',
        category: initialFilters.category || '',
        tags: initialFilters.tags || [],
        sortBy: initialFilters.sortBy || 'newest',
        priceType: initialFilters.priceType || 'all'
      });
      setSelectedTags(initialFilters.tags || []);
    }
  }, [initialFilters]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle tag selection
  const handleTagToggle = (tag) => {
    let newSelectedTags;
    if (selectedTags.includes(tag)) {
      newSelectedTags = selectedTags.filter(t => t !== tag);
    } else {
      newSelectedTags = [...selectedTags, tag];
    }
    
    setSelectedTags(newSelectedTags);
    setFilters(prev => ({
      ...prev,
      tags: newSelectedTags
    }));
  };

  // Apply filters
  const applyFilters = () => {
    onFilterChange(filters);
  };

  // Reset filters
  const resetFilters = () => {
    const resetValues = {
      search: '',
      category: '',
      tags: [],
      sortBy: 'newest',
      priceType: 'all'
    };
    
    setFilters(resetValues);
    setSelectedTags([]);
    onFilterChange(resetValues);
  };

  // Toggle expanded view
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <Card className="template-filters mb-4">
      <Card.Body>
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Search Templates</Form.Label>
              <Form.Control
                type="text"
                placeholder="Search by name or description"
                name="search"
                value={filters.search}
                onChange={handleInputChange}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Category</Form.Label>
              <Form.Select
                name="category"
                value={filters.category}
                onChange={handleInputChange}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Sort By</Form.Label>
              <Form.Select
                name="sortBy"
                value={filters.sortBy}
                onChange={handleInputChange}
              >
                <option value="newest">Newest First</option>
                <option value="popular">Most Popular</option>
                <option value="name_asc">Name (A-Z)</option>
                <option value="name_desc">Name (Z-A)</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
        
        {expanded && (
          <>
            <Row className="mb-3">
              <Col>
                <Form.Group>
                  <Form.Label>Price Type</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="radio"
                      id="price-all"
                      label="All"
                      name="priceType"
                      value="all"
                      checked={filters.priceType === 'all'}
                      onChange={handleInputChange}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      id="price-free"
                      label="Free"
                      name="priceType"
                      value="free"
                      checked={filters.priceType === 'free'}
                      onChange={handleInputChange}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      id="price-premium"
                      label="Premium"
                      name="priceType"
                      value="premium"
                      checked={filters.priceType === 'premium'}
                      onChange={handleInputChange}
                    />
                  </div>
                </Form.Group>
              </Col>
            </Row>
            
            <Row className="mb-3">
              <Col>
                <Form.Label>Tags</Form.Label>
                <div className="tags-container">
                  {availableTags.map(tag => (
                    <Badge
                      key={tag}
                      bg={selectedTags.includes(tag) ? 'primary' : 'light'}
                      text={selectedTags.includes(tag) ? 'white' : 'dark'}
                      className="tag-badge me-2 mb-2"
                      onClick={() => handleTagToggle(tag)}
                      style={{ cursor: 'pointer' }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </Col>
            </Row>
          </>
        )}
        
        <Row className="mt-3">
          <Col className="d-flex justify-content-between align-items-center">
            <Button 
              variant="link" 
              className="p-0 text-decoration-none" 
              onClick={toggleExpanded}
            >
              {expanded ? 'Less Filters' : 'More Filters'}
            </Button>
            
            <div>
              <Button 
                variant="outline-secondary" 
                className="me-2" 
                onClick={resetFilters}
              >
                Reset
              </Button>
              <Button 
                variant="primary" 
                onClick={applyFilters}
              >
                Apply Filters
              </Button>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default TemplateFilters;
