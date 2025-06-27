import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Form, Dropdown, Pagination } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaPlus, FaEllipsisV, FaTrash, FaEdit, FaCopy, FaEye, FaFunnelDollar } from 'react-icons/fa';
import axios from 'axios';
import './FunnelsListPage.css';

// Import custom components
import FunnelCard from '../../components/funnels/FunnelCard';
import FunnelFilters from '../../components/funnels/FunnelFilters';
import CreateFunnelModal from '../../components/funnels/CreateFunnelModal';
import EmptyFunnelState from '../../components/funnels/EmptyFunnelState';
import ViewToggle from '../../components/funnels/ViewToggle';

const FunnelsListPage = () => {
  // State management
  const [funnels, setFunnels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedFunnels, setSelectedFunnels] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  
  // UI state
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    sort: 'updatedAt_desc'
  });
  
  // Parse sort field and direction from filters.sort
  const getSortParams = () => {
    const [field, direction] = filters.sort.split('_');
    return { field, direction };
  };
  
  // Fetch funnels data
  useEffect(() => {
    const fetchFunnels = async () => {
      try {
        setLoading(true);
        const { field: sortField, direction: sortDirection } = getSortParams();
        
        // In a real application, you would include pagination, sorting, and filtering parameters
        const response = await axios.get('/api/funnels', {
          params: {
            page: currentPage,
            limit: itemsPerPage,
            sort: sortField,
            direction: sortDirection,
            search: filters.search,
            type: filters.type,
            status: filters.status
          }
        });
        
        // For now, we'll use mock data
        const mockData = generateMockFunnels();
        
        // Apply filters to mock data
        let filteredFunnels = [...mockData.funnels];
        
        // Apply search filter
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          filteredFunnels = filteredFunnels.filter(funnel => 
            funnel.name.toLowerCase().includes(searchLower) || 
            funnel.description.toLowerCase().includes(searchLower)
          );
        }
        
        // Apply type filter
        if (filters.type) {
          filteredFunnels = filteredFunnels.filter(funnel => 
            funnel.type.toLowerCase() === filters.type.toLowerCase()
          );
        }
        
        // Apply status filter
        if (filters.status) {
          filteredFunnels = filteredFunnels.filter(funnel => 
            funnel.status === filters.status
          );
        }
        
        // Apply sorting
        filteredFunnels.sort((a, b) => {
          let comparison = 0;
          
          switch (sortField) {
            case 'name':
              comparison = a.name.localeCompare(b.name);
              break;
            case 'type':
              comparison = a.type.localeCompare(b.type);
              break;
            case 'status':
              comparison = a.status.localeCompare(b.status);
              break;
            case 'visits':
              comparison = a.visits - b.visits;
              break;
            case 'conversionRate':
              comparison = parseFloat(a.conversionRate) - parseFloat(b.conversionRate);
              break;
            case 'revenue':
              comparison = a.revenue.replace('$', '').replace(',', '') - b.revenue.replace('$', '').replace(',', '');
              break;
            case 'createdAt':
              comparison = new Date(a.createdAt) - new Date(b.createdAt);
              break;
            case 'updatedAt':
            default:
              comparison = new Date(a.updatedAt) - new Date(b.updatedAt);
              break;
          }
          
          return sortDirection === 'asc' ? comparison : -comparison;
        });
        
        // Apply pagination
        const startIndex = (currentPage - 1) * itemsPerPage;
        const paginatedFunnels = filteredFunnels.slice(startIndex, startIndex + itemsPerPage);
        
        setFunnels(paginatedFunnels);
        setTotalItems(filteredFunnels.length);
        setLoading(false);
      } catch (err) {
        setError('Failed to load funnels. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchFunnels();
  }, [currentPage, itemsPerPage, filters]);
  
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
  
  // Handle filter changes
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page on new filter
  };
  
  // Reset all filters
  const handleResetFilters = () => {
    setFilters({
      search: '',
      type: '',
      status: '',
      sort: 'updatedAt_desc'
    });
    setCurrentPage(1);
  };
  
  // Handle view mode toggle
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };
  
  // Handle create funnel modal
  const handleShowCreateModal = () => {
    setShowCreateModal(true);
  };
  
  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
  };
  
  // Handle create funnel submission
  const handleCreateFunnel = async (values) => {
    try {
      // In a real application, you would make an API call here
      // const response = await axios.post('/api/funnels', values);
      
      // For now, we'll just add a new funnel to the list
      const newFunnel = {
        id: Date.now(),
        name: values.name,
        description: values.description || '',
        status: 'draft',
        type: values.type,
        pages: 1,
        visits: 0,
        conversions: 0,
        conversionRate: '0.00',
        revenue: '$0',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setFunnels([newFunnel, ...funnels]);
      setTotalItems(totalItems + 1);
      setShowCreateModal(false);
    } catch (err) {
      setError('Failed to create funnel. Please try again later.');
    }
  };
  
  // Handle checkbox selection
  const handleSelectFunnel = (id) => {
    if (selectedFunnels.includes(id)) {
      setSelectedFunnels(selectedFunnels.filter(funnelId => funnelId !== id));
    } else {
      setSelectedFunnels([...selectedFunnels, id]);
    }
    // Update select all checkbox state
    setSelectAll(selectedFunnels.length + (selectedFunnels.includes(id) ? -1 : 1) === funnels.length);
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
        setTotalItems(totalItems - selectedFunnels.length);
        setSelectedFunnels([]);
        setSelectAll(false);
      } catch (err) {
        setError('Failed to delete funnels. Please try again later.');
      }
    }
  };
  
  // Handle single funnel delete
  const handleDeleteFunnel = async (id) => {
    if (window.confirm('Are you sure you want to delete this funnel?')) {
      try {
        // In a real application, you would make an API call here
        // await axios.delete(`/api/funnels/${id}`);
        
        // For now, we'll just filter the funnels
        setFunnels(funnels.filter(funnel => funnel.id !== id));
        setTotalItems(totalItems - 1);
        
        // Remove from selected if it was selected
        if (selectedFunnels.includes(id)) {
          setSelectedFunnels(selectedFunnels.filter(funnelId => funnelId !== id));
        }
      } catch (err) {
        setError('Failed to delete funnel. Please try again later.');
      }
    }
  };
  
  // Handle funnel duplication
  const handleDuplicateFunnel = async (id) => {
    try {
      // In a real application, you would make an API call here
      // const response = await axios.post(`/api/funnels/${id}/duplicate`);
      
      // For now, we'll just duplicate the funnel in the frontend
      const originalFunnel = funnels.find(funnel => funnel.id === id);
      if (originalFunnel) {
        const duplicatedFunnel = {
          ...originalFunnel,
          id: Date.now(),
          name: `${originalFunnel.name} (Copy)`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        setFunnels([duplicatedFunnel, ...funnels]);
        setTotalItems(totalItems + 1);
      }
    } catch (err) {
      setError('Failed to duplicate funnel. Please try again later.');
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
  
  // Add first page and prev if not on first page
  if (currentPage > 1) {
    paginationItems.push(
      <Pagination.First key="first" onClick={() => handlePageChange(1)} />,
      <Pagination.Prev key="prev" onClick={() => handlePageChange(currentPage - 1)} />
    );
  }
  
  // Add page numbers with ellipsis for large page counts
  if (totalPages <= 7) {
    // Show all pages if 7 or fewer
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
  } else {
    // Show with ellipsis for many pages
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    
    // Adjust if near the end
    if (endPage === totalPages) {
      startPage = Math.max(1, endPage - 4);
    }
    
    // First page if not included in range
    if (startPage > 1) {
      paginationItems.push(
        <Pagination.Item key={1} onClick={() => handlePageChange(1)}>
          1
        </Pagination.Item>
      );
      if (startPage > 2) {
        paginationItems.push(<Pagination.Ellipsis key="ellipsis1" />);
      }
    }
    
    // Pages in range
    for (let number = startPage; number <= endPage; number++) {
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
    
    // Last page if not included in range
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        paginationItems.push(<Pagination.Ellipsis key="ellipsis2" />);
      }
      paginationItems.push(
        <Pagination.Item key={totalPages} onClick={() => handlePageChange(totalPages)}>
          {totalPages}
        </Pagination.Item>
      );
    }
  }
  
  // Add next and last page if not on last page
  if (currentPage < totalPages) {
    paginationItems.push(
      <Pagination.Next key="next" onClick={() => handlePageChange(currentPage + 1)} />,
      <Pagination.Last key="last" onClick={() => handlePageChange(totalPages)} />
    );
  }
  
  return (
    <Container fluid className="funnels-list-page py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">Funnels</h1>
          <p className="text-muted">Manage your sales and marketing funnels</p>
        </Col>
        <Col xs="auto" className="d-flex align-items-center">
          <Button 
            variant="primary" 
            className="create-funnel-btn d-flex align-items-center"
            onClick={handleShowCreateModal}
          >
            <FaPlus className="me-2" /> Create Funnel
          </Button>
        </Col>
      </Row>
      
      {/* Filters and View Toggle */}
      <Row className="mb-4">
        <Col lg={9} md={8} sm={12}>
          <FunnelFilters 
            filters={filters} 
            onFilterChange={handleFilterChange} 
            onResetFilters={handleResetFilters} 
          />
        </Col>
        <Col lg={3} md={4} sm={12} className="d-flex justify-content-end align-items-center mt-3 mt-md-0">
          <ViewToggle 
            currentView={viewMode} 
            onViewChange={handleViewModeChange} 
          />
        </Col>
      </Row>
      
      {/* Bulk Actions */}
      {selectedFunnels.length > 0 && (
        <div className="mb-4 p-3 bg-light rounded d-flex align-items-center">
          <span className="me-2">
            <strong>{selectedFunnels.length}</strong> {selectedFunnels.length === 1 ? 'funnel' : 'funnels'} selected
          </span>
          <Button 
            variant="danger" 
            size="sm" 
            onClick={handleBulkDelete}
            className="ms-auto d-flex align-items-center"
          >
            <FaTrash className="me-1" /> Delete Selected
          </Button>
        </div>
      )}
      
      {/* Loading, Error, or Empty States */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading funnels...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : funnels.length === 0 ? (
        <EmptyFunnelState onCreateClick={handleShowCreateModal} />
      ) : (
        <>
          {/* Grid View */}
          {viewMode === 'grid' && (
            <Row className="g-4">
              {funnels.map(funnel => (
                <Col key={funnel.id} xl={3} lg={4} md={6} sm={12}>
                  <div className="d-flex align-items-start mb-2">
                    <Form.Check 
                      type="checkbox" 
                      className="me-2 mt-1"
                      checked={selectedFunnels.includes(funnel.id)}
                      onChange={() => handleSelectFunnel(funnel.id)}
                      aria-label={`Select funnel ${funnel.name}`}
                    />
                    <FunnelCard 
                      funnel={funnel} 
                      onDelete={handleDeleteFunnel}
                      onDuplicate={handleDuplicateFunnel}
                    />
                  </div>
                </Col>
              ))}
            </Row>
          )}
          
          {/* List View */}
          {viewMode === 'list' && (
            <Card className="mb-4">
              <Card.Body>
                <div className="table-responsive">
                  <Table className="funnels-table align-middle">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>
                          <Form.Check 
                            type="checkbox" 
                            checked={selectAll}
                            onChange={handleSelectAll}
                            aria-label="Select all funnels"
                          />
                        </th>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th style={{ width: '100px' }}>Visits</th>
                        <th style={{ width: '140px' }}>Conv. Rate</th>
                        <th style={{ width: '100px' }}>Revenue</th>
                        <th style={{ width: '150px' }}>Last Updated</th>
                        <th style={{ width: '100px' }}>Actions</th>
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
                              aria-label={`Select funnel ${funnel.name}`}
                            />
                          </td>
                          <td>
                            <Link to={`/funnels/${funnel.id}`} className="text-decoration-none fw-bold">
                              {funnel.name}
                            </Link>
                          </td>
                          <td>{funnel.type}</td>
                          <td>
                            <Badge bg={funnel.status === 'active' ? 'success' : 
                                     funnel.status === 'draft' ? 'warning' : 'secondary'}
                            >
                              {funnel.status}
                            </Badge>
                          </td>
                          <td>{funnel.visits.toLocaleString()}</td>
                          <td>{funnel.conversionRate}%</td>
                          <td>{funnel.revenue}</td>
                          <td>
                            {new Date(funnel.updatedAt).toLocaleDateString('en-US', { 
                              year: 'numeric', month: 'short', day: 'numeric' 
                            })}
                          </td>
                          <td>
                            <Dropdown align="end">
                              <Dropdown.Toggle variant="light" size="sm" className="btn-icon">
                                <FaEllipsisV />
                              </Dropdown.Toggle>
                              <Dropdown.Menu>
                                <Dropdown.Item as={Link} to={`/funnels/${funnel.id}`}>
                                  <FaEdit className="me-2" /> Edit
                                </Dropdown.Item>
                                <Dropdown.Item as={Link} to={`/funnels/${funnel.id}/preview`}>
                                  <FaEye className="me-2" /> Preview
                                </Dropdown.Item>
                                <Dropdown.Item onClick={() => handleDuplicateFunnel(funnel.id)}>
                                  <FaCopy className="me-2" /> Duplicate
                                </Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item 
                                  className="text-danger" 
                                  onClick={() => handleDeleteFunnel(funnel.id)}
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
              </Card.Body>
            </Card>
          )}
          
          {/* Pagination */}
          <Row className="mt-4 align-items-center">
            <Col xs={12} md={6} className="mb-3 mb-md-0">
              <div className="d-flex align-items-center">
                <span className="me-2">Show</span>
                <Form.Select 
                  style={{ width: '80px' }} 
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                  aria-label="Items per page"
                >
                  <option value="12">12</option>
                  <option value="24">24</option>
                  <option value="48">48</option>
                  <option value="96">96</option>
                </Form.Select>
                <span className="ms-2">items per page</span>
              </div>
            </Col>
            <Col xs={12} md={6}>
              <div className="d-flex justify-content-md-end">
                <Pagination className="mb-0">
                  {paginationItems}
                </Pagination>
              </div>
            </Col>
          </Row>
        </>
      )}
      
      {/* Create Funnel Modal */}
      <CreateFunnelModal 
        show={showCreateModal} 
        onHide={handleCloseCreateModal} 
        onSubmit={handleCreateFunnel} 
      />
    </Container>
  );
};

export default FunnelsListPage;
