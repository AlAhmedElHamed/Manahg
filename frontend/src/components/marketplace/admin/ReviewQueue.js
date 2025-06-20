import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Modal, Form, Alert, Spinner, Table, Dropdown, ButtonGroup } from 'react-bootstrap';
import { FaEye, FaCheck, FaTimes, FaClock, FaFilter, FaSort, FaExclamationTriangle, FaFlag, FaUser, FaCalendarAlt, FaTag, FaDollarSign } from 'react-icons/fa';
import './ReviewQueue.css';

/**
 * ReviewQueue Component
 * 
 * Provides admin interface for reviewing and approving marketplace listings
 * Features:
 * - Pending listings queue
 * - Detailed review modal
 * - Bulk actions
 * - Filtering and sorting
 * - Approval/rejection workflow
 */
const ReviewQueue = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('submittedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedItems, setSelectedItems] = useState([]);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  // Mock data for demonstration
  useEffect(() => {
    const mockListings = [
      {
        id: 1,
        title: 'Advanced React Course',
        vendor: { name: 'TechEdu Pro', id: 'vendor1', rating: 4.8 },
        category: 'Programming',
        price: 199.99,
        status: 'pending',
        submittedAt: '2024-01-15T10:30:00Z',
        description: 'Comprehensive React course covering hooks, context, and advanced patterns.',
        tags: ['React', 'JavaScript', 'Frontend'],
        flaggedReasons: [],
        reviewPriority: 'normal'
      },
      {
        id: 2,
        title: 'Digital Marketing Masterclass',
        vendor: { name: 'Marketing Guru', id: 'vendor2', rating: 4.5 },
        category: 'Marketing',
        price: 149.99,
        status: 'flagged',
        submittedAt: '2024-01-14T15:45:00Z',
        description: 'Complete guide to digital marketing strategies and tools.',
        tags: ['Marketing', 'SEO', 'Social Media'],
        flaggedReasons: ['Suspicious pricing', 'Content quality concerns'],
        reviewPriority: 'high'
      },
      {
        id: 3,
        title: 'Python for Data Science',
        vendor: { name: 'DataLearn Academy', id: 'vendor3', rating: 4.9 },
        category: 'Data Science',
        price: 299.99,
        status: 'pending',
        submittedAt: '2024-01-13T09:15:00Z',
        description: 'Learn Python programming for data analysis and machine learning.',
        tags: ['Python', 'Data Science', 'Machine Learning'],
        flaggedReasons: [],
        reviewPriority: 'normal'
      },
      {
        id: 4,
        title: 'Graphic Design Fundamentals',
        vendor: { name: 'Creative Studio', id: 'vendor4', rating: 4.3 },
        category: 'Design',
        price: 89.99,
        status: 'under_review',
        submittedAt: '2024-01-12T14:20:00Z',
        description: 'Master the basics of graphic design with practical projects.',
        tags: ['Design', 'Adobe', 'Creative'],
        flaggedReasons: [],
        reviewPriority: 'low'
      }
    ];

    setTimeout(() => {
      setListings(mockListings);
      setLoading(false);
    }, 1000);
  }, []);

  const handleReviewListing = (listing, action) => {
    setSelectedListing(listing);
    setReviewAction(action);
    setShowReviewModal(true);
  };

  const handleSubmitReview = () => {
    // Simulate API call
    setLoading(true);
    
    setTimeout(() => {
      const updatedListings = listings.map(listing => {
        if (listing.id === selectedListing.id) {
          return {
            ...listing,
            status: reviewAction === 'approve' ? 'approved' : 'rejected',
            reviewNotes,
            reviewedAt: new Date().toISOString()
          };
        }
        return listing;
      });
      
      setListings(updatedListings);
      setShowReviewModal(false);
      setReviewNotes('');
      setLoading(false);
      
      setAlert({
        show: true,
        type: 'success',
        message: `Listing ${reviewAction === 'approve' ? 'approved' : 'rejected'} successfully!`
      });
      
      setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
    }, 1000);
  };

  const handleBulkAction = (action) => {
    if (selectedItems.length === 0) {
      setAlert({
        show: true,
        type: 'warning',
        message: 'Please select items to perform bulk action.'
      });
      setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      const updatedListings = listings.map(listing => {
        if (selectedItems.includes(listing.id)) {
          return {
            ...listing,
            status: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : listing.status
          };
        }
        return listing;
      });
      
      setListings(updatedListings);
      setSelectedItems([]);
      setLoading(false);
      
      setAlert({
        show: true,
        type: 'success',
        message: `Bulk ${action} completed for ${selectedItems.length} items!`
      });
      
      setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
    }, 1000);
  };

  const filteredAndSortedListings = listings
    .filter(listing => {
      if (filterStatus === 'all') return true;
      return listing.status === filterStatus;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'warning', icon: FaClock, text: 'Pending' },
      flagged: { variant: 'danger', icon: FaFlag, text: 'Flagged' },
      under_review: { variant: 'info', icon: FaEye, text: 'Under Review' },
      approved: { variant: 'success', icon: FaCheck, text: 'Approved' },
      rejected: { variant: 'secondary', icon: FaTimes, text: 'Rejected' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge bg={config.variant} className="d-flex align-items-center gap-1">
        <IconComponent size={12} />
        {config.text}
      </Badge>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      high: { variant: 'danger', text: 'High Priority' },
      normal: { variant: 'primary', text: 'Normal' },
      low: { variant: 'secondary', text: 'Low Priority' }
    };
    
    const config = priorityConfig[priority] || priorityConfig.normal;
    
    return (
      <Badge bg={config.variant} size="sm">
        {config.text}
      </Badge>
    );
  };

  if (loading && listings.length === 0) {
    return (
      <Container className="review-queue-container">
        <div className="loading-spinner">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading review queue...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="review-queue-container">
      <Row>
        <Col>
          <div className="review-queue-header">
            <h2 className="review-queue-title">
              <FaEye className="me-2" />
              Review Queue
            </h2>
            <p className="review-queue-subtitle">
              Review and approve marketplace listings
            </p>
          </div>

          {alert.show && (
            <Alert variant={alert.type} dismissible onClose={() => setAlert({ show: false, type: '', message: '' })}>
              {alert.message}
            </Alert>
          )}

          <Card className="review-queue-card">
            <Card.Header>
              <Row className="align-items-center">
                <Col md={6}>
                  <div className="d-flex align-items-center gap-3">
                    <Dropdown>
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaFilter className="me-1" />
                        Filter: {filterStatus === 'all' ? 'All' : filterStatus.replace('_', ' ')}
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setFilterStatus('all')}>All</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('pending')}>Pending</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('flagged')}>Flagged</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('under_review')}>Under Review</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('approved')}>Approved</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('rejected')}>Rejected</Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>

                    <Dropdown>
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaSort className="me-1" />
                        Sort: {sortBy} ({sortOrder})
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setSortBy('submittedAt')}>Submitted Date</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('title')}>Title</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('price')}>Price</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('reviewPriority')}>Priority</Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
                          {sortOrder === 'asc' ? 'Descending' : 'Ascending'}
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="d-flex justify-content-end gap-2">
                    <ButtonGroup size="sm">
                      <Button 
                        variant="success" 
                        onClick={() => handleBulkAction('approve')}
                        disabled={selectedItems.length === 0}
                      >
                        <FaCheck className="me-1" />
                        Bulk Approve
                      </Button>
                      <Button 
                        variant="danger" 
                        onClick={() => handleBulkAction('reject')}
                        disabled={selectedItems.length === 0}
                      >
                        <FaTimes className="me-1" />
                        Bulk Reject
                      </Button>
                    </ButtonGroup>
                  </div>
                </Col>
              </Row>
            </Card.Header>

            <Card.Body className="p-0">
              <Table responsive hover className="review-queue-table">
                <thead>
                  <tr>
                    <th>
                      <Form.Check 
                        type="checkbox"
                        checked={selectedItems.length === filteredAndSortedListings.length && filteredAndSortedListings.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedItems(filteredAndSortedListings.map(l => l.id));
                          } else {
                            setSelectedItems([]);
                          }
                        }}
                      />
                    </th>
                    <th>Listing</th>
                    <th>Vendor</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedListings.map(listing => (
                    <tr key={listing.id} className={selectedItems.includes(listing.id) ? 'selected' : ''}>
                      <td>
                        <Form.Check 
                          type="checkbox"
                          checked={selectedItems.includes(listing.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedItems([...selectedItems, listing.id]);
                            } else {
                              setSelectedItems(selectedItems.filter(id => id !== listing.id));
                            }
                          }}
                        />
                      </td>
                      <td>
                        <div className="listing-info">
                          <h6 className="listing-title">{listing.title}</h6>
                          <p className="listing-description">{listing.description}</p>
                          <div className="listing-tags">
                            {listing.tags.map(tag => (
                              <Badge key={tag} bg="light" text="dark" className="me-1">
                                <FaTag size={10} className="me-1" />
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          {listing.flaggedReasons.length > 0 && (
                            <div className="flagged-reasons mt-2">
                              <FaExclamationTriangle className="text-warning me-1" />
                              <small className="text-muted">
                                Flagged: {listing.flaggedReasons.join(', ')}
                              </small>
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="vendor-info">
                          <FaUser className="me-1" />
                          <span className="vendor-name">{listing.vendor.name}</span>
                          <div className="vendor-rating">
                            <small className="text-muted">★ {listing.vendor.rating}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge bg="secondary">{listing.category}</Badge>
                      </td>
                      <td>
                        <div className="price-info">
                          <FaDollarSign size={12} />
                          <span className="price">{listing.price}</span>
                        </div>
                      </td>
                      <td>{getStatusBadge(listing.status)}</td>
                      <td>{getPriorityBadge(listing.reviewPriority)}</td>
                      <td>
                        <div className="submitted-info">
                          <FaCalendarAlt size={12} className="me-1" />
                          <small>{new Date(listing.submittedAt).toLocaleDateString()}</small>
                        </div>
                      </td>
                      <td>
                        <ButtonGroup size="sm">
                          <Button 
                            variant="outline-primary" 
                            onClick={() => handleReviewListing(listing, 'view')}
                          >
                            <FaEye />
                          </Button>
                          {listing.status === 'pending' || listing.status === 'flagged' ? (
                            <>
                              <Button 
                                variant="outline-success" 
                                onClick={() => handleReviewListing(listing, 'approve')}
                              >
                                <FaCheck />
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                onClick={() => handleReviewListing(listing, 'reject')}
                              >
                                <FaTimes />
                              </Button>
                            </>
                          ) : null}
                        </ButtonGroup>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {filteredAndSortedListings.length === 0 && (
                <div className="empty-state">
                  <FaEye size={48} className="text-muted mb-3" />
                  <h5>No listings to review</h5>
                  <p className="text-muted">All listings have been processed or no listings match your filters.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Review Modal */}
      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {reviewAction === 'view' ? 'Review Listing' : 
             reviewAction === 'approve' ? 'Approve Listing' : 'Reject Listing'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedListing && (
            <div className="review-modal-content">
              <Row>
                <Col md={8}>
                  <h5>{selectedListing.title}</h5>
                  <p className="text-muted">{selectedListing.description}</p>
                  
                  <div className="listing-details">
                    <Row>
                      <Col sm={6}>
                        <strong>Category:</strong> {selectedListing.category}
                      </Col>
                      <Col sm={6}>
                        <strong>Price:</strong> ${selectedListing.price}
                      </Col>
                      <Col sm={6}>
                        <strong>Vendor:</strong> {selectedListing.vendor.name}
                      </Col>
                      <Col sm={6}>
                        <strong>Vendor Rating:</strong> ★ {selectedListing.vendor.rating}
                      </Col>
                    </Row>
                  </div>

                  <div className="listing-tags mt-3">
                    <strong>Tags:</strong>
                    <div className="mt-1">
                      {selectedListing.tags.map(tag => (
                        <Badge key={tag} bg="light" text="dark" className="me-1">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {selectedListing.flaggedReasons.length > 0 && (
                    <div className="flagged-section mt-3">
                      <strong className="text-warning">Flagged Reasons:</strong>
                      <ul className="mt-1">
                        {selectedListing.flaggedReasons.map((reason, index) => (
                          <li key={index} className="text-warning">{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Col>
                <Col md={4}>
                  <div className="review-status">
                    <strong>Current Status:</strong>
                    <div className="mt-1">
                      {getStatusBadge(selectedListing.status)}
                    </div>
                  </div>
                  
                  <div className="review-priority mt-3">
                    <strong>Priority:</strong>
                    <div className="mt-1">
                      {getPriorityBadge(selectedListing.reviewPriority)}
                    </div>
                  </div>

                  <div className="submission-date mt-3">
                    <strong>Submitted:</strong>
                    <div className="mt-1">
                      {new Date(selectedListing.submittedAt).toLocaleString()}
                    </div>
                  </div>
                </Col>
              </Row>

              {reviewAction !== 'view' && (
                <div className="review-notes mt-4">
                  <Form.Group>
                    <Form.Label>
                      <strong>Review Notes {reviewAction === 'reject' ? '(Required)' : '(Optional)'}:</strong>
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder={`Add notes for ${reviewAction === 'approve' ? 'approval' : 'rejection'}...`}
                    />
                  </Form.Group>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
            Cancel
          </Button>
          {reviewAction !== 'view' && (
            <Button 
              variant={reviewAction === 'approve' ? 'success' : 'danger'} 
              onClick={handleSubmitReview}
              disabled={reviewAction === 'reject' && !reviewNotes.trim()}
            >
              {reviewAction === 'approve' ? (
                <><FaCheck className="me-1" /> Approve Listing</>
              ) : (
                <><FaTimes className="me-1" /> Reject Listing</>
              )}
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ReviewQueue;