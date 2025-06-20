import React, { useState, useEffect } from 'react';
import { 
  Card, Table, Badge, Button, Spinner, 
  Alert, Modal, Tabs, Tab, Form, 
  ListGroup, Pagination
} from 'react-bootstrap';
import axios from 'axios';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import './ProctoringSessions.css';

/**
 * Proctoring Sessions Component
 * 
 * Allows instructors to view and manage proctoring sessions for a quiz
 */
const ProctoringSessions = ({ quizId }) => {
  const { t } = useTranslation('courses');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionDetails, setSessionDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagReason, setFlagReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sessionsPerPage] = useState(10);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFlagged, setFilterFlagged] = useState('all');
  
  // Load proctoring sessions
  useEffect(() => {
    const loadSessions = async () => {
      try {
        setLoading(true);
        
        const response = await axios.get(`/api/quizzes/${quizId}/proctoring-sessions`);
        
        setSessions(response.data.sessions || []);
        setLoading(false);
      } catch (err) {
        console.error('Error loading proctoring sessions:', err);
        setError(err.response?.data?.message || 'Failed to load proctoring sessions');
        setLoading(false);
      }
    };
    
    if (quizId) {
      loadSessions();
    }
  }, [quizId]);
  
  // Load session details
  const loadSessionDetails = async (sessionId) => {
    try {
      setLoadingDetails(true);
      
      const response = await axios.get(`/api/proctoring-sessions/${sessionId}`);
      
      setSessionDetails(response.data.session);
      setLoadingDetails(false);
    } catch (err) {
      console.error('Error loading session details:', err);
      setLoadingDetails(false);
    }
  };
  
  // Handle view session details
  const handleViewDetails = (session) => {
    setSelectedSession(session);
    loadSessionDetails(session._id);
    setShowDetailsModal(true);
  };
  
  // Handle flag session
  const handleFlagSession = (session) => {
    setSelectedSession(session);
    setShowFlagModal(true);
  };
  
  // Submit flag reason
  const submitFlagReason = async () => {
    if (!selectedSession || !flagReason.trim()) return;
    
    try {
      setSubmitting(true);
      
      await axios.post(`/api/proctoring-sessions/${selectedSession._id}/flag`, {
        flagReason
      });
      
      // Update session in list
      setSessions(prev => prev.map(session => {
        if (session._id === selectedSession._id) {
          return {
            ...session,
            flagged: true,
            flagReason
          };
        }
        return session;
      }));
      
      setSubmitting(false);
      setShowFlagModal(false);
      setFlagReason('');
    } catch (err) {
      console.error('Error flagging session:', err);
      setSubmitting(false);
    }
  };
  
  // Filter sessions
  const getFilteredSessions = () => {
    return sessions.filter(session => {
      // Filter by status
      if (filterStatus !== 'all' && session.status !== filterStatus) {
        return false;
      }
      
      // Filter by flagged status
      if (filterFlagged === 'flagged' && !session.flagged) {
        return false;
      } else if (filterFlagged === 'not_flagged' && session.flagged) {
        return false;
      }
      
      return true;
    });
  };
  
  // Pagination
  const filteredSessions = getFilteredSessions();
  const indexOfLastSession = currentPage * sessionsPerPage;
  const indexOfFirstSession = indexOfLastSession - sessionsPerPage;
  const currentSessions = filteredSessions.slice(indexOfFirstSession, indexOfLastSession);
  const totalPages = Math.ceil(filteredSessions.length / sessionsPerPage);
  
  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A';
    return format(new Date(date), 'MMM d, yyyy h:mm a');
  };
  
  // Format duration
  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    let result = '';
    
    if (hours > 0) {
      result += `${hours}h `;
    }
    
    if (minutes > 0 || hours > 0) {
      result += `${minutes}m `;
    }
    
    result += `${remainingSeconds}s`;
    
    return result;
  };
  
  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge bg="primary">Active</Badge>;
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'terminated':
        return <Badge bg="danger">Terminated</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };
  
  // Get severity badge
  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'info':
        return <Badge bg="info">Info</Badge>;
      case 'warning':
        return <Badge bg="warning">Warning</Badge>;
      case 'high':
        return <Badge bg="danger">High</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };
  
  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }
  
  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }
  
  return (
    <div className="proctoring-sessions">
      <Card className="mb-4">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="mb-0">Proctoring Sessions</h3>
            
            <div className="filter-controls">
              <Form.Select 
                size="sm"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="me-2"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="terminated">Terminated</option>
              </Form.Select>
              
              <Form.Select 
                size="sm"
                value={filterFlagged}
                onChange={(e) => setFilterFlagged(e.target.value)}
              >
                <option value="all">All Sessions</option>
                <option value="flagged">Flagged Only</option>
                <option value="not_flagged">Not Flagged</option>
              </Form.Select>
            </div>
          </div>
        </Card.Header>
        
        <Card.Body>
          {sessions.length === 0 ? (
            <Alert variant="info">
              No proctoring sessions found for this quiz.
            </Alert>
          ) : (
            <>
              <Table responsive className="proctoring-sessions-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Start Time</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Suspicious Events</th>
                    <th>Flagged</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentSessions.map(session => (
                    <tr key={session._id} className={session.flagged ? 'flagged-session' : ''}>
                      <td>
                        {session.user ? (
                          <div>
                            <div>{session.user.firstName} {session.user.lastName}</div>
                            <small className="text-muted">{session.user.email}</small>
                          </div>
                        ) : (
                          'Unknown User'
                        )}
                      </td>
                      <td>{formatDate(session.startTime)}</td>
                      <td>{formatDuration(session.duration)}</td>
                      <td>{getStatusBadge(session.status)}</td>
                      <td>
                        {session.highSeverityEventCount > 0 ? (
                          <Badge bg="danger">{session.highSeverityEventCount}</Badge>
                        ) : (
                          <Badge bg="success">0</Badge>
                        )}
                      </td>
                      <td>
                        {session.flagged ? (
                          <Badge bg="danger">
                            <i className="fas fa-flag me-1"></i> Yes
                          </Badge>
                        ) : (
                          <Badge bg="secondary">No</Badge>
                        )}
                      </td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handleViewDetails(session)}
                          className="me-1"
                        >
                          <i className="fas fa-eye"></i>
                        </Button>
                        
                        {!session.flagged && (
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleFlagSession(session)}
                          >
                            <i className="fas fa-flag"></i>
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                  <Pagination>
                    <Pagination.First 
                      onClick={() => paginate(1)} 
                      disabled={currentPage === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => paginate(currentPage - 1)} 
                      disabled={currentPage === 1}
                    />
                    
                    {[...Array(totalPages).keys()].map(number => (
                      <Pagination.Item
                        key={number + 1}
                        active={number + 1 === currentPage}
                        onClick={() => paginate(number + 1)}
                      >
                        {number + 1}
                      </Pagination.Item>
                    ))}
                    
                    <Pagination.Next 
                      onClick={() => paginate(currentPage + 1)} 
                      disabled={currentPage === totalPages}
                    />
                    <Pagination.Last 
                      onClick={() => paginate(totalPages)} 
                      disabled={currentPage === totalPages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
      
      {/* Session Details Modal */}
      <Modal
        show={showDetailsModal}
        onHide={() => setShowDetailsModal(false)}
        size="lg"
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title>Proctoring Session Details</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {loadingDetails ? (
            <div className="text-center py-4">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : sessionDetails ? (
            <Tabs defaultActiveKey="overview" id="session-details-tabs">
              <Tab eventKey="overview" title="Overview">
                <div className="session-overview mt-3">
                  <div className="session-info-grid">
                    <div className="info-item">
                      <div className="info-label">Student</div>
                      <div className="info-value">
                        {sessionDetails.user ? (
                          <div>
                            {sessionDetails.user.firstName} {sessionDetails.user.lastName}
                            <div className="text-muted small">{sessionDetails.user.email}</div>
                          </div>
                        ) : (
                          'Unknown User'
                        )}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <div className="info-label">Status</div>
                      <div className="info-value">
                        {getStatusBadge(sessionDetails.status)}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <div className="info-label">Start Time</div>
                      <div className="info-value">
                        {formatDate(sessionDetails.startTime)}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <div className="info-label">End Time</div>
                      <div className="info-value">
                        {sessionDetails.endTime ? formatDate(sessionDetails.endTime) : 'Not ended'}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <div className="info-label">Duration</div>
                      <div className="info-value">
                        {formatDuration(sessionDetails.duration)}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <div className="info-label">Flagged</div>
                      <div className="info-value">
                        {sessionDetails.flagged ? (
                          <Badge bg="danger">Yes</Badge>
                        ) : (
                          <Badge bg="secondary">No</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {sessionDetails.flagged && (
                    <Alert variant="danger" className="mt-3">
                      <div className="fw-bold">Flag Reason:</div>
                      <div>{sessionDetails.flagReason}</div>
                      {sessionDetails.flaggedAt && (
                        <div className="text-muted small mt-1">
                          Flagged on {formatDate(sessionDetails.flaggedAt)}
                        </div>
                      )}
                    </Alert>
                  )}
                  
                  <div className="browser-info mt-4">
                    <h5>Browser Information</h5>
                    <div className="browser-info-grid">
                      <div className="info-item">
                        <div className="info-label">Browser</div>
                        <div className="info-value">
                          {sessionDetails.browserInfo?.browser} {sessionDetails.browserInfo?.browserVersion}
                        </div>
                      </div>
                      
                      <div className="info-item">
                        <div className="info-label">OS</div>
                        <div className="info-value">
                          {sessionDetails.browserInfo?.os} {sessionDetails.browserInfo?.osVersion}
                        </div>
                      </div>
                      
                      <div className="info-item">
                        <div className="info-label">Device Type</div>
                        <div className="info-value text-capitalize">
                          {sessionDetails.deviceType}
                        </div>
                      </div>
                      
                      <div className="info-item">
                        <div className="info-label">Screen Resolution</div>
                        <div className="info-value">
                          {sessionDetails.screenResolution?.width} x {sessionDetails.screenResolution?.height}
                        </div>
                      </div>
                      
                      <div className="info-item">
                        <div className="info-label">IP Address</div>
                        <div className="info-value">
                          {sessionDetails.ipAddress}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Tab>
              
              <Tab eventKey="events" title="Events">
                <div className="session-events mt-3">
                  {sessionDetails.events && sessionDetails.events.length > 0 ? (
                    <ListGroup>
                      {sessionDetails.events.map(event => (
                        <ListGroup.Item 
                          key={event._id}
                          className={`event-item severity-${event.severity}`}
                        >
                          <div className="event-header">
                            <div className="event-type">
                              <i className="fas fa-exclamation-circle me-2"></i>
                              {event.eventType.replace(/_/g, ' ')}
                            </div>
                            <div className="event-meta">
                              <div className="event-time me-2">
                                {formatDate(event.timestamp)}
                              </div>
                              <div className="event-severity">
                                {getSeverityBadge(event.severity)}
                              </div>
                            </div>
                          </div>
                          
                          {event.details && (
                            <div className="event-details mt-2">
                              <pre className="event-details-pre">
                                {typeof event.details === 'object' 
                                  ? JSON.stringify(event.details, null, 2)
                                  : event.details
                                }
                              </pre>
                            </div>
                          )}
                          
                          {(event.screenshot || event.webcamSnapshot) && (
                            <div className="event-media mt-2">
                              {event.screenshot && (
                                <div className="event-screenshot">
                                  <div className="media-label">Screenshot:</div>
                                  <a href={event.screenshot} target="_blank" rel="noopener noreferrer">
                                    View Screenshot
                                  </a>
                                </div>
                              )}
                              
                              {event.webcamSnapshot && (
                                <div className="event-webcam">
                                  <div className="media-label">Webcam:</div>
                                  <a href={event.webcamSnapshot} target="_blank" rel="noopener noreferrer">
                                    View Webcam Snapshot
                                  </a>
                                </div>
                              )}
                            </div>
                          )}
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  ) : (
                    <Alert variant="info">
                      No events recorded for this session.
                    </Alert>
                  )}
                </div>
              </Tab>
              
              <Tab eventKey="settings" title="Settings">
                <div className="session-settings mt-3">
                  <h5>Proctoring Settings</h5>
                  
                  <Table bordered>
                    <tbody>
                      <tr>
                        <td>Webcam Required</td>
                        <td>
                          {sessionDetails.settings?.webcamRequired ? (
                            <Badge bg="success">Yes</Badge>
                          ) : (
                            <Badge bg="secondary">No</Badge>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>Screen Sharing Required</td>
                        <td>
                          {sessionDetails.settings?.screenSharingRequired ? (
                            <Badge bg="success">Yes</Badge>
                          ) : (
                            <Badge bg="secondary">No</Badge>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>Browser Lockdown Required</td>
                        <td>
                          {sessionDetails.settings?.browserLockdownRequired ? (
                            <Badge bg="success">Yes</Badge>
                          ) : (
                            <Badge bg="secondary">No</Badge>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>Suspicious Activity Threshold</td>
                        <td>{sessionDetails.settings?.suspiciousActivityThreshold}</td>
                      </tr>
                      <tr>
                        <td>AI Proctoring Enabled</td>
                        <td>
                          {sessionDetails.settings?.aiProctoringEnabled ? (
                            <Badge bg="success">Yes</Badge>
                          ) : (
                            <Badge bg="secondary">No</Badge>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>Manual Review Required</td>
                        <td>
                          {sessionDetails.settings?.manualReviewRequired ? (
                            <Badge bg="success">Yes</Badge>
                          ) : (
                            <Badge bg="secondary">No</Badge>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
              </Tab>
            </Tabs>
          ) : (
            <Alert variant="warning">
              Failed to load session details.
            </Alert>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          
          {sessionDetails && !sessionDetails.flagged && (
            <Button 
              variant="danger"
              onClick={() => {
                setShowDetailsModal(false);
                handleFlagSession(sessionDetails);
              }}
            >
              <i className="fas fa-flag me-1"></i> Flag Session
            </Button>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Flag Session Modal */}
      <Modal
        show={showFlagModal}
        onHide={() => setShowFlagModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Flag Proctoring Session</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          <p>
            You are about to flag this proctoring session for review.
            Please provide a reason for flagging:
          </p>
          
          <Form.Group>
            <Form.Control
              as="textarea"
              rows={3}
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              placeholder="Enter reason for flagging this session..."
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowFlagModal(false)}>
            Cancel
          </Button>
          
          <Button 
            variant="danger"
            onClick={submitFlagReason}
            disabled={submitting || !flagReason.trim()}
          >
            {submitting ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Submitting...
              </>
            ) : (
              'Flag Session'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ProctoringSessions;

