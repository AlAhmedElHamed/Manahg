import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Table, Badge, Modal, Spinner } from 'react-bootstrap';
import { FaSearch, FaCheck, FaTimes, FaEye, FaDownload, FaQrcode, FaCertificate, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import './CertificateVerificationTool.css';

const CertificateVerificationTool = () => {
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [bulkVerification, setBulkVerification] = useState('');
  const [bulkResults, setBulkResults] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Mock data for demonstration
  const mockCertificates = {
    'CERT-2024-001': {
      id: 'CERT-2024-001',
      studentName: 'John Doe',
      courseName: 'Advanced React Development',
      issueDate: '2024-01-15',
      expiryDate: '2026-01-15',
      grade: 'A+',
      instructor: 'Jane Smith',
      institution: 'Tech Academy',
      status: 'valid',
      skills: ['React', 'JavaScript', 'Redux', 'Node.js'],
      credentialUrl: 'https://example.com/cert/CERT-2024-001',
      blockchainHash: '0x1234567890abcdef',
      verificationCount: 15
    },
    'CERT-2024-002': {
      id: 'CERT-2024-002',
      studentName: 'Alice Johnson',
      courseName: 'Data Science Fundamentals',
      issueDate: '2024-02-20',
      expiryDate: '2026-02-20',
      grade: 'A',
      instructor: 'Dr. Brown',
      institution: 'Data Institute',
      status: 'valid',
      skills: ['Python', 'Machine Learning', 'Statistics', 'Pandas'],
      credentialUrl: 'https://example.com/cert/CERT-2024-002',
      blockchainHash: '0xabcdef1234567890',
      verificationCount: 8
    },
    'CERT-2023-999': {
      id: 'CERT-2023-999',
      studentName: 'Bob Wilson',
      courseName: 'Web Development Basics',
      issueDate: '2023-12-10',
      expiryDate: '2024-12-10',
      grade: 'B+',
      instructor: 'Mike Davis',
      institution: 'Web Academy',
      status: 'expired',
      skills: ['HTML', 'CSS', 'JavaScript'],
      credentialUrl: 'https://example.com/cert/CERT-2023-999',
      blockchainHash: '0x9876543210fedcba',
      verificationCount: 3
    }
  };

  useEffect(() => {
    // Load recent verifications from localStorage
    const saved = localStorage.getItem('recentVerifications');
    if (saved) {
      setRecentVerifications(JSON.parse(saved));
    }

    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleVerification = async () => {
    if (!verificationCode.trim()) {
      alert('Please enter a verification code');
      return;
    }

    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const certificate = mockCertificates[verificationCode.toUpperCase()];
      
      if (certificate) {
        setVerificationResult({
          ...certificate,
          verifiedAt: new Date().toISOString(),
          verificationStatus: certificate.status === 'valid' ? 'verified' : 'invalid'
        });
        
        // Add to recent verifications
        const newVerification = {
          code: verificationCode.toUpperCase(),
          timestamp: new Date().toISOString(),
          status: certificate.status,
          studentName: certificate.studentName,
          courseName: certificate.courseName
        };
        
        const updated = [newVerification, ...recentVerifications.slice(0, 9)];
        setRecentVerifications(updated);
        localStorage.setItem('recentVerifications', JSON.stringify(updated));
      } else {
        setVerificationResult({
          verificationStatus: 'not_found',
          code: verificationCode.toUpperCase(),
          verifiedAt: new Date().toISOString()
        });
      }
      
      // Add to search history
      const newSearch = {
        code: verificationCode.toUpperCase(),
        timestamp: new Date().toISOString(),
        found: !!certificate
      };
      
      const updatedHistory = [newSearch, ...searchHistory.slice(0, 19)];
      setSearchHistory(updatedHistory);
      localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
      
      setLoading(false);
    }, 1500);
  };

  const handleBulkVerification = () => {
    const codes = bulkVerification.split('\n').filter(code => code.trim());
    const results = codes.map(code => {
      const certificate = mockCertificates[code.trim().toUpperCase()];
      return {
        code: code.trim().toUpperCase(),
        status: certificate ? certificate.status : 'not_found',
        studentName: certificate ? certificate.studentName : 'N/A',
        courseName: certificate ? certificate.courseName : 'N/A'
      };
    });
    
    setBulkResults(results);
  };

  const downloadVerificationReport = () => {
    if (!verificationResult) return;
    
    const report = {
      verificationCode: verificationResult.code || verificationResult.id,
      verificationDate: verificationResult.verifiedAt,
      status: verificationResult.verificationStatus,
      certificateDetails: verificationResult.verificationStatus === 'verified' ? {
        studentName: verificationResult.studentName,
        courseName: verificationResult.courseName,
        issueDate: verificationResult.issueDate,
        expiryDate: verificationResult.expiryDate,
        grade: verificationResult.grade,
        instructor: verificationResult.instructor,
        institution: verificationResult.institution
      } : null
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verification-report-${verificationResult.code || verificationResult.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'valid':
      case 'verified':
        return <Badge bg="success"><FaCheck className="me-1" />Valid</Badge>;
      case 'expired':
        return <Badge bg="warning"><FaExclamationTriangle className="me-1" />Expired</Badge>;
      case 'revoked':
        return <Badge bg="danger"><FaTimes className="me-1" />Revoked</Badge>;
      case 'not_found':
        return <Badge bg="secondary"><FaTimes className="me-1" />Not Found</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };

  return (
    <Container fluid className="certificate-verification-tool">
      <Row className="mb-4">
        <Col>
          <div className="d-flex align-items-center mb-3">
            <FaCertificate className="me-2 text-primary" size={24} />
            <h2 className="mb-0">Certificate Verification Tool</h2>
          </div>
          <p className="text-muted">Verify the authenticity of certificates using verification codes or QR codes.</p>
        </Col>
      </Row>

      <Row>
        <Col lg={8}>
          {/* Verification Form */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0"><FaSearch className="me-2" />Certificate Verification</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Row>
                  <Col md={8}>
                    <Form.Group className="mb-3">
                      <Form.Label>Verification Code</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter certificate verification code (e.g., CERT-2024-001)"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleVerification()}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Label>&nbsp;</Form.Label>
                    <div className="d-grid gap-2">
                      <Button 
                        variant="primary" 
                        onClick={handleVerification}
                        disabled={loading}
                      >
                        {loading ? (
                          <><Spinner size="sm" className="me-2" />Verifying...</>
                        ) : (
                          <><FaSearch className="me-2" />Verify</>  
                        )}
                      </Button>
                    </div>
                  </Col>
                </Row>
                
                <div className="d-flex gap-2 mt-3">
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => setShowQRScanner(true)}
                  >
                    <FaQrcode className="me-1" />Scan QR Code
                  </Button>
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => setShowBulkModal(true)}
                  >
                    <FaCertificate className="me-1" />Bulk Verification
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          {/* Verification Result */}
          {verificationResult && (
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Verification Result</h5>
                <div>
                  {getStatusBadge(verificationResult.verificationStatus)}
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="ms-2"
                    onClick={() => setShowDetails(true)}
                  >
                    <FaEye className="me-1" />View Details
                  </Button>
                  <Button 
                    variant="outline-success" 
                    size="sm" 
                    className="ms-2"
                    onClick={downloadVerificationReport}
                  >
                    <FaDownload className="me-1" />Download Report
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {verificationResult.verificationStatus === 'verified' ? (
                  <div>
                    <Alert variant="success">
                      <FaCheck className="me-2" />
                      <strong>Certificate Verified Successfully!</strong>
                      <br />
                      This certificate is authentic and valid.
                    </Alert>
                    <Row>
                      <Col md={6}>
                        <p><strong>Student:</strong> {verificationResult.studentName}</p>
                        <p><strong>Course:</strong> {verificationResult.courseName}</p>
                        <p><strong>Grade:</strong> {verificationResult.grade}</p>
                      </Col>
                      <Col md={6}>
                        <p><strong>Issue Date:</strong> {new Date(verificationResult.issueDate).toLocaleDateString()}</p>
                        <p><strong>Expiry Date:</strong> {new Date(verificationResult.expiryDate).toLocaleDateString()}</p>
                        <p><strong>Institution:</strong> {verificationResult.institution}</p>
                      </Col>
                    </Row>
                  </div>
                ) : verificationResult.verificationStatus === 'invalid' ? (
                  <Alert variant="warning">
                    <FaExclamationTriangle className="me-2" />
                    <strong>Certificate Expired or Invalid!</strong>
                    <br />
                    This certificate is no longer valid.
                  </Alert>
                ) : (
                  <Alert variant="danger">
                    <FaTimes className="me-2" />
                    <strong>Certificate Not Found!</strong>
                    <br />
                    The verification code you entered does not match any certificate in our database.
                  </Alert>
                )}
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col lg={4}>
          {/* Recent Verifications */}
          <Card className="mb-4">
            <Card.Header>
              <h6 className="mb-0"><FaInfoCircle className="me-2" />Recent Verifications</h6>
            </Card.Header>
            <Card.Body>
              {recentVerifications.length > 0 ? (
                <div className="recent-verifications">
                  {recentVerifications.map((verification, index) => (
                    <div key={index} className="verification-item mb-2 p-2 border rounded">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <small className="text-muted">{verification.code}</small>
                          <br />
                          <small>{verification.studentName}</small>
                        </div>
                        {getStatusBadge(verification.status)}
                      </div>
                      <small className="text-muted">
                        {new Date(verification.timestamp).toLocaleString()}
                      </small>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center">No recent verifications</p>
              )}
            </Card.Body>
          </Card>

          {/* Quick Actions */}
          <Card>
            <Card.Header>
              <h6 className="mb-0">Quick Actions</h6>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant="outline-primary" size="sm">
                  <FaQrcode className="me-2" />Generate QR Code
                </Button>
                <Button variant="outline-secondary" size="sm">
                  <FaDownload className="me-2" />Export Verification Log
                </Button>
                <Button variant="outline-info" size="sm">
                  <FaInfoCircle className="me-2" />Verification Guidelines
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Certificate Details Modal */}
      <Modal show={showDetails} onHide={() => setShowDetails(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Certificate Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {verificationResult && verificationResult.verificationStatus === 'verified' && (
            <div>
              <Row>
                <Col md={6}>
                  <h6>Certificate Information</h6>
                  <Table borderless size="sm">
                    <tbody>
                      <tr>
                        <td><strong>Certificate ID:</strong></td>
                        <td>{verificationResult.id}</td>
                      </tr>
                      <tr>
                        <td><strong>Student Name:</strong></td>
                        <td>{verificationResult.studentName}</td>
                      </tr>
                      <tr>
                        <td><strong>Course Name:</strong></td>
                        <td>{verificationResult.courseName}</td>
                      </tr>
                      <tr>
                        <td><strong>Grade:</strong></td>
                        <td>{verificationResult.grade}</td>
                      </tr>
                      <tr>
                        <td><strong>Instructor:</strong></td>
                        <td>{verificationResult.instructor}</td>
                      </tr>
                      <tr>
                        <td><strong>Institution:</strong></td>
                        <td>{verificationResult.institution}</td>
                      </tr>
                    </tbody>
                  </Table>
                </Col>
                <Col md={6}>
                  <h6>Verification Details</h6>
                  <Table borderless size="sm">
                    <tbody>
                      <tr>
                        <td><strong>Issue Date:</strong></td>
                        <td>{new Date(verificationResult.issueDate).toLocaleDateString()}</td>
                      </tr>
                      <tr>
                        <td><strong>Expiry Date:</strong></td>
                        <td>{new Date(verificationResult.expiryDate).toLocaleDateString()}</td>
                      </tr>
                      <tr>
                        <td><strong>Verification Count:</strong></td>
                        <td>{verificationResult.verificationCount}</td>
                      </tr>
                      <tr>
                        <td><strong>Blockchain Hash:</strong></td>
                        <td className="text-break">{verificationResult.blockchainHash}</td>
                      </tr>
                      <tr>
                        <td><strong>Credential URL:</strong></td>
                        <td>
                          <a href={verificationResult.credentialUrl} target="_blank" rel="noopener noreferrer">
                            View Certificate
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </Col>
              </Row>
              
              <h6 className="mt-3">Skills Acquired</h6>
              <div>
                {verificationResult.skills.map((skill, index) => (
                  <Badge key={index} bg="secondary" className="me-2 mb-2">{skill}</Badge>
                ))}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetails(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Bulk Verification Modal */}
      <Modal show={showBulkModal} onHide={() => setShowBulkModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Bulk Certificate Verification</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Verification Codes (one per line)</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              placeholder="CERT-2024-001\nCERT-2024-002\nCERT-2023-999"
              value={bulkVerification}
              onChange={(e) => setBulkVerification(e.target.value)}
            />
          </Form.Group>
          
          <Button variant="primary" onClick={handleBulkVerification} className="mb-3">
            <FaSearch className="me-2" />Verify All
          </Button>
          
          {bulkResults.length > 0 && (
            <div>
              <h6>Verification Results</h6>
              <Table striped bordered hover size="sm">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Status</th>
                    <th>Student</th>
                    <th>Course</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkResults.map((result, index) => (
                    <tr key={index}>
                      <td>{result.code}</td>
                      <td>{getStatusBadge(result.status)}</td>
                      <td>{result.studentName}</td>
                      <td>{result.courseName}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBulkModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CertificateVerificationTool;