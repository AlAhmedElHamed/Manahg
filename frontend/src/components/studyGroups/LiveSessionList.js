import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Badge, Spinner, 
  Alert, Form, InputGroup, Tabs, Tab,
  Modal, ListGroup, Row, Col
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import './LiveSessionList.css';

/**
 * LiveSessionList Component
 * 
 * Displays a list of live study sessions for a course or study group
 */
const LiveSessionList = ({ studyGroupId }) => {
  const { courseId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for sessions
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for pagination
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  });
  
  // State for filtering
  const [activeTab, setActiveTab] = useState('upcoming');
  
  // State for new session
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [newSession, setNewSession] = useState({
    title: '',
    description: '',
    scheduledStartTime: '',
    scheduledEndTime: '',
    meetingType: 'video',
    isPublic: true,
    requiresRegistration: true,
    features: {
      chat: true,
      screenSharing: true,
      whiteboard: true,
      polling: false,
      breakoutRooms: false,
      handRaising: true,
      recording: false
    }
  });
  const [creatingSession, setCreatingSession] = useState(false);
  
  // Fetch sessions
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Build query parameters
        const params = new URLSearchParams();
        params.append('page', pagination.page);
        params.append('limit', pagination.limit);
        
        if (activeTab === 'upcoming') {
          params.append('upcoming', 'true');
          params.append('past', 'false');
        } else if (activeTab === 'past') {
          params.append('upcoming', 'false');
          params.append('past', 'true');
        }
        
        // Determine API endpoint based on context
        let endpoint;
        if (studyGroupId) {
          endpoint = `/api/study-groups/${studyGroupId}/live-sessions`;
        } else if (courseId) {
          endpoint = `/api/courses/${courseId}/live-sessions`;
        } else {
          setError('Missing context: Either courseId or studyGroupId is required');
          setLoading(false);
          return;
        }
        
        // Fetch sessions
        // Remove /api prefix from endpoint since api instance already has baseURL set to /api
        const endpointWithoutApiPrefix = endpoint.replace('/api/', '/');
        const response = await api.get(`${endpointWithoutApiPrefix}?${params.toString()}`);
        
        setSessions(response.data.sessions);
        setPagination(response.data.pagination);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching sessions:', err);
        setError(err.response?.data?.message || 'Failed to fetch sessions');
        setLoading(false);
      }
    };
    
    fetchSessions();
  }, [studyGroupId, courseId, pagination.page, pagination.limit, activeTab]);
  
  // Handle creating a new session
  const handleCreateSession = async () => {
    try {
      setCreatingSession(true);
      
      // Format the request body
      const sessionData = {
        ...newSession,
        courseId,
        studyGroupId
      };
      
      // Send request
      const response = await api.post('/live-sessions', sessionData);
      
      // Add new session to the list if it's upcoming
      if (activeTab === 'upcoming') {
        setSessions([response.data, ...sessions]);
      }
      
      // Reset form
      setNewSession({
        title: '',
        description: '',
        scheduledStartTime: '',
        scheduledEndTime: '',
        meetingType: 'video',
        isPublic: true,
        requiresRegistration: true,
        features: {
          chat: true,
          screenSharing: true,
          whiteboard: true,
          polling: false,
          breakoutRooms: false,
          handRaising: true,
          recording: false
        }
      });
      
      // Close modal
      setShowNewSessionModal(false);
      
      setCreatingSession(false);
    } catch (err) {
      console.error('Error creating session:', err);
      setCreatingSession(false);
    }
  };
  
  // Handle joining a session
  const handleJoinSession = async (sessionId) => {
    try {
      await api.post(`/live-sessions/${sessionId}/join`);
      navigate(`/live-sessions/${sessionId}`);
    } catch (err) {
      console.error('Error joining session:', err);
    }
  };
  
  // Format date and time
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };
  
  // Get time remaining until session
  const getTimeRemaining = (startTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = start - now;
    
    if (diff <= 0) {
      return 'Starting now';
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ${hours} hr`;
    } else if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    } else {
      return `${minutes} min`;
    }
  };
  
  // Check if user is the host of a session
  const isSessionHost = (session) => {
    return session.host._id === currentUser._id;
  };
  
  if (loading && sessions.length === 0) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading live sessions...</p>
      </div>
    );
  }
  
  return (
    <div className="live-session-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Live Study Sessions</h4>
        
        <Button 
          variant="primary" 
          onClick={() => setShowNewSessionModal(true)}
        >
          <i className="fas fa-plus me-2"></i>
          Schedule New Session
        </Button>
      </div>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => {
          setActiveTab(k);
          setPagination({ ...pagination, page: 1 });
        }}
        className="mb-4"
      >
        <Tab eventKey="upcoming" title="Upcoming Sessions" />
        <Tab eventKey="past" title="Past Sessions" />
      </Tabs>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
      
      {sessions.length === 0 ? (
        <Alert variant="info">
          <Alert.Heading>No Sessions Found</Alert.Heading>
          <p>
            {activeTab === 'upcoming' 
              ? 'There are no upcoming live study sessions scheduled.' 
              : 'There are no past live study sessions.'}
          </p>
          {activeTab === 'upcoming' && (
            <Button 
              variant="primary" 
              onClick={() => setShowNewSessionModal(true)}
            >
              Schedule a Session
            </Button>
          )}
        </Alert>
      ) : (
        <div className="session-cards">
          <Row>
            {sessions.map(session => (
              <Col key={session._id} lg={6} className="mb-4">
                <Card className={`session-card ${session.status === 'live' ? 'live-card' : ''}`}>
                  <Card.Body>
                    <div className="session-header">
                      <h5 className="session-title">{session.title}</h5>
                      
                      <div className="session-badges">
                        {session.status === 'live' && (
                          <Badge bg="danger" className="live-badge">
                            <i className="fas fa-circle me-1"></i>
                            Live Now
                          </Badge>
                        )}
                        
                        {session.status === 'scheduled' && (
                          <Badge bg="primary">
                            <i className="fas fa-calendar-alt me-1"></i>
                            Scheduled
                          </Badge>
                        )}
                        
                        {session.status === 'completed' && (
                          <Badge bg="secondary">
                            <i className="fas fa-check-circle me-1"></i>
                            Completed
                          </Badge>
                        )}
                        
                        {session.status === 'cancelled' && (
                          <Badge bg="danger">
                            <i className="fas fa-times-circle me-1"></i>
                            Cancelled
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className="session-description">
                      {session.description.length > 100 
                        ? `${session.description.substring(0, 100)}...` 
                        : session.description}
                    </p>
                    
                    <div className="session-meta">
                      <div className="meta-item">
                        <i className="fas fa-user me-1"></i>
                        Host: {session.host?.name || 'Unknown'}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-clock me-1"></i>
                        {formatDateTime(session.scheduledStartTime)}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-hourglass-half me-1"></i>
                        Duration: {Math.round((new Date(session.scheduledEndTime) - new Date(session.scheduledStartTime)) / (1000 * 60))} min
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-users me-1"></i>
                        {session.participants?.length || 0} participants
                      </div>
                    </div>
                    
                    {session.status === 'scheduled' && activeTab === 'upcoming' && (
                      <div className="time-remaining">
                        <i className="fas fa-hourglass-start me-2"></i>
                        Starts in: {getTimeRemaining(session.scheduledStartTime)}
                      </div>
                    )}
                    
                    <div className="session-actions mt-3">
                      {session.status === 'scheduled' && (
                        <Button
                          variant="primary"
                          onClick={() => handleJoinSession(session._id)}
                        >
                          <i className="fas fa-sign-in-alt me-2"></i>
                          Join Session
                        </Button>
                      )}
                      
                      {session.status === 'live' && (
                        <Button
                          variant="danger"
                          onClick={() => handleJoinSession(session._id)}
                        >
                          <i className="fas fa-video me-2"></i>
                          Join Live Now
                        </Button>
                      )}
                      
                      {(session.status === 'completed' || session.status === 'cancelled') && session.recordingUrl && (
                        <Button
                          variant="outline-primary"
                          href={session.recordingUrl}
                          target="_blank"
                        >
                          <i className="fas fa-play-circle me-2"></i>
                          Watch Recording
                        </Button>
                      )}
                      
                      {isSessionHost(session) && session.status === 'scheduled' && (
                        <Button
                          variant="outline-secondary"
                          className="ms-2"
                          onClick={() => navigate(`/live-sessions/${session._id}/edit`)}
                        >
                          <i className="fas fa-edit me-2"></i>
                          Edit
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}
      
      {pagination.pages > 1 && (
        <div className="pagination-controls d-flex justify-content-center mt-4">
          <Button
            variant="outline-primary"
            disabled={pagination.page === 1}
            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
          >
            <i className="fas fa-chevron-left me-1"></i>
            Previous
          </Button>
          
          <div className="mx-3 d-flex align-items-center">
            Page {pagination.page} of {pagination.pages}
          </div>
          
          <Button
            variant="outline-primary"
            disabled={pagination.page === pagination.pages}
            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
          >
            Next
            <i className="fas fa-chevron-right ms-1"></i>
          </Button>
        </div>
      )}
      
      {/* New Session Modal */}
      <Modal 
        show={showNewSessionModal} 
        onHide={() => setShowNewSessionModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Schedule New Live Session</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter session title"
                value={newSession.title}
                onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter session description"
                value={newSession.description}
                onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                required
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Time</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={newSession.scheduledStartTime}
                    onChange={(e) => setNewSession({ ...newSession, scheduledStartTime: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Time</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={newSession.scheduledEndTime}
                    onChange={(e) => setNewSession({ ...newSession, scheduledEndTime: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Meeting Type</Form.Label>
              <Form.Select
                value={newSession.meetingType}
                onChange={(e) => setNewSession({ ...newSession, meetingType: e.target.value })}
              >
                <option value="video">Video Conference</option>
                <option value="audio">Audio Only</option>
                <option value="screen-sharing">Screen Sharing</option>
                <option value="whiteboard">Whiteboard Session</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Session Features</Form.Label>
              <div className="feature-checkboxes">
                <Form.Check
                  type="switch"
                  id="feature-chat"
                  label="Chat"
                  checked={newSession.features.chat}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      chat: e.target.checked
                    }
                  })}
                />
                
                <Form.Check
                  type="switch"
                  id="feature-screen-sharing"
                  label="Screen Sharing"
                  checked={newSession.features.screenSharing}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      screenSharing: e.target.checked
                    }
                  })}
                />
                
                <Form.Check
                  type="switch"
                  id="feature-whiteboard"
                  label="Whiteboard"
                  checked={newSession.features.whiteboard}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      whiteboard: e.target.checked
                    }
                  })}
                />
                
                <Form.Check
                  type="switch"
                  id="feature-polling"
                  label="Polling"
                  checked={newSession.features.polling}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      polling: e.target.checked
                    }
                  })}
                />
                
                <Form.Check
                  type="switch"
                  id="feature-breakout-rooms"
                  label="Breakout Rooms"
                  checked={newSession.features.breakoutRooms}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      breakoutRooms: e.target.checked
                    }
                  })}
                />
                
                <Form.Check
                  type="switch"
                  id="feature-hand-raising"
                  label="Hand Raising"
                  checked={newSession.features.handRaising}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      handRaising: e.target.checked
                    }
                  })}
                />
                
                <Form.Check
                  type="switch"
                  id="feature-recording"
                  label="Recording"
                  checked={newSession.features.recording}
                  onChange={(e) => setNewSession({
                    ...newSession,
                    features: {
                      ...newSession.features,
                      recording: e.target.checked
                    }
                  })}
                />
              </div>
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    id="is-public"
                    label="Public Session (visible to all course students)"
                    checked={newSession.isPublic}
                    onChange={(e) => setNewSession({ ...newSession, isPublic: e.target.checked })}
                  />
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    id="requires-registration"
                    label="Require Registration"
                    checked={newSession.requiresRegistration}
                    onChange={(e) => setNewSession({ ...newSession, requiresRegistration: e.target.checked })}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNewSessionModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateSession}
            disabled={
              creatingSession || 
              !newSession.title || 
              !newSession.description || 
              !newSession.scheduledStartTime || 
              !newSession.scheduledEndTime
            }
          >
            {creatingSession ? 'Scheduling...' : 'Schedule Session'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default LiveSessionList;
