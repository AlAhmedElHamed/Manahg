import React, { useState } from 'react';
import { 
  Card, Badge, Button, Row, Col, 
  Modal, Form, Alert, Spinner 
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import axios from 'axios';
import './CertificateMarketplaceListing.css';

/**
 * Certificate Marketplace Listing Component
 * 
 * Displays a certificate listing in the marketplace
 */
const CertificateMarketplaceListing = ({ 
  certificate, 
  isOwner = false, 
  onUpdate = null,
  showActions = true
}) => {
  const navigate = useNavigate();
  const [showUnlistModal, setShowUnlistModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [editData, setEditData] = useState({
    price: certificate.marketplace?.price || 0,
    currency: certificate.marketplace?.currency || 'USD',
    transferable: certificate.marketplace?.transferable !== false,
    visibility: certificate.marketplace?.visibility || 'public',
    tags: certificate.marketplace?.tags?.join(', ') || '',
    description: certificate.marketplace?.description || ''
  });
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy');
  };
  
  // Handle edit form changes
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditData({
      ...editData,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  // Handle unlist certificate
  const handleUnlist = async () => {
    try {
      setLoading(true);
      setError('');
      
      await axios.post(`/api/certificates/${certificate.certificateId}/marketplace/unlist`);
      
      setLoading(false);
      setShowUnlistModal(false);
      
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      console.error('Error unlisting certificate:', err);
      setError(err.response?.data?.message || 'Failed to unlist certificate');
      setLoading(false);
    }
  };
  
  // Handle update listing
  const handleUpdateListing = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      // Parse tags
      const parsedTags = editData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag);
      
      // Create listing data
      const listingData = {
        price: parseFloat(editData.price),
        currency: editData.currency,
        transferable: editData.transferable,
        visibility: editData.visibility,
        tags: parsedTags,
        description: editData.description
      };
      
      await axios.post(`/api/certificates/${certificate.certificateId}/marketplace/list`, listingData);
      
      setLoading(false);
      setShowEditModal(false);
      setSuccess('Certificate listing updated successfully');
      
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      console.error('Error updating certificate listing:', err);
      setError(err.response?.data?.message || 'Failed to update certificate listing');
      setLoading(false);
    }
  };
  
  // View certificate details
  const viewCertificate = () => {
    navigate(`/marketplace/certificates/${certificate.certificateId}`);
  };
  
  return (
    <>
      <Card className="certificate-marketplace-listing">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">{certificate.title}</h5>
            <div className="listing-badges">
              {certificate.blockchainVerified && (
                <Badge bg="success" className="me-2">Blockchain Verified</Badge>
              )}
              {certificate.marketplace?.transferable && (
                <Badge bg="info" className="me-2">Transferable</Badge>
              )}
              {certificate.marketplace?.visibility === 'private' && (
                <Badge bg="secondary">Private</Badge>
              )}
            </div>
          </div>
        </Card.Header>
        
        <Card.Body>
          <Row>
            <Col md={8}>
              <div className="certificate-info">
                <p className="issuer">
                  <strong>Issued by:</strong> {certificate.issuerName}
                  {certificate.issuerTitle && ` (${certificate.issuerTitle})`}
                </p>
                
                <p className="course">
                  <strong>Course:</strong> {certificate.courseId?.title || 'N/A'}
                </p>
                
                <p className="issue-date">
                  <strong>Issue Date:</strong> {formatDate(certificate.issueDate)}
                </p>
                
                {certificate.marketplace?.description && (
                  <div className="description">
                    <strong>Description:</strong>
                    <p>{certificate.marketplace.description}</p>
                  </div>
                )}
                
                {certificate.marketplace?.tags && certificate.marketplace.tags.length > 0 && (
                  <div className="tags mt-2">
                    {certificate.marketplace.tags.map((tag, index) => (
                      <Badge key={index} bg="light" text="dark" className="me-1">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </Col>
            
            <Col md={4} className="text-end">
              <div className="price-container">
                <span className="price">
                  {certificate.marketplace?.currency} {certificate.marketplace?.price.toFixed(2)}
                </span>
              </div>
              
              {showActions && (
                <div className="action-buttons mt-3">
                  {isOwner ? (
                    <>
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-2"
                        onClick={() => setShowEditModal(true)}
                      >
                        Edit Listing
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => setShowUnlistModal(true)}
                      >
                        Unlist
                      </Button>
                    </>
                  ) : (
                    <Button 
                      variant="primary"
                      onClick={viewCertificate}
                    >
                      View Details
                    </Button>
                  )}
                </div>
              )}
            </Col>
          </Row>
        </Card.Body>
        
        <Card.Footer className="text-muted">
          <small>
            Listed on {formatDate(certificate.marketplace?.listedDate)}
            {certificate.marketplace?.viewCount > 0 && ` • ${certificate.marketplace.viewCount} views`}
          </small>
        </Card.Footer>
      </Card>
      
      {/* Unlist Modal */}
      <Modal show={showUnlistModal} onHide={() => setShowUnlistModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Unlist Certificate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to remove this certificate from the marketplace?</p>
          
          {error && <Alert variant="danger">{error}</Alert>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUnlistModal(false)} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleUnlist} disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Unlisting...
              </>
            ) : (
              'Unlist Certificate'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Marketplace Listing</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleUpdateListing}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    value={editData.price}
                    onChange={handleEditChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Currency</Form.Label>
                  <Form.Select
                    name="currency"
                    value={editData.currency}
                    onChange={handleEditChange}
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
                checked={editData.transferable}
                onChange={handleEditChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Visibility</Form.Label>
              <Form.Select
                name="visibility"
                value={editData.visibility}
                onChange={handleEditChange}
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
                value={editData.tags}
                onChange={handleEditChange}
                placeholder="e.g., programming, web development, beginner"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={editData.description}
                onChange={handleEditChange}
                rows={3}
                placeholder="Describe what this certificate represents and why it's valuable"
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowEditModal(false)} disabled={loading}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Updating...
                  </>
                ) : (
                  'Update Listing'
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default CertificateMarketplaceListing;
