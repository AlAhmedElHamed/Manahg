import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Modal, Alert, ProgressBar, Badge, Dropdown, InputGroup, Tabs, Tab } from 'react-bootstrap';
import { FaCertificate, FaUpload, FaDownload, FaPlay, FaPause, FaStop, FaCheck, FaTimes, FaExclamationTriangle, FaFileExport, FaEye, FaEdit, FaTrash, FaCopy, FaUsers, FaCalendar, FaFileAlt, FaImage, FaCode, FaSearch, FaFilter } from 'react-icons/fa';
import './BatchCertificateGeneratorTool.css';

const BatchCertificateGeneratorTool = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [recipients, setRecipients] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [generationJobs, setGenerationJobs] = useState([]);
  const [currentJob, setCurrentJob] = useState(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [uploadMethod, setUploadMethod] = useState('file'); // 'file' or 'manual'
  const [manualRecipient, setManualRecipient] = useState({
    name: '',
    email: '',
    course: '',
    completionDate: '',
    grade: '',
    additionalFields: {}
  });
  const [templateForm, setTemplateForm] = useState({
    name: '',
    description: '',
    orientation: 'landscape',
    size: 'A4',
    backgroundColor: '#ffffff',
    borderColor: '#000000',
    textColor: '#000000'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);

  // Mock data for demonstration
  const mockTemplates = [
    {
      id: 'template-001',
      name: 'Classic Certificate',
      description: 'Traditional certificate design with elegant borders',
      orientation: 'landscape',
      size: 'A4',
      backgroundColor: '#ffffff',
      borderColor: '#d4af37',
      textColor: '#000000',
      preview: '/api/placeholder/400/300',
      fields: [
        { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
        { name: 'courseName', label: 'Course Name', type: 'text', required: true },
        { name: 'completionDate', label: 'Completion Date', type: 'date', required: true },
        { name: 'instructorName', label: 'Instructor Name', type: 'text', required: false },
        { name: 'grade', label: 'Grade', type: 'text', required: false }
      ],
      createdAt: '2024-01-15',
      usageCount: 45
    },
    {
      id: 'template-002',
      name: 'Modern Certificate',
      description: 'Clean, modern design with minimalist styling',
      orientation: 'landscape',
      size: 'A4',
      backgroundColor: '#f8f9fa',
      borderColor: '#007bff',
      textColor: '#212529',
      preview: '/api/placeholder/400/300',
      fields: [
        { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
        { name: 'courseName', label: 'Course Name', type: 'text', required: true },
        { name: 'completionDate', label: 'Completion Date', type: 'date', required: true },
        { name: 'score', label: 'Score', type: 'number', required: false }
      ],
      createdAt: '2024-01-10',
      usageCount: 32
    },
    {
      id: 'template-003',
      name: 'Professional Certificate',
      description: 'Corporate-style certificate for professional courses',
      orientation: 'portrait',
      size: 'A4',
      backgroundColor: '#ffffff',
      borderColor: '#28a745',
      textColor: '#000000',
      preview: '/api/placeholder/300/400',
      fields: [
        { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
        { name: 'courseName', label: 'Course Name', type: 'text', required: true },
        { name: 'completionDate', label: 'Completion Date', type: 'date', required: true },
        { name: 'organizationName', label: 'Organization', type: 'text', required: true },
        { name: 'credentialId', label: 'Credential ID', type: 'text', required: false }
      ],
      createdAt: '2024-01-05',
      usageCount: 78
    }
  ];

  const mockJobs = [
    {
      id: 'job-001',
      name: 'React Course Certificates - Batch 1',
      templateId: 'template-001',
      templateName: 'Classic Certificate',
      status: 'completed',
      totalRecipients: 25,
      processedRecipients: 25,
      successCount: 24,
      errorCount: 1,
      createdAt: '2024-01-15T10:30:00Z',
      completedAt: '2024-01-15T10:35:00Z',
      downloadUrl: '/downloads/react-certificates-batch1.zip',
      errors: [
        { recipient: 'john.doe@example.com', error: 'Invalid email format' }
      ]
    },
    {
      id: 'job-002',
      name: 'Data Science Certificates',
      templateId: 'template-002',
      templateName: 'Modern Certificate',
      status: 'processing',
      totalRecipients: 50,
      processedRecipients: 32,
      successCount: 31,
      errorCount: 1,
      createdAt: '2024-01-15T14:20:00Z',
      completedAt: null,
      downloadUrl: null,
      errors: [
        { recipient: 'invalid@email', error: 'Invalid email format' }
      ]
    },
    {
      id: 'job-003',
      name: 'Web Development Certificates',
      templateId: 'template-003',
      templateName: 'Professional Certificate',
      status: 'failed',
      totalRecipients: 15,
      processedRecipients: 5,
      successCount: 0,
      errorCount: 5,
      createdAt: '2024-01-15T09:15:00Z',
      completedAt: '2024-01-15T09:20:00Z',
      downloadUrl: null,
      errors: [
        { recipient: 'user1@example.com', error: 'Template rendering failed' },
        { recipient: 'user2@example.com', error: 'Missing required field: courseName' },
        { recipient: 'user3@example.com', error: 'Invalid date format' },
        { recipient: 'user4@example.com', error: 'Template rendering failed' },
        { recipient: 'user5@example.com', error: 'Missing required field: recipientName' }
      ]
    }
  ];

  useEffect(() => {
    // Simulate API calls
    setTemplates(mockTemplates);
    setGenerationJobs(mockJobs);
  }, []);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Simulate CSV parsing
      const mockRecipients = [
        {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@example.com',
          course: 'Advanced React Development',
          completionDate: '2024-01-15',
          grade: 'A+',
          score: '95'
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          course: 'Advanced React Development',
          completionDate: '2024-01-15',
          grade: 'A',
          score: '88'
        },
        {
          id: 3,
          name: 'Bob Johnson',
          email: 'bob.johnson@example.com',
          course: 'Advanced React Development',
          completionDate: '2024-01-15',
          grade: 'B+',
          score: '82'
        }
      ];
      setRecipients(mockRecipients);
    }
  };

  const addManualRecipient = () => {
    if (manualRecipient.name && manualRecipient.email) {
      const newRecipient = {
        id: Date.now(),
        ...manualRecipient
      };
      setRecipients([...recipients, newRecipient]);
      setManualRecipient({
        name: '',
        email: '',
        course: '',
        completionDate: '',
        grade: '',
        additionalFields: {}
      });
    }
  };

  const removeRecipient = (id) => {
    setRecipients(recipients.filter(r => r.id !== id));
  };

  const startGeneration = () => {
    if (!selectedTemplate || recipients.length === 0) {
      alert('Please select a template and add recipients');
      return;
    }

    const newJob = {
      id: `job-${Date.now()}`,
      name: `Certificate Generation - ${new Date().toLocaleString()}`,
      templateId: selectedTemplate.id,
      templateName: selectedTemplate.name,
      status: 'processing',
      totalRecipients: recipients.length,
      processedRecipients: 0,
      successCount: 0,
      errorCount: 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
      downloadUrl: null,
      errors: []
    };

    setGenerationJobs([newJob, ...generationJobs]);
    setCurrentJob(newJob);
    
    // Simulate processing
    simulateGeneration(newJob);
  };

  const simulateGeneration = (job) => {
    let processed = 0;
    const interval = setInterval(() => {
      processed += Math.floor(Math.random() * 3) + 1;
      
      if (processed >= job.totalRecipients) {
        processed = job.totalRecipients;
        clearInterval(interval);
        
        const updatedJob = {
          ...job,
          status: 'completed',
          processedRecipients: processed,
          successCount: processed - 1,
          errorCount: 1,
          completedAt: new Date().toISOString(),
          downloadUrl: '/downloads/certificates.zip',
          errors: [
            { recipient: 'test@example.com', error: 'Sample error for demonstration' }
          ]
        };
        
        setGenerationJobs(prev => prev.map(j => j.id === job.id ? updatedJob : j));
        setCurrentJob(updatedJob);
      } else {
        const updatedJob = {
          ...job,
          processedRecipients: processed,
          successCount: processed
        };
        
        setGenerationJobs(prev => prev.map(j => j.id === job.id ? updatedJob : j));
        setCurrentJob(updatedJob);
      }
    }, 500);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'processing': { variant: 'primary', label: 'Processing' },
      'completed': { variant: 'success', label: 'Completed' },
      'failed': { variant: 'danger', label: 'Failed' },
      'paused': { variant: 'warning', label: 'Paused' }
    };
    
    const config = statusConfig[status] || { variant: 'secondary', label: status };
    return <Badge bg={config.variant}>{config.label}</Badge>;
  };

  const filteredJobs = generationJobs.filter(job => {
    const matchesSearch = job.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.templateName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || job.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <Container fluid className="batch-certificate-generator">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                <FaCertificate className="me-2 text-primary" />
                Batch Certificate Generator
              </h2>
              <p className="text-muted">Generate certificates for multiple recipients at once</p>
            </div>
            <div className="d-flex gap-2">
              <Button variant="outline-primary" onClick={() => setShowTemplateModal(true)}>
                <FaEdit className="me-2" />Manage Templates
              </Button>
              <Button variant="primary" onClick={startGeneration} disabled={!selectedTemplate || recipients.length === 0}>
                <FaPlay className="me-2" />Start Generation
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="upload" title="Upload Recipients">
          <Row>
            <Col lg={8}>
              <Card className="mb-4">
                <Card.Header>
                  <h5>Add Recipients</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Upload Method</Form.Label>
                    <div className="d-flex gap-3">
                      <Form.Check
                        type="radio"
                        id="upload-file"
                        label="Upload CSV File"
                        checked={uploadMethod === 'file'}
                        onChange={() => setUploadMethod('file')}
                      />
                      <Form.Check
                        type="radio"
                        id="upload-manual"
                        label="Add Manually"
                        checked={uploadMethod === 'manual'}
                        onChange={() => setUploadMethod('manual')}
                      />
                    </div>
                  </Form.Group>

                  {uploadMethod === 'file' ? (
                    <div>
                      <Form.Group className="mb-3">
                        <Form.Label>CSV File</Form.Label>
                        <Form.Control
                          type="file"
                          accept=".csv"
                          onChange={handleFileUpload}
                        />
                        <Form.Text className="text-muted">
                          Upload a CSV file with columns: name, email, course, completionDate, grade
                        </Form.Text>
                      </Form.Group>
                      <Button variant="outline-primary">
                        <FaDownload className="me-2" />Download Sample CSV
                      </Button>
                    </div>
                  ) : (
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Name *</Form.Label>
                          <Form.Control
                            type="text"
                            value={manualRecipient.name}
                            onChange={(e) => setManualRecipient({...manualRecipient, name: e.target.value})}
                            placeholder="Recipient name"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Email *</Form.Label>
                          <Form.Control
                            type="email"
                            value={manualRecipient.email}
                            onChange={(e) => setManualRecipient({...manualRecipient, email: e.target.value})}
                            placeholder="recipient@example.com"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Course</Form.Label>
                          <Form.Control
                            type="text"
                            value={manualRecipient.course}
                            onChange={(e) => setManualRecipient({...manualRecipient, course: e.target.value})}
                            placeholder="Course name"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Completion Date</Form.Label>
                          <Form.Control
                            type="date"
                            value={manualRecipient.completionDate}
                            onChange={(e) => setManualRecipient({...manualRecipient, completionDate: e.target.value})}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Grade</Form.Label>
                          <Form.Control
                            type="text"
                            value={manualRecipient.grade}
                            onChange={(e) => setManualRecipient({...manualRecipient, grade: e.target.value})}
                            placeholder="A+, B, 95%, etc."
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <div className="d-grid">
                          <Button variant="primary" onClick={addManualRecipient} className="mt-4">
                            <FaUsers className="me-2" />Add Recipient
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>

              {recipients.length > 0 && (
                <Card>
                  <Card.Header>
                    <div className="d-flex justify-content-between align-items-center">
                      <h5>Recipients ({recipients.length})</h5>
                      <Button variant="outline-danger" size="sm" onClick={() => setRecipients([])}>
                        <FaTrash className="me-1" />Clear All
                      </Button>
                    </div>
                  </Card.Header>
                  <Card.Body className="p-0">
                    <Table responsive hover className="mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Course</th>
                          <th>Date</th>
                          <th>Grade</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recipients.map(recipient => (
                          <tr key={recipient.id}>
                            <td>{recipient.name}</td>
                            <td>{recipient.email}</td>
                            <td>{recipient.course}</td>
                            <td>{recipient.completionDate}</td>
                            <td>{recipient.grade}</td>
                            <td>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => removeRecipient(recipient.id)}
                              >
                                <FaTrash />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              )}
            </Col>

            <Col lg={4}>
              <Card className="sticky-top">
                <Card.Header>
                  <h5>Select Template</h5>
                </Card.Header>
                <Card.Body>
                  {templates.map(template => (
                    <div
                      key={template.id}
                      className={`template-option ${selectedTemplate?.id === template.id ? 'selected' : ''}`}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <img src={template.preview} alt={template.name} className="template-preview" />
                      <div className="template-info">
                        <h6>{template.name}</h6>
                        <p className="text-muted small">{template.description}</p>
                        <div className="template-meta">
                          <Badge bg="secondary">{template.orientation}</Badge>
                          <Badge bg="secondary" className="ms-1">{template.size}</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {selectedTemplate && (
                    <div className="mt-3">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => setShowPreviewModal(true)}
                        className="w-100"
                      >
                        <FaEye className="me-2" />Preview Template
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="jobs" title="Generation Jobs">
          <Row className="mb-3">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="paused">Paused</option>
              </Form.Select>
            </Col>
          </Row>

          {currentJob && currentJob.status === 'processing' && (
            <Alert variant="info" className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong>Current Job: {currentJob.name}</strong>
                <Badge bg="primary">Processing</Badge>
              </div>
              <ProgressBar 
                now={(currentJob.processedRecipients / currentJob.totalRecipients) * 100}
                label={`${currentJob.processedRecipients}/${currentJob.totalRecipients}`}
                className="mb-2"
              />
              <div className="d-flex gap-2">
                <Button variant="warning" size="sm">
                  <FaPause className="me-1" />Pause
                </Button>
                <Button variant="danger" size="sm">
                  <FaStop className="me-1" />Stop
                </Button>
              </div>
            </Alert>
          )}

          <Card>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0">
                <thead>
                  <tr>
                    <th>Job Name</th>
                    <th>Template</th>
                    <th>Status</th>
                    <th>Progress</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map(job => (
                    <tr key={job.id}>
                      <td>
                        <div>
                          <h6 className="mb-1">{job.name}</h6>
                          <small className="text-muted">
                            {job.totalRecipients} recipients
                          </small>
                        </div>
                      </td>
                      <td>{job.templateName}</td>
                      <td>{getStatusBadge(job.status)}</td>
                      <td>
                        <div>
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <small>{job.processedRecipients}/{job.totalRecipients}</small>
                            <small>{Math.round((job.processedRecipients / job.totalRecipients) * 100)}%</small>
                          </div>
                          <ProgressBar 
                            now={(job.processedRecipients / job.totalRecipients) * 100}
                            size="sm"
                            variant={job.status === 'completed' ? 'success' : job.status === 'failed' ? 'danger' : 'primary'}
                          />
                          {job.errorCount > 0 && (
                            <small className="text-danger">
                              {job.errorCount} error(s)
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <small className="text-muted">
                          {new Date(job.createdAt).toLocaleString()}
                        </small>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => {
                              setCurrentJob(job);
                              setShowJobModal(true);
                            }}
                          >
                            <FaEye />
                          </Button>
                          {job.downloadUrl && (
                            <Button
                              variant="outline-success"
                              size="sm"
                              onClick={() => window.open(job.downloadUrl)}
                            >
                              <FaDownload />
                            </Button>
                          )}
                          <Dropdown>
                            <Dropdown.Toggle variant="outline-secondary" size="sm">
                              •••
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item>
                                <FaCopy className="me-2" />Duplicate
                              </Dropdown.Item>
                              <Dropdown.Item className="text-danger">
                                <FaTrash className="me-2" />Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          {filteredJobs.length === 0 && (
            <div className="text-center py-5">
              <FaFileAlt size={64} className="text-muted mb-3" />
              <h5 className="text-muted">No generation jobs found</h5>
              <p className="text-muted">Start by uploading recipients and generating certificates</p>
            </div>
          )}
        </Tab>
      </Tabs>

      {/* Template Preview Modal */}
      <Modal show={showPreviewModal} onHide={() => setShowPreviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Template Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTemplate && (
            <div className="text-center">
              <img 
                src={selectedTemplate.preview} 
                alt={selectedTemplate.name}
                className="img-fluid border"
                style={{ maxHeight: '500px' }}
              />
              <div className="mt-3">
                <h5>{selectedTemplate.name}</h5>
                <p className="text-muted">{selectedTemplate.description}</p>
                <div className="d-flex justify-content-center gap-2">
                  <Badge bg="secondary">{selectedTemplate.orientation}</Badge>
                  <Badge bg="secondary">{selectedTemplate.size}</Badge>
                  <Badge bg="secondary">Used {selectedTemplate.usageCount} times</Badge>
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPreviewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Job Details Modal */}
      <Modal show={showJobModal} onHide={() => setShowJobModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Job Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentJob && (
            <div>
              <Row className="mb-4">
                <Col md={6}>
                  <h5>{currentJob.name}</h5>
                  <p className="text-muted">Template: {currentJob.templateName}</p>
                </Col>
                <Col md={6} className="text-end">
                  {getStatusBadge(currentJob.status)}
                </Col>
              </Row>
              
              <Row className="mb-4">
                <Col md={3}>
                  <div className="text-center">
                    <h4 className="text-primary">{currentJob.totalRecipients}</h4>
                    <small className="text-muted">Total Recipients</small>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center">
                    <h4 className="text-success">{currentJob.successCount}</h4>
                    <small className="text-muted">Successful</small>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center">
                    <h4 className="text-danger">{currentJob.errorCount}</h4>
                    <small className="text-muted">Errors</small>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center">
                    <h4 className="text-info">{currentJob.processedRecipients}</h4>
                    <small className="text-muted">Processed</small>
                  </div>
                </Col>
              </Row>
              
              <ProgressBar 
                now={(currentJob.processedRecipients / currentJob.totalRecipients) * 100}
                label={`${Math.round((currentJob.processedRecipients / currentJob.totalRecipients) * 100)}%`}
                className="mb-4"
              />
              
              {currentJob.errors.length > 0 && (
                <div>
                  <h6>Errors</h6>
                  <Table size="sm" className="mb-0">
                    <thead>
                      <tr>
                        <th>Recipient</th>
                        <th>Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentJob.errors.map((error, index) => (
                        <tr key={index}>
                          <td>{error.recipient}</td>
                          <td className="text-danger">{error.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowJobModal(false)}>
            Close
          </Button>
          {currentJob?.downloadUrl && (
            <Button variant="primary" onClick={() => window.open(currentJob.downloadUrl)}>
              <FaDownload className="me-2" />Download Certificates
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Template Management Modal */}
      <Modal show={showTemplateModal} onHide={() => setShowTemplateModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Manage Templates</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6>Available Templates</h6>
            <Button variant="primary">
              <FaImage className="me-2" />Create New Template
            </Button>
          </div>
          
          <Row>
            {templates.map(template => (
              <Col key={template.id} md={4} className="mb-3">
                <Card>
                  <img src={template.preview} alt={template.name} className="card-img-top" style={{ height: '200px', objectFit: 'cover' }} />
                  <Card.Body>
                    <h6>{template.name}</h6>
                    <p className="text-muted small">{template.description}</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <Badge bg="secondary" className="me-1">{template.orientation}</Badge>
                        <Badge bg="secondary">{template.size}</Badge>
                      </div>
                      <small className="text-muted">{template.usageCount} uses</small>
                    </div>
                  </Card.Body>
                  <Card.Footer className="bg-transparent">
                    <div className="d-flex gap-2">
                      <Button variant="outline-primary" size="sm">
                        <FaEdit />Edit
                      </Button>
                      <Button variant="outline-secondary" size="sm">
                        <FaCopy />Duplicate
                      </Button>
                      <Button variant="outline-danger" size="sm">
                        <FaTrash />Delete
                      </Button>
                    </div>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTemplateModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default BatchCertificateGeneratorTool;