import React from 'react';
import { Form, Row, Col, Button, InputGroup } from 'react-bootstrap';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';
import PropTypes from 'prop-types';

const FunnelFilters = ({ filters, onFilterChange, onResetFilters }) => {
  // Funnel type options
  const funnelTypes = [
    { value: '', label: 'All Types' },
    { value: 'lead', label: 'Lead Generation' },
    { value: 'sales', label: 'Sales Funnel' },
    { value: 'webinar', label: 'Webinar Funnel' },
    { value: 'product_launch', label: 'Product Launch' },
    { value: 'membership', label: 'Membership Funnel' },
    { value: 'survey', label: 'Survey Funnel' },
    { value: 'application', label: 'Application Funnel' },
    { value: 'other', label: 'Other' }
  ];

  // Status options
  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'draft', label: 'Draft' },
    { value: 'archived', label: 'Archived' }
  ];

  // Sort options
  const sortOptions = [
    { value: 'createdAt_desc', label: 'Newest First' },
    { value: 'createdAt_asc', label: 'Oldest First' },
    { value: 'name_asc', label: 'Name (A-Z)' },
    { value: 'name_desc', label: 'Name (Z-A)' },
    { value: 'visits_desc', label: 'Most Visits' },
    { value: 'conversionRate_desc', label: 'Highest Conversion' },
    { value: 'revenue_desc', label: 'Highest Revenue' }
  ];

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value });
  };

  // Check if any filters are active
  const hasActiveFilters = () => {
    return filters.search || filters.type || filters.status;
  };

  return (
    <div className="filter-bar">
      <Row className="g-3">
        <Col lg={4} md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search funnels..."
              name="search"
              value={filters.search}
              onChange={handleChange}
            />
            {filters.search && (
              <Button 
                variant="outline-secondary" 
                onClick={() => onFilterChange({ ...filters, search: '' })}
              >
                <FaTimes />
              </Button>
            )}
          </InputGroup>
        </Col>
        
        <Col lg={2} md={6} sm={6}>
          <Form.Select
            name="type"
            value={filters.type}
            onChange={handleChange}
            aria-label="Filter by funnel type"
          >
            {funnelTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </Form.Select>
        </Col>
        
        <Col lg={2} md={6} sm={6}>
          <Form.Select
            name="status"
            value={filters.status}
            onChange={handleChange}
            aria-label="Filter by status"
          >
            {statusOptions.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </Form.Select>
        </Col>
        
        <Col lg={2} md={6} sm={6}>
          <Form.Select
            name="sort"
            value={filters.sort}
            onChange={handleChange}
            aria-label="Sort funnels"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </Col>
        
        <Col lg={2} md={12} className="d-flex justify-content-end align-items-center">
          {hasActiveFilters() && (
            <Button 
              variant="outline-secondary" 
              size="sm" 
              onClick={onResetFilters}
              className="d-flex align-items-center"
            >
              <FaTimes className="me-1" /> Clear Filters
            </Button>
          )}
          {!hasActiveFilters() && (
            <div className="text-muted d-flex align-items-center">
              <FaFilter className="me-2" /> Filter Funnels
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
};

FunnelFilters.propTypes = {
  filters: PropTypes.shape({
    search: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    sort: PropTypes.string.isRequired
  }).isRequired,
  onFilterChange: PropTypes.func.isRequired,
  onResetFilters: PropTypes.func.isRequired
};

export default FunnelFilters;
