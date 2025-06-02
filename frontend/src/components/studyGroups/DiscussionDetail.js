import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, Card, Button, Badge, 
  Spinner, Alert, Form, InputGroup,
  Row, Col, ListGroup, Dropdown
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './DiscussionDetail.css';

/**
 * DiscussionDetail Component
 * 
 * Displays a single discussion with its replies
 */
const DiscussionDetail = () => {
  const { discussionId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for discussion
  const [discussion, setDiscussion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for new reply
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  
  // State for nested replies
  const [nestedReplyContent, setNestedReplyContent] = useState({});
  const [submittingNestedReply, setSubmittingNestedReply] = useState({});
  const [showReplyForm, setShowReplyForm] = useState({});
  
  // Refs for scrolling
  const discussionRef = useRef(null);
  
  // Fetch discussion
  useEffect(() => {
    const fetchDiscussion = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get(`/api/discussions/${discussionId}`);
        setDiscussion(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching discussion:', err);
        setError(err.response?.data?.message || 'Failed to fetch discussion');
        setLoading(false);
      }
    };
    
    fetchDiscussion();
  }, [discussionId]);
  
  // Handle submitting a reply
  const handleSubmitReply = async (e) => {
    e.preventDefault();
    
    if (!replyContent.trim()) return;
    
    try {
      setSubmittingReply(true);
      
      const response = await axios.post(`/api/discussions/${discussionId}/replies`, {
        content: replyContent
      });
      
      // Update discussion with new reply
      setDiscussion({
        ...discussion,
        replies: [...discussion.replies, response.data]
      });
      
      // Reset form
      setReplyContent('');
      
      setSubmittingReply(false);
      
      // Scroll to the new reply
      setTimeout(() => {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    } catch (err) {
      console.error('Error submitting reply:', err);
      setSubmittingReply(false);
    }
  };
  
  // Handle submitting a nested reply
  const handleSubmitNestedReply = async (replyId) => {
    if (!nestedReplyContent[replyId]?.trim()) return;
    
    try {
      setSubmittingNestedReply({
        ...submittingNestedReply,
        [replyId]: true
      });
      
      const response = await axios.post(`/api/discussions/${discussionId}/replies/${replyId}`, {
        content: nestedReplyContent[replyId]
      });
      
      // Update discussion with new nested reply
      const updatedReplies = discussion.replies.map(reply => {
        if (reply._id === replyId) {
          return {
            ...reply,
            replies: [...reply.replies, response.data]
          };
        }
        return reply;
      });
      
      setDiscussion({
        ...discussion,
        replies: updatedReplies
      });
      
      // Reset form
      setNestedReplyContent({
        ...nestedReplyContent,
        [replyId]: ''
      });
      
      // Hide reply form
      setShowReplyForm({
        ...showReplyForm,
        [replyId]: false
      });
      
      setSubmittingNestedReply({
        ...submittingNestedReply,
        [replyId]: false
      });
    } catch (err) {
      console.error('Error submitting nested reply:', err);
      setSubmittingNestedReply({
        ...submittingNestedReply,
        [replyId]: false
      });
    }
  };
  
  // Handle liking a discussion
  const handleLikeDiscussion = async () => {
    try {
      const response = await axios.post(`/api/discussions/${discussionId}/like`);
      
      // Update discussion
      setDiscussion({
        ...discussion,
        likes: response.data.hasLiked 
          ? [...discussion.likes, currentUser._id]
          : discussion.likes.filter(id => id !== currentUser._id)
      });
    } catch (err) {
      console.error('Error liking discussion:', err);
    }
  };
  
  // Handle liking a reply
  const handleLikeReply = async (replyId) => {
    try {
      const response = await axios.post(`/api/discussions/${discussionId}/replies/${replyId}/like`);
      
      // Update discussion
      const updatedReplies = discussion.replies.map(reply => {
        if (reply._id === replyId) {
          return {
            ...reply,
            likes: response.data.hasLiked 
              ? [...reply.likes, currentUser._id]
              : reply.likes.filter(id => id !== currentUser._id)
          };
        }
        return reply;
      });
      
      setDiscussion({
        ...discussion,
        replies: updatedReplies
      });
    } catch (err) {
      console.error('Error liking reply:', err);
    }
  };
  
  // Check if user has liked a discussion
  const hasLikedDiscussion = () => {
    return discussion?.likes && discussion.likes.includes(currentUser._id);
  };
  
  // Check if user has liked a reply
  const hasLikedReply = (reply) => {
    return reply.likes && reply.likes.includes(currentUser._id);
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };
  
  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading discussion...</p>
        </div>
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
  
  if (!discussion) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Discussion Not Found</Alert.Heading>
          <p>The discussion you are looking for does not exist or has been removed.</p>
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
    <Container className="py-4 discussion-detail">
      <div className="mb-3">
        <Button 
          variant="outline-secondary" 
          onClick={() => navigate(-1)}
          className="back-button"
        >
          <i className="fas fa-arrow-left me-2"></i>
          Back to Discussions
        </Button>
      </div>
      
      <Card className="discussion-card mb-4" ref={discussionRef}>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            {discussion.createdBy.avatar ? (
              <img 
                src={discussion.createdBy.avatar} 
                alt={discussion.createdBy.name} 
                className="avatar me-3"
              />
            ) : (
              <div className="avatar-placeholder me-3">
                {discussion.createdBy.name.charAt(0)}
              </div>
            )}
            
            <div>
              <h6 className="mb-0">{discussion.createdBy.name}</h6>
              <small className="text-muted">
                {formatDate(discussion.createdAt)}
              </small>
            </div>
          </div>
          
          <div>
            {discussion.isPinned && (
              <Badge bg="warning" className="me-2">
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
        </Card.Header>
        
        <Card.Body>
          <h4 className="discussion-title mb-3">{discussion.title}</h4>
          
          <div className="discussion-content mb-4">
            {discussion.content}
          </div>
          
          {discussion.tags && discussion.tags.length > 0 && (
            <div className="discussion-tags mb-3">
              {discussion.tags.map(tag => (
                <Badge 
                  key={tag} 
                  bg="light" 
                  text="dark" 
                  className="me-2"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          
          {discussion.attachments && discussion.attachments.length > 0 && (
            <div className="discussion-attachments mb-4">
              <h6>Attachments</h6>
              <ListGroup>
                {discussion.attachments.map(attachment => (
                  <ListGroup.Item 
                    key={attachment._id}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <i className="fas fa-file me-2"></i>
                      {attachment.originalname}
                    </div>
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      href={`/api/discussions/${discussionId}/attachments/${attachment._id}`}
                      target="_blank"
                    >
                      <i className="fas fa-download me-1"></i>
                      Download
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </div>
          )}
          
          <div className="discussion-actions">
            <Button
              variant={hasLikedDiscussion() ? "primary" : "outline-primary"}
              className="me-2"
              onClick={handleLikeDiscussion}
            >
              <i className="fas fa-thumbs-up me-1"></i>
              {discussion.likes?.length || 0} Likes
            </Button>
            
            <Button
              variant="outline-secondary"
            >
              <i className="fas fa-comment me-1"></i>
              {discussion.replies?.length || 0} Replies
            </Button>
            
            <div className="ms-auto">
              <small className="text-muted">
                <i className="fas fa-eye me-1"></i>
                {discussion.views || 0} views
              </small>
            </div>
          </div>
        </Card.Body>
      </Card>
      
      <h5 className="replies-heading mb-3">
        Replies ({discussion.replies?.length || 0})
      </h5>
      
      {discussion.replies && discussion.replies.length > 0 ? (
        <div className="replies-section">
          {discussion.replies.map(reply => (
            <Card key={reply._id} className="reply-card mb-3">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  {reply.createdBy.avatar ? (
                    <img 
                      src={reply.createdBy.avatar} 
                      alt={reply.createdBy.name} 
                      className="avatar me-3"
                    />
                  ) : (
                    <div className="avatar-placeholder me-3">
                      {reply.createdBy.name.charAt(0)}
                    </div>
                  )}
                  
                  <div>
                    <h6 className="mb-0">{reply.createdBy.name}</h6>
                    <small className="text-muted">
                      {formatDate(reply.createdAt)}
                    </small>
                  </div>
                </div>
              </Card.Header>
              
              <Card.Body>
                <div className="reply-content mb-3">
                  {reply.content}
                </div>
                
                {reply.attachments && reply.attachments.length > 0 && (
                  <div className="reply-attachments mb-3">
                    <h6>Attachments</h6>
                    <ListGroup>
                      {reply.attachments.map(attachment => (
                        <ListGroup.Item 
                          key={attachment._id}
                          className="d-flex justify-content-between align-items-center"
                        >
                          <div>
                            <i className="fas fa-file me-2"></i>
                            {attachment.originalname}
                          </div>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            href={`/api/discussions/${discussionId}/replies/${reply._id}/attachments/${attachment._id}`}
                            target="_blank"
                          >
                            <i className="fas fa-download me-1"></i>
                            Download
                          </Button>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </div>
                )}
                
                <div className="reply-actions">
                  <Button
                    variant={hasLikedReply(reply) ? "primary" : "outline-primary"}
                    size="sm"
                    className="me-2"
                    onClick={() => handleLikeReply(reply._id)}
                  >
                    <i className="fas fa-thumbs-up me-1"></i>
                    {reply.likes?.length || 0} Likes
                  </Button>
                  
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => setShowReplyForm({
                      ...showReplyForm,
                      [reply._id]: !showReplyForm[reply._id]
                    })}
                  >
                    <i className="fas fa-reply me-1"></i>
                    Reply
                  </Button>
                </div>
                
                {/* Nested replies */}
                {reply.replies && reply.replies.length > 0 && (
                  <div className="nested-replies mt-3">
                    {reply.replies.map(nestedReply => (
                      <Card key={nestedReply._id} className="nested-reply-card mb-2">
                        <Card.Body>
                          <div className="d-flex">
                            <div className="me-3">
                              {nestedReply.createdBy.avatar ? (
                                <img 
                                  src={nestedReply.createdBy.avatar} 
                                  alt={nestedReply.createdBy.name} 
                                  className="avatar-sm"
                                />
                              ) : (
                                <div className="avatar-placeholder-sm">
                                  {nestedReply.createdBy.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            
                            <div className="nested-reply-content">
                              <div className="d-flex align-items-center mb-2">
                                <h6 className="mb-0 me-2">{nestedReply.createdBy.name}</h6>
                                <small className="text-muted">
                                  {formatDate(nestedReply.createdAt)}
                                </small>
                              </div>
                              
                              <p className="mb-2">{nestedReply.content}</p>
                              
                              <Button
                                variant={
                                  nestedReply.likes && nestedReply.likes.includes(currentUser._id) 
                                    ? "primary" 
                                    : "outline-primary"
                                }
                                size="sm"
                                className="nested-like-button"
                              >
                                <i className="fas fa-thumbs-up me-1"></i>
                                {nestedReply.likes?.length || 0}
                              </Button>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}
                  </div>
                )}
                
                {/* Nested reply form */}
                {showReplyForm[reply._id] && (
                  <div className="nested-reply-form mt-3">
                    <Form onSubmit={(e) => {
                      e.preventDefault();
                      handleSubmitNestedReply(reply._id);
                    }}>
                      <InputGroup>
                        <Form.Control
                          placeholder="Write a reply..."
                          value={nestedReplyContent[reply._id] || ''}
                          onChange={(e) => setNestedReplyContent({
                            ...nestedReplyContent,
                            [reply._id]: e.target.value
                          })}
                          disabled={submittingNestedReply[reply._id]}
                        />
                        <Button 
                          variant="primary" 
                          type="submit"
                          disabled={
                            submittingNestedReply[reply._id] || 
                            !nestedReplyContent[reply._id]?.trim()
                          }
                        >
                          {submittingNestedReply[reply._id] ? (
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
                    </Form>
                  </div>
                )}
              </Card.Body>
            </Card>
          ))}
        </div>
      ) : (
        <Alert variant="light" className="text-center">
          <p className="mb-0">No replies yet. Be the first to reply!</p>
        </Alert>
      )}
      
      <Card className="reply-form-card mt-4">
        <Card.Body>
          <h5 className="mb-3">Add a Reply</h5>
          
          <Form onSubmit={handleSubmitReply}>
            <Form.Group className="mb-3">
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Write your reply here..."
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                disabled={submittingReply}
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button 
                variant="primary" 
                type="submit"
                disabled={submittingReply || !replyContent.trim()}
              >
                {submittingReply ? (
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
                  <>
                    <i className="fas fa-paper-plane me-2"></i>
                    Submit Reply
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default DiscussionDetail;
