import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, 
  Nav, Tab, Badge, Spinner, Alert, 
  Modal, Form, ListGroup
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import DiscussionList from '../studyGroups/DiscussionList';
import ResourceList from '../studyGroups/ResourceList';
import './StudentStudyGroup.css';

/**
 * StudentStudyGroupDetail Component
 * 
 * Displays the details of a study group and manages discussions and resources
 */
const StudentStudyGroupDetail = () => {
  const { groupId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [studyGroup, setStudyGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    maxMembers: 5,
    meetingTime: '',
    meetingLink: '',
    isPublic: true,
    tags: []
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  
  useEffect(() => {
    const fetchStudyGroup = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // API call to get study group details
        const response = await axios.get(`/api/study-groups/${groupId}`);
        setStudyGroup(response.data);
        
        // Initialize edit form with current values
        setEditFormData({
          name: response.data.name,
          description: response.data.description,
          maxMembers: response.data.maxMembers,
          meetingTime: response.data.meetingTime,
          meetingLink: response.data.meetingLink,
          isPublic: response.data.isPublic,
          tags: response.data.tags
        });
      } catch (err) {
        console.error('Error fetching study group:', err);
        setError('Failed to load study group details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStudyGroup();
  }, [groupId]);
  
  const isGroupMember = studyGroup?.members.some(member => member.userId === currentUser.id);
  const isGroupAdmin = studyGroup?.members.some(
    member => member.userId === currentUser.id && member.role === 'admin'
  );
  const isGroupCreator = studyGroup?.createdBy === currentUser.id;
  
  const handleTabSelect = (tabKey) => {
    setActiveTab(tabKey);
  };
  
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Validate form
      if (!editFormData.name.trim()) {
        // Show validation error
        return;
      }
      
      // API call to update study group
      const response = await axios.put(`/api/study-groups/${groupId}`, editFormData);
      
      // Update local state
      setStudyGroup(prev => ({
        ...prev,
        ...response.data
      }));
      
      // Close modal
      setShowEditModal(false);
      
    } catch (err) {
      console.error('Error updating study group:', err);
      // Show error message
    }
  };
  
  const handleDeleteGroup = async () => {
    try {
      // API call to delete study group
      await axios.delete(`/api/study-groups/${groupId}`);
      
      // Navigate back to study groups list
      navigate(-1);
      
    } catch (err) {
      console.error('Error deleting study group:', err);
      // Show error message
    }
  };
  
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Validate form
      if (!inviteEmail.trim()) {
        // Show validation error
        return;
      }
      
      // API call to send invitation
      await axios.post(`/api/study-groups/${groupId}/invite`, {
        email: inviteEmail,
        message: inviteMessage
      });
      
      // Reset form and close modal
      setInviteEmail('');
      setInviteMessage('');
      setShowInviteModal(false);
      
      // Show success message
      
    } catch (err) {
      console.error('Error sending invitation:', err);
      // Show error message
    }
  };
  
  const handleJoinGroup = async () => {
    try {
      // API call to join study group
      await axios.post(`/api/study-groups/${groupId}/join`);
      
      // Update local state
      setStudyGroup(prev => ({
        ...prev,
        members: [...prev.members, {
          userId: currentUser.id,
          name: currentUser.name,
          role: 'member',
          joinedAt: new Date().toISOString()
        }]
      }));
      
    } catch (err) {
      console.error('Error joining study group:', err);
      // Show error message
    }
  };
  
  const handleLeaveGroup = async () => {
    try {
      // API call to leave study group
      await axios.post(`/api/study-groups/${groupId}/leave`);
      
      // Update local state
      setStudyGroup(prev => ({
        ...prev,
        members: prev.members.filter(member => member.userId !== currentUser.id)
      }));
      
    } catch (err) {
      console.error('Error leaving study group:', err);
      // Show error message
    }
  };
  
  const handlePromoteMember = async (userId) => {
    try {
      // API call to promote member to admin
      await axios.post(`/api/study-groups/${groupId}/members/${userId}/promote`);
      
      // Update local state
      setStudyGroup(prev => ({
        ...prev,
        members: prev.members.map(member => 
          member.userId === userId 
            ? { ...member, role: 'admin' } 
            : member
        )
      }));
      
    } catch (err) {
      console.error('Error promoting member:', err);
      // Show error message
    }
  };
  
  const handleRemoveMember = async (userId) => {
    try {
      // API call to remove member
      await axios.delete(`/api/study-groups/${groupId}/members/${userId}`);
      
      // Update local state
      setStudyGroup(prev => ({
        ...prev,
        members: prev.members.filter(member => member.userId !== userId)
      }));
      
    } catch (err) {
      console.error('Error removing member:', err);
      // Show error message
    }
  };
  
  const renderOverview = () => {
    return (
      <div className="study-group-overview">
        <Row>
          <Col md={8}>
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>Description</Card.Title>
                <Card.Text>{studyGroup.description}</Card.Text>
              </Card.Body>
            </Card>
            
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>Meeting Information</Card.Title>
                {studyGroup.meetingTime ? (
                  <div>
                    <p><strong>Schedule:</strong> {studyGroup.meetingTime}</p>
                    {studyGroup.meetingLink && (
                      <p>
                        <strong>Meeting Link:</strong>{' '}
                        <a href={studyGroup.meetingLink} target="_blank" rel="noopener noreferrer">
                          Join Meeting
                        </a>
                      </p>
                    )}
                  </div>
                ) : (
                  <p>No regular meeting schedule has been set.</p>
                )}
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <Card.Title>Tags</Card.Title>
                <div>
                  {studyGroup.tags.length > 0 ? (
                    studyGroup.tags.map(tag => (
                      <Badge key={tag} bg="secondary" className="me-2 mb-2">{tag}</Badge>
                    ))
                  ) : (
                    <p>No tags have been added to this group.</p>
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4}>
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>Group Details</Card.Title>
                <ListGroup variant="flush">
                  <ListGroup.Item>
                    <strong>Created:</strong> {new Date(studyGroup.createdAt).toLocaleDateString()}
                  </ListGroup.Item>
                  <ListGroup.Item>
                    <strong>Members:</strong> {studyGroup.members.length}/{studyGroup.maxMembers}
                  </ListGroup.Item>
                  <ListGroup.Item>
                    <strong>Visibility:</strong> {studyGroup.isPublic ? 'Public' : 'Private'}
                  </ListGroup.Item>
                </ListGroup>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <Card.Title>Members</Card.Title>
                <ListGroup variant="flush">
                  {studyGroup.members.map(member => (
                    <ListGroup.Item key={member.userId} className="d-flex justify-content-between align-items-center">
                      <div>
                        {member.name}
                        {member.role === 'admin' && (
                          <Badge bg="primary" className="ms-2">Admin</Badge>
                        )}
                        {member.userId === studyGroup.createdBy && (
                          <Badge bg="info" className="ms-2">Creator</Badge>
                        )}
                      </div>
                      
                      {isGroupAdmin && member.userId !== currentUser.id && (
                        <div className="member-actions">
                          {member.role !== 'admin' && (
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              className="me-2"
                              onClick={() => handlePromoteMember(member.userId)}
                            >
                              Promote
                            </Button>
                          )}
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleRemoveMember(member.userId)}
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
                
                {isGroupAdmin && studyGroup.members.length < studyGroup.maxMembers && (
                  <Button 
                    variant="outline-primary" 
                    className="w-100 mt-3"
                    onClick={() => setShowInviteModal(true)}
                  >
                    Invite Members
                  </Button>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };
  
  const renderDiscussions = () => {
    return (
      <div className="study-group-discussions">
        <DiscussionList groupId={groupId} isGroupMember={isGroupMember} />
      </div>
    );
  };
  
  const renderResources = () => {
    return (
      <div className="study-group-resources">
        <ResourceList groupId={groupId} isGroupMember={isGroupMember} isGroupAdmin={isGroupAdmin} />
      </div>
    );
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading study group details...</p>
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
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }
  
  if (!studyGroup) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Study Group Not Found</Alert.Heading>
          <p>The study group you are looking for does not exist or has been deleted.</p>
          <Button 
            variant="primary" 
            onClick={() => navigate(-1)}
          >
            Back to Study Groups
          </Button>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container className="py-4 study-group-detail">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1>{studyGroup.name}</h1>
          <div>
            {studyGroup.isPublic ? (
              <Badge bg="success" className="me-2">Public</Badge>
            ) : (
              <Badge bg="secondary" className="me-2">Private</Badge>
            )}
            {studyGroup.members.length >= studyGroup.maxMembers && (
              <Badge bg="warning">Full</Badge>
            )}
          </div>
        </div>
        
        <div className="d-flex">
          {isGroupMember ? (
            <>
              {isGroupAdmin && (
                <Button 
                  variant="outline-primary" 
                  className="me-2"
                  onClick={() => setShowEditModal(true)}
                >
                  Edit Group
                </Button>
              )}
              <Button 
                variant="outline-danger"
                onClick={() => handleLeaveGroup()}
              >
                Leave Group
              </Button>
            </>
          ) : (
            <Button 
              variant="primary"
              disabled={studyGroup.members.length >= studyGroup.maxMembers}
              onClick={() => handleJoinGroup()}
            >
              {studyGroup.members.length >= studyGroup.maxMembers ? 'Group Full' : 'Join Group'}
            </Button>
          )}
        </div>
      </div>
      
      <Tab.Container activeKey={activeTab} onSelect={handleTabSelect}>
        <Nav variant="tabs" className="mb-4">
          <Nav.Item>
            <Nav.Link eventKey="overview">Overview</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="discussions">Discussions</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="resources">Resources</Nav.Link>
          </Nav.Item>
        </Nav>
        
        <Tab.Content>
          <Tab.Pane eventKey="overview">
            {renderOverview()}
          </Tab.Pane>
          <Tab.Pane eventKey="discussions">
            {renderDiscussions()}
          </Tab.Pane>
          <Tab.Pane eventKey="resources">
            {renderResources()}
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>
      
      {isGroupCreator && (
        <div className="text-center mt-5">
          <Button 
            variant="danger"
            onClick={() => setShowDeleteModal(true)}
          >
            Delete Study Group
          </Button>
        </div>
      )}
      
      {/* Edit Group Modal would go here */}
      {/* Delete Group Modal would go here */}
      {/* Invite Members Modal would go here */}
    </Container>
  );
};

export default StudentStudyGroupDetail;
