import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, 
  Spinner, Alert, Badge, Modal, Form,
  ListGroup, Tab, Tabs
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './CertificateMarketplaceDetail.css';

/**
 * Certificate Marketplace Detail Component
 * 
 * Displays detailed information about a certificate listing
 * and provides options to purchase or transfer
 */
const CertificateMarketplaceDetail = () => {
  const { certificateId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  // Certificate state
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Purchase/transfer state
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferEmail, setTransferEmail] = useState('');
  const [transferPrice, setTransferPrice] = useState('');
  const [transferCurrency, setTransferCurrency] = useState('USD');
  const [processingAction, setProcessingAction] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  
  // Load certificate details
  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/marketplace/certificates/${certificateId}`);
        setCertificate(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching certificate details:', err);
        setError(err.response?.data?.message || 'Failed to fetch certificate details');
        setLoading(false);
      }
    };
    
    fetchCertificate();
  }, [certificateId]);
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMMM d, yyyy');
  };
  
  // Check if user is the certificate owner
  const isOwner = currentUser && certificate && certificate.userId === currentUser._id;
  
  // Handle certificate purchase
  const handlePurchase = async () => {
    try {
      setProcessingAction(true);
      setActionError('');
      
      // Call API to purchase certificate
      await axios.post(`/api/certificates/${certificateId}/marketplace/transfer`, {
        toUserId: currentUser._id,
        price: certificate.marketplace.price,
        currency: certificate.marketplace.currency
      });
      
      setProcessingAction(false);
      setShowPurchaseModal(false);
      setActionSuccess('Certificate purchased successfully!');
      
      // Refresh certificate data
      const response = await axios.get(`/api/marketplace/certificates/${certificateId}`);
      setCertificate(response.data);
    } catch (err) {
      console.error('Error purchasing certificate:', err);
      setActionError(err.response?.data?.message || 'Failed to purchase certificate');
      setProcessingAction(false);
    }
  };
  
  // Handle certificate transfer
  const handleTransfer = async (e) => {
    e.preventDefault();
    
    try {
      setProcessingAction(true);
      setActionError('');
      
      // Call API to transfer certificate
      await axios.post(`/api/certificates/${certificateId}/marketplace/transfer`, {
        toUserEmail: transferEmail,
        price: parseFloat(transferPrice),
        currency: transferCurrency
      });
      
      setProcessingAction(false);
      setShowTransferModal(false);
      setActionSuccess('Certificate transferred successfully!');
      
      // Refresh certificate data
      const response = await axios.get(`/api/marketplace/certificates/${certificateId}`);
      setCertificate(response.data);
    } catch (err) {
      console.error('Error transferring certificate:', err);
      setActionError(err.response?.data?.message || 'Failed to transfer certificate');
      setProcessingAction(false);
    }
  };
  
  // Render transfer history
  const renderTransferHistory = () => {
    if (!certificate.transferHistory || certificate.transferHistory.length === 0) {
      return <Alert variant="info">No transfer history available.</Alert>;
    }
    
    return (
      <ListGroup variant="flush">
        {certificate.transferHistory.map((transfer, index) => (
          <ListGroup.Item key={index} className="transfer-history-item">
            <div className="transfer-details">
              <div className="transfer-users">
                <span className="from-user">{transfer.fromUserName || 'Original Issuer'}</span>
                <i className="fas fa-arrow-right mx-2"></i>
                <span className="to-user">{transfer.toUserName}</span>
              </div>
              <div className="transfer-price">
                {transfer.price > 0 ? (
                  <Badge bg="success">
                    {transfer.currency} {transfer.price.toFixed(2)}
                  </Badge>
                ) : (
                  <Badge bg="secondary">No price</Badge>
                )}
              </div>
            </div>
            <div className="transfer-date text-muted">
              <small>{formatDate(transfer.date)}</small>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
    );
  };
  
  // Render verification details
  const renderVerificationDetails = () => {
    if (!certificate.blockchainData) {
      return <Alert variant="warning">This certificate is not verified on the blockchain.</Alert>;
    }
    
    return (
      <Card className="verification-card">
        <Card.Body>
          <div className="verification-item">
            <span className="verification-label">Blockchain:</span>
            <span className="verification-value">{certificate.blockchainData.network}</span>
          </div>
          <div className="verification-item">
            <span className="verification-label">Transaction Hash:</span>
            <span className="verification-value hash">
              {certificate.blockchainData.transactionHash}
              <Button 
                variant="link" 
                size="sm" 
                className="p-0 ms-2"
                onClick={() => window.open(certificate.blockchainData.explorerUrl, '_blank')}
              >
                <i className="fas fa-external-link-alt"></i>
              </Button>
            </span>
          </div>
          <div className="verification-item">
            <span className="verification-label">Verified Date:</span>
            <span className="verification-value">{formatDate(certificate.blockchainData.verifiedDate)}</span>
          </div>
          {certificate.blockchainData.tokenId && (
            <div className="verification-item">
              <span className="verification-label">Token ID:</span>
              <span className="verification-value">{certificate.blockchainData.tokenId}</span>
            </div>
          )}
        </Card.Body>
      </Card>
    );
  };
  
  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading certificate details...</p>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <div className="d-flex justify-content-end">
            <Button variant="outline-danger" onClick={() => navigate('/marketplace')}>
              Back to Marketplace
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }
  
  if (!certificate) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Certificate Not Found</Alert.Heading>
          <p>The certificate you are looking for does not exist or has been removed.</p>
          <div className="d-flex justify-content-end">
            <Button variant="outline-primary" onClick={() => navigate('/marketplace')}>
              Back to Marketplace
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container className="certificate-marketplace-detail py-4">
      {actionSuccess && (
        <Alert variant="success" dismissible onClose={() => setActionSuccess('')}>
          {actionSuccess}
        </Alert>
      )}
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Button variant="outline-secondary" onClick={() => navigate('/marketplace')}>
          <i className="fas fa-arrow-left me-2"></i>
          Back to Marketplace
        </Button>
        
        {certificate.marketplace?.isListed && (
          <div className="price-badge">
            <span className="price-label">Price:</span>
            <span className="price-value">
              {certificate.marketplace.currency} {certificate.marketplace.price.toFixed(2)}
            </span>
          </div>
        )}
      </div>
      
      <Card className="certificate-detail-card mb-4">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="mb-0">{certificate.title}</h3>
            <div className="certificate-badges">
              {certificate.blockchainVerified && (
                <Badge bg="success" className="me-2">
                  <i className="fas fa-shield-alt me-1"></i>
                  Blockchain Verified
                </Badge>
              )}
              {certificate.marketplace?.isListed && (
                <Badge bg="primary" className="me-2">
                  <i className="fas fa-tag me-1"></i>
                  For Sale
                </Badge>
              )}
              {certificate.marketplace?.transferable && (
                <Badge bg="info">
                  <i className="fas fa-exchange-alt me-1"></i>
                  Transferable
                </Badge>
              )}
            </div>
          </div>
        </Card.Header>
        
        <Card.Body>
          <Row>
            <Col md={8}>
              <div className="certificate-info">
                <div className="info-item">
                  <span className="info-label">Issued To:</span>
                  <span className="info-value">{certificate.recipientName}</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">Issuer:</span>
                  <span className="info-value">
                    {certificate.issuerName}
                    {certificate.issuerTitle && ` (${certificate.issuerTitle})`}
                  </span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">Course:</span>
                  <span className="info-value">{certificate.courseId?.title || 'N/A'}</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">Issue Date:</span>
                  <span className="info-value">{formatDate(certificate.issueDate)}</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">Expiration Date:</span>
                  <span className="info-value">
                    {certificate.expirationDate ? formatDate(certificate.expirationDate) : 'Never'}
                  </span>
                </div>
                
                {certificate.marketplace?.description && (
                  <div className="description mt-4">
                    <h5>Description</h5>
                    <p>{certificate.marketplace.description}</p>
                  </div>
                )}
              </div>
            </Col>
            
            <Col md={4}>
              <div className="certificate-image-container">
                {certificate.imageUrl ? (
                  <img 
                    src={certificate.imageUrl} 
                    alt={`${certificate.title} Certificate`} 
                    className="certificate-image"
                  />
                ) : (
                  <div className="certificate-placeholder">
                    <i className="fas fa-certificate"></i>
                    <span>Certificate Preview Not Available</span>
                  </div>
                )}
              </div>
              
              <div className="action-buttons mt-3">
                {isOwner ? (
                  <>
                    <Button 
                      variant="outline-primary" 
                      className="w-100 mb-2"
                      onClick={() => setShowTransferModal(true)}
                    >
                      <i className="fas fa-exchange-alt me-2"></i>
                      Transfer Certificate
                    </Button>
                    
                    <Button 
                      variant="outline-secondary" 
                      className="w-100"
                      onClick={() => navigate(`/certificates/${certificateId}`)}
                    >
                      <i className="fas fa-eye me-2"></i>
                      View Original Certificate
                    </Button>
                  </>
                ) : (
                  <>
                    {certificate.marketplace?.isListed && (
                      <Button 
                        variant="primary" 
                        className="w-100 mb-2"
                        onClick={() => setShowPurchaseModal(true)}
                        disabled={!currentUser}
                      >
                        <i className="fas fa-shopping-cart me-2"></i>
                        Purchase Certificate
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline-secondary" 
                      className="w-100"
                      onClick={() => window.open(`/certificates/verify/${certificateId}`, '_blank')}
                    >
                      <i className="fas fa-check-circle me-2"></i>
                      Verify Certificate
                    </Button>
                  </>
                )}
              </div>
            </Col>
          </Row>
          
          {certificate.marketplace?.tags && certificate.marketplace.tags.length > 0 && (
            <div className="certificate-tags mt-4">
              <h5>Tags</h5>
              <div>
                {certificate.marketplace.tags.map((tag, index) => (
                  <Badge 
                    key={index} 
                    bg="light" 
                    text="dark" 
                    className="me-2 mb-2 tag-badge"
                    onClick={() => navigate(`/marketplace?tags=${tag}`)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card.Body>
      </Card>
      
      <Tabs defaultActiveKey="details" className="mb-4">
        <Tab eventKey="details" title="Certificate Details">
          <Card>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h5>Certificate Information</h5>
                  <div className="info-item">
                    <span className="info-label">Certificate ID:</span>
                    <span className="info-value">{certificate.certificateId}</span>
                  </div>
                  
                  {certificate.completionDate && (
                    <div className="info-item">
                      <span className="info-label">Completion Date:</span>
                      <span className="info-value">{formatDate(certificate.completionDate)}</span>
                    </div>
                  )}
                  
                  {certificate.grade && (
                    <div className="info-item">
                      <span className="info-label">Grade:</span>
                      <span className="info-value">{certificate.grade}</span>
                    </div>
                  )}
                  
                  {certificate.duration && (
                    <div className="info-item">
                      <span className="info-label">Course Duration:</span>
                      <span className="info-value">{certificate.duration}</span>
                    </div>
                  )}
                  
                  {certificate.credits && (
                    <div className="info-item">
                      <span className="info-label">Credits:</span>
                      <span className="info-value">{certificate.credits}</span>
                    </div>
                  )}
                </Col>
                
                <Col md={6}>
                  <h5>Marketplace Information</h5>
                  <div className="info-item">
                    <span className="info-label">Listed Date:</span>
                    <span className="info-value">
                      {certificate.marketplace?.listedDate ? 
                        formatDate(certificate.marketplace.listedDate) : 
                        'Not Listed'
                      }
                    </span>
                  </div>
                  
                  <div className="info-item">
                    <span className="info-label">View Count:</span>
                    <span className="info-value">
                      {certificate.marketplace?.viewCount || 0}
                    </span>
                  </div>
                  
                  <div className="info-item">
                    <span className="info-label">Transferable:</span>
                    <span className="info-value">
                      {certificate.marketplace?.transferable ? 'Yes' : 'No'}
                    </span>
                  </div>
                  
                  <div className="info-item">
                    <span className="info-label">Visibility:</span>
                    <span className="info-value">
                      {certificate.marketplace?.visibility || 'Private'}
                    </span>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="verification" title="Blockchain Verification">
          {renderVerificationDetails()}
        </Tab>
        
        <Tab eventKey="history" title="Transfer History">
          {renderTransferHistory()}
        </Tab>
      </Tabs>
      
      {/* Purchase Modal */}
      <Modal show={showPurchaseModal} onHide={() => setShowPurchaseModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Purchase Certificate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          
          <p>
            You are about to purchase the following certificate:
          </p>
          
          <Card className="mb-3">
            <Card.Body>
              <h5>{certificate.title}</h5>
              <p className="mb-1">
                <strong>Price:</strong> {certificate.marketplace.currency} {certificate.marketplace.price.toFixed(2)}
              </p>
              <p className="mb-1">
                <strong>Issued By:</strong> {certificate.issuerName}
              </p>
              <p className="mb-0">
                <strong>Issued On:</strong> {formatDate(certificate.issueDate)}
              </p>
            </Card.Body>
          </Card>
          
          <p>
            Once purchased, this certificate will be transferred to your account and you will become the new owner.
            {certificate.marketplace.transferable && ' You will be able to transfer or resell this certificate in the future.'}
          </p>
          
          <Alert variant="info">
            <i className="fas fa-info-circle me-2"></i>
            By purchasing this certificate, you agree to the marketplace terms and conditions.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPurchaseModal(false)} disabled={processingAction}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handlePurchase} disabled={processingAction}>
            {processingAction ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Processing...
              </>
            ) : (
              <>Confirm Purchase</>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Transfer Modal */}
      <Modal show={showTransferModal} onHide={() => setShowTransferModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Transfer Certificate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          
          <Form onSubmit={handleTransfer}>
            <Form.Group className="mb-3">
              <Form.Label>Recipient Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter recipient's email"
                value={transferEmail}
                onChange={(e) => setTransferEmail(e.target.value)}
                required
              />
              <Form.Text className="text-muted">
                The recipient must have an account on the platform.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Transfer Price (Optional)</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter price"
                value={transferPrice}
                onChange={(e) => setTransferPrice(e.target.value)}
                min="0"
                step="0.01"
              />
              <Form.Text className="text-muted">
                Leave blank for a free transfer.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Currency</Form.Label>
              <Form.Select
                value={transferCurrency}
                onChange={(e) => setTransferCurrency(e.target.value)}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="ETH">ETH</option>
                <option value="MATIC">MATIC</option>
                <option value="BNB">BNB</option>
              </Form.Select>
            </Form.Group>
            
            <Alert variant="warning">
              <i className="fas fa-exclamation-triangle me-2"></i>
              Once transferred, you will no longer be the owner of this certificate.
            </Alert>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowTransferModal(false)} disabled={processingAction}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={processingAction}>
                {processingAction ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Processing...
                  </>
                ) : (
                  <>Transfer Certificate</>
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default CertificateMarketplaceDetail;
