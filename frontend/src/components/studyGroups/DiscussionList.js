import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Badge, Spinner, 
  Alert, Form, InputGroup, Tabs, Tab,
  Dropdown, Modal, ListGroup
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './DiscussionList.css';

/**
 * DiscussionList Component
 * 
 * Displays a list of discussions for a study group
 */
const DiscussionList = ({ studyGroupId, isModerator }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for discussions
  const [discussions, setDiscussions] = useState([]);
  const [pinnedDiscussions, setPinnedDiscussions] = useState([]);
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
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [activeTab, setActiveTab] = useState('all');
  
  // State for new discussion
  const [showNewDiscussionModal, setShowNewDiscussionModal] = useState(false);
  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    content: '',
    isPinned: false,
    isAnnouncement: false,
    tags: []
  });
  const [newTag, setNewTag] = useState('');
  const [creatingDiscussion, setCreatingDiscussion] = useState(false);
  
  // Fetch discussions
  useEffect(() => {
    const fetchDiscussions = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Build query parameters
        const params = new URLSearchParams();
        params.append('page', pagination.page);
        params.append('limit', pagination.limit);
        
        if (activeTab === 'announcements') {
          params.append('filter', 'announcements');
        } else if (activeTab === 'pinned') {
          params.append('filter', 'pinned');
        }
        
        // Fetch discussions
        const response = await axios.get(`/api/study-groups/${studyGroupId}/discussions?${params.toString()}`);
        
        setDiscussions(response.data.discussions);
        setPinnedDiscussions(response.data.pinnedDiscussions || []);
        setPagination(response.data.pagination);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching discussions:', err);
        setError(err.response?.data?.message || 'Failed to fetch discussions');
        setLoading(false);
      }
    };
    
    fetchDiscussions();
  }, [studyGroupId, pagination.page, pagination.limit, activeTab]);
  
  // Handle creating a new discussion
  const handleCreateDiscussion = async () => {
    try {
      setCreatingDiscussion(true);
      
      const response = await axios.post(`/api/study-groups/${studyGroupId}/discussions`, newDiscussion);
      
      // Add new discussion to the list
      if (newDiscussion.isPinned) {
        setPinnedDiscussions([response.data, ...pinnedDiscussions]);
      }
      
      setDiscussions([response.data, ...discussions]);
      
      // Reset form
      setNewDiscussion({
        title: '',
        content: '',
        isPinned: false,
        isAnnouncement: false,
        tags: []
      });
      
      // Close modal
      setShowNewDiscussionModal(false);
      
      setCreatingDiscussion(false);
    } catch (err) {
      console.error('Error creating discussion:', err);
      setCreatingDiscussion(false);
    }
  };
  
  // Handle adding a tag to new discussion
  const handleAddTag = () => {
    if (newTag && !newDiscussion.tags.includes(newTag)) {
      setNewDiscussion({
        ...newDiscussion,
        tags: [...newDiscussion.tags, newTag]
      });
      setNewTag('');
    }
  };
  
  // Handle removing a tag from new discussion
  const handleRemoveTag = (tag) => {
    setNewDiscussion({
      ...newDiscussion,
      tags: newDiscussion.tags.filter(t => t !== tag)
    });
  };
  
  // Handle viewing a discussion
  const handleViewDiscussion = (discussionId) => {
    navigate(`/discussions/${discussionId}`);
  };
  
  // Handle liking a discussion
  const handleLikeDiscussion = async (discussionId) => {
    try {
      const response = await axios.post(`/api/discussions/${discussionId}/like`);
      
      // Update discussion in the list
      const updatedDiscussions = discussions.map(discussion => {
        if (discussion._id === discussionId) {
          return {
            ...discussion,
            likes: response.data.hasLiked 
              ? [...discussion.likes, currentUser._id]
              : discussion.likes.filter(id => id !== currentUser._id)
          };
        }
        return discussion;
      });
      
      setDiscussions(updatedDiscussions);
      
      // Update pinned discussions if needed
      const updatedPinnedDiscussions = pinnedDiscussions.map(discussion => {
        if (discussion._id === discussionId) {
          return {
            ...discussion,
            likes: response.data.hasLiked 
              ? [...discussion.likes, currentUser._id]
              : discussion.likes.filter(id => id !== currentUser._id)
          };
        }
        return discussion;
      });
      
      setPinnedDiscussions(updatedPinnedDiscussions);
    } catch (err) {
      console.error('Error liking discussion:', err);
    }
  };
  
  // Get all unique tags from discussions
  const getAllTags = () => {
    const tags = new Set();
    
    [...discussions, ...pinnedDiscussions].forEach(discussion => {
      if (discussion.tags && discussion.tags.length > 0) {
        discussion.tags.forEach(tag => tags.add(tag));
      }
    });
    
    return Array.from(tags);
  };
  
  // Check if user has liked a discussion
  const hasLikedDiscussion = (discussion) => {
    return discussion.likes && discussion.likes.includes(currentUser._id);
  };
  
  // Filter discussions based on search term and tag
  const getFilteredDiscussions = () => {
    let filtered = [...discussions];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(discussion => 
        discussion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        discussion.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply tag filter
    if (filterTag) {
      filtered = filtered.filter(discussion => 
        discussion.tags && discussion.tags.includes(filterTag)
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
      case 'most_liked':
        filtered.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
        break;
      case 'most_replies':
        filtered.sort((a, b) => (b.replies?.length || 0) - (a.replies?.length || 0));
        break;
      default:
        break;
    }
    
    return filtered;
  };
  
  // Get filtered pinned discussions
  const getFilteredPinnedDiscussions = () => {
    // Initialize filtered discussions
    let filtered = [...pinnedDiscussions];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(discussion => 
        discussion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        discussion.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply tag filter
    if (filterTag) {
      filtered = filtered.filter(discussion => 
        discussion.tags && discussion.tags.includes(filterTag)
      );
    }
    
    return filtered;
  };
  
  // Show loading spinner when loading discussions
  const renderLoading = () => {
    if (loading && discussions.length === 0) {
      return (
        <div className="text-center my-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading discussions...</p>
        </div>
      );
    }
    return null;
  };
  
  const filteredDiscussions = getFilteredDiscussions();
  const filteredPinnedDiscussions = getFilteredPinnedDiscussions();
  const allTags = getAllTags();
  
  // Return the component JSX
  return loading && discussions.length === 0 ? (
    renderLoading()
  ) : (
    <div className="discussion-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Discussions</h4>
        
        <Button 
          variant="primary" 
          onClick={() => setShowNewDiscussionModal(true)}
        >
          <i className="fas fa-plus me-2"></i>
          New Discussion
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
                    placeholder="Search discussions..."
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
                  <option value="most_liked">Most Liked</option>
                  <option value="most_replies">Most Replies</option>
                </Form.Select>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => {
          setActiveTab(k);
          setPagination({ ...pagination, page: 1 });
        }}
        className="mb-4"
      >
        <Tab eventKey="all" title="All Discussions" />
        <Tab eventKey="announcements" title="Announcements" />
        <Tab eventKey="pinned" title="Pinned" />
      </Tabs>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
      
      {activeTab !== 'pinned' && filteredPinnedDiscussions.length > 0 && (
        <div className="pinned-discussions mb-4">
          <h5 className="mb-3">
            <i className="fas fa-thumbtack me-2"></i>
            Pinned Discussions
          </h5>
          
          {filteredPinnedDiscussions.map(discussion => (
            <Card key={discussion._id} className="discussion-card pinned-card mb-3">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div className="discussion-content">
                    <div className="d-flex align-items-center mb-2">
                      <h5 
                        className="mb-0 discussion-title"
                        onClick={() => handleViewDiscussion(discussion._id)}
                      >
                        {discussion.title}
                      </h5>
                      
                      <div className="ms-2">
                        {discussion.isPinned && (
                          <Badge bg="warning" className="me-1">
                            <i className="fas fa-thumbtack me-1"></i>
                            Pinned
                          </Badge>
                        )}
                        
                        {discussion.isAnnouncement && (
                          <Badge bg="info">
                            <i className="fas fa-bullhorn me-1"></i>
                            Announcement
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className="discussion-excerpt">
                      {discussion.content.length > 150 
                        ? `${discussion.content.substring(0, 150)}...` 
                        : discussion.content}
                    </p>
                    
                    <div className="discussion-meta">
                      <div className="meta-item">
                        <i className="fas fa-user me-1"></i>
                        {discussion.createdBy?.name || 'Unknown User'}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-calendar-alt me-1"></i>
                        {new Date(discussion.createdAt).toLocaleDateString()}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-comment me-1"></i>
                        {discussion.replies?.length || 0} replies
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-eye me-1"></i>
                        {discussion.views || 0} views
                      </div>
                    </div>
                    
                    {discussion.tags && discussion.tags.length > 0 && (
                      <div className="discussion-tags mt-2">
                        {discussion.tags.map(tag => (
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
                  
                  <div className="discussion-actions">
                    <Button
                      variant={hasLikedDiscussion(discussion) ? "primary" : "outline-primary"}
                      size="sm"
                      onClick={() => handleLikeDiscussion(discussion._id)}
                    >
                      <i className="fas fa-thumbs-up me-1"></i>
                      {discussion.likes?.length || 0}
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
      
      {filteredDiscussions.length === 0 ? (
        <Alert variant="info">
          <Alert.Heading>No Discussions Found</Alert.Heading>
          <p>
            {searchTerm || filterTag ? 
              'No discussions match your search criteria. Try adjusting your filters.' : 
              'There are no discussions in this study group yet. Be the first to start a discussion!'}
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
        <div className="discussion-cards">
          {filteredDiscussions.map(discussion => (
            <Card key={discussion._id} className="discussion-card mb-3">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div className="discussion-content">
                    <div className="d-flex align-items-center mb-2">
                      <h5 
                        className="mb-0 discussion-title"
                        onClick={() => handleViewDiscussion(discussion._id)}
                      >
                        {discussion.title}
                      </h5>
                      
                      <div className="ms-2">
                        {discussion.isPinned && (
                          <Badge bg="warning" className="me-1">
                            <i className="fas fa-thumbtack me-1"></i>
                            Pinned
                          </Badge>
                        )}
                        
                        {discussion.isAnnouncement && (
                          <Badge bg="info">
                            <i className="fas fa-bullhorn me-1"></i>
                            Announcement
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className="discussion-excerpt">
                      {discussion.content.length > 150 
                        ? `${discussion.content.substring(0, 150)}...` 
                        : discussion.content}
                    </p>
                    
                    <div className="discussion-meta">
                      <div className="meta-item">
                        <i className="fas fa-user me-1"></i>
                        {discussion.createdBy?.name || 'Unknown User'}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-calendar-alt me-1"></i>
                        {new Date(discussion.createdAt).toLocaleDateString()}
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-comment me-1"></i>
                        {discussion.replies?.length || 0} replies
                      </div>
                      
                      <div className="meta-item">
                        <i className="fas fa-eye me-1"></i>
                        {discussion.views || 0} views
                      </div>
                    </div>
                    
                    {discussion.tags && discussion.tags.length > 0 && (
                      <div className="discussion-tags mt-2">
                        {discussion.tags.map(tag => (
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
                  
                  <div className="discussion-actions">
                    <Button
                      variant={hasLikedDiscussion(discussion) ? "primary" : "outline-primary"}
                      size="sm"
                      onClick={() => handleLikeDiscussion(discussion._id)}
                    >
                      <i className="fas fa-thumbs-up me-1"></i>
                      {discussion.likes?.length || 0}
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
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
      
      {/* New Discussion Modal */}
      <Modal 
        show={showNewDiscussionModal} 
        onHide={() => setShowNewDiscussionModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Create New Discussion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter discussion title"
                value={newDiscussion.title}
                onChange={(e) => setNewDiscussion({ ...newDiscussion, title: e.target.value })}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Enter discussion content"
                value={newDiscussion.content}
                onChange={(e) => setNewDiscussion({ ...newDiscussion, content: e.target.value })}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Tags</Form.Label>
              <InputGroup>
                <Form.Control
                  type="text"
                  placeholder="Add a tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                />
                <Button 
                  variant="outline-secondary"
                  onClick={handleAddTag}
                >
                  Add
                </Button>
              </InputGroup>
              
              {newDiscussion.tags.length > 0 && (
                <div className="mt-2">
                  {newDiscussion.tags.map(tag => (
                    <Badge 
                      key={tag} 
                      bg="primary" 
                      className="me-2 mb-2 tag-badge"
                    >
                      {tag}
                      <span 
                        className="ms-2 remove-tag"
                        onClick={() => handleRemoveTag(tag)}
                      >
                        &times;
                      </span>
                    </Badge>
                  ))}
                </div>
              )}
            </Form.Group>
            
            {isModerator && (
              <div className="row">
                <div className="col-md-6">
                  <Form.Check
                    type="switch"
                    id="pin-switch"
                    label="Pin this discussion"
                    checked={newDiscussion.isPinned}
                    onChange={(e) => setNewDiscussion({ ...newDiscussion, isPinned: e.target.checked })}
                  />
                </div>
                
                <div className="col-md-6">
                  <Form.Check
                    type="switch"
                    id="announcement-switch"
                    label="Mark as announcement"
                    checked={newDiscussion.isAnnouncement}
                    onChange={(e) => setNewDiscussion({ ...newDiscussion, isAnnouncement: e.target.checked })}
                  />
                </div>
              </div>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNewDiscussionModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateDiscussion}
            disabled={creatingDiscussion || !newDiscussion.title || !newDiscussion.content}
          >
            {creatingDiscussion ? 'Creating...' : 'Create Discussion'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default DiscussionList;
