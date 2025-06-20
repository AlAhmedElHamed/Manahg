import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Form, InputGroup, Dropdown, Pagination } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaSearch, FaPlus, FaEllipsisV, FaFilter, FaSortAmountDown, FaSortAmountUp, FaTrash, FaEdit, FaCopy, FaEye } from 'react-icons/fa';
import axios from 'axios';
import './FunnelsListPage.css';

const FunnelsListPage = () => {
  const [funnels, setFunnels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('updatedAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedFunnels, setSelectedFunnels] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Fetch funnels data
  useEffect(() => {
    const fetchFunnels = async () => {
      try {
        setLoading(true);
        // In a real application, you would include pagination, sorting, and filtering parameters
        const response = await axios.get('/api/funnels', {
          params: {
            page: currentPage,
            limit: itemsPerPage,
            sort: sortField,
            direction: sortDirection,
            search: searchTerm,
            status: filterStatus !== 'all' ? filterStatus : undefined
          }
        });
        
        // For now, we'll use mock data
        const mockData = generateMockFunnels();
        
        setFunnels(mockData.funnels);
        setTotalItems(mockData.total);
        setLoading(false);
      } catch (err) {
        setError('Failed to load funnels. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchFunnels();
  }, [currentPage, itemsPerPage, sortField, sortDirection, searchTerm, filterStatus]);
  
  // Generate mock data for development
  const generateMockFunnels = () => {
    const mockFunnels = [];
    const statuses = ['active', 'draft', 'archived'];
    const types = ['sales', 'lead', 'webinar', 'product launch', 'membership'];
    
    for (let i = 1; i <= 25; i++) {
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      const randomType = types[Math.floor(Math.random() * types.length)];
      const randomVisits = Math.floor(Math.random() * 10000);
      const randomConversions = Math.floor(Math.random() * randomVisits);
      const conversionRate = (randomConversions / randomVisits) * 100;
      
      mockFunnels.push({
        id: i,
        name: `Funnel ${i}`,
        description: `This is a ${randomType} funnel for demonstration purposes.`,
        status: randomStatus,
        type: randomType,
        pages: Math.floor(Math.random() * 10) + 1,
        visits: randomVisits,
        conversions: randomConversions,
        conversionRate: conversionRate.toFixed(2),
        revenue: `$${(randomConversions * Math.floor(Math.random() * 100) + 10).toLocaleString()}`,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
        updatedAt: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toISOString()
      });
    }
    
    return {
      funnels: mockFunnels,
      total: 25
    };
  };
  
  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page on new search
  };
  
  // Handle sort change
  const handleSortChange = (field) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };
  
  // Handle filter status change
  const handleFilterStatusChange = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };
  
  // Handle checkbox selection
  const handleSelectFunnel = (id) => {
    if (selectedFunnels.includes(id)) {
      setSelectedFunnels(selectedFunnels.filter(funnelId => funnelId !== id));
    } else {
      setSelectedFunnels([...selectedFunnels, id]);
    }
  };
  
  // Handle select all checkbox
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedFunnels([]);
    } else {
      setSelectedFunnels(funnels.map(funnel => funnel.id));
    }
    setSelectAll(!selectAll);
  };
  
  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${selectedFunnels.length} selected funnels?`)) {
      try {
        // In a real application, you would make an API call here
        // await axios.delete('/api/funnels/bulk', { data: { ids: selectedFunnels } });
        
        // For now, we'll just filter the funnels
        setFunnels(funnels.filter(funnel => !selectedFunnels.includes(funnel.id)));
        setSelectedFunnels([]);
        setSelectAll(false);
      } catch (err) {
        setError('Failed to delete funnels. Please try again later.');
      }
    }
  };
  
  // Handle pagination change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };
  
  // Handle items per page change
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(parseInt(e.target.value, 10));
    setCurrentPage(1);
  };
  
  // Calculate total pages
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  // Generate pagination items
  const paginationItems = [];
  for (let number = 1; number <= totalPages; number++) {
    paginationItems.push(
      <Pagination.Item 
        key={number} 
        active={number === currentPage}
        onClick={() => handlePageChange(number)}
      >
        {number}
      </Pagination.Item>
    );
  }
  
  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };
  
  // Get status badge variant
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'warning';
      case 'archived':
        return 'secondary';
      default:
        return 'primary';
    }
  };
  
  return (
    <Container fluid className="funnels-list-page py-4">
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">Funnels</h1>
          <p className="text-muted">Manage your sales and marketing funnels</p>
        </Col>
        <Col xs="auto" className="d-flex align-items-center">
          <Link to="/funnels/create">
            <Button variant="primary" className="d-flex align-items-center">
              <FaPlus className="me-2" /> Create Funnel
            </Button>
          </Link>
        </Col>
      </Row>
      
      <Card className="mb-4">
        <Card.Body>
          <Row className="mb-3">
            <Col md={6} lg={4}>
              <InputGroup>
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search funnels..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </InputGroup>
            </Col>
            <Col md={6} lg={8} className="d-flex justify-content-end mt-3 mt-md-0">
              <Dropdown className="me-2">
                <Dropdown.Toggle variant="outline-secondary" id="filter-dropdown">
                  <FaFilter className="me-2" /> Filter
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item 
                    active={filterStatus === 'all'} 
                    onClick={() => handleFilterStatusChange('all')}
                  >
                    All Statuses
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={filterStatus === 'active'} 
                    onClick={() => handleFilterStatusChange('active')}
                  >
                    Active
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={filterStatus === 'draft'} 
                    onClick={() => handleFilterStatusChange('draft')}
                  >
                    Draft
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={filterStatus === 'archived'} 
                    onClick={() => handleFilterStatusChange('archived')}
                  >
                    Archived
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" id="sort-dropdown">
                  {sortDirection === 'asc' ? <FaSortAmountUp className="me-2" /> : <FaSortAmountDown className="me-2" />} Sort
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item 
                    active={sortField === 'name'} 
                    onClick={() => handleSortChange('name')}
                  >
                    Name
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'type'} 
                    onClick={() => handleSortChange('type')}
                  >
                    Type
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'status'} 
                    onClick={() => handleSortChange('status')}
                  >
                    Status
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'visits'} 
                    onClick={() => handleSortChange('visits')}
                  >
                    Visits
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'conversionRate'} 
                    onClick={() => handleSortChange('conversionRate')}
                  >
                    Conversion Rate
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'revenue'} 
                    onClick={() => handleSortChange('revenue')}
                  >
                    Revenue
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'createdAt'} 
                    onClick={() => handleSortChange('createdAt')}
                  >
                    Created Date
                  </Dropdown.Item>
                  <Dropdown.Item 
                    active={sortField === 'updatedAt'} 
                    onClick={() => handleSortChange('updatedAt')}
                  >
                    Updated Date
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              
              {selectedFunnels.length > 0 && (
                <Button 
                  variant="danger" 
                  className="ms-2"
                  onClick={handleBulkDelete}
                >
                  <FaTrash className="me-2" /> Delete Selected
                </Button>
              )}
            </Col>
          </Row>
          
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading funnels...</p>
            </div>
          ) : error ? (
            <Alert variant="danger">{error}</Alert>
          ) : funnels.length === 0 ? (
            <div className="text-center py-5">
              <p className="mb-3">No funnels found.</p>
              <Link to="/funnels/create">
                <Button variant="primary">Create Your First Funnel</Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <Table hover className="funnels-table">
                  <thead>
                    <tr>
                      <th width="40">
                        <Form.Check
                          type="checkbox"
                          checked={selectAll}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Pages</th>
                      <th>Visits</th>
                      <th>Conv. Rate</th>
                      <th>Revenue</th>
                      <th>Last Updated</th>
                      <th width="100">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funnels.map(funnel => (
                      <tr key={funnel.id}>
                        <td>
                          <Form.Check
                            type="checkbox"
                            checked={selectedFunnels.includes(funnel.id)}
                            onChange={() => handleSelectFunnel(funnel.id)}
                          />
                        </td>
                        <td>
                          <Link to={`/funnels/${funnel.id}`} className="fw-bold text-decoration-none">
                            {funnel.name}
                          </Link>
                          <div className="text-muted small">{funnel.description}</div>
                        </td>
                        <td>{funnel.type}</td>
                        <td>
                          <Badge bg={getStatusBadgeVariant(funnel.status)}>
                            {funnel.status}
                          </Badge>
                        </td>
                        <td>{funnel.pages}</td>
                        <td>{funnel.visits.toLocaleString()}</td>
                        <td>{funnel.conversionRate}%</td>
                        <td>{funnel.revenue}</td>
                        <td>{formatDate(funnel.updatedAt)}</td>
                        <td>
                          <Dropdown align="end">
                            <Dropdown.Toggle variant="light" size="sm" className="btn-icon">
                              <FaEllipsisV />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item as={Link} to={`/funnels/${funnel.id}`}>
                                <FaEye className="me-2" /> View
                              </Dropdown.Item>
                              <Dropdown.Item as={Link} to={`/funnels/${funnel.id}/edit`}>
                                <FaEdit className="me-2" /> Edit
                              </Dropdown.Item>
                              <Dropdown.Item as={Link} to={`/funnels/duplicate/${funnel.id}`}>
                                <FaCopy className="me-2" /> Duplicate
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Item 
                                className="text-danger"
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete "${funnel.name}"?`)) {
                                    // Delete logic would go here
                                  }
                                }}
                              >
                                <FaTrash className="me-2" /> Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              
              <Row className="align-items-center mt-4">
                <Col xs={12} md={6} className="mb-3 mb-md-0">
                  <div className="d-flex align-items-center">
                    <span className="me-2">Show</span>
                    <Form.Select 
                      style={{ width: '80px' }}
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                    >
                      <option value="5">5</option>
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                    </Form.Select>
                    <span className="ms-2">entries</span>
                    <span className="ms-4">
                      Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} funnels
                    </span>
                  </div>
                </Col>
                <Col xs={12} md={6}>
                  <Pagination className="justify-content-md-end">
                    <Pagination.First 
                      onClick={() => handlePageChange(1)} 
                      disabled={currentPage === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => handlePageChange(currentPage - 1)} 
                      disabled={currentPage === 1}
                    />
                    {paginationItems}
                    <Pagination.Next 
                      onClick={() => handlePageChange(currentPage + 1)} 
                      disabled={currentPage === totalPages}
                    />
                    <Pagination.Last 
                      onClick={() => handlePageChange(totalPages)} 
                      disabled={currentPage === totalPages}
                    />
                  </Pagination>
                </Col>
              </Row>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default FunnelsListPage;
