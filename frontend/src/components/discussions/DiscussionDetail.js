import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, Card, Button, Badge,
  Form, Alert, Spinner, Dropdown,
  Row, Col
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import DiscussionPost from './DiscussionPost';
import './DiscussionDetail.css';

/**
 * Discussion Detail Component
 * 
 * Displays a single discussion with its posts and allows users to reply
 */
const DiscussionDetail = () => {
  const { courseId, discussionId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const replyFormRef = useRef(null);
  
  // State for discussion and posts
  const [discussion, setDiscussion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for reply form
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState('');
  
  // State for editing discussion
  const [editing, setEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    isPinned: false,
    isLocked: false,
    tags: '',
    allowReplies: true
  });
  
  // Fetch discussion data
  useEffect(() => {
    const fetchDiscussion = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/discussions/${discussionId}`);
        setDiscussion(response.data.discussion);
        
        // Initialize edit form data
        setEditFormData({
          title: response.data.discussion.title,
          description: response.data.discussion.description,
          isPinned: response.data.discussion.isPinned,
          isLocked: response.data.discussion.isLocked,
          tags: response.data.discussion.tags?.join(', ') || '',
          allowReplies: response.data.discussion.allowReplies
        });
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching discussion:', err);
        setError(err.response?.data?.message || 'Failed to fetch discussion');
        setLoading(false);
      }
    };
    
    if (discussionId) {
      fetchDiscussion();
    }
  }, [discussionId]);
  
  // Handle reply submission
  const handleSubmitReply = async (e) => {
    e.preventDefault();
    
    if (!replyContent.trim()) {
      setReplyError('Reply content cannot be empty');
      return;
    }
    
    try {
      setSubmittingReply(true);
      setReplyError('');
      
      const response = await axios.post(`/api/discussions/${discussionId}/posts`, {
        content: replyContent,
        contentType: 'markdown'
      });
      
      // Add new post to discussion
      setDiscussion(prev => ({
        ...prev,
        posts: [...prev.posts, { ...response.data, replies: [] }]
      }));
      
      // Clear reply form
      setReplyContent('');
      setSubmittingReply(false);
    } catch (err) {
      console.error('Error submitting reply:', err);
      setReplyError(err.response?.data?.message || 'Failed to submit reply');
      setSubmittingReply(false);
    }
  };
  
  // Handle edit form change
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle edit form submission
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Parse tags
      const parsedTags = editFormData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag);
      
      // Update discussion
      const response = await axios.put(`/api/discussions/${discussionId}`, {
        title: editFormData.title,
        description: editFormData.description,
        isPinned: editFormData.isPinned,
        isLocked: editFormData.isLocked,
        tags: parsedTags,
        allowReplies: editFormData.allowReplies
      });
      
      // Update discussion state
      setDiscussion(prev => ({
        ...prev,
        title: response.data.title,
        description: response.data.description,
        isPinned: response.data.isPinned,
        isLocked: response.data.isLocked,
        tags: response.data.tags,
        allowReplies: response.data.allowReplies
      }));
      
      setEditing(false);
      setLoading(false);
    } catch (err) {
      console.error('Error updating discussion:', err);
      setError(err.response?.data?.message || 'Failed to update discussion');
      setLoading(false);
    }
  };
  
  // Handle delete discussion
  const handleDeleteDiscussion = async () => {
    if (!window.confirm('Are you sure you want to delete this discussion? This action cannot be undone.')) {
      return;
    }
    
    try {
      setLoading(true);
      
      await axios.delete(`/api/discussions/${discussionId}`);
      
      // Redirect to course discussions
      navigate(`/courses/${courseId}/discussions`);
    } catch (err) {
      console.error('Error deleting discussion:', err);
      setError(err.response?.data?.message || 'Failed to delete discussion');
      setLoading(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return format(date, 'PPpp'); // e.g., "Apr 29, 2023, 3:56 PM"
  };
  
  // Check if user can edit or delete the discussion
  const canEditDiscussion = () => {
    if (!currentUser || !discussion) return false;
    
    const isCreator = discussion.createdBy._id === currentUser._id;
    const isInstructor = currentUser.roles.includes('instructor');
    const isAdmin = currentUser.roles.includes('admin');
    
    return isCreator || isInstructor || isAdmin;
  };
  
  // Check if user can pin or lock the discussion
  const canPinOrLockDiscussion = () => {
    if (!currentUser) return false;
    
    const isInstructor = currentUser.roles.includes('instructor');
    const isAdmin = currentUser.roles.includes('admin');
    
    return isInstructor || isAdmin;
  };
  
  // Scroll to reply form
  const scrollToReplyForm = () => {
    if (replyFormRef.current) {
      replyFormRef.current.scrollIntoView({ behavior: 'smooth' });
      // Focus on the textarea after scrolling
      setTimeout(() => {
        const textarea = replyFormRef.current.querySelector('textarea');
        if (textarea) {
          textarea.focus();
        }
      }, 500);
    }
  };
  
  if (loading && !discussion) {
    return (
      <Container className="discussion-detail py-4">
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading discussion...</p>
        </div>
      </Container>
    );
  }
  
  if (error && !discussion) {
    return (
      <Container className="discussion-detail py-4">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <div className="d-flex justify-content-end">
            <Button variant="outline-danger" onClick={() => navigate(`/courses/${courseId}/discussions`)}>
              Back to Discussions
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }
  
  if (!discussion) {
    return (
      <Container className="discussion-detail py-4">
        <Alert variant="warning">
          <Alert.Heading>Discussion Not Found</Alert.Heading>
          <p>The discussion you are looking for does not exist or has been removed.</p>
          <div className="d-flex justify-content-end">
            <Button variant="outline-primary" onClick={() => navigate(`/courses/${courseId}/discussions`)}>
              Back to Discussions
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container className="discussion-detail py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Button variant="outline-secondary" onClick={() => navigate(`/courses/${courseId}/discussions`)}>
          <i className="fas fa-arrow-left me-2"></i>
          Back to Discussions
        </Button>
        
        {canEditDiscussion() && (
          <Dropdown>
            <Dropdown.Toggle variant="outline-primary" id="dropdown-actions">
              Actions
            </Dropdown.Toggle>
            
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => setEditing(true)}>
                <i className="fas fa-edit me-2"></i>
                Edit Discussion
              </Dropdown.Item>
              <Dropdown.Item onClick={handleDeleteDiscussion} className="text-danger">
                <i className="fas fa-trash-alt me-2"></i>
                Delete Discussion
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        )}
      </div>
      
      {/* Discussion Header */}
      <Card className="discussion-header mb-4">
        <Card.Body>
          {editing ? (
            <Form onSubmit={handleEditSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Title</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={editFormData.title}
                  onChange={handleEditChange}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditChange}
                  required
                  rows={5}
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Tags (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="tags"
                  value={editFormData.tags}
                  onChange={handleEditChange}
                />
              </Form.Group>
              
              <Row>
                <Col md={6}>
                  <Form.Check
                    type="checkbox"
                    id="allowReplies"
                    label="Allow Replies"
                    name="allowReplies"
                    checked={editFormData.allowReplies}
                    onChange={handleEditChange}
                    className="mb-3"
                  />
                </Col>
                
                {canPinOrLockDiscussion() && (
                  <>
                    <Col md={3}>
                      <Form.Check
                        type="checkbox"
                        id="isPinned"
                        label="Pin Discussion"
                        name="isPinned"
                        checked={editFormData.isPinned}
                        onChange={handleEditChange}
                        className="mb-3"
                      />
                    </Col>
                    
                    <Col md={3}>
                      <Form.Check
                        type="checkbox"
                        id="isLocked"
                        label="Lock Discussion"
                        name="isLocked"
                        checked={editFormData.isLocked}
                        onChange={handleEditChange}
                        className="mb-3"
                      />
                    </Col>
                  </>
                )}
              </Row>
              
              <div className="d-flex justify-content-end">
                <Button variant="secondary" onClick={() => setEditing(false)} className="me-2" disabled={loading}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" className="me-2" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </Form>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h2 className="discussion-title">
                    {discussion.title}
                    {discussion.isAnnouncement && (
                      <Badge bg="danger" className="ms-2">Announcement</Badge>
                    )}
                    {discussion.isPinned && (
                      <Badge bg="warning" text="dark" className="ms-2">Pinned</Badge>
                    )}
                    {discussion.isLocked && (
                      <Badge bg="secondary" className="ms-2">Locked</Badge>
                    )}
                  </h2>
                  
                  <div className="discussion-meta">
                    <span className="author">
                      <img 
                        src={discussion.createdBy.avatar || '/default-avatar.png'} 
                        alt={discussion.createdBy.name} 
                        className="avatar"
                      />
                      {discussion.createdBy.name}
                      {discussion.createdBy.roles.includes('instructor') && (
                        <Badge bg="primary" className="ms-1">Instructor</Badge>
                      )}
                    </span>
                    <span className="date">
                      Posted {formatDate(discussion.createdAt)}
                    </span>
                  </div>
                </div>
                
                <div className="discussion-stats text-center">
                  <div className="stat-item">
                    <div className="stat-value">{discussion.posts?.length || 0}</div>
                    <div className="stat-label">Posts</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{discussion.viewCount}</div>
                    <div className="stat-label">Views</div>
                  </div>
                </div>
              </div>
              
              <div className="discussion-content mt-3">
                <p>{discussion.description}</p>
              </div>
              
              {discussion.tags && discussion.tags.length > 0 && (
                <div className="discussion-tags mt-3">
                  {discussion.tags.map((tag, index) => (
                    <Badge 
                      key={index} 
                      bg="light" 
                      text="dark" 
                      className="me-1"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              
              <div className="discussion-actions mt-3">
                {!discussion.isLocked && discussion.allowReplies && (
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={scrollToReplyForm}
                  >
                    <i className="fas fa-reply me-2"></i>
                    Reply
                  </Button>
                )}
              </div>
            </>
          )}
        </Card.Body>
      </Card>
      
      {/* Discussion Posts */}
      <div className="discussion-posts mb-4">
        <h4 className="mb-3">Responses</h4>
        
        {discussion.posts && discussion.posts.length > 0 ? (
          discussion.posts.map(post => (
            <DiscussionPost 
              key={post._id} 
              post={post} 
              discussionId={discussionId}
              onPostUpdated={(updatedPost) => {
                // Update post in discussion
                setDiscussion(prev => ({
                  ...prev,
                  posts: prev.posts.map(p => 
                    p._id === updatedPost._id ? { ...p, ...updatedPost } : p
                  )
                }));
              }}
              onPostDeleted={(deletedPostId) => {
                // Remove post from discussion
                setDiscussion(prev => ({
                  ...prev,
                  posts: prev.posts.filter(p => p._id !== deletedPostId)
                }));
              }}
            />
          ))
        ) : (
          <Alert variant="info">
            No responses yet. Be the first to respond!
          </Alert>
        )}
      </div>
      
      {/* Reply Form */}
      {!discussion.isLocked && discussion.allowReplies && currentUser && (
        <Card className="reply-form" ref={replyFormRef}>
          <Card.Header>
            <h5 className="mb-0">Post a Reply</h5>
          </Card.Header>
          <Card.Body>
            {replyError && <Alert variant="danger">{replyError}</Alert>}
            
            <Form onSubmit={handleSubmitReply}>
              <Form.Group className="mb-3">
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write your reply here..."
                  required
                />
                <Form.Text className="text-muted">
                  You can use markdown formatting for rich text.
                </Form.Text>
              </Form.Group>
              
              <div className="d-flex justify-content-end">
                <Button 
                  variant="primary" 
                  type="submit"
                  disabled={submittingReply}
                >
                  {submittingReply ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" className="me-2" />
                      Posting...
                    </>
                  ) : (
                    'Post Reply'
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}
      
      {discussion.isLocked && (
        <Alert variant="warning">
          <i className="fas fa-lock me-2"></i>
          This discussion is locked and does not allow new responses.
        </Alert>
      )}
      
      {!discussion.allowReplies && !discussion.isLocked && (
        <Alert variant="info">
          <i className="fas fa-info-circle me-2"></i>
          This discussion does not allow replies.
        </Alert>
      )}
      
      {!currentUser && (
        <Alert variant="info">
          <i className="fas fa-sign-in-alt me-2"></i>
          Please <a href="/login">log in</a> to participate in this discussion.
        </Alert>
      )}
    </Container>
  );
};

export default DiscussionDetail;
