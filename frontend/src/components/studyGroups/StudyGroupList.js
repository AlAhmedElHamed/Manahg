import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Badge, Spinner, 
  Alert, Form, InputGroup, Dropdown
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './StudyGroupList.css';
 


/**
 * StudyGroupList Component
 * 
 * Displays a list of study groups for a course
 */
const StudyGroupList = () => {
  const { courseId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for study groups
  const [studyGroups, setStudyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for course
  const [course, setCourse] = useState(null);
  
  // State for filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // Fetch study groups
  useEffect(() => {
    const fetchStudyGroups = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch course details
        const courseResponse = await axios.get(`/api/courses/${courseId}`);
        setCourse(courseResponse.data);
        
        // Fetch study groups
        const groupsResponse = await axios.get(`/api/courses/${courseId}/study-groups`);
        setStudyGroups(groupsResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching study groups:', err);
        setError(err.response?.data?.message || 'Failed to fetch study groups');
        setLoading(false);
      }
    };
    
    fetchStudyGroups();
  }, [courseId]);
  
  // Handle creating a new study group
  const handleCreateGroup = () => {
    navigate(`/courses/${courseId}/study-groups/create`);
  };
  
  // Handle joining a study group
  const handleJoinGroup = (groupId) => {
    navigate(`/study-groups/${groupId}`);
  };
  
  // Filter and sort study groups
  const getFilteredGroups = () => {
    let filtered = [...studyGroups];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(group => 
        group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        group.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply tag filter
    if (filterTag) {
      filtered = filtered.filter(group => 
        group.tags && group.tags.includes(filterTag)
      );
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'members':
        filtered.sort((a, b) => b.memberCount - a.memberCount);
        break;
      default:
        break;
    }
    
    return filtered;
  };
  
  // Get all unique tags from study groups
  const getAllTags = () => {
    const tags = new Set();
    
    studyGroups.forEach(group => {
      if (group.tags && group.tags.length > 0) {
        group.tags.forEach(tag => tags.add(tag));
      }
    });
    
    return Array.from(tags);
  };
  
  // Check if user is a member of a group
  const isGroupMember = (group) => {
    return group.members && group.members.some(member => member._id === currentUser._id);
  };
  
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading study groups...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }
  
  const filteredGroups = getFilteredGroups();
  const allTags = getAllTags();
  
  return (
    <div className="study-group-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Study Groups</h2>
          <p className="text-muted">
            {course && `For ${course.title}`}
          </p>
        </div>
        
        <Button 
          variant="primary" 
          onClick={handleCreateGroup}
        >
          <i className="fas fa-plus me-2"></i>
          Create Study Group
        </Button>
      </div>
      
      <div className="filter-section mb-4">
        <Card>
          <Card.Body>
            <div className="row">
              <div className="col-md-6 mb-3 mb-md-0">
                <InputGroup>
                  <InputGroup.Text>
                    <i className="fas fa-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Search study groups..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </div>
              
              <div className="col-md-3 mb-3 mb-md-0">
                <Form.Select
                  value={filterTag}
                  onChange={(e) => setFilterTag(e.target.value)}
                >
                  <option value="">All Tags</option>
                  {allTags.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </Form.Select>
              </div>
              
              <div className="col-md-3">
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="members">Most Members</option>
                </Form.Select>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
      
      {filteredGroups.length === 0 ? (
        <Alert variant="info">
          <Alert.Heading>No Study Groups Found</Alert.Heading>
          <p>
            {searchTerm || filterTag ? 
              'No study groups match your search criteria. Try adjusting your filters.' : 
              'There are no study groups for this course yet. Be the first to create one!'}
          </p>
          {(searchTerm || filterTag) && (
            <Button 
              variant="outline-primary" 
              onClick={() => {
                setSearchTerm('');
                setFilterTag('');
              }}
            >
              Clear Filters
            </Button>
          )}
        </Alert>
      ) : (
        <div className="group-cards">
          {filteredGroups.map(group => (
            <Card key={group._id} className="group-card mb-3">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="d-flex align-items-center mb-2">
                      <h4 className="mb-0 me-2">{group.name}</h4>
                      {group.isPrivate && (
                        <Badge bg="secondary" className="private-badge">
                          <i className="fas fa-lock me-1"></i>
                          Private
                        </Badge>
                      )}
                    </div>
                    
                    <p className="group-description">{group.description}</p>
                    
                    <div className="group-meta mb-3">
                      <div className="meta-item">
                        <i className="fas fa-users me-1"></i>
                        {group.memberCount || 0} members
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-calendar-alt me-1"></i>
                        Created {new Date(group.createdAt).toLocaleDateString()}
                      </div>
                      
                      {group.moderators && group.moderators.length > 0 && (
                        <div className="meta-item">
                          <i className="fas fa-user-shield me-1"></i>
                          Moderated by {group.moderators[0].name}
                          {group.moderators.length > 1 && ` +${group.moderators.length - 1} more`}
                        </div>
                      )}
                    </div>
                    
                    {group.tags && group.tags.length > 0 && (
                      <div className="group-tags mb-3">
                        {group.tags.map(tag => (
                          <Badge 
                            key={tag} 
                            bg="light" 
                            text="dark" 
                            className="me-2"
                            onClick={() => setFilterTag(tag)}
                            style={{ cursor: 'pointer' }}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="group-actions">
                    <Button
                      variant={isGroupMember(group) ? "outline-primary" : "primary"}
                      onClick={() => handleJoinGroup(group._id)}
                    >
                      {isGroupMember(group) ? (
                        <>
                          <i className="fas fa-sign-in-alt me-2"></i>
                          Enter Group
                        </>
                      ) : (
                        <>
                          <i className="fas fa-plus me-2"></i>
                          Join Group
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudyGroupList;
