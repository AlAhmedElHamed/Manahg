import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, Table, Modal, Alert, ProgressBar, Dropdown, InputGroup } from 'react-bootstrap';
import { FaCertificate, FaDownload, FaShare, FaEye, FaEdit, FaTrash, FaSearch, FaFilter, FaSort, FaCalendar, FaUser, FaGraduationCap, FaCheck, FaTimes, FaExclamationTriangle, FaPlus, FaFileExport, FaPrint, FaQrcode } from 'react-icons/fa';
import './UserCertificateManagementTool.css';

const UserCertificateManagementTool = () => {
  const [certificates, setCertificates] = useState([]);
  const [filteredCertificates, setFilteredCertificates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [selectedCertificates, setSelectedCertificates] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [loading, setLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    tags: '',
    isPublic: false
  });

  // Mock data for demonstration
  const mockCertificates = [
    {
      id: 'cert-001',
      title: 'Advanced React Development',
      provider: 'Tech Academy',
      category: 'Web Development',
      status: 'completed',
      issueDate: '2024-01-15',
      expiryDate: '2026-01-15',
      credentialId: 'RA-2024-001-XYZ',
      verificationUrl: 'https://verify.techacademy.com/RA-2024-001-XYZ',
      image: '/api/placeholder/300/200',
      certificateFile: '/certificates/react-advanced.pdf',
      grade: 'A+',
      score: 95,
      duration: '40 hours',
      skills: ['React', 'Redux', 'Testing', 'Performance'],
      instructor: 'Jane Smith',
      description: 'Comprehensive course covering advanced React concepts and best practices.',
      isPublic: true,
      tags: ['react', 'javascript', 'frontend'],
      shareCount: 25,
      viewCount: 150
    },
    {
      id: 'cert-002',
      title: 'Node.js Backend Development',
      provider: 'Backend Masters',
      category: 'Backend Development',
      status: 'in-progress',
      issueDate: null,
      expiryDate: null,
      credentialId: null,
      verificationUrl: null,
      image: '/api/placeholder/300/200',
      certificateFile: null,
      grade: null,
      score: null,
      duration: '35 hours',
      skills: ['Node.js', 'Express', 'MongoDB', 'API'],
      instructor: 'John Doe',
      description: 'Learn to build scalable backend applications with Node.js.',
      isPublic: false,
      tags: ['nodejs', 'backend', 'api'],
      shareCount: 0,
      viewCount: 0,
      progress: 65
    },
    {
      id: 'cert-003',
      title: 'Data Science Fundamentals',
      provider: 'Data Institute',
      category: 'Data Science',
      status: 'completed',
      issueDate: '2023-12-10',
      expiryDate: '2025-12-10',
      credentialId: 'DS-2023-003-ABC',
      verificationUrl: 'https://verify.datainstitute.com/DS-2023-003-ABC',
      image: '/api/placeholder/300/200',
      certificateFile: '/certificates/data-science.pdf',
      grade: 'A',
      score: 88,
      duration: '60 hours',
      skills: ['Python', 'Pandas', 'Machine Learning', 'Statistics'],
      instructor: 'Dr. Sarah Wilson',
      description: 'Introduction to data science concepts and practical applications.',
      isPublic: true,
      tags: ['python', 'data-science', 'ml'],
      shareCount: 12,
      viewCount: 89
    },
    {
      id: 'cert-004',
      title: 'Cloud Architecture AWS',
      provider: 'Cloud Academy',
      category: 'Cloud Computing',
      status: 'expired',
      issueDate: '2022-06-20',
      expiryDate: '2024-06-20',
      credentialId: 'AWS-2022-004-DEF',
      verificationUrl: 'https://verify.cloudacademy.com/AWS-2022-004-DEF',
      image: '/api/placeholder/300/200',
      certificateFile: '/certificates/aws-architecture.pdf',
      grade: 'B+',
      score: 82,
      duration: '45 hours',
      skills: ['AWS', 'EC2', 'S3', 'Lambda', 'CloudFormation'],
      instructor: 'Mike Johnson',
      description: 'Comprehensive AWS cloud architecture and services training.',
      isPublic: false,
      tags: ['aws', 'cloud', 'architecture'],
      shareCount: 8,
      viewCount: 45
    },
    {
      id: 'cert-005',
      title: 'Cybersecurity Essentials',
      provider: 'Security Institute',
      category: 'Cybersecurity',
      status: 'pending',
      issueDate: null,
      expiryDate: null,
      credentialId: null,
      verificationUrl: null,
      image: '/api/placeholder/300/200',
      certificateFile: null,
      grade: null,
      score: null,
      duration: '30 hours',
      skills: ['Security', 'Encryption', 'Network Security', 'Risk Assessment'],
      instructor: 'Alex Brown',
      description: 'Essential cybersecurity concepts and practices.',
      isPublic: false,
      tags: ['security', 'cybersecurity', 'network'],
      shareCount: 0,
      viewCount: 0
    }
  ];

  const categories = ['Web Development', 'Backend Development', 'Data Science', 'Cloud Computing', 'Cybersecurity'];
  const statuses = [
    { value: 'completed', label: 'Completed', variant: 'success' },
    { value: 'in-progress', label: 'In Progress', variant: 'primary' },
    { value: 'pending', label: 'Pending', variant: 'warning' },
    { value: 'expired', label: 'Expired', variant: 'danger' }
  ];

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      setCertificates(mockCertificates);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = certificates.filter(cert => {
      const matchesSearch = cert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           cert.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           cert.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           cert.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesStatus = filterStatus === 'all' || cert.status === filterStatus;
      const matchesCategory = filterCategory === 'all' || cert.category === filterCategory;
      
      return matchesSearch && matchesStatus && matchesCategory;
    });

    // Sort certificates
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'provider':
          aValue = a.provider.toLowerCase();
          bValue = b.provider.toLowerCase();
          break;
        case 'date':
          aValue = new Date(a.issueDate || '1970-01-01');
          bValue = new Date(b.issueDate || '1970-01-01');
          break;
        case 'score':
          aValue = a.score || 0;
          bValue = b.score || 0;
          break;
        default:
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredCertificates(filtered);
  }, [certificates, searchTerm, filterStatus, filterCategory, sortBy, sortOrder]);

  const handleSelectCertificate = (certId) => {
    setSelectedCertificates(prev => 
      prev.includes(certId) 
        ? prev.filter(id => id !== certId)
        : [...prev, certId]
    );
  };

  const handleSelectAll = () => {
    if (selectedCertificates.length === filteredCertificates.length) {
      setSelectedCertificates([]);
    } else {
      setSelectedCertificates(filteredCertificates.map(cert => cert.id));
    }
  };

  const handleViewCertificate = (certificate) => {
    setSelectedCertificate(certificate);
    setShowDetailModal(true);
  };

  const handleEditCertificate = (certificate) => {
    setSelectedCertificate(certificate);
    setEditForm({
      title: certificate.title,
      description: certificate.description,
      tags: certificate.tags.join(', '),
      isPublic: certificate.isPublic
    });
    setShowEditModal(true);
  };

  const handleDeleteCertificate = (certificate) => {
    setSelectedCertificate(certificate);
    setShowDeleteModal(true);
  };

  const handleShareCertificate = (certificate) => {
    setSelectedCertificate(certificate);
    setShowShareModal(true);
  };

  const confirmDelete = () => {
    setCertificates(prev => prev.filter(cert => cert.id !== selectedCertificate.id));
    setShowDeleteModal(false);
    setSelectedCertificate(null);
  };

  const saveEdit = () => {
    setCertificates(prev => prev.map(cert => 
      cert.id === selectedCertificate.id 
        ? {
            ...cert,
            title: editForm.title,
            description: editForm.description,
            tags: editForm.tags.split(',').map(tag => tag.trim()),
            isPublic: editForm.isPublic
          }
        : cert
    ));
    setShowEditModal(false);
    setSelectedCertificate(null);
  };

  const downloadCertificate = (certificate) => {
    // Simulate download
    const link = document.createElement('a');
    link.href = certificate.certificateFile;
    link.download = `${certificate.title.replace(/\s+/g, '_')}_Certificate.pdf`;
    link.click();
  };

  const getStatusBadge = (status) => {
    const statusConfig = statuses.find(s => s.value === status);
    return (
      <Badge bg={statusConfig?.variant || 'secondary'}>
        {statusConfig?.label || status}
      </Badge>
    );
  };

  const renderCertificateCard = (certificate) => (
    <Card key={certificate.id} className="certificate-card h-100">
      <div className="certificate-image-container">
        <img src={certificate.image} alt={certificate.title} className="card-img-top" />
        <div className="certificate-overlay">
          <div className="certificate-actions">
            <Button
              variant="light"
              size="sm"
              onClick={() => handleViewCertificate(certificate)}
              title="View Details"
            >
              <FaEye />
            </Button>
            {certificate.certificateFile && (
              <Button
                variant="light"
                size="sm"
                onClick={() => downloadCertificate(certificate)}
                title="Download"
              >
                <FaDownload />
              </Button>
            )}
            <Button
              variant="light"
              size="sm"
              onClick={() => handleShareCertificate(certificate)}
              title="Share"
            >
              <FaShare />
            </Button>
          </div>
        </div>
        <div className="certificate-status">
          {getStatusBadge(certificate.status)}
        </div>
      </div>
      
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h6 className="certificate-title">{certificate.title}</h6>
          <Form.Check
            type="checkbox"
            checked={selectedCertificates.includes(certificate.id)}
            onChange={() => handleSelectCertificate(certificate.id)}
          />
        </div>
        
        <p className="text-muted small mb-2">{certificate.provider}</p>
        <p className="certificate-description">{certificate.description}</p>
        
        <div className="certificate-meta">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="text-muted small">
              <FaCalendar className="me-1" />
              {certificate.issueDate ? new Date(certificate.issueDate).toLocaleDateString() : 'Not issued'}
            </span>
            {certificate.score && (
              <span className="text-success small">
                <FaGraduationCap className="me-1" />
                {certificate.score}%
              </span>
            )}
          </div>
          
          {certificate.status === 'in-progress' && certificate.progress && (
            <ProgressBar 
              now={certificate.progress} 
              label={`${certificate.progress}%`}
              className="mb-2"
              size="sm"
            />
          )}
          
          <div className="skills-tags">
            {certificate.skills.slice(0, 3).map((skill, index) => (
              <Badge key={index} bg="secondary" className="me-1 mb-1">
                {skill}
              </Badge>
            ))}
            {certificate.skills.length > 3 && (
              <Badge bg="light" text="dark" className="me-1 mb-1">
                +{certificate.skills.length - 3}
              </Badge>
            )}
          </div>
        </div>
      </Card.Body>
      
      <Card.Footer className="bg-transparent">
        <div className="d-flex justify-content-between align-items-center">
          <div className="certificate-stats">
            <small className="text-muted">
              <FaEye className="me-1" />{certificate.viewCount}
              <FaShare className="ms-2 me-1" />{certificate.shareCount}
            </small>
          </div>
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" size="sm">
              Actions
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => handleViewCertificate(certificate)}>
                <FaEye className="me-2" />View Details
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleEditCertificate(certificate)}>
                <FaEdit className="me-2" />Edit
              </Dropdown.Item>
              {certificate.certificateFile && (
                <Dropdown.Item onClick={() => downloadCertificate(certificate)}>
                  <FaDownload className="me-2" />Download
                </Dropdown.Item>
              )}
              <Dropdown.Item onClick={() => handleShareCertificate(certificate)}>
                <FaShare className="me-2" />Share
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item 
                onClick={() => handleDeleteCertificate(certificate)}
                className="text-danger"
              >
                <FaTrash className="me-2" />Delete
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </Card.Footer>
    </Card>
  );

  const renderCertificateList = (certificate) => (
    <tr key={certificate.id}>
      <td>
        <Form.Check
          type="checkbox"
          checked={selectedCertificates.includes(certificate.id)}
          onChange={() => handleSelectCertificate(certificate.id)}
        />
      </td>
      <td>
        <div className="d-flex align-items-center">
          <img 
            src={certificate.image} 
            alt={certificate.title}
            className="certificate-thumbnail me-3"
          />
          <div>
            <h6 className="mb-1">{certificate.title}</h6>
            <small className="text-muted">{certificate.provider}</small>
          </div>
        </div>
      </td>
      <td>{certificate.category}</td>
      <td>{getStatusBadge(certificate.status)}</td>
      <td>
        {certificate.issueDate ? new Date(certificate.issueDate).toLocaleDateString() : '-'}
      </td>
      <td>
        {certificate.score ? `${certificate.score}%` : '-'}
      </td>
      <td>
        <div className="d-flex gap-1">
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => handleViewCertificate(certificate)}
          >
            <FaEye />
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => handleEditCertificate(certificate)}
          >
            <FaEdit />
          </Button>
          {certificate.certificateFile && (
            <Button
              variant="outline-success"
              size="sm"
              onClick={() => downloadCertificate(certificate)}
            >
              <FaDownload />
            </Button>
          )}
          <Button
            variant="outline-info"
            size="sm"
            onClick={() => handleShareCertificate(certificate)}
          >
            <FaShare />
          </Button>
        </div>
      </td>
    </tr>
  );

  return (
    <Container fluid className="certificate-management-tool">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                <FaCertificate className="me-2 text-primary" />
                My Certificates
              </h2>
              <p className="text-muted">Manage and track your professional certificates</p>
            </div>
            <div className="d-flex gap-2">
              <Button variant="outline-primary">
                <FaFileExport className="me-2" />Export All
              </Button>
              <Button variant="primary">
                <FaPlus className="me-2" />Add Certificate
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {/* Filters and Search */}
      <Row className="mb-4">
        <Col lg={4}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search certificates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col lg={2}>
          <Form.Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            {statuses.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col lg={2}>
          <Form.Select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col lg={2}>
          <Form.Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Sort by Date</option>
            <option value="title">Sort by Title</option>
            <option value="provider">Sort by Provider</option>
            <option value="score">Sort by Score</option>
          </Form.Select>
        </Col>
        <Col lg={2}>
          <div className="d-flex gap-2">
            <Button
              variant={sortOrder === 'asc' ? 'primary' : 'outline-primary'}
              onClick={() => setSortOrder('asc')}
              title="Ascending"
            >
              <FaSort />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'outline-primary'}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <i className="fas fa-th" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'outline-primary'}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <i className="fas fa-list" />
            </Button>
          </div>
        </Col>
      </Row>

      {/* Bulk Actions */}
      {selectedCertificates.length > 0 && (
        <Row className="mb-3">
          <Col>
            <Alert variant="info" className="d-flex justify-content-between align-items-center">
              <span>
                {selectedCertificates.length} certificate(s) selected
              </span>
              <div className="d-flex gap-2">
                <Button variant="outline-primary" size="sm">
                  <FaDownload className="me-1" />Download Selected
                </Button>
                <Button variant="outline-info" size="sm">
                  <FaShare className="me-1" />Share Selected
                </Button>
                <Button variant="outline-danger" size="sm">
                  <FaTrash className="me-1" />Delete Selected
                </Button>
              </div>
            </Alert>
          </Col>
        </Row>
      )}

      {/* Certificates Display */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <Row>
              {filteredCertificates.map(certificate => (
                <Col key={certificate.id} lg={4} md={6} className="mb-4">
                  {renderCertificateCard(certificate)}
                </Col>
              ))}
            </Row>
          ) : (
            <Card>
              <Card.Body className="p-0">
                <Table responsive hover className="mb-0">
                  <thead>
                    <tr>
                      <th>
                        <Form.Check
                          type="checkbox"
                          checked={selectedCertificates.length === filteredCertificates.length && filteredCertificates.length > 0}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th>Certificate</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Issue Date</th>
                      <th>Score</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCertificates.map(renderCertificateList)}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}
          
          {filteredCertificates.length === 0 && (
            <div className="text-center py-5">
              <FaCertificate size={64} className="text-muted mb-3" />
              <h5 className="text-muted">No certificates found</h5>
              <p className="text-muted">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </>
      )}

      {/* Certificate Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Certificate Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCertificate && (
            <Row>
              <Col md={4}>
                <img 
                  src={selectedCertificate.image} 
                  alt={selectedCertificate.title}
                  className="img-fluid rounded mb-3"
                />
              </Col>
              <Col md={8}>
                <h4>{selectedCertificate.title}</h4>
                <p className="text-muted">{selectedCertificate.provider}</p>
                <p>{selectedCertificate.description}</p>
                
                <Table borderless size="sm">
                  <tbody>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>{getStatusBadge(selectedCertificate.status)}</td>
                    </tr>
                    <tr>
                      <td><strong>Category:</strong></td>
                      <td>{selectedCertificate.category}</td>
                    </tr>
                    <tr>
                      <td><strong>Duration:</strong></td>
                      <td>{selectedCertificate.duration}</td>
                    </tr>
                    <tr>
                      <td><strong>Instructor:</strong></td>
                      <td>{selectedCertificate.instructor}</td>
                    </tr>
                    {selectedCertificate.issueDate && (
                      <tr>
                        <td><strong>Issue Date:</strong></td>
                        <td>{new Date(selectedCertificate.issueDate).toLocaleDateString()}</td>
                      </tr>
                    )}
                    {selectedCertificate.expiryDate && (
                      <tr>
                        <td><strong>Expiry Date:</strong></td>
                        <td>{new Date(selectedCertificate.expiryDate).toLocaleDateString()}</td>
                      </tr>
                    )}
                    {selectedCertificate.credentialId && (
                      <tr>
                        <td><strong>Credential ID:</strong></td>
                        <td>{selectedCertificate.credentialId}</td>
                      </tr>
                    )}
                    {selectedCertificate.score && (
                      <tr>
                        <td><strong>Score:</strong></td>
                        <td>{selectedCertificate.score}% ({selectedCertificate.grade})</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
                
                <div className="mb-3">
                  <h6>Skills Covered:</h6>
                  {selectedCertificate.skills.map((skill, index) => (
                    <Badge key={index} bg="secondary" className="me-2 mb-2">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
          {selectedCertificate?.certificateFile && (
            <Button variant="primary" onClick={() => downloadCertificate(selectedCertificate)}>
              <FaDownload className="me-2" />Download
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Certificate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm({...editForm, title: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({...editForm, description: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tags (comma separated)</Form.Label>
              <Form.Control
                type="text"
                value={editForm.tags}
                onChange={(e) => setEditForm({...editForm, tags: e.target.value})}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Make this certificate public"
                checked={editForm.isPublic}
                onChange={(e) => setEditForm({...editForm, isPublic: e.target.checked})}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveEdit}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <FaExclamationTriangle className="me-2" />
            Are you sure you want to delete this certificate? This action cannot be undone.
          </Alert>
          {selectedCertificate && (
            <p>Certificate: <strong>{selectedCertificate.title}</strong></p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete Certificate
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Share Modal */}
      <Modal show={showShareModal} onHide={() => setShowShareModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Share Certificate</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCertificate && (
            <div>
              <h6>Share {selectedCertificate.title}</h6>
              <Form.Group className="mb-3">
                <Form.Label>Public Link</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    value={`https://certificates.example.com/${selectedCertificate.id}`}
                    readOnly
                  />
                  <Button variant="outline-secondary">
                    Copy
                  </Button>
                </InputGroup>
              </Form.Group>
              
              <div className="d-flex gap-2 mb-3">
                <Button variant="primary">
                  <i className="fab fa-linkedin me-2" />LinkedIn
                </Button>
                <Button variant="info">
                  <i className="fab fa-twitter me-2" />Twitter
                </Button>
                <Button variant="success">
                  <i className="fab fa-whatsapp me-2" />WhatsApp
                </Button>
              </div>
              
              <div className="text-center">
                <FaQrcode size={100} className="text-muted" />
                <p className="small text-muted mt-2">QR Code for quick sharing</p>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowShareModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UserCertificateManagementTool;