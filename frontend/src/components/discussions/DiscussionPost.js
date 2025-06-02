import React, { useState } from 'react';
import { 
  Card, Button, Badge, Dropdown,
  Form, Alert, Spinner
} from 'react-bootstrap';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './DiscussionPost.css';

/**
 * Discussion Post Component
 * 
 * Displays a single post in a discussion with replies
 */
const DiscussionPost = ({ post, discussionId, onPostUpdated, onPostDeleted }) => {
  const { currentUser } = useAuth();
  
  // State for editing
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  
  // State for replying
  const [replying, setReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState('');
  
  // State for likes
  const [liking, setLiking] = useState(false);
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  // Check if user has liked the post
  const hasLiked = () => {
    if (!currentUser || !post.likes) return false;
    
    return post.likes.some(like => like.userId === currentUser._id);
  };
  
  // Check if user can edit the post
  const canEditPost = () => {
    if (!currentUser) return false;
    
    const isAuthor = post.authorId._id === currentUser._id;
    const isInstructor = currentUser.roles.includes('instructor');
    const isAdmin = currentUser.roles.includes('admin');
    
    return isAuthor || isInstructor || isAdmin;
  };
  
  // Check if user can mark post as answer
  const canMarkAsAnswer = () => {
    if (!currentUser) return false;
    
    const isInstructor = currentUser.roles.includes('instructor');
    const isAdmin = currentUser.roles.includes('admin');
    
    return isInstructor || isAdmin;
  };
  
  // Handle edit submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (!editContent.trim()) {
      setEditError('Post content cannot be empty');
      return;
    }
    
    try {
      setEditLoading(true);
      setEditError('');
      
      const response = await axios.put(`/api/posts/${post._id}`, {
        content: editContent,
        contentType: 'markdown'
      });
      
      // Update post
      if (onPostUpdated) {
        onPostUpdated(response.data);
      }
      
      setEditing(false);
      setEditLoading(false);
    } catch (err) {
      console.error('Error updating post:', err);
      setEditError(err.response?.data?.message || 'Failed to update post');
      setEditLoading(false);
    }
  };
  
  // Handle reply submit
  const handleReplySubmit = async (e) => {
    e.preventDefault();
    
    if (!replyContent.trim()) {
      setReplyError('Reply content cannot be empty');
      return;
    }
    
    try {
      setReplyLoading(true);
      setReplyError('');
      
      const response = await axios.post(`/api/discussions/${discussionId}/posts`, {
        content: replyContent,
        contentType: 'markdown',
        parentPostId: post._id
      });
      
      // Add reply to post
      if (onPostUpdated) {
        const updatedPost = {
          ...post,
          replies: [...(post.replies || []), response.data]
        };
        onPostUpdated(updatedPost);
      }
      
      setReplying(false);
      setReplyContent('');
      setReplyLoading(false);
    } catch (err) {
      console.error('Error submitting reply:', err);
      setReplyError(err.response?.data?.message || 'Failed to submit reply');
      setReplyLoading(false);
    }
  };
  
  // Handle delete post
  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }
    
    try {
      await axios.delete(`/api/posts/${post._id}`);
      
      // Remove post
      if (onPostDeleted) {
        onPostDeleted(post._id);
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };
  
  // Handle like post
  const handleLikePost = async () => {
    try {
      setLiking(true);
      
      const response = await axios.post(`/api/posts/${post._id}/like`);
      
      // Update post likes
      if (onPostUpdated) {
        const updatedPost = {
          ...post,
          likes: response.data.likes
        };
        onPostUpdated(updatedPost);
      }
      
      setLiking(false);
    } catch (err) {
      console.error('Error liking post:', err);
      setLiking(false);
    }
  };
  
  // Handle mark as answer
  const handleMarkAsAnswer = async () => {
    try {
      const response = await axios.put(`/api/posts/${post._id}`, {
        isAnswer: !post.isAnswer
      });
      
      // Update post
      if (onPostUpdated) {
        onPostUpdated(response.data);
      }
    } catch (err) {
      console.error('Error marking post as answer:', err);
      alert(err.response?.data?.message || 'Failed to mark post as answer');
    }
  };
  
  return (
    <div className={`discussion-post ${post.isAnswer ? 'is-answer' : ''}`} id={`post-${post._id}`}>
      <Card className="mb-3">
        <Card.Body>
          <div className="post-header d-flex justify-content-between align-items-start">
            <div className="post-author">
              <img 
                src={post.authorId.avatar || '/default-avatar.png'} 
                alt={post.authorId.name} 
                className="avatar"
              />
              <div className="author-info">
                <div className="author-name">
                  {post.authorId.name}
                  {post.authorId.roles.includes('instructor') && (
                    <Badge bg="primary" className="ms-1">Instructor</Badge>
                  )}
                  {post.isInstructorResponse && (
                    <Badge bg="info" className="ms-1">Instructor Response</Badge>
                  )}
                </div>
                <div className="post-date">
                  {formatDate(post.createdAt)}
                  {post.isEdited && <span className="edited-indicator">(edited)</span>}
                </div>
              </div>
            </div>
            
            {post.isAnswer && (
              <div className="answer-badge">
                <Badge bg="success">
                  <i className="fas fa-check-circle me-1"></i>
                  Answer
                </Badge>
              </div>
            )}
          </div>
          
          <div className="post-content mt-3">
            {editing ? (
              <Form onSubmit={handleEditSubmit}>
                {editError && <Alert variant="danger">{editError}</Alert>}
                
                <Form.Group className="mb-3">
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    required
                  />
                </Form.Group>
                
                <div className="d-flex justify-content-end">
                  <Button 
                    variant="secondary" 
                    onClick={() => setEditing(false)} 
                    className="me-2"
                    disabled={editLoading}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={editLoading}
                  >
                    {editLoading ? (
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
              <p>{post.content}</p>
            )}
          </div>
          
          <div className="post-actions mt-3 d-flex align-items-center">
            <Button 
              variant={hasLiked() ? "primary" : "outline-primary"} 
              size="sm"
              onClick={handleLikePost}
              disabled={liking || !currentUser}
              className="me-2"
            >
              <i className="fas fa-thumbs-up me-1"></i>
              {post.likes?.length || 0}
            </Button>
            
            <Button 
              variant="outline-secondary" 
              size="sm"
              onClick={() => setReplying(!replying)}
              disabled={!currentUser}
              className="me-2"
            >
              <i className="fas fa-reply me-1"></i>
              Reply
            </Button>
            
            {canEditPost() && (
              <Dropdown className="ms-auto">
                <Dropdown.Toggle variant="link" size="sm" className="p-0">
                  <i className="fas fa-ellipsis-h"></i>
                </Dropdown.Toggle>
                
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => setEditing(true)}>
                    <i className="fas fa-edit me-2"></i>
                    Edit
                  </Dropdown.Item>
                  
                  {canMarkAsAnswer() && (
                    <Dropdown.Item onClick={handleMarkAsAnswer}>
                      <i className={`fas ${post.isAnswer ? 'fa-times-circle' : 'fa-check-circle'} me-2`}></i>
                      {post.isAnswer ? 'Unmark as Answer' : 'Mark as Answer'}
                    </Dropdown.Item>
                  )}
                  
                  <Dropdown.Divider />
                  
                  <Dropdown.Item onClick={handleDeletePost} className="text-danger">
                    <i className="fas fa-trash-alt me-2"></i>
                    Delete
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            )}
          </div>
          
          {/* Reply Form */}
          {replying && (
            <div className="reply-form mt-3">
              {replyError && <Alert variant="danger">{replyError}</Alert>}
              
              <Form onSubmit={handleReplySubmit}>
                <Form.Group className="mb-3">
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write your reply here..."
                    required
                  />
                </Form.Group>
                
                <div className="d-flex justify-content-end">
                  <Button 
                    variant="secondary" 
                    onClick={() => setReplying(false)} 
                    className="me-2"
                    disabled={replyLoading}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={replyLoading}
                  >
                    {replyLoading ? (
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
            </div>
          )}
        </Card.Body>
      </Card>
      
      {/* Replies */}
      {post.replies && post.replies.length > 0 && (
        <div className="post-replies ms-4">
          {post.replies.map(reply => (
            <DiscussionPost 
              key={reply._id} 
              post={reply} 
              discussionId={discussionId}
              onPostUpdated={onPostUpdated}
              onPostDeleted={onPostDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DiscussionPost;
