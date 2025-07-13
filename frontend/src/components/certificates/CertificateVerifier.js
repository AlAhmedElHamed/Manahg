import React, { useState } from 'react';
import { 
  Container, Card, Form, Button, Alert, 
  Spinner, Row, Col, Badge
} from 'react-bootstrap';
import api from '../../utils/api';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import './CertificateVerifier.css';

/**
 * Certificate Verifier Component
 * 
 * Public-facing component for verifying certificates, including blockchain verification
 */
const CertificateVerifier = () => {
  const { t } = useTranslation('courses');
  const [certificateId, setCertificateId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      setVerificationResult(null);
      
      const response = await api.get(`/certificates/${certificateId.trim()}/verify`);
      
      setVerificationResult(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error verifying certificate:', err);
      setError(err.response?.data?.message || 'Failed to verify certificate');
      setLoading(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMMM d, yyyy');
  };
  
  return (
    <Container className="certificate-verifier-container">
      <Card className="verification-card">
        <Card.Header>
          <h2 className="text-center mb-0">Certificate Verification</h2>
        </Card.Header>
        
        <Card.Body>
          <p className="text-center mb-4">
            Enter the certificate ID to verify its authenticity
          </p>
          
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Certificate ID</Form.Label>
              <div className="d-flex">
                <Form.Control
                  type="text"
                  value={certificateId}
                  onChange={(e) => setCertificateId(e.target.value)}
                  placeholder="e.g. CF-20250101-ABC123"
                  className="me-2"
                />
                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Verifying...
                    </>
                  ) : (
                    'Verify'
                  )}
                </Button>
              </div>
              <Form.Text className="text-muted">
                The certificate ID is located at the bottom of your certificate
              </Form.Text>
            </Form.Group>
          </Form>
          
          {error && <Alert variant="danger">{error}</Alert>}
          
          {verificationResult && (
            <div className="verification-result mt-4">
              <div className="verification-status text-center mb-4">
                {verificationResult.verified ? (
                  <div className="verified-badge">
                    <i className="fas fa-check-circle"></i>
                    <span>Certificate Verified</span>
                    {verificationResult.blockchainVerified && (
                      <Badge bg="primary" className="blockchain-badge">
                        <i className="fas fa-link me-1"></i>
                        Blockchain Verified
                      </Badge>
                    )}
                  </div>
                ) : (
                  <div className="unverified-badge">
                    <i className="fas fa-times-circle"></i>
                    <span>Certificate Not Verified</span>
                  </div>
                )}
                
                <p className="verification-message">
                  {verificationResult.message}
                </p>
              </div>
              
              {verificationResult.certificate && (
                <Card className="certificate-details">
                  <Card.Header>
                    <h4 className="mb-0">Certificate Details</h4>
                  </Card.Header>
                  
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <div className="detail-item">
                          <div className="detail-label">Certificate ID</div>
                          <div className="detail-value">{verificationResult.certificate.id}</div>
                        </div>
                      </Col>
                      
                      <Col md={6}>
                        <div className="detail-item">
                          <div className="detail-label">Status</div>
                          <div className="detail-value">
                            {verificationResult.certificate.status === 'active' ? (
                              <Badge bg="success">Active</Badge>
                            ) : verificationResult.certificate.status === 'revoked' ? (
                              <Badge bg="danger">Revoked</Badge>
                            ) : (
                              <Badge bg="warning">Expired</Badge>
                            )}
                          </div>
                        </div>
                      </Col>
                      
                      <Col md={6}>
                        <div className="detail-item">
                          <div className="detail-label">Title</div>
                          <div className="detail-value">{verificationResult.certificate.title}</div>
                        </div>
                      </Col>
                      
                      <Col md={6}>
                        <div className="detail-item">
                          <div className="detail-label">Recipient</div>
                          <div className="detail-value">{verificationResult.certificate.recipient}</div>
                        </div>
                      </Col>
                      
                      <Col md={6}>
                        <div className="detail-item">
                          <div className="detail-label">Issuer</div>
                          <div className="detail-value">{verificationResult.certificate.issuer}</div>
                        </div>
                      </Col>
                      
                      <Col md={6}>
                        <div className="detail-item">
                          <div className="detail-label">Issue Date</div>
                          <div className="detail-value">{formatDate(verificationResult.certificate.issueDate)}</div>
                        </div>
                      </Col>
                      
                      {verificationResult.certificate.expiryDate && (
                        <Col md={6}>
                          <div className="detail-item">
                            <div className="detail-label">Expiry Date</div>
                            <div className="detail-value">{formatDate(verificationResult.certificate.expiryDate)}</div>
                          </div>
                        </Col>
                      )}
                    </Row>
                    
                    {verificationResult.certificate.blockchain && (
                      <div className="blockchain-details mt-4">
                        <h5>Blockchain Details</h5>
                        
                        <Row>
                          <Col md={6}>
                            <div className="detail-item">
                              <div className="detail-label">Network</div>
                              <div className="detail-value text-capitalize">{verificationResult.certificate.blockchain.network}</div>
                            </div>
                          </Col>
                          
                          <Col md={6}>
                            <div className="detail-item">
                              <div className="detail-label">Transaction ID</div>
                              <div className="detail-value transaction-id">
                                <a 
                                  href={`https://etherscan.io/tx/${verificationResult.certificate.blockchain.transactionId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {verificationResult.certificate.blockchain.transactionId.substring(0, 12)}...
                                  <i className="fas fa-external-link-alt ms-1"></i>
                                </a>
                              </div>
                            </div>
                          </Col>
                          
                          <Col md={6}>
                            <div className="detail-item">
                              <div className="detail-label">Contract Address</div>
                              <div className="detail-value transaction-id">
                                <a 
                                  href={`https://etherscan.io/address/${verificationResult.certificate.blockchain.contractAddress}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {verificationResult.certificate.blockchain.contractAddress.substring(0, 12)}...
                                  <i className="fas fa-external-link-alt ms-1"></i>
                                </a>
                              </div>
                            </div>
                          </Col>
                          
                          {verificationResult.certificate.blockchain.ipfsHash && (
                            <Col md={6}>
                              <div className="detail-item">
                                <div className="detail-label">IPFS Hash</div>
                                <div className="detail-value transaction-id">
                                  <a 
                                    href={`https://ipfs.io/ipfs/${verificationResult.certificate.blockchain.ipfsHash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {verificationResult.certificate.blockchain.ipfsHash.substring(0, 12)}...
                                    <i className="fas fa-external-link-alt ms-1"></i>
                                  </a>
                                </div>
                              </div>
                            </Col>
                          )}
                        </Row>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              )}
            </div>
          )}
        </Card.Body>
        
        <Card.Footer className="text-center">
          <div className="blockchain-info">
            <i className="fas fa-shield-alt me-2"></i>
            Certificates are secured using blockchain technology for tamper-proof verification
          </div>
        </Card.Footer>
      </Card>
    </Container>
  );
};

export default CertificateVerifier;

