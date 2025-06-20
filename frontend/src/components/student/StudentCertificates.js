import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faCertificate, 
  faDownload, 
  faShareAlt,
  faEye,
  faCalendarAlt,
  faStar,
  faSort,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './StudentCertificates.css';

/**
 * StudentCertificates component
 * 
 * Displays all certificates earned by the student with options to view, download, and share
 * 
 * @component
 * @returns {JSX.Element} The rendered StudentCertificates component
 */
const StudentCertificates = () => {
  const { t } = useTranslation('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [certificates, setCertificates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call
    const mockCertificates = [
      {
        id: 1,
        title: 'Python for Data Science',
        issueDate: '2025-06-15',
        expiryDate: '2027-06-15',
        instructor: 'Michael Brown',
        platform: 'CourseFunnels',
        courseHours: 40,
        grade: 'A',
        score: 95,
        certificateId: 'CF-PDS-2025-001',
        imageUrl: 'https://via.placeholder.com/800x600?text=Python+Certificate',
        downloadUrl: '#',
        verificationUrl: 'https://coursefunnels.com/verify/CF-PDS-2025-001'
      },
      {
        id: 2,
        title: 'Digital Marketing Essentials',
        issueDate: '2025-05-30',
        expiryDate: '2027-05-30',
        instructor: 'Robert Wilson',
        platform: 'CourseFunnels',
        courseHours: 30,
        grade: 'B+',
        score: 85,
        certificateId: 'CF-DME-2025-002',
        imageUrl: 'https://via.placeholder.com/800x600?text=Marketing+Certificate',
        downloadUrl: '#',
        verificationUrl: 'https://coursefunnels.com/verify/CF-DME-2025-002'
      },
      {
        id: 3,
        title: 'Web Development Fundamentals',
        issueDate: '2025-04-20',
        expiryDate: '2027-04-20',
        instructor: 'Sarah Johnson',
        platform: 'CourseFunnels',
        courseHours: 45,
        grade: 'A-',
        score: 90,
        certificateId: 'CF-WDF-2025-003',
        imageUrl: 'https://via.placeholder.com/800x600?text=Web+Development+Certificate',
        downloadUrl: '#',
        verificationUrl: 'https://coursefunnels.com/verify/CF-WDF-2025-003'
      },
      {
        id: 4,
        title: 'Business Analytics',
        issueDate: '2025-03-15',
        expiryDate: '2027-03-15',
        instructor: 'Jennifer Lee',
        platform: 'CourseFunnels',
        courseHours: 35,
        grade: 'A',
        score: 94,
        certificateId: 'CF-BA-2025-004',
        imageUrl: 'https://via.placeholder.com/800x600?text=Business+Analytics+Certificate',
        downloadUrl: '#',
        verificationUrl: 'https://coursefunnels.com/verify/CF-BA-2025-004'
      }
    ];
    
    setCertificates(mockCertificates);
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const handleViewCertificate = (certificate) => {
    setSelectedCertificate(certificate);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleDownloadCertificate = (certificateId) => {
    // In a real app, this would trigger a download
    console.log(`Downloading certificate ${certificateId}`);
  };

  const handleShareCertificate = (certificateId) => {
    // In a real app, this would open a share dialog
    console.log(`Sharing certificate ${certificateId}`);
  };

  // Filter and sort certificates based on user selections
  const getFilteredCertificates = () => {
    return certificates
      .filter(certificate => {
        return certificate.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
               certificate.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
               certificate.certificateId.toLowerCase().includes(searchTerm.toLowerCase());
      })
      .sort((a, b) => {
        switch(sortBy) {
          case 'recent':
            return new Date(b.issueDate) - new Date(a.issueDate);
          case 'title':
            return a.title.localeCompare(b.title);
          case 'score':
            return b.score - a.score;
          default:
            return 0;
        }
      });
  };

  const filteredCertificates = getFilteredCertificates();

  return (
    <Container fluid className="student-certificates">
      <Row className="mb-4">
        <Col>
          <h2>{t('student.certificates.title', 'My Certificates')}</h2>
          <p className="text-muted">{t('student.certificates.subtitle', 'View and manage your earned certificates')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('student.certificates.searchPlaceholder', 'Search certificates by title, instructor, or ID...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Select value={sortBy} onChange={handleSortChange}>
            <option value="recent">{t('student.certificates.sortRecent', 'Most Recent')}</option>
            <option value="title">{t('student.certificates.sortTitle', 'Title (A-Z)')}</option>
            <option value="score">{t('student.certificates.sortScore', 'Score')}</option>
          </Form.Select>
        </Col>
        <Col md={2} className="text-end">
          <Button variant="outline-secondary">
            <FontAwesomeIcon icon={faFilter} className="me-2" />
            {t('student.certificates.moreFilters', 'More Filters')}
          </Button>
        </Col>
      </Row>

      {filteredCertificates.length > 0 ? (
        <Row>
          {filteredCertificates.map(certificate => (
            <Col md={6} lg={4} key={certificate.id} className="mb-4">
              <Card className="certificate-card h-100">
                <div className="certificate-preview">
                  <img src={certificate.imageUrl} alt={certificate.title} className="img-fluid" />
                  <div className="certificate-overlay">
                    <Button 
                      variant="light" 
                      className="view-btn"
                      onClick={() => handleViewCertificate(certificate)}
                    >
                      <FontAwesomeIcon icon={faEye} className="me-2" />
                      {t('student.certificates.view', 'View')}
                    </Button>
                  </div>
                </div>
                <Card.Body>
                  <h5 className="certificate-title">{certificate.title}</h5>
                  <p className="certificate-instructor">{t('student.certificates.instructor', 'Instructor')}: {certificate.instructor}</p>
                  
                  <div className="certificate-meta">
                    <div className="certificate-meta-item">
                      <FontAwesomeIcon icon={faCalendarAlt} className="meta-icon" />
                      <span>{t('student.certificates.issued', 'Issued')}: {certificate.issueDate}</span>
                    </div>
                    <div className="certificate-meta-item">
                      <FontAwesomeIcon icon={faStar} className="meta-icon" />
                      <span>{t('student.certificates.grade', 'Grade')}: {certificate.grade} ({certificate.score}%)</span>
                    </div>
                  </div>
                  
                  <div className="certificate-id">
                    <span>{t('student.certificates.certificateId', 'Certificate ID')}: </span>
                    <Badge bg="light" text="dark">{certificate.certificateId}</Badge>
                  </div>
                </Card.Body>
                <Card.Footer>
                  <div className="certificate-actions">
                    <Button 
                      variant="outline-primary"
                      onClick={() => handleDownloadCertificate(certificate.id)}
                    >
                      <FontAwesomeIcon icon={faDownload} />
                    </Button>
                    <Button 
                      variant="outline-primary"
                      onClick={() => handleShareCertificate(certificate.id)}
                    >
                      <FontAwesomeIcon icon={faShareAlt} />
                    </Button>
                    <Button 
                      variant="primary"
                      onClick={() => handleViewCertificate(certificate)}
                    >
                      <FontAwesomeIcon icon={faEye} className="me-2" />
                      {t('student.certificates.view', 'View')}
                    </Button>
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Card className="shadow">
          <Card.Body className="text-center py-5">
            <FontAwesomeIcon icon={faCertificate} size="3x" className="mb-3 text-muted" />
            <h5>{t('student.certificates.noCertificates', 'No Certificates Found')}</h5>
            <p className="text-muted">
              {t('student.certificates.noCertificatesMessage', 'Complete courses to earn certificates that will appear here')}
            </p>
            <Button variant="primary">
              {t('student.certificates.browseCourses', 'Browse Courses')}
            </Button>
          </Card.Body>
        </Card>
      )}

      {/* Certificate View Modal */}
      <Modal 
        show={showModal} 
        onHide={handleCloseModal}
        size="lg"
        centered
        className="certificate-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>{selectedCertificate?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCertificate && (
            <>
              <div className="certificate-image-container">
                <img 
                  src={selectedCertificate.imageUrl} 
                  alt={selectedCertificate.title} 
                  className="img-fluid certificate-image"
                />
              </div>
              <div className="certificate-details mt-4">
                <Row>
                  <Col md={6}>
                    <p><strong>{t('student.certificates.recipient', 'Recipient')}:</strong> John Doe</p>
                    <p><strong>{t('student.certificates.instructor', 'Instructor')}:</strong> {selectedCertificate.instructor}</p>
                    <p><strong>{t('student.certificates.issueDate', 'Issue Date')}:</strong> {selectedCertificate.issueDate}</p>
                    <p><strong>{t('student.certificates.expiryDate', 'Expiry Date')}:</strong> {selectedCertificate.expiryDate}</p>
                  </Col>
                  <Col md={6}>
                    <p><strong>{t('student.certificates.courseHours', 'Course Hours')}:</strong> {selectedCertificate.courseHours}</p>
                    <p><strong>{t('student.certificates.grade', 'Grade')}:</strong> {selectedCertificate.grade} ({selectedCertificate.score}%)</p>
                    <p><strong>{t('student.certificates.certificateId', 'Certificate ID')}:</strong> {selectedCertificate.certificateId}</p>
                    <p>
                      <strong>{t('student.certificates.verification', 'Verification')}:</strong> 
                      <a href={selectedCertificate.verificationUrl} target="_blank" rel="noopener noreferrer" className="ms-2">
                        {t('student.certificates.verify', 'Verify Certificate')}
                      </a>
                    </p>
                  </Col>
                </Row>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            {t('student.certificates.close', 'Close')}
          </Button>
          <Button 
            variant="outline-primary"
            onClick={() => selectedCertificate && handleShareCertificate(selectedCertificate.id)}
          >
            <FontAwesomeIcon icon={faShareAlt} className="me-2" />
            {t('student.certificates.share', 'Share')}
          </Button>
          <Button 
            variant="primary"
            onClick={() => selectedCertificate && handleDownloadCertificate(selectedCertificate.id)}
          >
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            {t('student.certificates.download', 'Download')}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default StudentCertificates;
