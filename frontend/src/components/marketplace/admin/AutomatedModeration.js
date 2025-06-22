import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Badge, Button, Modal, Form, Alert, Tabs, Tab, ProgressBar } from 'react-bootstrap';
import { FaShieldAlt, FaRobot, FaExclamationTriangle, FaCheck, FaTimes, FaEye, FaCog, FaChartBar, FaFlag, FaBan, FaPlay, FaPause } from 'react-icons/fa';
import './AutomatedModeration.css';

const AutomatedModeration = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [moderationData, setModerationData] = useState({
    overview: {
      totalScanned: 1250,
      flaggedItems: 45,
      autoApproved: 1180,
      pendingReview: 25,
      accuracyRate: 94.5,
      processingTime: 2.3
    },
    flaggedContent: [
      {
        id: 1,
        type: 'listing',
        title: 'Premium Electronics Bundle',
        vendor: 'TechDeals Store',
        reason: 'Suspicious pricing',
        confidence: 85,
        status: 'pending',
        flaggedAt: '2024-01-15 10:30:00',
        category: 'Electronics'
      },
      {
        id: 2,
        type: 'review',
        title: 'Product Review - Amazing quality!',
        vendor: 'Fashion Hub',
        reason: 'Potential fake review',
        confidence: 78,
        status: 'pending',
        flaggedAt: '2024-01-15 09:45:00',
        category: 'Fashion'
      },
      {
        id: 3,
        type: 'listing',
        title: 'Luxury Watch Collection',
        vendor: 'TimeKeepers',
        reason: 'Prohibited content',
        confidence: 92,
        status: 'flagged',
        flaggedAt: '2024-01-15 08:20:00',
        category: 'Accessories'
      },
      {
        id: 4,
        type: 'image',
        title: 'Product Image - smartphone.jpg',
        vendor: 'MobileWorld',
        reason: 'Copyright violation',
        confidence: 88,
        status: 'pending',
        flaggedAt: '2024-01-15 07:15:00',
        category: 'Electronics'
      },
      {
        id: 5,
        type: 'listing',
        title: 'Home Decor Items',
        vendor: 'HomeStyle',
        reason: 'Misleading description',
        confidence: 72,
        status: 'reviewed',
        flaggedAt: '2024-01-14 16:30:00',
        category: 'Home & Garden'
      }
    ],
    rules: [
      {
        id: 1,
        name: 'Price Anomaly Detection',
        description: 'Flags items with suspicious pricing patterns',
        enabled: true,
        confidence: 85,
        lastUpdated: '2024-01-10'
      },
      {
        id: 2,
        name: 'Fake Review Detection',
        description: 'Identifies potentially fake or spam reviews',
        enabled: true,
        confidence: 78,
        lastUpdated: '2024-01-08'
      },
      {
        id: 3,
        name: 'Prohibited Content Scanner',
        description: 'Detects prohibited or restricted content',
        enabled: true,
        confidence: 92,
        lastUpdated: '2024-01-12'
      },
      {
        id: 4,
        name: 'Image Copyright Checker',
        description: 'Checks for potential copyright violations in images',
        enabled: true,
        confidence: 88,
        lastUpdated: '2024-01-09'
      },
      {
        id: 5,
        name: 'Description Accuracy Validator',
        description: 'Validates product descriptions for accuracy',
        enabled: false,
        confidence: 72,
        lastUpdated: '2024-01-05'
      }
    ],
    statistics: {
      daily: {
        scanned: 125,
        flagged: 8,
        approved: 115,
        rejected: 2
      },
      weekly: {
        scanned: 875,
        flagged: 42,
        approved: 810,
        rejected: 23
      },
      monthly: {
        scanned: 3500,
        flagged: 168,
        approved: 3250,
        rejected: 82
      }
    }
  });

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  const handleApprove = (itemId) => {
    setModerationData(prev => ({
      ...prev,
      flaggedContent: prev.flaggedContent.map(item =>
        item.id === itemId ? { ...item, status: 'approved' } : item
      )
    }));
  };

  const handleReject = (itemId) => {
    setModerationData(prev => ({
      ...prev,
      flaggedContent: prev.flaggedContent.map(item =>
        item.id === itemId ? { ...item, status: 'rejected' } : item
      )
    }));
  };

  const handleToggleRule = (ruleId) => {
    setModerationData(prev => ({
      ...prev,
      rules: prev.rules.map(rule =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
      )
    }));
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'warning', icon: FaExclamationTriangle },
      flagged: { variant: 'danger', icon: FaFlag },
      approved: { variant: 'success', icon: FaCheck },
      rejected: { variant: 'danger', icon: FaTimes },
      reviewed: { variant: 'info', icon: FaEye }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;

    return (
      <Badge bg={config.variant} className="d-flex align-items-center gap-1">
        <IconComponent size={12} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'success';
    if (confidence >= 75) return 'warning';
    return 'danger';
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'listing': return <FaShieldAlt className="text-primary" />;
      case 'review': return <FaEye className="text-info" />;
      case 'image': return <FaFlag className="text-warning" />;
      default: return <FaExclamationTriangle className="text-secondary" />;
    }
  };

  if (loading) {
    return (
      <div className="moderation-loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading moderation data...</p>
      </div>
    );
  }

  return (
    <div className="automated-moderation-container">
      <div className="container-fluid">
        {/* Header */}
        <div className="moderation-header">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="moderation-title">
                <FaRobot className="me-2" />
                Automated Moderation
              </h2>
              <p className="moderation-subtitle">
                AI-powered content moderation and quality control
              </p>
            </div>
            <div className="d-flex gap-2">
              <Button 
                variant="outline-primary" 
                size="sm" 
                onClick={() => setShowConfigModal(true)}
              >
                <FaCog className="me-1" />
                Configure
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="moderation-tabs mb-4"
        >
          <Tab eventKey="dashboard" title="Dashboard">
            {/* Overview Cards */}
            <Row className="mb-4">
              <Col lg={3} md={6} className="mb-3">
                <Card className="moderation-card overview-card">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="card-subtitle mb-2 text-muted">Total Scanned</h6>
                        <h3 className="card-title mb-1">{moderationData.overview.totalScanned.toLocaleString()}</h3>
                        <small className="text-success">Today</small>
                      </div>
                      <div className="metric-icon scanned">
                        <FaShieldAlt />
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={3} md={6} className="mb-3">
                <Card className="moderation-card overview-card">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="card-subtitle mb-2 text-muted">Flagged Items</h6>
                        <h3 className="card-title mb-1">{moderationData.overview.flaggedItems}</h3>
                        <small className="text-warning">Needs Review</small>
                      </div>
                      <div className="metric-icon flagged">
                        <FaFlag />
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={3} md={6} className="mb-3">
                <Card className="moderation-card overview-card">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="card-subtitle mb-2 text-muted">Auto Approved</h6>
                        <h3 className="card-title mb-1">{moderationData.overview.autoApproved.toLocaleString()}</h3>
                        <small className="text-success">Automated</small>
                      </div>
                      <div className="metric-icon approved">
                        <FaCheck />
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={3} md={6} className="mb-3">
                <Card className="moderation-card overview-card">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="card-subtitle mb-2 text-muted">Accuracy Rate</h6>
                        <h3 className="card-title mb-1">{moderationData.overview.accuracyRate}%</h3>
                        <small className="text-info">AI Performance</small>
                      </div>
                      <div className="metric-icon accuracy">
                        <FaChartBar />
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Flagged Content */}
            <Row>
              <Col lg={12}>
                <Card className="moderation-card">
                  <Card.Header>
                    <h5 className="mb-0">Flagged Content</h5>
                  </Card.Header>
                  <Card.Body>
                    {moderationData.flaggedContent.length === 0 ? (
                      <div className="empty-state">
                        <FaCheck size={48} className="text-success mb-3" />
                        <h5>No Flagged Content</h5>
                        <p>All content has been reviewed and approved.</p>
                      </div>
                    ) : (
                      <Table responsive className="moderation-table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Content</th>
                            <th>Vendor</th>
                            <th>Reason</th>
                            <th>Confidence</th>
                            <th>Status</th>
                            <th>Flagged At</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {moderationData.flaggedContent.map((item) => (
                            <tr key={item.id}>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  {getTypeIcon(item.type)}
                                  <span className="text-capitalize">{item.type}</span>
                                </div>
                              </td>
                              <td>
                                <div className="content-info">
                                  <div className="content-title">{item.title}</div>
                                  <small className="text-muted">{item.category}</small>
                                </div>
                              </td>
                              <td>
                                <div className="vendor-name">{item.vendor}</div>
                              </td>
                              <td>
                                <div className="reason-text">{item.reason}</div>
                              </td>
                              <td>
                                <div className="confidence-indicator">
                                  <ProgressBar 
                                    variant={getConfidenceColor(item.confidence)}
                                    now={item.confidence}
                                    style={{ height: '6px', width: '60px' }}
                                  />
                                  <small className="ms-2">{item.confidence}%</small>
                                </div>
                              </td>
                              <td>{getStatusBadge(item.status)}</td>
                              <td>
                                <small className="text-muted">
                                  {new Date(item.flaggedAt).toLocaleDateString()}
                                </small>
                              </td>
                              <td>
                                <div className="d-flex gap-1">
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={() => handleViewDetails(item)}
                                  >
                                    <FaEye />
                                  </Button>
                                  {item.status === 'pending' && (
                                    <>
                                      <Button
                                        variant="outline-success"
                                        size="sm"
                                        onClick={() => handleApprove(item.id)}
                                      >
                                        <FaCheck />
                                      </Button>
                                      <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => handleReject(item.id)}
                                      >
                                        <FaTimes />
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab>

          <Tab eventKey="rules" title="Moderation Rules">
            <Row>
              <Col lg={12}>
                <Card className="moderation-card">
                  <Card.Header>
                    <h5 className="mb-0">Active Moderation Rules</h5>
                  </Card.Header>
                  <Card.Body>
                    <Table responsive className="moderation-table">
                      <thead>
                        <tr>
                          <th>Rule Name</th>
                          <th>Description</th>
                          <th>Confidence</th>
                          <th>Status</th>
                          <th>Last Updated</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {moderationData.rules.map((rule) => (
                          <tr key={rule.id}>
                            <td>
                              <div className="rule-name">{rule.name}</div>
                            </td>
                            <td>
                              <div className="rule-description">{rule.description}</div>
                            </td>
                            <td>
                              <div className="confidence-indicator">
                                <ProgressBar 
                                  variant={getConfidenceColor(rule.confidence)}
                                  now={rule.confidence}
                                  style={{ height: '6px', width: '60px' }}
                                />
                                <small className="ms-2">{rule.confidence}%</small>
                              </div>
                            </td>
                            <td>
                              <Badge bg={rule.enabled ? 'success' : 'secondary'}>
                                {rule.enabled ? (
                                  <><FaPlay size={10} className="me-1" />Active</>
                                ) : (
                                  <><FaPause size={10} className="me-1" />Inactive</>
                                )}
                              </Badge>
                            </td>
                            <td>
                              <small className="text-muted">
                                {new Date(rule.lastUpdated).toLocaleDateString()}
                              </small>
                            </td>
                            <td>
                              <div className="d-flex gap-1">
                                <Button
                                  variant={rule.enabled ? 'outline-warning' : 'outline-success'}
                                  size="sm"
                                  onClick={() => handleToggleRule(rule.id)}
                                >
                                  {rule.enabled ? <FaPause /> : <FaPlay />}
                                </Button>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                >
                                  <FaCog />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab>

          <Tab eventKey="statistics" title="Statistics">
            <Row>
              <Col lg={4} className="mb-4">
                <Card className="moderation-card">
                  <Card.Header>
                    <h6 className="mb-0">Daily Statistics</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="stat-item">
                      <span className="stat-label">Scanned:</span>
                      <span className="stat-value">{moderationData.statistics.daily.scanned}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Flagged:</span>
                      <span className="stat-value text-warning">{moderationData.statistics.daily.flagged}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Approved:</span>
                      <span className="stat-value text-success">{moderationData.statistics.daily.approved}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Rejected:</span>
                      <span className="stat-value text-danger">{moderationData.statistics.daily.rejected}</span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={4} className="mb-4">
                <Card className="moderation-card">
                  <Card.Header>
                    <h6 className="mb-0">Weekly Statistics</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="stat-item">
                      <span className="stat-label">Scanned:</span>
                      <span className="stat-value">{moderationData.statistics.weekly.scanned}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Flagged:</span>
                      <span className="stat-value text-warning">{moderationData.statistics.weekly.flagged}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Approved:</span>
                      <span className="stat-value text-success">{moderationData.statistics.weekly.approved}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Rejected:</span>
                      <span className="stat-value text-danger">{moderationData.statistics.weekly.rejected}</span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={4} className="mb-4">
                <Card className="moderation-card">
                  <Card.Header>
                    <h6 className="mb-0">Monthly Statistics</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="stat-item">
                      <span className="stat-label">Scanned:</span>
                      <span className="stat-value">{moderationData.statistics.monthly.scanned}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Flagged:</span>
                      <span className="stat-value text-warning">{moderationData.statistics.monthly.flagged}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Approved:</span>
                      <span className="stat-value text-success">{moderationData.statistics.monthly.approved}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Rejected:</span>
                      <span className="stat-value text-danger">{moderationData.statistics.monthly.rejected}</span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab>
        </Tabs>
      </div>

      {/* Configuration Modal */}
      <Modal show={showConfigModal} onHide={() => setShowConfigModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Moderation Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Confidence Threshold</Form.Label>
                  <Form.Range min={50} max={100} defaultValue={75} />
                  <small className="text-muted">Minimum confidence level to flag content</small>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Auto-Approval Threshold</Form.Label>
                  <Form.Range min={80} max={100} defaultValue={90} />
                  <small className="text-muted">Confidence level for automatic approval</small>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Notification Settings</Form.Label>
              <div>
                <Form.Check type="checkbox" label="Email notifications for flagged content" defaultChecked />
                <Form.Check type="checkbox" label="Daily moderation reports" defaultChecked />
                <Form.Check type="checkbox" label="Real-time alerts for high-risk content" />
              </div>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Processing Mode</Form.Label>
              <Form.Select>
                <option value="realtime">Real-time Processing</option>
                <option value="batch">Batch Processing</option>
                <option value="hybrid">Hybrid Mode</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfigModal(false)}>
            Cancel
          </Button>
          <Button variant="primary">
            Save Configuration
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Content Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedItem && (
            <div className="content-details">
              <Row>
                <Col md={6}>
                  <h6>Basic Information</h6>
                  <div className="detail-item">
                    <strong>Type:</strong> {selectedItem.type}
                  </div>
                  <div className="detail-item">
                    <strong>Title:</strong> {selectedItem.title}
                  </div>
                  <div className="detail-item">
                    <strong>Vendor:</strong> {selectedItem.vendor}
                  </div>
                  <div className="detail-item">
                    <strong>Category:</strong> {selectedItem.category}
                  </div>
                </Col>
                <Col md={6}>
                  <h6>Moderation Details</h6>
                  <div className="detail-item">
                    <strong>Reason:</strong> {selectedItem.reason}
                  </div>
                  <div className="detail-item">
                    <strong>Confidence:</strong> {selectedItem.confidence}%
                  </div>
                  <div className="detail-item">
                    <strong>Status:</strong> {getStatusBadge(selectedItem.status)}
                  </div>
                  <div className="detail-item">
                    <strong>Flagged At:</strong> {new Date(selectedItem.flaggedAt).toLocaleString()}
                  </div>
                </Col>
              </Row>
              <hr />
              <h6>AI Analysis</h6>
              <Alert variant="info">
                <strong>Automated Analysis:</strong> This content was flagged by our AI moderation system 
                based on pattern recognition and content analysis. The confidence score indicates the 
                likelihood that this content violates our community guidelines.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
          {selectedItem && selectedItem.status === 'pending' && (
            <>
              <Button 
                variant="success" 
                onClick={() => {
                  handleApprove(selectedItem.id);
                  setShowDetailModal(false);
                }}
              >
                <FaCheck className="me-1" />
                Approve
              </Button>
              <Button 
                variant="danger" 
                onClick={() => {
                  handleReject(selectedItem.id);
                  setShowDetailModal(false);
                }}
              >
                <FaTimes className="me-1" />
                Reject
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AutomatedModeration;