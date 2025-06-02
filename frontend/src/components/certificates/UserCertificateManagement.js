import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Tabs, Tab, 
  Button, Alert, Spinner, Modal, Form
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import CertificateMarketplaceListing from './CertificateMarketplaceListing';
import './UserCertificateManagement.css';

/**
 * User Certificate Management Component
 * 
 * Allows users to manage their certificates and marketplace listings
 */
const UserCertificateManagement = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  // State for certificates
  const [ownedCertificates, setOwnedCertificates] = useState([]);
  const [listedCertificates, setListedCertificates] = useState([]);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [salesHistory, setSalesHistory] = useState([]);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [showListModal, setShowListModal] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [listingData, setListingData] = useState({
    price: '',
    currency: 'USD',
    transferable: true,
    visibility: 'public',
    tags: '',
    description: ''
  });
  const [processingAction, setProcessingAction] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  
  // Load user certificates
  useEffect(() => {
    const fetchUserCertificates = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch owned certificates
        const ownedResponse = await axios.get('/api/certificates/user');
        setOwnedCertificates(ownedResponse.data.filter(cert => !cert.marketplace?.isListed));
        
        // Fetch listed certificates
        const listedResponse = await axios.get('/api/marketplace/user');
        setListedCertificates(listedResponse.data);
        
        // Fetch purchase history
        const purchaseResponse = await axios.get('/api/certificates/user/purchases');
        setPurchaseHistory(purchaseResponse.data);
        
        // Fetch sales history
        const salesResponse = await axios.get('/api/certificates/user/sales');
        setSalesHistory(salesResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user certificates:', err);
        setError(err.response?.data?.message || 'Failed to fetch user certificates');
        setLoading(false);
      }
    };
    
    if (currentUser) {
      fetchUserCertificates();
    }
  }, [currentUser]);
  
  // Handle listing form changes
  const handleListingChange = (e) => {
    const { name, value, type, checked } = e.target;
    setListingData({
      ...listingData,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  // Handle list certificate
  const handleListCertificate = (certificate) => {
    setSelectedCertificate(certificate);
    setListingData({
      price: '',
      currency: 'USD',
      transferable: true,
      visibility: 'public',
      tags: '',
      description: ''
    });
    setShowListModal(true);
  };
  
  // Handle submit listing
  const handleSubmitListing = async (e) => {
    e.preventDefault();
    
    try {
      setProcessingAction(true);
      setActionError('');
      
      // Parse tags
      const parsedTags = listingData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag);
      
      // Create listing data
      const listingPayload = {
        price: parseFloat(listingData.price),
        currency: listingData.currency,
        transferable: listingData.transferable,
        visibility: listingData.visibility,
        tags: parsedTags,
        description: listingData.description
      };
      
      // Submit listing
      await axios.post(`/api/certificates/${selectedCertificate.certificateId}/marketplace/list`, listingPayload);
      
      setProcessingAction(false);
      setShowListModal(false);
      setActionSuccess('Certificate listed successfully on the marketplace!');
      
      // Refresh certificates
      const ownedResponse = await axios.get('/api/certificates/user');
      setOwnedCertificates(ownedResponse.data.filter(cert => !cert.marketplace?.isListed));
      
      const listedResponse = await axios.get('/api/marketplace/user');
      setListedCertificates(listedResponse.data);
    } catch (err) {
      console.error('Error listing certificate:', err);
      setActionError(err.response?.data?.message || 'Failed to list certificate');
      setProcessingAction(false);
    }
  };
  
  // Handle certificate update
  const handleCertificateUpdate = async () => {
    try {
      // Refresh certificates
      const ownedResponse = await axios.get('/api/certificates/user');
      setOwnedCertificates(ownedResponse.data.filter(cert => !cert.marketplace?.isListed));
      
      const listedResponse = await axios.get('/api/marketplace/user');
      setListedCertificates(listedResponse.data);
    } catch (err) {
      console.error('Error refreshing certificates:', err);
    }
  };
  
  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading your certificates...</p>
      </Container>
    );
  }
  
  return (
    <Container className="user-certificate-management py-4">
      <h1 className="text-center mb-4">My Certificates</h1>
      
      {actionSuccess && (
        <Alert variant="success" dismissible onClose={() => setActionSuccess('')}>
          {actionSuccess}
        </Alert>
      )}
      
      {error && (
        <Alert variant="danger">
          {error}
        </Alert>
      )}
      
      <Tabs defaultActiveKey="owned" className="mb-4">
        <Tab eventKey="owned" title="My Certificates">
          <Card>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Owned Certificates</h5>
                <Button 
                  variant="outline-primary"
                  onClick={() => navigate('/marketplace')}
                >
                  Browse Marketplace
                </Button>
              </div>
              
              {ownedCertificates.length === 0 ? (
                <Alert variant="info">
                  You don't have any certificates yet. Complete courses to earn certificates!
                </Alert>
              ) : (
                <>
                  <Row>
                    {ownedCertificates.map(certificate => (
                      <Col md={6} key={certificate._id} className="mb-4">
                        <Card className="h-100">
                          <Card.Header>
                            <h5 className="mb-0">{certificate.title}</h5>
                          </Card.Header>
                          <Card.Body>
                            <p><strong>Course:</strong> {certificate.courseId?.title || 'N/A'}</p>
                            <p><strong>Issued On:</strong> {new Date(certificate.issueDate).toLocaleDateString()}</p>
                            {certificate.expirationDate && (
                              <p>
                                <strong>Expires On:</strong> {new Date(certificate.expirationDate).toLocaleDateString()}
                              </p>
                            )}
                          </Card.Body>
                          <Card.Footer>
                            <div className="d-flex justify-content-between">
                              <Button 
                                variant="outline-secondary" 
                                size="sm"
                                onClick={() => navigate(`/certificates/${certificate.certificateId}`)}
                              >
                                View Certificate
                              </Button>
                              <Button 
                                variant="primary" 
                                size="sm"
                                onClick={() => handleListCertificate(certificate)}
                              >
                                List on Marketplace
                              </Button>
                            </div>
                          </Card.Footer>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="listed" title="My Listings">
          <Card>
            <Card.Body>
              <h5 className="mb-3">Your Marketplace Listings</h5>
              
              {listedCertificates.length === 0 ? (
                <Alert variant="info">
                  You don't have any certificates listed on the marketplace.
                </Alert>
              ) : (
                <>
                  {listedCertificates.map(certificate => (
                    <CertificateMarketplaceListing 
                      key={certificate._id} 
                      certificate={certificate}
                      isOwner={true}
                      onUpdate={handleCertificateUpdate}
                    />
                  ))}
                </>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="purchases" title="Purchase History">
          <Card>
            <Card.Body>
              <h5 className="mb-3">Your Certificate Purchases</h5>
              
              {purchaseHistory.length === 0 ? (
                <Alert variant="info">
                  You haven't purchased any certificates yet.
                </Alert>
              ) : (
                <div className="transaction-history">
                  {purchaseHistory.map((transaction, index) => (
                    <div key={index} className="transaction-item">
                      <div className="transaction-header">
                        <h6>{transaction.certificate.title}</h6>
                        <span className="transaction-date">
                          {new Date(transaction.date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="transaction-details">
                        <p><strong>Seller:</strong> {transaction.fromUserName}</p>
                        <p><strong>Price:</strong> {transaction.currency} {transaction.price.toFixed(2)}</p>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => navigate(`/certificates/${transaction.certificate.certificateId}`)}
                        >
                          View Certificate
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="sales" title="Sales History">
          <Card>
            <Card.Body>
              <h5 className="mb-3">Your Certificate Sales</h5>
              
              {salesHistory.length === 0 ? (
                <Alert variant="info">
                  You haven't sold any certificates yet.
                </Alert>
              ) : (
                <div className="transaction-history">
                  {salesHistory.map((transaction, index) => (
                    <div key={index} className="transaction-item">
                      <div className="transaction-header">
                        <h6>{transaction.certificate.title}</h6>
                        <span className="transaction-date">
                          {new Date(transaction.date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="transaction-details">
                        <p><strong>Buyer:</strong> {transaction.toUserName}</p>
                        <p><strong>Price:</strong> {transaction.currency} {transaction.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
      
      {/* List Certificate Modal */}
      <Modal show={showListModal} onHide={() => setShowListModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>List Certificate on Marketplace</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          
          {selectedCertificate && (
            <Form onSubmit={handleSubmitListing}>
              <div className="selected-certificate mb-4">
                <h5>{selectedCertificate.title}</h5>
                <p className="mb-1">
                  <strong>Course:</strong> {selectedCertificate.courseId?.title || 'N/A'}
                </p>
                <p className="mb-1">
                  <strong>Issued On:</strong> {new Date(selectedCertificate.issueDate).toLocaleDateString()}
                </p>
                {selectedCertificate.expirationDate && (
                  <p className="mb-0">
                    <strong>Expires On:</strong> {new Date(selectedCertificate.expirationDate).toLocaleDateString()}
                  </p>
                )}
              </div>
              
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Price *</Form.Label>
                    <Form.Control
                      type="number"
                      name="price"
                      value={listingData.price}
                      onChange={handleListingChange}
                      min="0"
                      step="0.01"
                      required
                      placeholder="Enter price"
                    />
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Currency *</Form.Label>
                    <Form.Select
                      name="currency"
                      value={listingData.currency}
                      onChange={handleListingChange}
                      required
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="ETH">ETH</option>
                      <option value="MATIC">MATIC</option>
                      <option value="BNB">BNB</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              
              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  label="Transferable (can be resold by buyer)"
                  name="transferable"
                  checked={listingData.transferable}
                  onChange={handleListingChange}
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Visibility *</Form.Label>
                <Form.Select
                  name="visibility"
                  value={listingData.visibility}
                  onChange={handleListingChange}
                  required
                >
                  <option value="public">Public (visible to everyone)</option>
                  <option value="private">Private (visible only to specific users)</option>
                  <option value="unlisted">Unlisted (accessible via direct link)</option>
                </Form.Select>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Tags (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="tags"
                  value={listingData.tags}
                  onChange={handleListingChange}
                  placeholder="e.g., programming, web development, beginner"
                />
                <Form.Text className="text-muted">
                  Adding relevant tags helps buyers find your certificate.
                </Form.Text>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  name="description"
                  value={listingData.description}
                  onChange={handleListingChange}
                  rows={3}
                  placeholder="Describe what this certificate represents and why it's valuable"
                />
              </Form.Group>
              
              <Alert variant="info">
                <i className="fas fa-info-circle me-2"></i>
                By listing this certificate, you agree to the marketplace terms and conditions.
              </Alert>
              
              <div className="d-flex justify-content-end">
                <Button variant="secondary" className="me-2" onClick={() => setShowListModal(false)} disabled={processingAction}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={processingAction}>
                  {processingAction ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" className="me-2" />
                      Processing...
                    </>
                  ) : (
                    'List Certificate'
                  )}
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default UserCertificateManagement;
