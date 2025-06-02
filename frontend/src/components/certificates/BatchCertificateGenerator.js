import React, { useState, useRef } from 'react';
import { 
  Container, Card, Form, Button, Alert, 
  Spinner, Table, Badge, ProgressBar, Tabs, Tab
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CSVLink } from 'react-csv';
import './BatchCertificateGenerator.css';

/**
 * Batch Certificate Generator Component
 * 
 * Allows instructors to generate certificates in batch for a course
 */
const BatchCertificateGenerator = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  // State for file upload
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  
  // State for batch processing
  const [batchId, setBatchId] = useState('');
  const [batchStatus, setBatchStatus] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(false);
  const [certificateError, setCertificateError] = useState('');
  
  // State for batch verification
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [verificationSuccess, setVerificationSuccess] = useState('');
  
  // State for polling
  const [polling, setPolling] = useState(false);
  
  // CSV template headers
  const csvTemplateHeaders = [
    { label: 'email', key: 'email' },
    { label: 'name', key: 'name' },
    { label: 'completionDate', key: 'completionDate' },
    { label: 'grade', key: 'grade' },
    { label: 'title', key: 'title' },
    { label: 'issuerTitle', key: 'issuerTitle' },
    { label: 'expirationDate', key: 'expirationDate' }
  ];
  
  // CSV template data
  const csvTemplateData = [
    {
      email: 'student1@example.com',
      name: 'John Doe',
      completionDate: '2023-05-15',
      grade: 'A',
      title: 'Certificate of Completion',
      issuerTitle: 'Instructor',
      expirationDate: '2024-05-15'
    },
    {
      email: 'student2@example.com',
      name: 'Jane Smith',
      completionDate: '2023-05-16',
      grade: 'B+',
      title: '',
      issuerTitle: '',
      expirationDate: ''
    }
  ];
  
  // Handle file change
  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setUploadError('');
    }
  };
  
  // Handle file upload
  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setUploadError('Please select a CSV file');
      return;
    }
    
    try {
      setUploading(true);
      setUploadError('');
      
      const formData = new FormData();
      formData.append('csvFile', file);
      
      const response = await axios.post(
        `/api/courses/${courseId}/certificates/batch`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      setUploading(false);
      setUploadSuccess('Batch certificate generation started successfully!');
      setBatchId(response.data.batchId);
      
      // Start polling for batch status
      startPolling(response.data.batchId);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setFile(null);
    } catch (err) {
      console.error('Error uploading CSV file:', err);
      setUploadError(err.response?.data?.message || 'Failed to upload CSV file');
      setUploading(false);
    }
  };
  
  // Start polling for batch status
  const startPolling = (id) => {
    setPolling(true);
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/certificates/batch/${id}/status`);
        setBatchStatus(response.data);
        
        // If batch is completed, stop polling
        if (response.data.status === 'completed') {
          clearInterval(interval);
          setPolling(false);
          
          // Load certificates
          loadCertificates(id);
        }
      } catch (err) {
        console.error('Error polling batch status:', err);
        clearInterval(interval);
        setPolling(false);
      }
    }, 5000); // Poll every 5 seconds
    
    // Initial status check
    checkBatchStatus(id);
  };
  
  // Check batch status
  const checkBatchStatus = async (id) => {
    try {
      const response = await axios.get(`/api/certificates/batch/${id}/status`);
      setBatchStatus(response.data);
      
      // If batch is completed, load certificates
      if (response.data.status === 'completed') {
        setPolling(false);
        loadCertificates(id);
      }
    } catch (err) {
      console.error('Error checking batch status:', err);
    }
  };
  
  // Load certificates
  const loadCertificates = async (id) => {
    try {
      setLoadingCertificates(true);
      setCertificateError('');
      
      const response = await axios.get(`/api/certificates/batch/${id}`);
      setCertificates(response.data.certificates);
      
      setLoadingCertificates(false);
    } catch (err) {
      console.error('Error loading certificates:', err);
      setCertificateError(err.response?.data?.message || 'Failed to load certificates');
      setLoadingCertificates(false);
    }
  };
  
  // Verify batch on blockchain
  const verifyBatchOnBlockchain = async () => {
    try {
      setVerifying(true);
      setVerificationError('');
      
      await axios.post(`/api/certificates/batch/${batchId}/verify`);
      
      setVerifying(false);
      setVerificationSuccess('Blockchain verification process started. This may take some time.');
      
      // Start polling for verification status
      startPolling(batchId);
    } catch (err) {
      console.error('Error verifying batch on blockchain:', err);
      setVerificationError(err.response?.data?.message || 'Failed to verify batch on blockchain');
      setVerifying(false);
    }
  };
  
  // Delete batch
  const deleteBatch = async () => {
    if (!window.confirm('Are you sure you want to delete this batch? This action cannot be undone.')) {
      return;
    }
    
    try {
      await axios.delete(`/api/certificates/batch/${batchId}`);
      
      // Reset state
      setBatchId('');
      setBatchStatus(null);
      setCertificates([]);
      setUploadSuccess('');
      setVerificationSuccess('');
    } catch (err) {
      console.error('Error deleting batch:', err);
      alert(err.response?.data?.message || 'Failed to delete batch');
    }
  };
  
  return (
    <Container className="batch-certificate-generator py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Batch Certificate Generator</h1>
        <Button variant="outline-secondary" onClick={() => navigate(`/courses/${courseId}`)}>
          Back to Course
        </Button>
      </div>
      
      <Tabs defaultActiveKey="upload" className="mb-4">
        <Tab eventKey="upload" title="Upload CSV">
          <Card>
            <Card.Body>
              <h5 className="mb-3">Upload Student Data</h5>
              
              <p>
                Upload a CSV file containing student information to generate certificates in batch.
                The CSV file should include the following columns:
              </p>
              
              <ul className="csv-requirements">
                <li><strong>email</strong> (required) - Student's email address</li>
                <li><strong>name</strong> (required) - Student's full name</li>
                <li><strong>completionDate</strong> (optional) - Date of course completion (YYYY-MM-DD)</li>
                <li><strong>grade</strong> (optional) - Student's grade</li>
                <li><strong>title</strong> (optional) - Certificate title (defaults to course title)</li>
                <li><strong>issuerTitle</strong> (optional) - Your title as the issuer</li>
                <li><strong>expirationDate</strong> (optional) - Certificate expiration date (YYYY-MM-DD)</li>
              </ul>
              
              <div className="template-download mb-4">
                <p className="mb-2">Download a template CSV file to get started:</p>
                <CSVLink
                  data={csvTemplateData}
                  headers={csvTemplateHeaders}
                  filename="certificate_template.csv"
                  className="btn btn-outline-primary btn-sm"
                >
                  <i className="fas fa-download me-2"></i>
                  Download Template
                </CSVLink>
              </div>
              
              {uploadError && <Alert variant="danger">{uploadError}</Alert>}
              {uploadSuccess && <Alert variant="success">{uploadSuccess}</Alert>}
              
              <Form onSubmit={handleUpload}>
                <Form.Group className="mb-3">
                  <Form.Label>CSV File</Form.Label>
                  <Form.Control
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    disabled={uploading || batchId}
                  />
                  <Form.Text className="text-muted">
                    Only CSV files are accepted.
                  </Form.Text>
                </Form.Group>
                
                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={!file || uploading || batchId}
                >
                  {uploading ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" className="me-2" />
                      Uploading...
                    </>
                  ) : (
                    'Upload and Generate Certificates'
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="status" title="Batch Status" disabled={!batchId}>
          <Card>
            <Card.Body>
              <h5 className="mb-3">Batch Processing Status</h5>
              
              {!batchStatus ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading batch status...</p>
                </div>
              ) : (
                <>
                  <div className="batch-info mb-4">
                    <div className="info-item">
                      <span className="info-label">Batch ID:</span>
                      <span className="info-value">{batchStatus.batchId}</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Status:</span>
                      <span className="info-value">
                        {batchStatus.status === 'completed' ? (
                          <Badge bg="success">Completed</Badge>
                        ) : (
                          <Badge bg="warning">In Progress</Badge>
                        )}
                      </span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Total Certificates:</span>
                      <span className="info-value">{batchStatus.totalCertificates}</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Verified Certificates:</span>
                      <span className="info-value">{batchStatus.verifiedCertificates}</span>
                    </div>
                  </div>
                  
                  <div className="progress-container mb-4">
                    <p className="mb-2">Verification Progress:</p>
                    <ProgressBar 
                      now={batchStatus.completionPercentage} 
                      label={`${batchStatus.completionPercentage}%`}
                      variant={batchStatus.status === 'completed' ? 'success' : 'primary'}
                    />
                  </div>
                  
                  {verificationError && <Alert variant="danger">{verificationError}</Alert>}
                  {verificationSuccess && <Alert variant="success">{verificationSuccess}</Alert>}
                  
                  <div className="d-flex">
                    <Button 
                      variant="primary" 
                      className="me-2"
                      onClick={verifyBatchOnBlockchain}
                      disabled={verifying || batchStatus.status === 'completed' || polling}
                    >
                      {verifying ? (
                        <>
                          <Spinner as="span" animation="border" size="sm" className="me-2" />
                          Verifying...
                        </>
                      ) : (
                        'Verify on Blockchain'
                      )}
                    </Button>
                    
                    <Button 
                      variant="outline-secondary" 
                      className="me-2"
                      onClick={() => checkBatchStatus(batchId)}
                      disabled={polling}
                    >
                      Refresh Status
                    </Button>
                    
                    <Button 
                      variant="outline-danger"
                      onClick={deleteBatch}
                      disabled={polling}
                    >
                      Delete Batch
                    </Button>
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="certificates" title="Certificates" disabled={!batchId}>
          <Card>
            <Card.Body>
              <h5 className="mb-3">Generated Certificates</h5>
              
              {certificateError && <Alert variant="danger">{certificateError}</Alert>}
              
              {loadingCertificates ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading certificates...</p>
                </div>
              ) : certificates.length === 0 ? (
                <Alert variant="info">
                  No certificates found for this batch. They may still be processing.
                </Alert>
              ) : (
                <div className="certificate-table-container">
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Certificate ID</th>
                        <th>Recipient</th>
                        <th>Issue Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certificates.map(certificate => (
                        <tr key={certificate._id}>
                          <td>{certificate.certificateId}</td>
                          <td>
                            {certificate.recipientName}
                            <div className="text-muted small">
                              {certificate.userId?.email}
                            </div>
                          </td>
                          <td>{new Date(certificate.issueDate).toLocaleDateString()}</td>
                          <td>
                            {certificate.blockchainVerified ? (
                              <Badge bg="success">Verified</Badge>
                            ) : (
                              <Badge bg="warning">Pending</Badge>
                            )}
                          </td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => window.open(`/certificates/${certificate.certificateId}`, '_blank')}
                            >
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default BatchCertificateGenerator;
