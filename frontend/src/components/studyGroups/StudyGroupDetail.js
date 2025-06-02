import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, 
  Nav, Tab, Badge, Spinner, Alert, 
  Modal, Form, ListGroup
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import DiscussionList from './DiscussionList';
import ResourceList from './ResourceList';
import './StudyGroupDetail.css';

/**
 * StudyGroupDetail Component
 * 
 * Displays the details of a study group and manages discussions and resources
 */
const StudyGroupDetail = () => {
  const { groupId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for study group
  const [studyGroup, setStudyGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for active tab
  const [activeTab, setActiveTab] = useState('discussions');
  
  // State for join modal
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joiningGroup, setJoiningGroup] = useState(false);
  
  // State for leave modal
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leavingGroup, setLeavingGroup] = useState(false);
  
  // State for member management
  const [showMembersModal, setShowMembersModal] = useState(false);
  
  // Fetch study group
  useEffect(() => {
    const fetchStudyGroup = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/study-groups/${groupId}`);
        setStudyGroup(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching study group:', err);
        setError(err.response?.data?.message || 'Failed to fetch study group');
        setLoading(false);
      }
    };
    
    fetchStudyGroup();
  }, [groupId]);
  
  // Check if user is a member of the group
  const isGroupMember = () => {
    if (!studyGroup || !currentUser) return false;
    return studyGroup.members.some(member => member._id === currentUser._id);
  };
  
  // Check if user is a moderator of the group
  const isGroupModerator = () => {
    if (!studyGroup || !currentUser) return false;
    return studyGroup.moderators.some(mod => mod._id === currentUser._id);
  };
  
  // Handle joining a group
  const handleJoinGroup = async () => {
    try {
      setJoiningGroup(true);
      setJoinError('');
      
      const response = await axios.post(`/api/study-groups/${groupId}/join`, {
        joinCode: studyGroup.isPrivate ? joinCode : undefined
      });
      
      // Update study group with new member
      setStudyGroup(response.data);
      
      // Close modal
      setShowJoinModal(false);
      setJoinCode('');
      
      setJoiningGroup(false);
    } catch (err) {
      console.error('Error joining study group:', err);
      setJoinError(err.response?.data?.message || 'Failed to join study group');
      setJoiningGroup(false);
    }
  };
  
  // Handle leaving a group
  const handleLeaveGroup = async () => {
    try {
      setLeavingGroup(true);
      
      await axios.post(`/api/study-groups/${groupId}/leave`);
      
      // Update study group without the member
      const updatedMembers = studyGroup.members.filter(
        member => member._id !== currentUser._id
      );
      
      setStudyGroup({
        ...studyGroup,
        members: updatedMembers
      });
      
      // Close modal
      setShowLeaveModal(false);
      
      setLeavingGroup(false);
    } catch (err) {
      console.error('Error leaving study group:', err);
      setLeavingGroup(false);
    }
  };
  
  // Handle adding a moderator
  const handleAddModerator = async (userId) => {
    try {
      const response = await axios.post(`/api/study-groups/${groupId}/moderators`, {
        userId
      });
      
      // Update study group with new moderator
      setStudyGroup(response.data);
    } catch (err) {
      console.error('Error adding moderator:', err);
    }
  };
  
  // Handle removing a moderator
  const handleRemoveModerator = async (userId) => {
    try {
      const response = await axios.delete(`/api/study-groups/${groupId}/moderators/${userId}`);
      
      // Update study group without the moderator
      setStudyGroup(response.data);
    } catch (err) {
      console.error('Error removing moderator:', err);
    }
  };
  
  // Handle removing a member
  const handleRemoveMember = async (userId) => {
    try {
      const response = await axios.delete(`/api/study-groups/${groupId}/members/${userId}`);
      
      // Update study group without the member
      setStudyGroup(response.data);
    } catch (err) {
      console.error('Error removing member:', err);
    }
  };
  
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading study group...</p>
      </div>
    );
  }
  
  if (error) {
    return (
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
    );
  }
  
  if (!studyGroup) {
    return (
      <Alert variant="warning">
        <Alert.Heading>Study Group Not Found</Alert.Heading>
        <p>The study group you are looking for does not exist or has been removed.</p>
        <Button 
          variant="outline-primary" 
          onClick={() => navigate(-1)}
        >
          Go Back
        </Button>
      </Alert>
    );
  }
  
  // If the group is private and user is not a member, show join form
  if (studyGroup.isPrivate && !isGroupMember()) {
    return (
      <Container className="py-5">
        <Card className="private-group-card">
          <Card.Body className="text-center p-5">
            <i className="fas fa-lock private-icon mb-4"></i>
            <h2>Private Study Group</h2>
            <p className="lead mb-4">
              This is a private study group. You need a join code to access it.
            </p>
            
            <Form onSubmit={(e) => {
              e.preventDefault();
              handleJoinGroup();
            }}>
              <Form.Group className="mb-3">
                <Form.Label>Enter Join Code</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter the join code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  required
                />
              </Form.Group>
              
              {joinError && (
                <Alert variant="danger" className="mb-3">
                  {joinError}
                </Alert>
              )}
              
              <Button 
                variant="primary" 
                type="submit"
                disabled={joiningGroup || !joinCode}
              >
                {joiningGroup ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Joining...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt me-2"></i>
                    Join Group
                  </>
                )}
              </Button>
              
              <Button 
                variant="link" 
                className="ms-2"
                onClick={() => navigate(-1)}
              >
                Go Back
              </Button>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    );
  }
  
  return (
    <Container fluid className="study-group-detail py-4">
      <Row>
        <Col lg={3} md={4} className="mb-4">
          <Card className="group-sidebar">
            <Card.Body>
              <div className="d-flex align-items-center mb-3">
                <h3 className="mb-0">{studyGroup.name}</h3>
                {studyGroup.isPrivate && (
                  <Badge bg="secondary" className="ms-2 private-badge">
                    <i className="fas fa-lock me-1"></i>
                    Private
                  </Badge>
                )}
              </div>
              
              <p className="group-description mb-4">{studyGroup.description}</p>
              
              {studyGroup.tags && studyGroup.tags.length > 0 && (
                <div className="group-tags mb-4">
                  {studyGroup.tags.map(tag => (
                    <Badge 
                      key={tag} 
                      bg="light" 
                      text="dark" 
                      className="me-2 mb-2"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              
              <div className="group-meta mb-4">
                <div className="meta-item mb-2">
                  <i className="fas fa-users me-2"></i>
                  {studyGroup.members.length} members
                </div>
                
                <div className="meta-item mb-2">
                  <i className="fas fa-calendar-alt me-2"></i>
                  Created {new Date(studyGroup.createdAt).toLocaleDateString()}
                </div>
                
                <div className="meta-item">
                  <i className="fas fa-book me-2"></i>
                  {studyGroup.course.title}
                </div>
              </div>
              
              <div className="group-actions">
                {isGroupMember() ? (
                  <Button 
                    variant="outline-danger" 
                    className="w-100 mb-3"
                    onClick={() => setShowLeaveModal(true)}
                  >
                    <i className="fas fa-sign-out-alt me-2"></i>
                    Leave Group
                  </Button>
                ) : (
                  <Button 
                    variant="primary" 
                    className="w-100 mb-3"
                    onClick={() => {
                      if (studyGroup.isPrivate) {
                        setShowJoinModal(true);
                      } else {
                        handleJoinGroup();
                      }
                    }}
                  >
                    <i className="fas fa-sign-in-alt me-2"></i>
                    Join Group
                  </Button>
                )}
                
                {isGroupModerator() && (
                  <>
                    <Button 
                      variant="outline-primary" 
                      className="w-100 mb-3"
                      onClick={() => navigate(`/study-groups/${groupId}/edit`)}
                    >
                      <i className="fas fa-edit me-2"></i>
                      Edit Group
                    </Button>
                    
                    <Button 
                      variant="outline-secondary" 
                      className="w-100"
                      onClick={() => setShowMembersModal(true)}
                    >
                      <i className="fas fa-user-cog me-2"></i>
                      Manage Members
                    </Button>
                  </>
                )}
              </div>
            </Card.Body>
          </Card>
          
          <Card className="moderators-card mt-4">
            <Card.Header>Moderators</Card.Header>
            <ListGroup variant="flush">
              {studyGroup.moderators.map(mod => (
                <ListGroup.Item key={mod._id} className="d-flex align-items-center">
                  {mod.avatar ? (
                    <img 
                      src={mod.avatar} 
                      alt={mod.name} 
                      className="avatar me-3"
                    />
                  ) : (
                    <div className="avatar-placeholder me-3">
                      {mod.name.charAt(0)}
                    </div>
                  )}
                  <span>{mod.name}</span>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        </Col>
        
        <Col lg={9} md={8}>
          <Card className="content-card">
            <Card.Header>
              <Nav variant="tabs" className="group-tabs">
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'discussions'}
                    onClick={() => setActiveTab('discussions')}
                  >
                    <i className="fas fa-comments me-2"></i>
                    Discussions
                  </Nav.Link>
                </Nav.Item>
                
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'resources'}
                    onClick={() => setActiveTab('resources')}
                  >
                    <i className="fas fa-file-alt me-2"></i>
                    Resources
                  </Nav.Link>
                </Nav.Item>
                
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'members'}
                    onClick={() => setActiveTab('members')}
                  >
                    <i className="fas fa-users me-2"></i>
                    Members
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Card.Header>
            
            <Card.Body>
              <Tab.Content>
                <Tab.Pane active={activeTab === 'discussions'}>
                  <DiscussionList 
                    studyGroupId={groupId} 
                    isModerator={isGroupModerator()}
                  />
                </Tab.Pane>
                
                <Tab.Pane active={activeTab === 'resources'}>
                  <ResourceList 
                    studyGroupId={groupId}
                    isModerator={isGroupModerator()}
                  />
                </Tab.Pane>
                
                <Tab.Pane active={activeTab === 'members'}>
                  <div className="members-list">
                    <h4 className="mb-4">Group Members ({studyGroup.members.length})</h4>
                    
                    <Row>
                      {studyGroup.members.map(member => (
                        <Col key={member._id} lg={4} md={6} className="mb-3">
                          <Card className="member-card">
                            <Card.Body className="d-flex align-items-center">
                              {member.avatar ? (
                                <img 
                                  src={member.avatar} 
                                  alt={member.name} 
                                  className="avatar me-3"
                                />
                              ) : (
                                <div className="avatar-placeholder me-3">
                                  {member.name.charAt(0)}
                                </div>
                              )}
                              
                              <div>
                                <h6 className="mb-0">{member.name}</h6>
                                {studyGroup.moderators.some(mod => mod._id === member._id) && (
                                  <Badge bg="primary" className="mt-1">Moderator</Badge>
                                )}
                              </div>
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </div>
                </Tab.Pane>
              </Tab.Content>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Join Modal */}
      <Modal show={showJoinModal} onHide={() => setShowJoinModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Join Private Study Group</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Enter Join Code</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter the join code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                required
              />
            </Form.Group>
            
            {joinError && (
              <Alert variant="danger">
                {joinError}
              </Alert>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowJoinModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleJoinGroup}
            disabled={joiningGroup || !joinCode}
          >
            {joiningGroup ? 'Joining...' : 'Join Group'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Leave Modal */}
      <Modal show={showLeaveModal} onHide={() => setShowLeaveModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Leave Study Group</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to leave this study group?</p>
          {isGroupModerator() && studyGroup.moderators.length === 1 && (
            <Alert variant="warning">
              <strong>Warning:</strong> You are the only moderator of this group. 
              If you leave, you should first assign another member as a moderator.
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLeaveModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleLeaveGroup}
            disabled={leavingGroup}
          >
            {leavingGroup ? 'Leaving...' : 'Leave Group'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Members Management Modal */}
      <Modal 
        show={showMembersModal} 
        onHide={() => setShowMembersModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Manage Members</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ListGroup>
            {studyGroup.members.map(member => (
              <ListGroup.Item 
                key={member._id}
                className="d-flex justify-content-between align-items-center"
              >
                <div className="d-flex align-items-center">
                  {member.avatar ? (
                    <img 
                      src={member.avatar} 
                      alt={member.name} 
                      className="avatar me-3"
                    />
                  ) : (
                    <div className="avatar-placeholder me-3">
                      {member.name.charAt(0)}
                    </div>
                  )}
                  
                  <div>
                    <h6 className="mb-0">{member.name}</h6>
                    {studyGroup.moderators.some(mod => mod._id === member._id) && (
                      <Badge bg="primary" className="mt-1">Moderator</Badge>
                    )}
                  </div>
                </div>
                
                <div>
                  {member._id !== currentUser._id && (
                    <>
                      {studyGroup.moderators.some(mod => mod._id === member._id) ? (
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          className="me-2"
                          onClick={() => handleRemoveModerator(member._id)}
                        >
                          Remove as Moderator
                        </Button>
                      ) : (
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          className="me-2"
                          onClick={() => handleAddModerator(member._id)}
                        >
                          Make Moderator
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleRemoveMember(member._id)}
                      >
                        Remove
                      </Button>
                    </>
                  )}
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMembersModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default StudyGroupDetail;
