import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert, Spinner, Table, Badge, InputGroup, Dropdown, ButtonGroup, Tab, Tabs, ProgressBar } from 'react-bootstrap';
import { FaUser, FaStore, FaCheck, FaTimes, FaEye, FaEdit, FaBan, FaUnlock, FaSearch, FaFilter, FaSort, FaEnvelope, FaPhone, FaStar, FaDollarSign, FaCalendarAlt, FaExclamationTriangle, FaShieldAlt, FaChartLine, FaFileAlt } from 'react-icons/fa';
import './VendorManagement.css';

/**
 * VendorManagement Component
 * 
 * Provides admin interface for managing vendor accounts
 * Features:
 * - Vendor account management
 * - Verification workflow
 * - Performance monitoring
 * - Communication tools
 * - Suspension/activation controls
 */
const VendorManagement = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('view'); // 'view', 'edit', 'verify', 'suspend'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVerification, setFilterVerification] = useState('all');
  const [sortBy, setSortBy] = useState('joinedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [activeTab, setActiveTab] = useState('overview');
  const [actionNotes, setActionNotes] = useState('');

  // Mock data for demonstration
  useEffect(() => {
    const mockVendors = [
      {
        id: 1,
        name: 'TechEdu Pro',
        email: 'contact@techedu.com',
        phone: '+1-555-0123',
        businessName: 'TechEdu Professional Training',
        businessType: 'Educational Services',
        status: 'active',
        verificationStatus: 'verified',
        verificationLevel: 'premium',
        rating: 4.8,
        totalListings: 25,
        activeListings: 23,
        totalSales: 1250,
        totalRevenue: 125000,
        joinedAt: '2023-06-15T10:30:00Z',
        lastActive: '2024-01-15T14:20:00Z',
        profileCompleteness: 95,
        documents: {
          businessLicense: { status: 'approved', uploadedAt: '2023-06-16T09:00:00Z' },
          taxId: { status: 'approved', uploadedAt: '2023-06-16T09:15:00Z' },
          bankDetails: { status: 'approved', uploadedAt: '2023-06-16T09:30:00Z' }
        },
        performance: {
          responseTime: '2 hours',
          completionRate: 98,
          customerSatisfaction: 4.8,
          refundRate: 2
        },
        flags: [],
        notes: 'Excellent vendor with high-quality courses'
      },
      {
        id: 2,
        name: 'Marketing Guru',
        email: 'info@marketingguru.com',
        phone: '+1-555-0456',
        businessName: 'Digital Marketing Solutions LLC',
        businessType: 'Marketing Agency',
        status: 'active',
        verificationStatus: 'pending',
        verificationLevel: 'basic',
        rating: 4.5,
        totalListings: 18,
        activeListings: 16,
        totalSales: 890,
        totalRevenue: 67500,
        joinedAt: '2023-08-22T15:45:00Z',
        lastActive: '2024-01-14T11:30:00Z',
        profileCompleteness: 78,
        documents: {
          businessLicense: { status: 'pending', uploadedAt: '2024-01-10T10:00:00Z' },
          taxId: { status: 'approved', uploadedAt: '2023-08-23T14:00:00Z' },
          bankDetails: { status: 'pending', uploadedAt: '2024-01-10T10:15:00Z' }
        },
        performance: {
          responseTime: '4 hours',
          completionRate: 95,
          customerSatisfaction: 4.5,
          refundRate: 3
        },
        flags: ['Pending verification documents'],
        notes: 'Awaiting business license verification'
      },
      {
        id: 3,
        name: 'DataLearn Academy',
        email: 'admin@datalearn.edu',
        phone: '+1-555-0789',
        businessName: 'DataLearn Educational Institute',
        businessType: 'Educational Institution',
        status: 'suspended',
        verificationStatus: 'verified',
        verificationLevel: 'premium',
        rating: 4.9,
        totalListings: 35,
        activeListings: 0,
        totalSales: 2100,
        totalRevenue: 315000,
        joinedAt: '2023-03-10T08:15:00Z',
        lastActive: '2024-01-05T16:45:00Z',
        profileCompleteness: 100,
        documents: {
          businessLicense: { status: 'approved', uploadedAt: '2023-03-11T10:00:00Z' },
          taxId: { status: 'approved', uploadedAt: '2023-03-11T10:15:00Z' },
          bankDetails: { status: 'approved', uploadedAt: '2023-03-11T10:30:00Z' }
        },
        performance: {
          responseTime: '1 hour',
          completionRate: 99,
          customerSatisfaction: 4.9,
          refundRate: 1
        },
        flags: ['Quality concerns reported', 'Under investigation'],
        notes: 'Temporarily suspended pending investigation of quality concerns'
      },
      {
        id: 4,
        name: 'Creative Studio',
        email: 'hello@creativestudio.com',
        phone: '+1-555-0321',
        businessName: 'Creative Design Studio Inc.',
        businessType: 'Design Agency',
        status: 'active',
        verificationStatus: 'rejected',
        verificationLevel: 'basic',
        rating: 4.3,
        totalListings: 12,
        activeListings: 10,
        totalSales: 456,
        totalRevenue: 34200,
        joinedAt: '2023-11-05T12:20:00Z',
        lastActive: '2024-01-13T09:15:00Z',
        profileCompleteness: 65,
        documents: {
          businessLicense: { status: 'rejected', uploadedAt: '2023-11-06T14:00:00Z' },
          taxId: { status: 'pending', uploadedAt: '2023-11-06T14:15:00Z' },
          bankDetails: { status: 'approved', uploadedAt: '2023-11-06T14:30:00Z' }
        },
        performance: {
          responseTime: '6 hours',
          completionRate: 92,
          customerSatisfaction: 4.3,
          refundRate: 5
        },
        flags: ['Document verification failed', 'Incomplete profile'],
        notes: 'Business license rejected - invalid document provided'
      }
    ];

    setTimeout(() => {
      setVendors(mockVendors);
      setLoading(false);
    }, 1000);
  }, []);

  const handleViewVendor = (vendor) => {
    setSelectedVendor(vendor);
    setModalMode('view');
    setActiveTab('overview');
    setShowModal(true);
  };

  const handleEditVendor = (vendor) => {
    setSelectedVendor(vendor);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleVerifyVendor = (vendor) => {
    setSelectedVendor(vendor);
    setModalMode('verify');
    setActionNotes('');
    setShowModal(true);
  };

  const handleSuspendVendor = (vendor) => {
    setSelectedVendor(vendor);
    setModalMode('suspend');
    setActionNotes('');
    setShowModal(true);
  };

  const handleActionSubmit = () => {
    setLoading(true);
    
    setTimeout(() => {
      const updatedVendors = vendors.map(vendor => {
        if (vendor.id === selectedVendor.id) {
          let updates = {};
          
          if (modalMode === 'verify') {
            updates = {
              verificationStatus: 'verified',
              verificationLevel: 'premium',
              notes: actionNotes || vendor.notes
            };
          } else if (modalMode === 'suspend') {
            updates = {
              status: vendor.status === 'suspended' ? 'active' : 'suspended',
              notes: actionNotes || vendor.notes
            };
          }
          
          return { ...vendor, ...updates };
        }
        return vendor;
      });
      
      setVendors(updatedVendors);
      setShowModal(false);
      setLoading(false);
      
      const actionText = modalMode === 'verify' ? 'verified' : 
                        modalMode === 'suspend' ? 
                        (selectedVendor.status === 'suspended' ? 'activated' : 'suspended') : 'updated';
      
      setAlert({
        show: true,
        type: 'success',
        message: `Vendor ${actionText} successfully!`
      });
      
      setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
    }, 1000);
  };

  const filteredAndSortedVendors = vendors
    .filter(vendor => {
      const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           vendor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           vendor.businessName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || vendor.status === filterStatus;
      const matchesVerification = filterVerification === 'all' || vendor.verificationStatus === filterVerification;
      
      return matchesSearch && matchesStatus && matchesVerification;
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
      active: { variant: 'success', icon: FaCheck, text: 'Active' },
      suspended: { variant: 'danger', icon: FaBan, text: 'Suspended' },
      pending: { variant: 'warning', icon: FaExclamationTriangle, text: 'Pending' }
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

  const getVerificationBadge = (verificationStatus, verificationLevel) => {
    const statusConfig = {
      verified: { variant: 'success', icon: FaShieldAlt, text: `Verified (${verificationLevel})` },
      pending: { variant: 'warning', icon: FaExclamationTriangle, text: 'Pending' },
      rejected: { variant: 'danger', icon: FaTimes, text: 'Rejected' },
      unverified: { variant: 'secondary', icon: FaExclamationTriangle, text: 'Unverified' }
    };
    
    const config = statusConfig[verificationStatus] || statusConfig.unverified;
    const IconComponent = config.icon;
    
    return (
      <Badge bg={config.variant} className="d-flex align-items-center gap-1">
        <IconComponent size={12} />
        {config.text}
      </Badge>
    );
  };

  const getDocumentStatus = (status) => {
    const statusConfig = {
      approved: { variant: 'success', icon: FaCheck },
      pending: { variant: 'warning', icon: FaExclamationTriangle },
      rejected: { variant: 'danger', icon: FaTimes }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge bg={config.variant} size="sm">
        <IconComponent size={10} className="me-1" />
        {status}
      </Badge>
    );
  };

  if (loading && vendors.length === 0) {
    return (
      <Container className="vendor-management-container">
        <div className="loading-spinner">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading vendors...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="vendor-management-container">
      <Row>
        <Col>
          <div className="vendor-management-header">
            <h2 className="vendor-management-title">
              <FaStore className="me-2" />
              Vendor Management
            </h2>
            <p className="vendor-management-subtitle">
              Manage vendor accounts, verification, and performance
            </p>
          </div>

          {alert.show && (
            <Alert variant={alert.type} dismissible onClose={() => setAlert({ show: false, type: '', message: '' })}>
              {alert.message}
            </Alert>
          )}

          <Card className="vendor-management-card">
            <Card.Header>
              <Row className="align-items-center">
                <Col md={4}>
                  <InputGroup>
                    <InputGroup.Text>
                      <FaSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search vendors..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={8}>
                  <div className="d-flex justify-content-end gap-2">
                    <Dropdown>
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaFilter className="me-1" />
                        Status: {filterStatus === 'all' ? 'All' : filterStatus}
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setFilterStatus('all')}>All</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('active')}>Active</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('suspended')}>Suspended</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterStatus('pending')}>Pending</Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>

                    <Dropdown>
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaShieldAlt className="me-1" />
                        Verification: {filterVerification === 'all' ? 'All' : filterVerification}
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setFilterVerification('all')}>All</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterVerification('verified')}>Verified</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterVerification('pending')}>Pending</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterVerification('rejected')}>Rejected</Dropdown.Item>
                        <Dropdown.Item onClick={() => setFilterVerification('unverified')}>Unverified</Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>

                    <Dropdown>
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaSort className="me-1" />
                        Sort: {sortBy} ({sortOrder})
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setSortBy('name')}>Name</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('joinedAt')}>Join Date</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('rating')}>Rating</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('totalSales')}>Sales</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('totalRevenue')}>Revenue</Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
                          {sortOrder === 'asc' ? 'Descending' : 'Ascending'}
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </div>
                </Col>
              </Row>
            </Card.Header>

            <Card.Body className="p-0">
              <Table responsive hover className="vendor-management-table">
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Business</th>
                    <th>Status</th>
                    <th>Verification</th>
                    <th>Performance</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedVendors.map(vendor => (
                    <tr key={vendor.id}>
                      <td>
                        <div className="vendor-info">
                          <div className="vendor-name">
                            <FaUser className="me-2" />
                            {vendor.name}
                          </div>
                          <div className="vendor-contact">
                            <small className="text-muted d-flex align-items-center gap-1">
                              <FaEnvelope size={10} />
                              {vendor.email}
                            </small>
                            <small className="text-muted d-flex align-items-center gap-1">
                              <FaPhone size={10} />
                              {vendor.phone}
                            </small>
                          </div>
                          <div className="vendor-rating">
                            <FaStar className="text-warning me-1" size={12} />
                            <span>{vendor.rating}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="business-info">
                          <div className="business-name">{vendor.businessName}</div>
                          <small className="text-muted">{vendor.businessType}</small>
                          <div className="profile-completeness mt-1">
                            <small className="text-muted">Profile: {vendor.profileCompleteness}%</small>
                            <ProgressBar 
                              now={vendor.profileCompleteness} 
                              size="sm" 
                              variant={vendor.profileCompleteness >= 80 ? 'success' : vendor.profileCompleteness >= 60 ? 'warning' : 'danger'}
                            />
                          </div>
                        </div>
                      </td>
                      <td>{getStatusBadge(vendor.status)}</td>
                      <td>{getVerificationBadge(vendor.verificationStatus, vendor.verificationLevel)}</td>
                      <td>
                        <div className="performance-info">
                          <div className="performance-item">
                            <FaChartLine size={12} className="me-1" />
                            <span>{vendor.totalListings} listings</span>
                          </div>
                          <div className="performance-item">
                            <FaDollarSign size={12} className="me-1" />
                            <span>{vendor.totalSales} sales</span>
                          </div>
                          <small className="text-muted">
                            ${vendor.totalRevenue.toLocaleString()} revenue
                          </small>
                        </div>
                      </td>
                      <td>
                        <div className="join-info">
                          <FaCalendarAlt size={12} className="me-1" />
                          <small>{new Date(vendor.joinedAt).toLocaleDateString()}</small>
                        </div>
                      </td>
                      <td>
                        <ButtonGroup size="sm">
                          <Button 
                            variant="outline-primary" 
                            onClick={() => handleViewVendor(vendor)}
                          >
                            <FaEye />
                          </Button>
                          <Button 
                            variant="outline-secondary" 
                            onClick={() => handleEditVendor(vendor)}
                          >
                            <FaEdit />
                          </Button>
                          {vendor.verificationStatus === 'pending' && (
                            <Button 
                              variant="outline-success" 
                              onClick={() => handleVerifyVendor(vendor)}
                            >
                              <FaCheck />
                            </Button>
                          )}
                          <Button 
                            variant={vendor.status === 'suspended' ? 'outline-success' : 'outline-danger'}
                            onClick={() => handleSuspendVendor(vendor)}
                          >
                            {vendor.status === 'suspended' ? <FaUnlock /> : <FaBan />}
                          </Button>
                        </ButtonGroup>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {filteredAndSortedVendors.length === 0 && (
                <div className="empty-state">
                  <FaStore size={48} className="text-muted mb-3" />
                  <h5>No vendors found</h5>
                  <p className="text-muted">
                    {searchTerm || filterStatus !== 'all' || filterVerification !== 'all' 
                      ? 'No vendors match your search criteria.' 
                      : 'No vendors have registered yet.'}
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Vendor Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalMode === 'view' ? 'Vendor Details' : 
             modalMode === 'edit' ? 'Edit Vendor' : 
             modalMode === 'verify' ? 'Verify Vendor' : 'Vendor Action'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedVendor && (
            <div className="vendor-modal-content">
              {modalMode === 'view' ? (
                <Tabs activeKey={activeTab} onSelect={setActiveTab}>
                  <Tab eventKey="overview" title="Overview">
                    <div className="tab-content-padding">
                      <Row>
                        <Col md={6}>
                          <h5>Vendor Information</h5>
                          <div className="info-group">
                            <strong>Name:</strong> {selectedVendor.name}
                          </div>
                          <div className="info-group">
                            <strong>Email:</strong> {selectedVendor.email}
                          </div>
                          <div className="info-group">
                            <strong>Phone:</strong> {selectedVendor.phone}
                          </div>
                          <div className="info-group">
                            <strong>Business:</strong> {selectedVendor.businessName}
                          </div>
                          <div className="info-group">
                            <strong>Type:</strong> {selectedVendor.businessType}
                          </div>
                          <div className="info-group">
                            <strong>Joined:</strong> {new Date(selectedVendor.joinedAt).toLocaleDateString()}
                          </div>
                          <div className="info-group">
                            <strong>Last Active:</strong> {new Date(selectedVendor.lastActive).toLocaleDateString()}
                          </div>
                        </Col>
                        <Col md={6}>
                          <h5>Status & Verification</h5>
                          <div className="info-group">
                            <strong>Status:</strong> {getStatusBadge(selectedVendor.status)}
                          </div>
                          <div className="info-group">
                            <strong>Verification:</strong> {getVerificationBadge(selectedVendor.verificationStatus, selectedVendor.verificationLevel)}
                          </div>
                          <div className="info-group">
                            <strong>Rating:</strong> 
                            <span className="ms-2">
                              <FaStar className="text-warning me-1" />
                              {selectedVendor.rating}
                            </span>
                          </div>
                          <div className="info-group">
                            <strong>Profile Completeness:</strong>
                            <div className="mt-1">
                              <ProgressBar 
                                now={selectedVendor.profileCompleteness} 
                                label={`${selectedVendor.profileCompleteness}%`}
                                variant={selectedVendor.profileCompleteness >= 80 ? 'success' : selectedVendor.profileCompleteness >= 60 ? 'warning' : 'danger'}
                              />
                            </div>
                          </div>
                        </Col>
                      </Row>
                      
                      {selectedVendor.flags.length > 0 && (
                        <div className="flags-section mt-4">
                          <h6 className="text-warning">
                            <FaExclamationTriangle className="me-1" />
                            Flags & Issues
                          </h6>
                          <ul className="list-unstyled">
                            {selectedVendor.flags.map((flag, index) => (
                              <li key={index} className="text-warning">
                                • {flag}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {selectedVendor.notes && (
                        <div className="notes-section mt-4">
                          <h6>Admin Notes</h6>
                          <p className="text-muted">{selectedVendor.notes}</p>
                        </div>
                      )}
                    </div>
                  </Tab>
                  
                  <Tab eventKey="documents" title="Documents">
                    <div className="tab-content-padding">
                      <h5>Verification Documents</h5>
                      <Table>
                        <thead>
                          <tr>
                            <th>Document</th>
                            <th>Status</th>
                            <th>Uploaded</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Business License</td>
                            <td>{getDocumentStatus(selectedVendor.documents.businessLicense.status)}</td>
                            <td>{new Date(selectedVendor.documents.businessLicense.uploadedAt).toLocaleDateString()}</td>
                            <td>
                              <Button variant="outline-primary" size="sm">
                                <FaEye className="me-1" />View
                              </Button>
                            </td>
                          </tr>
                          <tr>
                            <td>Tax ID</td>
                            <td>{getDocumentStatus(selectedVendor.documents.taxId.status)}</td>
                            <td>{new Date(selectedVendor.documents.taxId.uploadedAt).toLocaleDateString()}</td>
                            <td>
                              <Button variant="outline-primary" size="sm">
                                <FaEye className="me-1" />View
                              </Button>
                            </td>
                          </tr>
                          <tr>
                            <td>Bank Details</td>
                            <td>{getDocumentStatus(selectedVendor.documents.bankDetails.status)}</td>
                            <td>{new Date(selectedVendor.documents.bankDetails.uploadedAt).toLocaleDateString()}</td>
                            <td>
                              <Button variant="outline-primary" size="sm">
                                <FaEye className="me-1" />View
                              </Button>
                            </td>
                          </tr>
                        </tbody>
                      </Table>
                    </div>
                  </Tab>
                  
                  <Tab eventKey="performance" title="Performance">
                    <div className="tab-content-padding">
                      <Row>
                        <Col md={6}>
                          <h5>Business Metrics</h5>
                          <div className="metric-card">
                            <div className="metric-value">{selectedVendor.totalListings}</div>
                            <div className="metric-label">Total Listings</div>
                          </div>
                          <div className="metric-card">
                            <div className="metric-value">{selectedVendor.activeListings}</div>
                            <div className="metric-label">Active Listings</div>
                          </div>
                          <div className="metric-card">
                            <div className="metric-value">{selectedVendor.totalSales}</div>
                            <div className="metric-label">Total Sales</div>
                          </div>
                          <div className="metric-card">
                            <div className="metric-value">${selectedVendor.totalRevenue.toLocaleString()}</div>
                            <div className="metric-label">Total Revenue</div>
                          </div>
                        </Col>
                        <Col md={6}>
                          <h5>Performance Indicators</h5>
                          <div className="performance-metric">
                            <strong>Response Time:</strong> {selectedVendor.performance.responseTime}
                          </div>
                          <div className="performance-metric">
                            <strong>Completion Rate:</strong> {selectedVendor.performance.completionRate}%
                          </div>
                          <div className="performance-metric">
                            <strong>Customer Satisfaction:</strong> 
                            <span className="ms-2">
                              <FaStar className="text-warning me-1" />
                              {selectedVendor.performance.customerSatisfaction}
                            </span>
                          </div>
                          <div className="performance-metric">
                            <strong>Refund Rate:</strong> {selectedVendor.performance.refundRate}%
                          </div>
                        </Col>
                      </Row>
                    </div>
                  </Tab>
                </Tabs>
              ) : modalMode === 'verify' ? (
                <div className="verify-content">
                  <h5>Verify Vendor: {selectedVendor.name}</h5>
                  <p>This action will mark the vendor as verified and grant them premium status.</p>
                  
                  <Form.Group className="mt-3">
                    <Form.Label>Verification Notes (Optional)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      placeholder="Add any notes about the verification process..."
                    />
                  </Form.Group>
                </div>
              ) : modalMode === 'suspend' ? (
                <div className="suspend-content">
                  <h5>
                    {selectedVendor.status === 'suspended' ? 'Activate' : 'Suspend'} Vendor: {selectedVendor.name}
                  </h5>
                  <p>
                    {selectedVendor.status === 'suspended' 
                      ? 'This action will reactivate the vendor account and restore access.'
                      : 'This action will suspend the vendor account and restrict access.'}
                  </p>
                  
                  <Form.Group className="mt-3">
                    <Form.Label>
                      {selectedVendor.status === 'suspended' ? 'Activation' : 'Suspension'} Reason (Required)
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      placeholder={`Provide reason for ${selectedVendor.status === 'suspended' ? 'activation' : 'suspension'}...`}
                      required
                    />
                  </Form.Group>
                </div>
              ) : null}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            {modalMode === 'view' ? 'Close' : 'Cancel'}
          </Button>
          {modalMode === 'verify' && (
            <Button variant="success" onClick={handleActionSubmit}>
              <FaCheck className="me-1" />Verify Vendor
            </Button>
          )}
          {modalMode === 'suspend' && (
            <Button 
              variant={selectedVendor.status === 'suspended' ? 'success' : 'danger'} 
              onClick={handleActionSubmit}
              disabled={!actionNotes.trim()}
            >
              {selectedVendor.status === 'suspended' ? (
                <><FaUnlock className="me-1" />Activate Vendor</>
              ) : (
                <><FaBan className="me-1" />Suspend Vendor</>
              )}
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default VendorManagement;