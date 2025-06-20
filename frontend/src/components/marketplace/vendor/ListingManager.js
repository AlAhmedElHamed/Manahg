import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Badge, 
  Modal, 
  Form, 
  Row, 
  Col, 
  InputGroup, 
  Dropdown,
  Alert,
  Spinner,
  Pagination,
  OverlayTrigger,
  Tooltip
} from 'react-bootstrap';
import { 
  FaPlus, 
  FaEdit, 
  FaEye, 
  FaTrash, 
  FaCopy, 
  FaSearch, 
  FaFilter, 
  FaSort, 
  FaDownload,
  FaUpload,
  FaCheck,
  FaTimes,
  FaClock,
  FaExclamationTriangle
} from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import './ListingManager.css';

const ListingManager = ({ vendorData }) => {
  const { currentUser: user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedListings, setSelectedListings] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchListings();
  }, [currentPage, searchTerm, statusFilter, sortBy, sortOrder]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        sortBy,
        sortOrder
      };

      const response = await axios.get('/api/marketplace/vendor/listings', {
        headers: { Authorization: `Bearer ${user?.token}` },
        params
      });

      setListings(response.data.listings);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching listings:', error);
      setError('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectListing = (listingId) => {
    setSelectedListings(prev => 
      prev.includes(listingId) 
        ? prev.filter(id => id !== listingId)
        : [...prev, listingId]
    );
  };

  const handleSelectAll = () => {
    if (selectedListings.length === listings.length) {
      setSelectedListings([]);
    } else {
      setSelectedListings(listings.map(listing => listing._id));
    }
  };

  const handleDeleteListing = async (listingId) => {
    try {
      await axios.delete(`/api/marketplace/vendor/listings/${listingId}`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setSuccess('Listing deleted successfully');
      fetchListings();
    } catch (error) {
      console.error('Error deleting listing:', error);
      setError('Failed to delete listing');
    }
  };

  const handleBulkAction = async () => {
    try {
      const endpoint = `/api/marketplace/vendor/listings/bulk-${bulkAction}`;
      await axios.post(endpoint, {
        listingIds: selectedListings
      }, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      
      setSuccess(`Bulk ${bulkAction} completed successfully`);
      setSelectedListings([]);
      setShowBulkModal(false);
      fetchListings();
    } catch (error) {
      console.error('Error performing bulk action:', error);
      setError(`Failed to perform bulk ${bulkAction}`);
    }
  };

  const handleDuplicateListing = async (listingId) => {
    try {
      const response = await axios.post(`/api/marketplace/vendor/listings/${listingId}/duplicate`, {}, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setSuccess('Listing duplicated successfully');
      navigate(`/marketplace/vendor/listings/${response.data.listing._id}/edit`);
    } catch (error) {
      console.error('Error duplicating listing:', error);
      setError('Failed to duplicate listing');
    }
  };

  const handleExportListings = async () => {
    try {
      const response = await axios.get('/api/marketplace/vendor/listings/export', {
        headers: { Authorization: `Bearer ${user?.token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `listings-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting listings:', error);
      setError('Failed to export listings');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { variant: 'secondary', icon: FaClock },
      pending: { variant: 'warning', icon: FaClock },
      approved: { variant: 'success', icon: FaCheck },
      rejected: { variant: 'danger', icon: FaTimes },
      suspended: { variant: 'dark', icon: FaExclamationTriangle }
    };

    const config = statusConfig[status] || statusConfig.draft;
    const IconComponent = config.icon;

    return (
      <Badge bg={config.variant} className="d-flex align-items-center gap-1">
        <IconComponent size={12} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && listings.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="listing-manager">
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Header Actions */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <h5 className="mb-0">Manage Listings</h5>
              <small className="text-muted">
                {listings.length} listing{listings.length !== 1 ? 's' : ''} found
              </small>
            </Col>
            <Col md={6} className="text-end">
              <Button 
                variant="primary" 
                className="me-2"
                onClick={() => navigate('/marketplace/vendor/listings/create')}
              >
                <FaPlus className="me-1" />
                Create Listing
              </Button>
              <Dropdown className="d-inline">
                <Dropdown.Toggle variant="outline-secondary" size="sm">
                  Actions
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={handleExportListings}>
                    <FaDownload className="me-1" />
                    Export Listings
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => navigate('/marketplace/vendor/listings/import')}>
                    <FaUpload className="me-1" />
                    Import Listings
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Filters and Search */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="suspended">Suspended</option>
              </Form.Select>
            </Col>
            <Col md={3}>
              <Form.Select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field);
                  setSortOrder(order);
                }}
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="title-asc">Title A-Z</option>
                <option value="title-desc">Title Z-A</option>
                <option value="status-asc">Status A-Z</option>
                <option value="views-desc">Most Views</option>
                <option value="rating-desc">Highest Rated</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              {selectedListings.length > 0 && (
                <Dropdown className="w-100">
                  <Dropdown.Toggle variant="warning" className="w-100">
                    Bulk Actions ({selectedListings.length})
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => { setBulkAction('activate'); setShowBulkModal(true); }}>
                      Activate Selected
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { setBulkAction('deactivate'); setShowBulkModal(true); }}>
                      Deactivate Selected
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => { setBulkAction('delete'); setShowBulkModal(true); }}>
                      Delete Selected
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Listings Table */}
      <Card>
        <Card.Body className="p-0">
          {listings.length > 0 ? (
            <>
              <Table responsive hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th width="50">
                      <Form.Check
                        type="checkbox"
                        checked={selectedListings.length === listings.length && listings.length > 0}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Views</th>
                    <th>Rating</th>
                    <th>Created</th>
                    <th width="150">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((listing) => (
                    <tr key={listing._id}>
                      <td>
                        <Form.Check
                          type="checkbox"
                          checked={selectedListings.includes(listing._id)}
                          onChange={() => handleSelectListing(listing._id)}
                        />
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          {listing.media?.icon && (
                            <img 
                              src={listing.media.icon} 
                              alt="" 
                              className="listing-icon me-2"
                              width="32" 
                              height="32"
                            />
                          )}
                          <div>
                            <div className="fw-bold">{listing.title}</div>
                            <small className="text-muted">
                              {listing.description?.substring(0, 50)}...
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge bg="light" text="dark">
                          {listing.category}
                        </Badge>
                      </td>
                      <td>{getStatusBadge(listing.status)}</td>
                      <td>{listing.metrics?.views || 0}</td>
                      <td>
                        {listing.metrics?.rating ? (
                          <span>
                            ⭐ {listing.metrics.rating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-muted">No ratings</span>
                        )}
                      </td>
                      <td>{formatDate(listing.createdAt)}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <OverlayTrigger overlay={<Tooltip>View</Tooltip>}>
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => navigate(`/marketplace/items/${listing._id}`)}
                            >
                              <FaEye />
                            </Button>
                          </OverlayTrigger>
                          <OverlayTrigger overlay={<Tooltip>Edit</Tooltip>}>
                            <Button 
                              variant="outline-secondary" 
                              size="sm"
                              onClick={() => navigate(`/marketplace/vendor/listings/${listing._id}/edit`)}
                            >
                              <FaEdit />
                            </Button>
                          </OverlayTrigger>
                          <OverlayTrigger overlay={<Tooltip>Duplicate</Tooltip>}>
                            <Button 
                              variant="outline-info" 
                              size="sm"
                              onClick={() => handleDuplicateListing(listing._id)}
                            >
                              <FaCopy />
                            </Button>
                          </OverlayTrigger>
                          <OverlayTrigger overlay={<Tooltip>Delete</Tooltip>}>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => {
                                setSelectedListings([listing._id]);
                                setShowDeleteModal(true);
                              }}
                            >
                              <FaTrash />
                            </Button>
                          </OverlayTrigger>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center p-3">
                  <Pagination>
                    <Pagination.First 
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    />
                    
                    {[...Array(Math.min(5, totalPages))].map((_, index) => {
                      const pageNum = Math.max(1, currentPage - 2) + index;
                      if (pageNum <= totalPages) {
                        return (
                          <Pagination.Item
                            key={pageNum}
                            active={pageNum === currentPage}
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </Pagination.Item>
                        );
                      }
                      return null;
                    })}
                    
                    <Pagination.Next 
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    />
                    <Pagination.Last 
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-5">
              <FaPlus size={48} className="text-muted mb-3" />
              <h5>No listings found</h5>
              <p className="text-muted mb-3">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'Create your first listing to get started'
                }
              </p>
              <Button 
                variant="primary"
                onClick={() => navigate('/marketplace/vendor/listings/create')}
              >
                <FaPlus className="me-1" />
                Create Your First Listing
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete {selectedListings.length} listing{selectedListings.length !== 1 ? 's' : ''}? 
          This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={() => {
              if (selectedListings.length === 1) {
                handleDeleteListing(selectedListings[0]);
              } else {
                setBulkAction('delete');
                handleBulkAction();
              }
              setShowDeleteModal(false);
            }}
          >
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Bulk Action Confirmation Modal */}
      <Modal show={showBulkModal} onHide={() => setShowBulkModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Bulk Action</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to {bulkAction} {selectedListings.length} selected listing{selectedListings.length !== 1 ? 's' : ''}?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBulkModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleBulkAction}>
            Confirm {bulkAction.charAt(0).toUpperCase() + bulkAction.slice(1)}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ListingManager;