import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Row, Col, Card, Button, Table, Badge, Modal, Form, Alert } from 'react-bootstrap';
import { FaDownload, FaShare, FaEye, FaEllipsisV } from 'react-icons/fa';
import './UserCertificateManagement.css';

const UserCertificateManagement = () => {
  const { t } = useTranslation('courses');
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [shareEmail, setShareEmail] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [shareSuccess, setShareSuccess] = useState(false);

  // Fetch user certificates
  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        // In a real implementation, this would be an API call
        // const response = await certificateService.getUserCertificates();
        
        // Mock data for demonstration
        const mockCertificates = [
          {
            id: '1',
            courseId: '101',
            courseName: 'Advanced Web Development',
            issueDate: '2025-05-15T10:30:00',
            expiryDate: '2028-05-15T10:30:00',
            status: 'active',
            certificateUrl: '/certificates/sample1.pdf',
            completionDate: '2025-05-10T14:20:00',
            grade: 'A',
            instructor: 'Dr. Jane Smith'
          },
          {
            id: '2',
            courseId: '102',
            courseName: 'Machine Learning Fundamentals',
            issueDate: '2025-04-20T09:15:00',
            expiryDate: '2028-04-20T09:15:00',
            status: 'active',
            certificateUrl: '/certificates/sample2.pdf',
            completionDate: '2025-04-18T16:45:00',
            grade: 'A-',
            instructor: 'Prof. Michael Johnson'
          },
          {
            id: '3',
            courseId: '103',
            courseName: 'UI/UX Design Principles',
            issueDate: '2025-03-05T11:20:00',
            expiryDate: '2028-03-05T11:20:00',
            status: 'active',
            certificateUrl: '/certificates/sample3.pdf',
            completionDate: '2025-03-01T10:30:00',
            grade: 'B+',
            instructor: 'Sarah Williams'
          }
        ];
        
        setCertificates(mockCertificates);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching certificates:', err);
        setError('Failed to load certificates. Please try again later.');
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  // Handle certificate download
  const handleDownload = (certificate) => {
    // In a real implementation, this would trigger a download
    console.log(`Downloading certificate: ${certificate.id}`);
    window.open(certificate.certificateUrl, '_blank');
  };

  // Handle certificate preview
  const handlePreview = (certificate) => {
    // In a real implementation, this would open a preview modal or page
    console.log(`Previewing certificate: ${certificate.id}`);
    window.open(certificate.certificateUrl, '_blank');
  };

  // Handle certificate sharing
  const handleShare = (certificate) => {
    setSelectedCertificate(certificate);
    setShareEmail('');
    setShareMessage('');
    setShareSuccess(false);
    setShowShareModal(true);
  };

  // Submit share form
  const handleShareSubmit = (e) => {
    e.preventDefault();
    
    // In a real implementation, this would send the certificate to the specified email
    console.log(`Sharing certificate ${selectedCertificate.id} with ${shareEmail}`);
    console.log(`Message: ${shareMessage}`);
    
    // Simulate successful sharing
    setTimeout(() => {
      setShareSuccess(true);
      // Close modal after success message is shown
      setTimeout(() => {
        setShowShareModal(false);
      }, 2000);
    }, 1000);
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Get status badge variant
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'expired':
        return 'danger';
      case 'pending':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading certificates...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="user-certificate-management my-5">
      <h1 className="mb-4">{t('certificates.myTitle')}</h1>
      
      <Card className="mb-4">
        <Card.Header as="h5">{t('certificates.yourCertificates')}</Card.Header>
        <Card.Body>
          {certificates.length === 0 ? (
            <div className="text-center py-5">
              <p className="mb-4">{t('certificates.noCertificates')}</p>
              <Button variant="primary" href="/courses">{t('certificates.exploreCourses')}</Button>
            </div>
          ) : (
            <div className="table-responsive">
              <Table striped hover>
                <thead>
                  <tr>
                    <th>{t('certificates.courseName')}</th>
                    <th>{t('certificates.issueDate')}</th>
                    <th>{t('certificates.expiryDate')}</th>
                    <th>{t('certificates.status')}</th>
                    <th>{t('certificates.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map(certificate => (
                    <tr key={certificate.id}>
                      <td>{certificate.courseName}</td>
                      <td>{formatDate(certificate.issueDate)}</td>
                      <td>{formatDate(certificate.expiryDate)}</td>
                      <td>
                        <Badge bg={getStatusBadgeVariant(certificate.status)}>
                          {t(`certificates.status.${certificate.status}`)}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => handleDownload(certificate)}
                            title={t('certificates.download')}
                          >
                            <FaDownload />
                          </Button>
                          <Button 
                            variant="outline-secondary" 
                            size="sm"
                            onClick={() => handlePreview(certificate)}
                            title={t('certificates.preview')}
                          >
                            <FaEye />
                          </Button>
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            onClick={() => handleShare(certificate)}
                            title={t('certificates.share')}
                          >
                            <FaShare />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      <Row className="mt-5">
        <Col md={6}>
          <Card>
            <Card.Header as="h5">{t('certificates.aboutCertificates')}</Card.Header>
            <Card.Body>
              <p>{t('certificates.aboutText')}</p>
              <ul>
                <li>{t('certificates.validityInfo')}</li>
                <li>{t('certificates.sharingInfo')}</li>
                <li>{t('certificates.verificationInfo')}</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header as="h5">{t('certificates.faq')}</Card.Header>
            <Card.Body>
              <h6>{t('certificates.faq1')}</h6>
              <p>{t('certificates.faq1Answer')}</p>
              
              <h6>{t('certificates.faq2')}</h6>
              <p>{t('certificates.faq2Answer')}</p>
              
              <h6>{t('certificates.faq3')}</h6>
              <p>{t('certificates.faq3Answer')}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Share Certificate Modal */}
      <Modal show={showShareModal} onHide={() => setShowShareModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{t('certificates.shareCertificate')}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {shareSuccess ? (
            <Alert variant="success">
              {t('certificates.shareSuccess')}
            </Alert>
          ) : (
            <Form onSubmit={handleShareSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>{t('certificates.recipientEmail')}</Form.Label>
                <Form.Control 
                  type="email" 
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  required
                  placeholder="email@example.com"
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>{t('certificates.message')} ({t('common.optional')})</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={3}
                  value={shareMessage}
                  onChange={(e) => setShareMessage(e.target.value)}
                  placeholder={t('certificates.messagePlaceholder')}
                />
              </Form.Group>
              
              {selectedCertificate && (
                <div className="mb-3">
                  <p className="mb-1"><strong>{t('certificates.sharing')}:</strong></p>
                  <p className="mb-0">{selectedCertificate.courseName}</p>
                  <small className="text-muted">
                    {t('certificates.issuedOn')}: {formatDate(selectedCertificate.issueDate)}
                  </small>
                </div>
              )}
              
              <div className="d-flex justify-content-end">
                <Button variant="secondary" className="me-2" onClick={() => setShowShareModal(false)}>
                  {t('common.cancel')}
                </Button>
                <Button variant="primary" type="submit">
                  {t('certificates.send')}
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
