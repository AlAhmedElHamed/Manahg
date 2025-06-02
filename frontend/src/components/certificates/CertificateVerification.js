import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import api from '../../utils/api';

const CertificateVerification = () => {
  const [certificateId, setCertificateId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    setLoading(true);
    setError(null);
    setVerificationResult(null);

    try {
      const response = await api.get(`/api/certificates/verify/${certificateId}`);
      setVerificationResult(response.data);
    } catch (err) {
      console.error('Certificate verification failed:', err);
      setError(err.response?.data?.message || 'Certificate verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm">
            <Card.Header as="h4" className="text-center bg-primary text-white">
              Certificate Verification
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleVerify}>
                <Form.Group className="mb-3">
                  <Form.Label>Certificate ID</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter certificate ID"
                    value={certificateId}
                    onChange={(e) => setCertificateId(e.target.value)}
                    required
                  />
                  <Form.Text className="text-muted">
                    Enter the unique ID found on the certificate you want to verify.
                  </Form.Text>
                </Form.Group>

                {error && <Alert variant="danger">{error}</Alert>}

                <div className="d-grid">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={loading}
                  >
                    {loading ? 'Verifying...' : 'Verify Certificate'}
                  </Button>
                </div>
              </Form>

              {verificationResult && (
                <div className="mt-4">
                  <Alert variant={verificationResult.valid ? "success" : "danger"}>
                    {verificationResult.valid ? "Certificate is valid!" : "Certificate is invalid!"}
                  </Alert>
                  
                  {verificationResult.valid && verificationResult.certificate && (
                    <Card className="mt-3">
                      <Card.Body>
                        <h5>Certificate Details</h5>
                        <p><strong>Student:</strong> {verificationResult.certificate.studentName}</p>
                        <p><strong>Course:</strong> {verificationResult.certificate.courseName}</p>
                        <p><strong>Issue Date:</strong> {new Date(verificationResult.certificate.issueDate).toLocaleDateString()}</p>
                        {verificationResult.certificate.completionDate && (
                          <p><strong>Completion Date:</strong> {new Date(verificationResult.certificate.completionDate).toLocaleDateString()}</p>
                        )}
                      </Card.Body>
                    </Card>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CertificateVerification;
