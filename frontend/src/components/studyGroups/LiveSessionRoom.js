import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, Row, Col, Card, Button, 
  Tabs, Tab, Form, InputGroup, ListGroup,
  Badge, Alert, Spinner, Modal
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './LiveSessionRoom.css';
 


/**
 * LiveSessionRoom Component
 * 
 * Provides the interface for participating in a live study session
 */
const LiveSessionRoom = () => {
  const { sessionId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // Refs for video elements
  const localVideoRef = useRef(null);
  const remoteVideosRef = useRef({});
  
  // State for session
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for participants
  const [participants, setParticipants] = useState([]);
  
  // State for chat
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  
  // State for resources
  const [activeResource, setActiveResource] = useState(null);
  
  // State for whiteboard
  const [whiteboardEnabled, setWhiteboardEnabled] = useState(false);
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingContext, setDrawingContext] = useState(null);
  
  // State for screen sharing
  const [screenSharingEnabled, setScreenSharingEnabled] = useState(false);
  const [screenStream, setScreenStream] = useState(null);
  
  // State for media streams
  const [localStream, setLocalStream] = useState(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  
  // State for connection status
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  
  // State for leaving modal
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  
  // Fetch session details
  useEffect(() => {
    const fetchSession = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/live-sessions/${sessionId}`);
        setSession(response.data);
        setParticipants(response.data.participants);
        
        // Check if session is live
        if (response.data.status !== 'live' && response.data.status !== 'scheduled') {
          setError('This session is not currently live');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching session:', err);
        setError(err.response?.data?.message || 'Failed to fetch session');
        setLoading(false);
      }
    };
    
    fetchSession();
    
    // Join the session
    const joinSession = async () => {
      try {
        await axios.post(`/api/live-sessions/${sessionId}/join`);
      } catch (err) {
        console.error('Error joining session:', err);
      }
    };
    
    joinSession();
    
    // Set up event listener for beforeunload
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      leaveSession();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Clean up on component unmount
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      leaveSession();
      
      // Stop all media streams
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [sessionId]);
  
  // Initialize media devices
  useEffect(() => {
    if (session && session.status === 'live') {
      initializeMedia();
    }
  }, [session]);
  
  // Initialize whiteboard
  useEffect(() => {
    if (whiteboardEnabled && canvasRef.current) {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      // Set canvas size
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      // Set drawing properties
      context.lineWidth = 3;
      context.lineCap = 'round';
      context.strokeStyle = '#000000';
      
      setDrawingContext(context);
    }
  }, [whiteboardEnabled]);
  
  // Initialize media devices
  const initializeMedia = async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true
      });
      
      setLocalStream(stream);
      
      // Set local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      setConnectionStatus('connected');
    } catch (err) {
      console.error('Error accessing media devices:', err);
      setError('Failed to access camera and microphone');
    }
  };
  
  // Toggle audio
  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioEnabled;
        setAudioEnabled(!audioEnabled);
      }
    }
  };
  
  // Toggle video
  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoEnabled;
        setVideoEnabled(!videoEnabled);
      }
    }
  };
  
  // Toggle screen sharing
  const toggleScreenSharing = async () => {
    if (screenSharingEnabled) {
      // Stop screen sharing
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
      
      setScreenStream(null);
      setScreenSharingEnabled(false);
    } else {
      try {
        // Start screen sharing
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        
        setScreenStream(stream);
        setScreenSharingEnabled(true);
        
        // Handle stream ending
        stream.getVideoTracks()[0].onended = () => {
          setScreenSharingEnabled(false);
          setScreenStream(null);
        };
      } catch (err) {
        console.error('Error sharing screen:', err);
      }
    }
  };
  
  // Send a chat message
  const sendChatMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    
    try {
      setSendingMessage(true);
      
      // In a real implementation, this would send to a server
      // Create the message directly instead of using mock data
      
      // Create message object
      const newMessageObj = {
        id: Date.now().toString(),
        sender: currentUser,
        content: newMessage,
        timestamp: new Date()
      };
      
      // Add message to chat
      setChatMessages([...chatMessages, newMessageObj]);
      
      // Reset form
      setNewMessage('');
      
      setSendingMessage(false);
    } catch (err) {
      console.error('Error sending message:', err);
      setSendingMessage(false);
    }
  };
  
  // Handle whiteboard drawing
  const handleCanvasMouseDown = (e) => {
    if (!drawingContext) return;
    
    setIsDrawing(true);
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    drawingContext.beginPath();
    drawingContext.moveTo(x, y);
  };
  
  const handleCanvasMouseMove = (e) => {
    if (!isDrawing || !drawingContext) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    drawingContext.lineTo(x, y);
    drawingContext.stroke();
  };
  
  const handleCanvasMouseUp = () => {
    setIsDrawing(false);
  };
  
  // Clear whiteboard
  const clearWhiteboard = () => {
    if (canvasRef.current && drawingContext) {
      drawingContext.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };
  
  // Leave the session
  const leaveSession = async () => {
    try {
      await axios.post(`/api/live-sessions/${sessionId}/leave`);
      
      // Stop all media streams
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
      
      navigate(-1);
    } catch (err) {
      console.error('Error leaving session:', err);
    }
  };
  
  // Format date
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Joining session...</p>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button 
            variant="outline-danger" 
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
        </Alert>
      </Container>
    );
  }
  
  if (!session) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Session Not Found</Alert.Heading>
          <p>The live study session you are looking for does not exist or has been removed.</p>
          <Button 
            variant="outline-primary" 
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
        </Alert>
      </Container>
    );
  }
  
  return (
    <div className="live-session-room">
      <div className="session-header">
        <div className="session-info">
          <h3>{session.title}</h3>
          <div className="session-meta">
            <Badge bg="primary" className="me-2">
              {session.meetingType === 'video' ? 'Video Conference' : 
               session.meetingType === 'audio' ? 'Audio Only' :
               session.meetingType === 'screen-sharing' ? 'Screen Sharing' : 'Whiteboard Session'}
            </Badge>
            
            <Badge bg="danger" className="live-badge me-2">
              <i className="fas fa-circle me-1"></i>
              Live
            </Badge>
            
            <span className="connection-status">
              <i className={`fas fa-circle me-1 ${connectionStatus === 'connected' ? 'text-success' : 'text-warning'}`}></i>
              {connectionStatus === 'connected' ? 'Connected' : 'Connecting...'}
            </span>
          </div>
        </div>
        
        <div className="session-controls">
          <Button 
            variant={audioEnabled ? "outline-primary" : "outline-danger"}
            className="control-button"
            onClick={toggleAudio}
          >
            <i className={`fas ${audioEnabled ? 'fa-microphone' : 'fa-microphone-slash'}`}></i>
          </Button>
          
          <Button 
            variant={videoEnabled ? "outline-primary" : "outline-danger"}
            className="control-button"
            onClick={toggleVideo}
          >
            <i className={`fas ${videoEnabled ? 'fa-video' : 'fa-video-slash'}`}></i>
          </Button>
          
          {session.features.screenSharing && (
            <Button 
              variant={screenSharingEnabled ? "primary" : "outline-primary"}
              className="control-button"
              onClick={toggleScreenSharing}
            >
              <i className="fas fa-desktop"></i>
            </Button>
          )}
          
          <Button 
            variant="danger"
            className="control-button"
            onClick={() => setShowLeaveModal(true)}
          >
            <i className="fas fa-phone-slash"></i>
          </Button>
        </div>
      </div>
      
      <div className="session-content">
        <Row>
          <Col lg={8} md={7} className="main-content-col">
            <div className="main-content">
              {screenSharingEnabled && screenStream ? (
                <div className="screen-share-container">
                  <video 
                    className="screen-share-video"
                    ref={(video) => {
                      if (video && screenStream) {
                        video.srcObject = screenStream;
                      }
                    }}
                    autoPlay
                    playsInline
                  />
                  <div className="screen-share-label">
                    <Badge bg="danger">
                      <i className="fas fa-desktop me-1"></i>
                      Screen Sharing
                    </Badge>
                  </div>
                </div>
              ) : whiteboardEnabled ? (
                <div className="whiteboard-container">
                  <canvas
                    ref={canvasRef}
                    className="whiteboard-canvas"
                    onMouseDown={handleCanvasMouseDown}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={handleCanvasMouseUp}
                    onMouseLeave={handleCanvasMouseUp}
                  />
                  <div className="whiteboard-controls">
                    <Button 
                      variant="outline-secondary"
                      size="sm"
                      onClick={clearWhiteboard}
                    >
                      <i className="fas fa-eraser me-1"></i>
                      Clear
                    </Button>
                  </div>
                </div>
              ) : activeResource ? (
                <div className="resource-viewer">
                  {activeResource.type === 'document' && (
                    <iframe
                      src={activeResource.url || `/api/resources/${activeResource._id}/view`}
                      className="document-viewer"
                      title={activeResource.title}
                    />
                  )}
                  
                  {activeResource.type === 'image' && (
                    <img
                      src={activeResource.url || `/api/resources/${activeResource._id}/view`}
                      alt={activeResource.title}
                      className="image-viewer"
                    />
                  )}
                  
                  {activeResource.type === 'video' && (
                    <video
                      src={activeResource.url || `/api/resources/${activeResource._id}/view`}
                      controls
                      className="video-viewer"
                    />
                  )}
                  
                  {activeResource.type === 'link' && (
                    <iframe
                      src={activeResource.url}
                      className="link-viewer"
                      title={activeResource.title}
                    />
                  )}
                  
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    className="close-resource-btn"
                    onClick={() => setActiveResource(null)}
                  >
                    <i className="fas fa-times"></i>
                  </Button>
                </div>
              ) : (
                <div className="video-grid">
                  <div className="video-container local-video-container">
                    <video
                      ref={localVideoRef}
                      className="local-video"
                      autoPlay
                      playsInline
                      muted
                    />
                    <div className="video-label">
                      <span>You</span>
                      {!audioEnabled && <i className="fas fa-microphone-slash ms-1"></i>}
                    </div>
                  </div>
                  
                  {/* This would be populated with remote participant videos in a real implementation */}
                  {participants.filter(p => p.userId._id !== currentUser._id).map((participant, index) => (
                    <div key={participant.userId._id} className="video-container remote-video-container">
                      <div className="placeholder-video">
                        {participant.userId.avatar ? (
                          <img 
                            src={participant.userId.avatar} 
                            alt={participant.userId.name} 
                            className="participant-avatar"
                          />
                        ) : (
                          <div className="participant-avatar-placeholder">
                            {participant.userId.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="video-label">
                        <span>{participant.userId.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Col>
          
          <Col lg={4} md={5} className="sidebar-col">
            <Card className="sidebar-card">
              <Tabs defaultActiveKey="chat" className="sidebar-tabs">
                <Tab eventKey="chat" title={<><i className="fas fa-comments me-1"></i>Chat</>}>
                  <div className="chat-container">
                    <div className="chat-messages">
                      {chatMessages.length === 0 ? (
                        <div className="text-center text-muted py-4">
                          <i className="fas fa-comments mb-2" style={{ fontSize: '2rem' }}></i>
                          <p>No messages yet. Start the conversation!</p>
                        </div>
                      ) : (
                        <ListGroup variant="flush">
                          {chatMessages.map(message => (
                            <ListGroup.Item 
                              key={message.id}
                              className={`chat-message ${message.sender._id === currentUser._id ? 'own-message' : ''}`}
                            >
                              <div className="message-header">
                                <div className="d-flex align-items-center">
                                  {message.sender.avatar ? (
                                    <img 
                                      src={message.sender.avatar} 
                                      alt={message.sender.name} 
                                      className="sender-avatar me-2"
                                    />
                                  ) : (
                                    <div className="sender-avatar-placeholder me-2">
                                      {message.sender.name.charAt(0)}
                                    </div>
                                  )}
                                  <span className="sender-name">{message.sender.name}</span>
                                </div>
                                <small className="message-time">
                                  {formatTime(message.timestamp)}
                                </small>
                              </div>
                              <div className="message-content">
                                {message.content}
                              </div>
                            </ListGroup.Item>
                          ))}
                        </ListGroup>
                      )}
                    </div>
                    
                    <Form className="chat-form" onSubmit={sendChatMessage}>
                      <InputGroup>
                        <Form.Control
                          placeholder="Type a message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          disabled={sendingMessage || !session.features.chat}
                        />
                        <Button 
                          variant="primary" 
                          type="submit"
                          disabled={sendingMessage || !newMessage.trim() || !session.features.chat}
                        >
                          {sendingMessage ? (
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              role="status"
                              aria-hidden="true"
                            />
                          ) : (
                            <i className="fas fa-paper-plane"></i>
                          )}
                        </Button>
                      </InputGroup>
                      
                      {!session.features.chat && (
                        <div className="text-center text-muted mt-2">
                          <small>Chat is disabled for this session</small>
                        </div>
                      )}
                    </Form>
                  </div>
                </Tab>
                
                <Tab eventKey="participants" title={<><i className="fas fa-users me-1"></i>Participants</>}>
                  <div className="participants-container">
                    <ListGroup variant="flush">
                      {participants.map(participant => (
                        <ListGroup.Item 
                          key={participant.userId._id}
                          className="participant-item"
                        >
                          <div className="d-flex align-items-center">
                            {participant.userId.avatar ? (
                              <img 
                                src={participant.userId.avatar} 
                                alt={participant.userId.name} 
                                className="participant-list-avatar me-2"
                              />
                            ) : (
                              <div className="participant-list-avatar-placeholder me-2">
                                {participant.userId.name.charAt(0)}
                              </div>
                            )}
                            
                            <div>
                              <div className="participant-name">
                                {participant.userId.name}
                                {participant.userId._id === currentUser._id && (
                                  <span className="ms-1">(You)</span>
                                )}
                              </div>
                              
                              <div className="participant-role">
                                {participant.role === 'host' ? (
                                  <Badge bg="primary">Host</Badge>
                                ) : participant.role === 'co-host' ? (
                                  <Badge bg="info">Co-Host</Badge>
                                ) : (
                                  <Badge bg="secondary">Participant</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </div>
                </Tab>
                
                <Tab eventKey="resources" title={<><i className="fas fa-file-alt me-1"></i>Resources</>}>
                  <div className="resources-container">
                    {session.resources && session.resources.length > 0 ? (
                      <ListGroup variant="flush">
                        {session.resources.map(resource => (
                          <ListGroup.Item 
                            key={resource._id}
                            className="resource-item"
                            action
                            onClick={() => setActiveResource(resource)}
                          >
                            <div className="d-flex align-items-center">
                              <div className="resource-icon me-2">
                                <i className={
                                  resource.type === 'document' ? 'fas fa-file-alt' :
                                  resource.type === 'image' ? 'fas fa-image' :
                                  resource.type === 'video' ? 'fas fa-video' :
                                  resource.type === 'link' ? 'fas fa-link' :
                                  'fas fa-file'
                                }></i>
                              </div>
                              
                              <div>
                                <div className="resource-title">
                                  {resource.title}
                                </div>
                                
                                <div className="resource-type">
                                  {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
                                </div>
                              </div>
                            </div>
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                    ) : (
                      <div className="text-center text-muted py-4">
                        <i className="fas fa-file-alt mb-2" style={{ fontSize: '2rem' }}></i>
                        <p>No resources available for this session</p>
                      </div>
                    )}
                    
                    {session.features.whiteboard && (
                      <div className="whiteboard-option mt-3">
                        <Button
                          variant={whiteboardEnabled ? "primary" : "outline-primary"}
                          className="w-100"
                          onClick={() => {
                            setWhiteboardEnabled(!whiteboardEnabled);
                            setActiveResource(null);
                          }}
                        >
                          <i className="fas fa-chalkboard me-2"></i>
                          {whiteboardEnabled ? 'Hide Whiteboard' : 'Show Whiteboard'}
                        </Button>
                      </div>
                    )}
                  </div>
                </Tab>
              </Tabs>
            </Card>
          </Col>
        </Row>
      </div>
      
      {/* Leave Session Modal */}
      <Modal 
        show={showLeaveModal} 
        onHide={() => setShowLeaveModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Leave Session</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to leave this live study session?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLeaveModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={leaveSession}>
            Leave Session
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default LiveSessionRoom;
