import React, { useState, useRef } from 'react';
import { 
  Container, Card, Form, Button, Alert, 
  Spinner, Table, Badge, ProgressBar, Tabs, Tab
} from 'react-bootstrap';
import { FaUpload, FaDownload, FaTrash, FaCheck, FaExclamationTriangle } from 'react-icons/fa';
import './BatchCertificateGenerator.css';

// Mock data for development
const mockData = {
  BatchCertificateGenerator_csvTemplateHeaders: [
    { label: 'Student Email', key: 'email' },
    { label: 'Student Name', key: 'name' },
    { label: 'Certificate Title', key: 'certificateTitle' },
    { label: 'Completion Date', key: 'completionDate' },
    { label: 'Expiration Date', key: 'expirationDate' }
  ],
  BatchCertificateGenerator_csvTemplateData: [
    {
      email: 'student1@example.com',
      name: 'John Doe',
      certificateTitle: 'Advanced Web Development',
      completionDate: '2025-05-15',
      expirationDate: '2028-05-15'
    },
    {
      email: 'student2@example.com',
      name: 'Jane Smith',
      certificateTitle: 'Digital Marketing Mastery',
      completionDate: '2025-05-16',
      expirationDate: '2028-05-16'
    }
  ],
  BatchCertificateGenerator_batches: [
    {
      id: 'batch-123',
      name: 'Web Development Certificates - May 2025',
      status: 'completed',
      totalCertificates: 45,
      completedCertificates: 45,
      createdAt: '2025-05-15T10:30:00Z',
      verifiedOnBlockchain: true
    },
    {
      id: 'batch-124',
      name: 'Digital Marketing Certificates - May 2025',
      status: 'processing',
      totalCertificates: 32,
      completedCertificates: 18,
      createdAt: '2025-05-16T14:20:00Z',
      verifiedOnBlockchain: false
    }
  ]
};

// Batch Certificate Generator Component
const BatchCertificateGenerator = () => {
  // State for file upload
  const [file, setFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  
  // State for batches
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState(null);
  
  // State for batch verification
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [verificationSuccess, setVerificationSuccess] = useState('');
  
  // State for polling
  const [polling, setPolling] = useState(false);
  
  // CSV template data
  const csvTemplateHeaders = mockData.BatchCertificateGenerator_csvTemplateHeaders;
  const csvTemplateData = mockData.BatchCertificateGenerator_csvTemplateData;
  
  // File input ref
  const fileInputRef = useRef(null);
  
  // Handle file change
  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setUploadError('');
    }
  };
  
  // Handle file upload
  const handleUpload = (e) => {
    e.preventDefault();
    
    if (!file) {
      setUploadError('Please select a file to upload');
      return;
    }
    
    // Validate file type
    if (!file.name.endsWith('.csv')) {
      setUploadError('Only CSV files are allowed');
      return;
    }
    
    setUploading(true);
    setUploadError('');
    
    // Simulate file upload
    setTimeout(() => {
      try {
        // Mock successful upload
        const newBatchId = 'batch-' + Math.floor(Math.random() * 1000);
        
        // Add new batch to the list
        const newBatch = {
          id: newBatchId,
          name: file.name.replace('.csv', ''),
          status: 'processing',
          totalCertificates: Math.floor(Math.random() * 50) + 10,
          completedCertificates: 0,
          createdAt: new Date().toISOString(),
          verifiedOnBlockchain: false
        };
        
        setBatches(prevBatches => [newBatch, ...prevBatches]);
        setSelectedBatch(newBatch);
        setFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        
        setUploadSuccess('File uploaded successfully. Processing certificates...');
        setUploading(false);
        
        // Start polling for status updates
        startPolling(newBatchId);
      } catch (error) {
        setUploadError('Error uploading file: ' + error.message);
        setUploading(false);
      }
    }, 2000);
  };
  
  // Start polling for batch status
  const startPolling = (id) => {
    setPolling(true);
    
    // Simulate polling
    const interval = setInterval(() => {
      // Check batch status
      checkBatchStatus(id);
      
      // Stop polling after batch is complete (in a real app, this would be based on the API response)
      const batch = batches.find(b => b.id === id);
      if (batch && batch.status === 'completed') {
        clearInterval(interval);
        setPolling(false);
      }
    }, 3000);
    
    // Cleanup
    return () => {
      clearInterval(interval);
      setPolling(false);
    };
  };
  
  // Check batch status
  const checkBatchStatus = (id) => {
    // In a real app, this would make an API call
    setBatches(prevBatches => 
      prevBatches.map(batch => {
        if (batch.id === id && batch.status === 'processing') {
          const completedCertificates = Math.min(
            batch.totalCertificates, 
            batch.completedCertificates + Math.floor(Math.random() * 5) + 1
          );
          
          return {
            ...batch,
            completedCertificates,
            status: completedCertificates >= batch.totalCertificates ? 'completed' : 'processing'
          };
        }
        return batch;
      })
    );
  };
  
  // Load certificates
  const loadCertificates = () => {
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      // Mock data
      setBatches(mockData.BatchCertificateGenerator_batches);
      setLoading(false);
    }, 1000);
  };
  
  // Load certificates on component mount
  React.useEffect(() => {
    loadCertificates();
  }, []);
  
  // Verify batch on blockchain
  const verifyBatchOnBlockchain = () => {
    if (!selectedBatch) return;
    
    setVerifying(true);
    setVerificationError('');
    setVerificationSuccess('');
    
    // Simulate verification
    setTimeout(() => {
      try {
        // Mock successful verification
        setBatches(prevBatches => 
          prevBatches.map(batch => 
            batch.id === selectedBatch.id 
              ? { ...batch, verifiedOnBlockchain: true } 
              : batch
          )
        );
        
        setVerificationSuccess('Batch successfully verified on blockchain!');
        setVerifying(false);
      } catch (error) {
        setVerificationError('Error verifying batch: ' + error.message);
        setVerifying(false);
      }
    }, 3000);
  };
  
  // Delete batch
  const deleteBatch = (id) => {
    if (window.confirm('Are you sure you want to delete this batch? This action cannot be undone.')) {
      // In a real app, this would make an API call
      setBatches(prevBatches => prevBatches.filter(batch => batch.id !== id));
      
      if (selectedBatch && selectedBatch.id === id) {
        setSelectedBatch(null);
      }
    }
  };
  
  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'processing':
        return <Badge bg="warning">Processing</Badge>;
      case 'failed':
        return <Badge bg="danger">Failed</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };
  
  // Download CSV template
  const downloadTemplate = () => {
    // In a real app, this would generate a CSV file
    // For this mock, we'll just show an alert
    alert('CSV template downloaded!');
  };
  
  return (
    <Container className="batch-certificate-generator py-4">
      <h1 className="mb-4">Batch Certificate Generator</h1>
      
      <Tabs defaultActiveKey="generate" id="certificate-batch-tabs" className="mb-4">
        <Tab eventKey="generate" title="Generate Certificates">
          <Card className="mb-4">
            <Card.Header>Upload CSV File</Card.Header>
            <Card.Body>
              <p>
                Upload a CSV file with student information to generate certificates in batch.
                Make sure your CSV file follows the required format.
              </p>
              
              <Button 
                variant="outline-primary" 
                className="mb-3"
                onClick={downloadTemplate}
              >
                <FaDownload className="me-2" /> Download CSV Template
              </Button>
              
              {uploadSuccess && (
                <Alert variant="success" className="mb-3">
                  {uploadSuccess}
                </Alert>
              )}
              
              {uploadError && (
                <Alert variant="danger" className="mb-3">
                  {uploadError}
                </Alert>
              )}
              
              <Form onSubmit={handleUpload}>
                <Form.Group controlId="certificateBatchFile" className="mb-3">
                  <Form.Label>Select CSV File</Form.Label>
                  <Form.Control 
                    type="file" 
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    accept=".csv"
                    disabled={uploading}
                  />
                  <Form.Text className="text-muted">
                    Only CSV files are accepted.
                  </Form.Text>
                </Form.Group>
                
                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={!file || uploading}
                >
                  {uploading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FaUpload className="me-2" /> Upload and Process
                    </>
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>CSV Format Example</Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      {csvTemplateHeaders.map((header, index) => (
                        <th key={index}>{header.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvTemplateData.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {csvTemplateHeaders.map((header, colIndex) => (
                          <td key={colIndex}>{row[header.key]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="manage" title="Manage Batches">
          <Card>
            <Card.Header>Certificate Batches</Card.Header>
            <Card.Body>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-2">Loading certificate batches...</p>
                </div>
              ) : batches.length === 0 ? (
                <div className="text-center py-5">
                  <FaExclamationTriangle size={32} className="text-muted mb-3" />
                  <p>No certificate batches found.</p>
                  <p>Go to the Generate Certificates tab to create your first batch.</p>
                </div>
              ) : (
                <>
                  <div className="table-responsive">
                    <Table hover className="batch-table">
                      <thead>
                        <tr>
                          <th>Batch Name</th>
                          <th>Created</th>
                          <th>Status</th>
                          <th>Progress</th>
                          <th>Blockchain</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {batches.map(batch => (
                          <tr 
                            key={batch.id} 
                            className={selectedBatch && selectedBatch.id === batch.id ? 'selected' : ''}
                            onClick={() => setSelectedBatch(batch)}
                          >
                            <td>{batch.name}</td>
                            <td>{new Date(batch.createdAt).toLocaleDateString()}</td>
                            <td>{getStatusBadge(batch.status)}</td>
                            <td>
                              <ProgressBar 
                                now={Math.round((batch.completedCertificates / batch.totalCertificates) * 100)} 
                                label={`${batch.completedCertificates}/${batch.totalCertificates}`}
                                variant={batch.status === 'completed' ? 'success' : 'primary'}
                              />
                            </td>
                            <td>
                              {batch.verifiedOnBlockchain ? (
                                <Badge bg="success">
                                  <FaCheck className="me-1" /> Verified
                                </Badge>
                              ) : (
                                <Badge bg="secondary">Not Verified</Badge>
                              )}
                            </td>
                            <td>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteBatch(batch.id);
                                }}
                              >
                                <FaTrash />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                  
                  {selectedBatch && (
                    <Card className="mt-4">
                      <Card.Header>Batch Details: {selectedBatch.name}</Card.Header>
                      <Card.Body>
                        <div className="d-flex justify-content-between mb-3">
                          <div>
                            <p><strong>Status:</strong> {getStatusBadge(selectedBatch.status)}</p>
                            <p><strong>Created:</strong> {new Date(selectedBatch.createdAt).toLocaleString()}</p>
                            <p><strong>Certificates:</strong> {selectedBatch.completedCertificates}/{selectedBatch.totalCertificates}</p>
                          </div>
                          <div>
                            {selectedBatch.status === 'completed' && !selectedBatch.verifiedOnBlockchain && (
                              <>
                                {verificationError && (
                                  <Alert variant="danger" className="mb-3">
                                    {verificationError}
                                  </Alert>
                                )}
                                
                                {verificationSuccess && (
                                  <Alert variant="success" className="mb-3">
                                    {verificationSuccess}
                                  </Alert>
                                )}
                                
                                <Button 
                                  variant="primary"
                                  onClick={verifyBatchOnBlockchain}
                                  disabled={verifying}
                                >
                                  {verifying ? (
                                    <>
                                      <Spinner
                                        as="span"
                                        animation="border"
                                        size="sm"
                                        role="status"
                                        aria-hidden="true"
                                        className="me-2"
                                      />
                                      Verifying on Blockchain...
                                    </>
                                  ) : (
                                    <>Verify on Blockchain</>
                                  )}
                                </Button>
                              </>
                            )}
                            
                            {selectedBatch.status === 'completed' && (
                              <Button 
                                variant="success"
                                className="ms-2"
                              >
                                <FaDownload className="me-2" /> Download All Certificates
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {selectedBatch.status === 'processing' && (
                          <div className="mt-3">
                            <p>Certificate generation in progress...</p>
                            <ProgressBar 
                              animated
                              now={Math.round((selectedBatch.completedCertificates / selectedBatch.totalCertificates) * 100)} 
                              label={`${Math.round((selectedBatch.completedCertificates / selectedBatch.totalCertificates) * 100)}%`}
                            />
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  )}
                </>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default BatchCertificateGenerator;
