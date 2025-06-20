import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Badge, Spinner, 
  Alert, Form, InputGroup, Dropdown
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './StudentStudyGroup.css';

/**
 * StudentStudyGroupList Component
 * 
 * Displays a list of study groups for a course
 */
const StudentStudyGroupList = () => {
  const { courseId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [studyGroups, setStudyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'joined', 'open', 'full'
  const [sortBy, setSortBy] = useState('recent'); // 'recent', 'popular', 'upcoming'
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupData, setNewGroupData] = useState({
    name: '',
    description: '',
    maxMembers: 5,
    meetingTime: '',
    meetingLink: '',
    isPublic: true,
    tags: []
  });
  
  useEffect(() => {
    const fetchStudyGroups = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // API call to get study groups for the course
        const response = await axios.get(`/api/courses/${courseId}/study-groups`);
        setStudyGroups(response.data);
      } catch (err) {
        console.error('Error fetching study groups:', err);
        setError('Failed to load study groups. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStudyGroups();
  }, [courseId]);
  
  // Filter and sort study groups
  const filteredGroups = studyGroups
    .filter(group => {
      // Search term filter
      if (searchTerm && !group.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !group.description.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      
      // Status filter
      if (filter === 'joined') {
        return group.members.some(member => member.userId === currentUser.id);
      } else if (filter === 'open') {
        return group.members.length < group.maxMembers;
      } else if (filter === 'full') {
        return group.members.length >= group.maxMembers;
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by selected criteria
      if (sortBy === 'recent') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sortBy === 'popular') {
        return b.members.length - a.members.length;
      } else if (sortBy === 'upcoming') {
        return new Date(a.nextMeeting) - new Date(b.nextMeeting);
      }
      return 0;
    });
  
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };
  
  const handleFilterChange = (filterValue) => {
    setFilter(filterValue);
  };
  
  const handleSortChange = (sortValue) => {
    setSortBy(sortValue);
  };
  
  const handleCreateGroup = async (e) => {
    e.preventDefault();
    
    try {
      // Validate form
      if (!newGroupData.name.trim()) {
        // Show validation error
        return;
      }
      
      // API call to create new study group
      const response = await axios.post(`/api/courses/${courseId}/study-groups`, {
        ...newGroupData,
        courseId,
        createdBy: currentUser.id
      });
      
      // Add new group to state
      setStudyGroups(prev => [response.data, ...prev]);
      
      // Close modal and reset form
      setShowCreateModal(false);
      setNewGroupData({
        name: '',
        description: '',
        maxMembers: 5,
        meetingTime: '',
        meetingLink: '',
        isPublic: true,
        tags: []
      });
      
    } catch (err) {
      console.error('Error creating study group:', err);
      // Show error message
    }
  };
  
  const handleJoinGroup = async (groupId) => {
    try {
      // API call to join study group
      await axios.post(`/api/study-groups/${groupId}/join`);
      
      // Update local state
      setStudyGroups(prev => prev.map(group => {
        if (group.id === groupId) {
          return {
            ...group,
            members: [...group.members, {
              userId: currentUser.id,
              name: currentUser.name,
              role: 'member',
              joinedAt: new Date().toISOString()
            }]
          };
        }
        return group;
      }));
      
    } catch (err) {
      console.error('Error joining study group:', err);
      // Show error message
    }
  };
  
  const handleLeaveGroup = async (groupId) => {
    try {
      // API call to leave study group
      await axios.post(`/api/study-groups/${groupId}/leave`);
      
      // Update local state
      setStudyGroups(prev => prev.map(group => {
        if (group.id === groupId) {
          return {
            ...group,
            members: group.members.filter(member => member.userId !== currentUser.id)
          };
        }
        return group;
      }));
      
    } catch (err) {
      console.error('Error leaving study group:', err);
      // Show error message
    }
  };
  
  const handleViewGroup = (groupId) => {
    navigate(`/courses/${courseId}/study-groups/${groupId}`);
  };
  
  const renderGroupCard = (group) => {
    const isUserMember = group.members.some(member => member.userId === currentUser.id);
    const isGroupFull = group.members.length >= group.maxMembers;
    
    return (
      <Card key={group.id} className="study-group-card mb-3">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <Card.Title>{group.name}</Card.Title>
              <div className="mb-2">
                {group.tags.map(tag => (
                  <Badge key={tag} bg="secondary" className="me-1">{tag}</Badge>
                ))}
              </div>
            </div>
            <div>
              {isGroupFull ? (
                <Badge bg="secondary">Full</Badge>
              ) : (
                <Badge bg="success">Open</Badge>
              )}
            </div>
          </div>
          
          <Card.Text>{group.description}</Card.Text>
          
          <div className="study-group-details mb-3">
            <div className="detail-item">
              <strong>Members:</strong> {group.members.length}/{group.maxMembers}
            </div>
            {group.nextMeeting && (
              <div className="detail-item">
                <strong>Next Meeting:</strong> {new Date(group.nextMeeting).toLocaleString()}
              </div>
            )}
            <div className="detail-item">
              <strong>Created:</strong> {new Date(group.createdAt).toLocaleDateString()}
            </div>
          </div>
          
          <div className="d-flex justify-content-between">
            <Button 
              variant="outline-primary"
              onClick={() => handleViewGroup(group.id)}
            >
              View Details
            </Button>
            
            {isUserMember ? (
              <Button 
                variant="outline-danger"
                onClick={() => handleLeaveGroup(group.id)}
              >
                Leave Group
              </Button>
            ) : (
              <Button 
                variant="primary"
                disabled={isGroupFull}
                onClick={() => handleJoinGroup(group.id)}
              >
                {isGroupFull ? 'Group Full' : 'Join Group'}
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>
    );
  };
  
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-2">Loading study groups...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="danger" className="my-3">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
        <Button 
          variant="outline-danger" 
          onClick={() => window.location.reload()}
        >
          Try Again
        </Button>
      </Alert>
    );
  }
  
  return (
    <div className="study-group-list-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Study Groups</h1>
        <Button 
          variant="primary"
          onClick={() => setShowCreateModal(true)}
        >
          Create Study Group
        </Button>
      </div>
      
      <div className="filters-container mb-4">
        <div className="row">
          <div className="col-md-6">
            <InputGroup>
              <Form.Control
                placeholder="Search study groups..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </InputGroup>
          </div>
          <div className="col-md-3">
            <Dropdown className="w-100">
              <Dropdown.Toggle variant="outline-secondary" className="w-100">
                Filter: {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleFilterChange('all')}>All Groups</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('joined')}>My Groups</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('open')}>Open Groups</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('full')}>Full Groups</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
          <div className="col-md-3">
            <Dropdown className="w-100">
              <Dropdown.Toggle variant="outline-secondary" className="w-100">
                Sort: {sortBy === 'recent' ? 'Recent' : sortBy === 'popular' ? 'Popular' : 'Upcoming'}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleSortChange('recent')}>Most Recent</Dropdown.Item>
                <Dropdown.Item onClick={() => handleSortChange('popular')}>Most Popular</Dropdown.Item>
                <Dropdown.Item onClick={() => handleSortChange('upcoming')}>Upcoming Meetings</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </div>
      
      {filteredGroups.length === 0 ? (
        <div className="text-center my-5">
          <p>No study groups found matching your criteria.</p>
          <Button 
            variant="outline-primary"
            onClick={() => {
              setSearchTerm('');
              setFilter('all');
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="study-group-list">
          {filteredGroups.map(renderGroupCard)}
        </div>
      )}
      
      {/* Create Study Group Modal would go here */}
    </div>
  );
};

export default StudentStudyGroupList;
