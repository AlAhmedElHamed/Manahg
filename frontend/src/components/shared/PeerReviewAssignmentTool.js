import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Modal, Alert, Table, ProgressBar, Tabs, Tab, InputGroup, Dropdown } from 'react-bootstrap';
import { FaUsers, FaClipboardCheck, FaEye, FaEdit, FaTrash, FaPlus, FaDownload, FaUpload, FaSearch, FaFilter, FaSort, FaClock, FaStar, FaComments, FaFileAlt, FaChartBar, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';
import './PeerReviewAssignmentTool.css';

const PeerReviewAssignmentTool = () => {
  const [assignments, setAssignments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const [activeTab, setActiveTab] = useState('assignments');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');
  const [loading, setLoading] = useState(true);

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    dueDate: '',
    reviewDeadline: '',
    maxScore: 100,
    reviewersPerSubmission: 3,
    anonymousReview: true,
    rubric: [
      { criteria: 'Content Quality', maxPoints: 25, description: 'Accuracy and depth of content' },
      { criteria: 'Organization', maxPoints: 25, description: 'Structure and flow of presentation' },
      { criteria: 'Creativity', maxPoints: 25, description: 'Innovation and original thinking' },
      { criteria: 'Technical Execution', maxPoints: 25, description: 'Quality of implementation' }
    ]
  });

  const [reviewData, setReviewData] = useState({
    scores: {},
    comments: {},
    overallComment: '',
    recommendation: 'accept'
  });

  // Mock data for demonstration
  const mockAssignments = [
    {
      id: 'assign-001',
      title: 'Final Project Presentation',
      description: 'Students will present their capstone projects and receive peer feedback',
      instructions: 'Review presentations based on content quality, delivery, and technical implementation. Provide constructive feedback.',
      dueDate: '2024-02-15T23:59:00Z',
      reviewDeadline: '2024-02-20T23:59:00Z',
      status: 'active',
      maxScore: 100,
      reviewersPerSubmission: 3,
      anonymousReview: true,
      submissions: 24,
      completedReviews: 18,
      totalReviews: 72,
      createdAt: '2024-01-15T10:00:00Z',
      rubric: [
        { criteria: 'Content Quality', maxPoints: 25, description: 'Accuracy and depth of content' },
        { criteria: 'Organization', maxPoints: 25, description: 'Structure and flow of presentation' },
        { criteria: 'Creativity', maxPoints: 25, description: 'Innovation and original thinking' },
        { criteria: 'Technical Execution', maxPoints: 25, description: 'Quality of implementation' }
      ]
    },
    {
      id: 'assign-002',
      title: 'Research Paper Review',
      description: 'Peer review of research methodology and findings',
      instructions: 'Evaluate the research methodology, data analysis, and conclusions drawn.',
      dueDate: '2024-01-30T23:59:00Z',
      reviewDeadline: '2024-02-05T23:59:00Z',
      status: 'completed',
      maxScore: 100,
      reviewersPerSubmission: 2,
      anonymousReview: false,
      submissions: 18,
      completedReviews: 36,
      totalReviews: 36,
      createdAt: '2024-01-01T10:00:00Z',
      rubric: [
        { criteria: 'Methodology', maxPoints: 30, description: 'Research design and approach' },
        { criteria: 'Analysis', maxPoints: 30, description: 'Data analysis and interpretation' },
        { criteria: 'Writing Quality', maxPoints: 20, description: 'Clarity and academic writing' },
        { criteria: 'Citations', maxPoints: 20, description: 'Proper use of sources' }
      ]
    },
    {
      id: 'assign-003',
      title: 'Design Portfolio Review',
      description: 'Critique of design portfolios and creative work',
      instructions: 'Provide feedback on design principles, creativity, and technical skills.',
      dueDate: '2024-02-28T23:59:00Z',
      reviewDeadline: '2024-03-05T23:59:00Z',
      status: 'draft',
      maxScore: 100,
      reviewersPerSubmission: 4,
      anonymousReview: true,
      submissions: 0,
      completedReviews: 0,
      totalReviews: 0,
      createdAt: '2024-01-20T10:00:00Z',
      rubric: [
        { criteria: 'Visual Design', maxPoints: 40, description: 'Aesthetic quality and visual appeal' },
        { criteria: 'User Experience', maxPoints: 30, description: 'Usability and user-centered design' },
        { criteria: 'Technical Skills', maxPoints: 30, description: 'Implementation and craftsmanship' }
      ]
    }
  ];

  const mockReviews = [
    {
      id: 'review-001',
      assignmentId: 'assign-001',
      assignmentTitle: 'Final Project Presentation',
      submissionId: 'sub-001',
      submissionTitle: 'E-commerce Platform Development',
      reviewer: {
        id: 'user-002',
        name: 'Alice Johnson',
        avatar: '/api/placeholder/32/32'
      },
      reviewee: {
        id: 'user-003',
        name: 'Bob Smith',
        avatar: '/api/placeholder/32/32'
      },
      status: 'completed',
      submittedAt: '2024-02-18T14:30:00Z',
      scores: {
        'Content Quality': 22,
        'Organization': 20,
        'Creativity': 18,
        'Technical Execution': 24
      },
      comments: {
        'Content Quality': 'Excellent understanding of e-commerce principles and implementation.',
        'Organization': 'Well-structured presentation with clear flow.',
        'Creativity': 'Good use of modern design patterns, could be more innovative.',
        'Technical Execution': 'Solid technical implementation with good coding practices.'
      },
      overallComment: 'Great project overall! The technical implementation is solid and the presentation was well-organized. Consider adding more innovative features to stand out.',
      recommendation: 'accept',
      totalScore: 84
    },
    {
      id: 'review-002',
      assignmentId: 'assign-001',
      assignmentTitle: 'Final Project Presentation',
      submissionId: 'sub-002',
      submissionTitle: 'Mobile Learning App',
      reviewer: {
        id: 'user-004',
        name: 'Carol Davis',
        avatar: '/api/placeholder/32/32'
      },
      reviewee: {
        id: 'user-005',
        name: 'David Wilson',
        avatar: '/api/placeholder/32/32'
      },
      status: 'pending',
      submittedAt: null,
      dueDate: '2024-02-20T23:59:00Z',
      scores: {},
      comments: {},
      overallComment: '',
      recommendation: '',
      totalScore: 0
    },
    {
      id: 'review-003',
      assignmentId: 'assign-002',
      assignmentTitle: 'Research Paper Review',
      submissionId: 'sub-003',
      submissionTitle: 'Impact of AI on Education',
      reviewer: {
        id: 'user-006',
        name: 'Eve Brown',
        avatar: '/api/placeholder/32/32'
      },
      reviewee: {
        id: 'user-007',
        name: 'Frank Miller',
        avatar: '/api/placeholder/32/32'
      },
      status: 'completed',
      submittedAt: '2024-02-03T16:45:00Z',
      scores: {
        'Methodology': 26,
        'Analysis': 24,
        'Writing Quality': 18,
        'Citations': 19
      },
      comments: {
        'Methodology': 'Sound research methodology with appropriate data collection methods.',
        'Analysis': 'Good analysis but could benefit from deeper statistical interpretation.',
        'Writing Quality': 'Clear writing but some sections need better organization.',
        'Citations': 'Most sources are appropriate, but missing some key recent studies.'
      },
      overallComment: 'Solid research paper with good methodology. The analysis is thorough but could be strengthened with more recent literature.',
      recommendation: 'accept',
      totalScore: 87
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setAssignments(mockAssignments);
      setReviews(mockReviews);
      setLoading(false);
    }, 1000);
  }, []);

  const handleCreateAssignment = () => {
    if (!formData.title.trim()) {
      alert('Please enter an assignment title');
      return;
    }

    const newAssignment = {
      id: `assign-${Date.now()}`,
      ...formData,
      status: 'draft',
      submissions: 0,
      completedReviews: 0,
      totalReviews: 0,
      createdAt: new Date().toISOString()
    };

    setAssignments([...assignments, newAssignment]);
    setFormData({
      title: '',
      description: '',
      instructions: '',
      dueDate: '',
      reviewDeadline: '',
      maxScore: 100,
      reviewersPerSubmission: 3,
      anonymousReview: true,
      rubric: [
        { criteria: 'Content Quality', maxPoints: 25, description: 'Accuracy and depth of content' },
        { criteria: 'Organization', maxPoints: 25, description: 'Structure and flow of presentation' },
        { criteria: 'Creativity', maxPoints: 25, description: 'Innovation and original thinking' },
        { criteria: 'Technical Execution', maxPoints: 25, description: 'Quality of implementation' }
      ]
    });
    setShowCreateModal(false);
  };

  const handleSubmitReview = () => {
    if (!selectedReview || Object.keys(reviewData.scores).length === 0) {
      alert('Please complete all review criteria');
      return;
    }

    const totalScore = Object.values(reviewData.scores).reduce((sum, score) => sum + parseInt(score), 0);
    
    const updatedReview = {
      ...selectedReview,
      status: 'completed',
      submittedAt: new Date().toISOString(),
      scores: reviewData.scores,
      comments: reviewData.comments,
      overallComment: reviewData.overallComment,
      recommendation: reviewData.recommendation,
      totalScore
    };

    setReviews(reviews.map(review => 
      review.id === selectedReview.id ? updatedReview : review
    ));

    setReviewData({
      scores: {},
      comments: {},
      overallComment: '',
      recommendation: 'accept'
    });
    setSelectedReview(null);
    setShowReviewModal(false);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'draft': { variant: 'secondary', label: 'Draft' },
      'active': { variant: 'primary', label: 'Active' },
      'completed': { variant: 'success', label: 'Completed' },
      'pending': { variant: 'warning', label: 'Pending' },
      'overdue': { variant: 'danger', label: 'Overdue' }
    };
    
    const config = statusConfig[status] || { variant: 'secondary', label: status };
    return <Badge bg={config.variant}>{config.label}</Badge>;
  };

  const getProgressPercentage = (completed, total) => {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  };

  const getTimeRemaining = (deadline) => {
    const now = new Date();
    const due = new Date(deadline);
    const diffInHours = Math.floor((due - now) / (1000 * 60 * 60));
    
    if (diffInHours < 0) return 'Overdue';
    if (diffInHours < 24) return `${diffInHours}h remaining`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d remaining`;
    return due.toLocaleDateString();
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || assignment.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = review.assignmentTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.submissionTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || review.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const sortedAssignments = [...filteredAssignments].sort((a, b) => {
    switch (sortBy) {
      case 'dueDate':
        return new Date(a.dueDate) - new Date(b.dueDate);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'progress':
        return getProgressPercentage(b.completedReviews, b.totalReviews) - 
               getProgressPercentage(a.completedReviews, a.totalReviews);
      default:
        return 0;
    }
  });

  const sortedReviews = [...filteredReviews].sort((a, b) => {
    switch (sortBy) {
      case 'dueDate':
        return new Date(a.dueDate || a.assignmentDueDate) - new Date(b.dueDate || b.assignmentDueDate);
      case 'title':
        return a.assignmentTitle.localeCompare(b.assignmentTitle);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'score':
        return (b.totalScore || 0) - (a.totalScore || 0);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <Container fluid className="peer-review-tool">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="peer-review-tool">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="tool-title">
                <FaUsers className="me-3" />
                Peer Review Assignment Tool
              </h2>
              <p className="text-muted">Manage peer review assignments and track review progress</p>
            </div>
            <Button 
              variant="primary" 
              onClick={() => setShowCreateModal(true)}
              className="create-btn"
            >
              <FaPlus className="me-2" />
              Create Assignment
            </Button>
          </div>
        </Col>
      </Row>

      {/* Search and Filter Controls */}
      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search assignments or reviews..."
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
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="dueDate">Sort by Due Date</option>
            <option value="title">Sort by Title</option>
            <option value="status">Sort by Status</option>
            <option value="progress">Sort by Progress</option>
            {activeTab === 'reviews' && <option value="score">Sort by Score</option>}
          </Form.Select>
        </Col>
      </Row>

      {/* Main Content Tabs */}
      <Tabs 
        activeKey={activeTab} 
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="assignments" title={`Assignments (${assignments.length})`}>
          <Row>
            {sortedAssignments.map(assignment => (
              <Col lg={6} xl={4} key={assignment.id} className="mb-4">
                <Card className="assignment-card h-100">
                  <Card.Header>
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="assignment-title mb-1">{assignment.title}</h6>
                        {getStatusBadge(assignment.status)}
                      </div>
                      <Dropdown>
                        <Dropdown.Toggle variant="link" size="sm">
                          •••
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => {
                            setSelectedAssignment(assignment);
                            setShowDetailsModal(true);
                          }}>
                            <FaEye className="me-2" />View Details
                          </Dropdown.Item>
                          <Dropdown.Item>
                            <FaEdit className="me-2" />Edit
                          </Dropdown.Item>
                          <Dropdown.Item>
                            <FaDownload className="me-2" />Export Results
                          </Dropdown.Item>
                          <Dropdown.Item className="text-danger">
                            <FaTrash className="me-2" />Delete
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </div>
                  </Card.Header>
                  
                  <Card.Body>
                    <p className="assignment-description">{assignment.description}</p>
                    
                    <div className="assignment-stats mb-3">
                      <div className="stat-item">
                        <FaFileAlt className="stat-icon" />
                        <span>{assignment.submissions} submissions</span>
                      </div>
                      <div className="stat-item">
                        <FaClipboardCheck className="stat-icon" />
                        <span>{assignment.completedReviews}/{assignment.totalReviews} reviews</span>
                      </div>
                      <div className="stat-item">
                        <FaClock className="stat-icon" />
                        <span>{getTimeRemaining(assignment.reviewDeadline)}</span>
                      </div>
                    </div>
                    
                    <div className="progress-section">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">Review Progress</small>
                        <small className="text-muted">
                          {getProgressPercentage(assignment.completedReviews, assignment.totalReviews)}%
                        </small>
                      </div>
                      <ProgressBar 
                        now={getProgressPercentage(assignment.completedReviews, assignment.totalReviews)}
                        variant={assignment.status === 'completed' ? 'success' : 'primary'}
                        className="progress-bar-custom"
                      />
                    </div>
                  </Card.Body>
                  
                  <Card.Footer>
                    <div className="d-flex justify-content-between align-items-center">
                      <small className="text-muted">
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </small>
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => {
                          setSelectedAssignment(assignment);
                          setShowDetailsModal(true);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
          
          {sortedAssignments.length === 0 && (
            <div className="text-center py-5">
              <FaUsers size={48} className="text-muted mb-3" />
              <h5 className="text-muted">No assignments found</h5>
              <p className="text-muted">Create your first peer review assignment to get started.</p>
              <Button 
                variant="primary" 
                onClick={() => setShowCreateModal(true)}
              >
                <FaPlus className="me-2" />Create Assignment
              </Button>
            </div>
          )}
        </Tab>

        <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
          <Card>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0">
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Submission</th>
                    <th>Reviewer</th>
                    <th>Reviewee</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedReviews.map(review => (
                    <tr key={review.id}>
                      <td>
                        <div className="review-assignment">
                          <strong>{review.assignmentTitle}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="review-submission">
                          {review.submissionTitle}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <img 
                            src={review.reviewer.avatar} 
                            alt={review.reviewer.name}
                            className="reviewer-avatar me-2"
                          />
                          <span>{review.reviewer.name}</span>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <img 
                            src={review.reviewee.avatar} 
                            alt={review.reviewee.name}
                            className="reviewer-avatar me-2"
                          />
                          <span>{review.reviewee.name}</span>
                        </div>
                      </td>
                      <td>{getStatusBadge(review.status)}</td>
                      <td>
                        {review.status === 'completed' ? (
                          <div className="d-flex align-items-center">
                            <FaStar className="text-warning me-1" />
                            <span>{review.totalScore}/100</span>
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        {review.submittedAt ? (
                          new Date(review.submittedAt).toLocaleDateString()
                        ) : (
                          <span className="text-muted">Not submitted</span>
                        )}
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          {review.status === 'pending' ? (
                            <Button 
                              variant="primary" 
                              size="sm"
                              onClick={() => {
                                setSelectedReview(review);
                                setShowReviewModal(true);
                              }}
                            >
                              <FaEdit className="me-1" />Review
                            </Button>
                          ) : (
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => {
                                setSelectedReview(review);
                                setShowDetailsModal(true);
                              }}
                            >
                              <FaEye className="me-1" />View
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              {sortedReviews.length === 0 && (
                <div className="text-center py-5">
                  <FaClipboardCheck size={48} className="text-muted mb-3" />
                  <h5 className="text-muted">No reviews found</h5>
                  <p className="text-muted">Reviews will appear here once assignments are created and submissions are made.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="analytics" title="Analytics">
          <Row>
            <Col lg={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h6><FaChartBar className="me-2" />Assignment Overview</h6>
                </Card.Header>
                <Card.Body>
                  <div className="analytics-stats">
                    <div className="stat-card">
                      <div className="stat-number">{assignments.length}</div>
                      <div className="stat-label">Total Assignments</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-number">{assignments.filter(a => a.status === 'active').length}</div>
                      <div className="stat-label">Active Assignments</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-number">{reviews.filter(r => r.status === 'completed').length}</div>
                      <div className="stat-label">Completed Reviews</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-number">{reviews.filter(r => r.status === 'pending').length}</div>
                      <div className="stat-label">Pending Reviews</div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            
            <Col lg={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h6><FaStar className="me-2" />Review Quality</h6>
                </Card.Header>
                <Card.Body>
                  <div className="quality-metrics">
                    <div className="metric-item">
                      <span className="metric-label">Average Score:</span>
                      <span className="metric-value">85.5/100</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Review Completion Rate:</span>
                      <span className="metric-value">78%</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">On-time Submissions:</span>
                      <span className="metric-value">92%</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Average Review Length:</span>
                      <span className="metric-value">156 words</span>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>

      {/* Create Assignment Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Peer Review Assignment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Assignment Title *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="Enter assignment title"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Score</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.maxScore}
                    onChange={(e) => setFormData({...formData, maxScore: parseInt(e.target.value)})}
                    min="1"
                    max="1000"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe the assignment"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Review Instructions</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.instructions}
                onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                placeholder="Instructions for reviewers"
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Submission Due Date</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Review Deadline</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.reviewDeadline}
                    onChange={(e) => setFormData({...formData, reviewDeadline: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Reviewers per Submission</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.reviewersPerSubmission}
                    onChange={(e) => setFormData({...formData, reviewersPerSubmission: parseInt(e.target.value)})}
                    min="1"
                    max="10"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Anonymous Review"
                    checked={formData.anonymousReview}
                    onChange={(e) => setFormData({...formData, anonymousReview: e.target.checked})}
                    className="mt-4"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <h6 className="mb-3">Review Rubric</h6>
            {formData.rubric.map((criterion, index) => (
              <Row key={index} className="mb-3">
                <Col md={4}>
                  <Form.Control
                    type="text"
                    value={criterion.criteria}
                    onChange={(e) => {
                      const newRubric = [...formData.rubric];
                      newRubric[index].criteria = e.target.value;
                      setFormData({...formData, rubric: newRubric});
                    }}
                    placeholder="Criteria name"
                  />
                </Col>
                <Col md={2}>
                  <Form.Control
                    type="number"
                    value={criterion.maxPoints}
                    onChange={(e) => {
                      const newRubric = [...formData.rubric];
                      newRubric[index].maxPoints = parseInt(e.target.value);
                      setFormData({...formData, rubric: newRubric});
                    }}
                    min="1"
                    placeholder="Points"
                  />
                </Col>
                <Col md={5}>
                  <Form.Control
                    type="text"
                    value={criterion.description}
                    onChange={(e) => {
                      const newRubric = [...formData.rubric];
                      newRubric[index].description = e.target.value;
                      setFormData({...formData, rubric: newRubric});
                    }}
                    placeholder="Description"
                  />
                </Col>
                <Col md={1}>
                  <Button 
                    variant="outline-danger" 
                    size="sm"
                    onClick={() => {
                      const newRubric = formData.rubric.filter((_, i) => i !== index);
                      setFormData({...formData, rubric: newRubric});
                    }}
                  >
                    <FaTrash />
                  </Button>
                </Col>
              </Row>
            ))}
            
            <Button 
              variant="outline-primary" 
              size="sm" 
              onClick={() => {
                const newRubric = [...formData.rubric, { criteria: '', maxPoints: 10, description: '' }];
                setFormData({...formData, rubric: newRubric});
              }}
              className="mb-3"
            >
              <FaPlus className="me-2" />Add Criterion
            </Button>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateAssignment}>
            <FaPlus className="me-2" />Create Assignment
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Review Modal */}
      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Submit Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReview && (
            <>
              <Alert variant="info">
                <strong>Reviewing:</strong> {selectedReview.submissionTitle}<br/>
                <strong>Assignment:</strong> {selectedReview.assignmentTitle}
              </Alert>
              
              <Form>
                {selectedAssignment?.rubric.map((criterion, index) => (
                  <div key={index} className="mb-4">
                    <h6>{criterion.criteria} (Max: {criterion.maxPoints} points)</h6>
                    <p className="text-muted small">{criterion.description}</p>
                    
                    <Row>
                      <Col md={3}>
                        <Form.Control
                          type="number"
                          min="0"
                          max={criterion.maxPoints}
                          value={reviewData.scores[criterion.criteria] || ''}
                          onChange={(e) => setReviewData({
                            ...reviewData,
                            scores: {
                              ...reviewData.scores,
                              [criterion.criteria]: e.target.value
                            }
                          })}
                          placeholder="Score"
                        />
                      </Col>
                      <Col md={9}>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          value={reviewData.comments[criterion.criteria] || ''}
                          onChange={(e) => setReviewData({
                            ...reviewData,
                            comments: {
                              ...reviewData.comments,
                              [criterion.criteria]: e.target.value
                            }
                          })}
                          placeholder="Comments for this criterion"
                        />
                      </Col>
                    </Row>
                  </div>
                ))}
                
                <Form.Group className="mb-3">
                  <Form.Label>Overall Comments</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={reviewData.overallComment}
                    onChange={(e) => setReviewData({...reviewData, overallComment: e.target.value})}
                    placeholder="Provide overall feedback and suggestions"
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Recommendation</Form.Label>
                  <Form.Select 
                    value={reviewData.recommendation}
                    onChange={(e) => setReviewData({...reviewData, recommendation: e.target.value})}
                  >
                    <option value="accept">Accept</option>
                    <option value="minor-revisions">Minor Revisions</option>
                    <option value="major-revisions">Major Revisions</option>
                    <option value="reject">Reject</option>
                  </Form.Select>
                </Form.Group>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmitReview}>
            <FaClipboardCheck className="me-2" />Submit Review
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedAssignment ? 'Assignment Details' : 'Review Details'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAssignment && (
            <div>
              <h5>{selectedAssignment.title}</h5>
              <p>{selectedAssignment.description}</p>
              
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Status:</strong> {getStatusBadge(selectedAssignment.status)}
                </Col>
                <Col md={6}>
                  <strong>Max Score:</strong> {selectedAssignment.maxScore}
                </Col>
              </Row>
              
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Due Date:</strong> {new Date(selectedAssignment.dueDate).toLocaleString()}
                </Col>
                <Col md={6}>
                  <strong>Review Deadline:</strong> {new Date(selectedAssignment.reviewDeadline).toLocaleString()}
                </Col>
              </Row>
              
              <h6>Review Instructions</h6>
              <p>{selectedAssignment.instructions}</p>
              
              <h6>Rubric</h6>
              <Table size="sm">
                <thead>
                  <tr>
                    <th>Criteria</th>
                    <th>Max Points</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedAssignment.rubric.map((criterion, index) => (
                    <tr key={index}>
                      <td>{criterion.criteria}</td>
                      <td>{criterion.maxPoints}</td>
                      <td>{criterion.description}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
          
          {selectedReview && selectedReview.status === 'completed' && (
            <div>
              <h5>Review for: {selectedReview.submissionTitle}</h5>
              
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Reviewer:</strong> {selectedReview.reviewer.name}
                </Col>
                <Col md={6}>
                  <strong>Total Score:</strong> {selectedReview.totalScore}/100
                </Col>
              </Row>
              
              <h6>Scores by Criteria</h6>
              <Table size="sm" className="mb-3">
                <thead>
                  <tr>
                    <th>Criteria</th>
                    <th>Score</th>
                    <th>Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(selectedReview.scores).map(([criteria, score]) => (
                    <tr key={criteria}>
                      <td>{criteria}</td>
                      <td>{score}</td>
                      <td>{selectedReview.comments[criteria]}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              <h6>Overall Comments</h6>
              <p>{selectedReview.overallComment}</p>
              
              <h6>Recommendation</h6>
              <Badge bg={selectedReview.recommendation === 'accept' ? 'success' : 'warning'}>
                {selectedReview.recommendation.replace('-', ' ').toUpperCase()}
              </Badge>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default PeerReviewAssignmentTool;